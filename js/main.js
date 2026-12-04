import { PUZZLES } from './rules-data.js';
import {
  appState,
  getCurrentPuzzle,
  saveSolvedToStorage,
  hydratePuzzleArt,
  pushUndoSnapshot,
  popUndoSnapshot
} from './state.js';
import {
  canAttackThisTurn,
  canCastSpellNow,
  canPayManaCost,
  canTargetWithSpell,
  deductManaCost,
  isInstantCard,
  resolveTopOfStack,
  assignAiBlockers,
  combatHasFirstOrDoubleStrike,
  executeDamageStep,
  evaluatePuzzleResult
} from './combat-engine.js';
import {
  renderAll,
  renderSidebarAndMastery,
  renderBlockingArrows,
  openCardInspector,
  openZoneModal
} from './renderer.js';
import { playCombatClash, playBuffEffect } from './fx.js';

let isAnimating = false;
let longPressTimer = null;
let suppressNextClick = false;

function loadPuzzle(puzzleId) {
  const puzzle = PUZZLES.find((p) => p.id === puzzleId) || PUZZLES[0];
  appState.currentPuzzleId = puzzle.id;
  const freshState = JSON.parse(JSON.stringify(puzzle.initialState));
  freshState.stack = [];
  freshState.combatLogs = [];

  appState.gameState = freshState;
  appState.history = [];
  appState.selectedBlockerId = null;
  appState.castingSpellId = null;
  appState.revealedHints = 0;
  appState.combatResult = null;
  appState.customStatusNotice = null;
  isAnimating = false;

  renderAll();
  hydratePuzzleArt(appState.gameState, () => {
    renderAll();
    requestAnimationFrame(renderBlockingArrows);
  });
}

function finalizeCombat(puzzle, gs) {
  gs.phase = 'COMBAT_DAMAGE';
  gs.phaseLabel = 'Combat Resolution';
  const result = evaluatePuzzleResult(puzzle, gs);
  appState.combatResult = result;

  // Combat is over: clear attacking/blocking indicators (creatures remain tapped)
  gs.attackers = [];
  gs.blocks = {};

  if (result.victory) {
    appState.solvedMap[puzzle.id] = true;
    saveSolvedToStorage(appState.solvedMap);
  }
}

async function handleNextStep() {
  if (appState.combatResult || isAnimating) return;
  const puzzle = getCurrentPuzzle();
  const gs = appState.gameState;

  if (gs.stack.length > 0) {
    appState.customStatusNotice = 'Resolve the Stack before advancing to the next step.';
    renderAll();
    return;
  }

  if (gs.phase === 'MAIN_1') {
    pushUndoSnapshot();
    gs.phase = 'DECLARE_ATTACKERS';
    gs.phaseLabel = 'Declare Attackers';
    appState.customStatusNotice = 'Click your creatures to declare attackers.';
    renderAll();
    return;
  }

  if (gs.phase === 'DECLARE_ATTACKERS') {
    if (gs.attackers.length === 0) {
      appState.customStatusNotice = 'Declare at least one attacker before moving to Blockers.';
      renderAll();
      return;
    }
    pushUndoSnapshot();
    assignAiBlockers(puzzle, gs);
    gs.phase = 'DECLARE_BLOCKERS';
    gs.phaseLabel = 'Declare Blockers';
    appState.customStatusNotice =
      Object.keys(gs.blocks).length > 0
        ? 'Opponent assigned blockers. Cast instants now or proceed to Combat Damage.'
        : 'No blockers declared. Proceed to Combat Damage.';
    renderAll();
    return;
  }

  if (gs.phase === 'DECLARE_BLOCKERS') {
    pushUndoSnapshot();
    isAnimating = true;
    try {
      if (combatHasFirstOrDoubleStrike(gs)) {
        const events = executeDamageStep(gs, 'first-strike');
        await playCombatClash(gs, events);
        if (gs.opponentLife <= 0 || gs.playerLife <= 0) {
          finalizeCombat(puzzle, gs);
        } else {
          gs.phase = 'FIRST_STRIKE_DAMAGE';
          gs.phaseLabel = 'After First Strike';
          appState.customStatusNotice =
            'First Strike damage dealt! Cast instants or continue to Regular Damage.';
        }
      } else {
        const events = executeDamageStep(gs, 'regular');
        await playCombatClash(gs, events);
        finalizeCombat(puzzle, gs);
      }
    } finally {
      isAnimating = false;
      renderAll();
    }
    return;
  }

  if (gs.phase === 'FIRST_STRIKE_DAMAGE') {
    pushUndoSnapshot();
    isAnimating = true;
    try {
      const events = executeDamageStep(gs, 'regular');
      await playCombatClash(gs, events);
      finalizeCombat(puzzle, gs);
    } finally {
      isAnimating = false;
      renderAll();
    }
  }
}

function handleResolveStackTop() {
  if (appState.combatResult || isAnimating) return;
  const gs = appState.gameState;
  if (!gs.stack || gs.stack.length === 0) return;

  pushUndoSnapshot();
  const { message, fx } = resolveTopOfStack(gs);
  appState.customStatusNotice = message;
  renderAll();

  if (fx && fx.text) {
    requestAnimationFrame(() => playBuffEffect(fx.targetId, fx.text));
  }
}

function handleUndo() {
  if (isAnimating) return;
  if (popUndoSnapshot()) {
    renderAll();
  }
}

function handleCardClick(instanceId) {
  if (appState.combatResult || isAnimating) return;
  const gs = appState.gameState;
  const card = gs.cards.find((c) => c.instanceId === instanceId);
  if (!card) return;

  if (appState.castingSpellId) {
    const spell = gs.cards.find((c) => c.instanceId === appState.castingSpellId);
    if (spell && card.zone === 'battlefield' && card.basePower !== undefined) {
      if (!canTargetWithSpell(spell, card, gs.cards)) {
        appState.customStatusNotice = `${card.name} has Protection and cannot be targeted by ${spell.name}!`;
        renderAll();
        return;
      }

      pushUndoSnapshot();
      gs.manaPool = deductManaCost(spell.manaCost, gs.manaPool);
      spell.zone = 'stack';
      gs.stack.push({
        id: `stack-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        spellId: spell.instanceId,
        targetId: card.instanceId,
        controller: spell.controller
      });
      gs.combatLogs.push(`Cast ${spell.name} targeting ${card.name} (added to Stack).`);

      appState.castingSpellId = null;
      appState.customStatusNotice = `${spell.name} is on the Stack. Click "Resolve Top" or respond with an Instant.`;
      renderAll();
      return;
    }

    appState.castingSpellId = null;
    appState.customStatusNotice = 'Spell targeting cancelled.';
    renderAll();
    return;
  }

  if (card.isLand && card.controller === 'player' && card.zone === 'battlefield') {
    const color = card.manaProduced || 'C';
    if (!card.tapped) {
      pushUndoSnapshot();
      card.tapped = true;
      gs.manaPool[color] += 1;
      appState.customStatusNotice = `Tapped ${card.name} for {${color}}.`;
    } else if (gs.manaPool[color] > 0) {
      pushUndoSnapshot();
      card.tapped = false;
      gs.manaPool[color] -= 1;
      appState.customStatusNotice = `Untapped ${card.name}.`;
    } else {
      appState.customStatusNotice = `${card.name}'s mana was already spent.`;
    }
    renderAll();
    return;
  }

  if (card.isSpell && card.controller === 'player' && card.zone === 'hand') {
    if (!canPayManaCost(card.manaCost, gs.manaPool)) {
      appState.customStatusNotice = 'Not enough mana! Click your untapped land first.';
      renderAll();
      return;
    }
    if (!canCastSpellNow(card, gs)) {
      appState.customStatusNotice = isInstantCard(card)
        ? `Cannot cast ${card.name} right now.`
        : `${card.name} is sorcery-speed and can only be cast in your Main Phase while the Stack is empty.`;
      renderAll();
      return;
    }
    appState.castingSpellId = card.instanceId;
    appState.customStatusNotice = `Select a highlighted creature to target with ${card.name}...`;
    renderAll();
    return;
  }

  if (
    (gs.phase === 'MAIN_1' || gs.phase === 'DECLARE_ATTACKERS') &&
    card.controller === 'player' &&
    card.zone === 'battlefield' &&
    card.basePower !== undefined
  ) {
    if (gs.stack.length > 0) {
      appState.customStatusNotice = 'Resolve the Stack before declaring attackers.';
      renderAll();
      return;
    }

    const idx = gs.attackers.indexOf(card.instanceId);
    if (idx >= 0) {
      pushUndoSnapshot();
      gs.attackers.splice(idx, 1);
      card.tapped = false;
      appState.customStatusNotice = `Removed ${card.name} from attackers.`;
    } else {
      if (!canAttackThisTurn(card, gs.cards)) {
        appState.customStatusNotice = `${card.name} cannot attack right now (tapped, defender, or summoning sick).`;
        renderAll();
        return;
      }
      pushUndoSnapshot();
      gs.attackers.push(card.instanceId);
      card.tapped = true;
      gs.phase = 'DECLARE_ATTACKERS';
      gs.phaseLabel = 'Declare Attackers';
      appState.customStatusNotice = `Declared ${card.name} as an attacker.`;
    }
    renderAll();
    return;
  }

  const puzzle = getCurrentPuzzle();
  if (gs.phase === 'DECLARE_BLOCKERS' && !puzzle.aiDefense) {
    if (
      card.controller === 'player' &&
      card.zone === 'battlefield' &&
      card.basePower !== undefined &&
      !card.tapped
    ) {
      if (gs.blocks[card.instanceId]) {
        pushUndoSnapshot();
        delete gs.blocks[card.instanceId];
        appState.selectedBlockerId = null;
        appState.customStatusNotice = `Cleared block assignment for ${card.name}.`;
      } else if (appState.selectedBlockerId === card.instanceId) {
        appState.selectedBlockerId = null;
        appState.customStatusNotice = `Deselected ${card.name}.`;
      } else {
        appState.selectedBlockerId = card.instanceId;
        appState.customStatusNotice = `Selected ${card.name}. Now click an attacking opponent creature to block.`;
      }
      renderAll();
      return;
    }

    if (
      appState.selectedBlockerId &&
      card.controller === 'opponent' &&
      gs.attackers.includes(card.instanceId)
    ) {
      pushUndoSnapshot();
      gs.blocks[appState.selectedBlockerId] = card.instanceId;
      const blockerCard = gs.cards.find((c) => c.instanceId === appState.selectedBlockerId);
      appState.customStatusNotice = `${blockerCard ? blockerCard.name : 'Blocker'} is now blocking ${card.name}!`;
      appState.selectedBlockerId = null;
      renderAll();
    }
  }
}

document.addEventListener('click', (e) => {
  if (suppressNextClick) {
    suppressNextClick = false;
    return;
  }

  const puzzleBtn = e.target.closest('[data-select-puzzle]');
  if (puzzleBtn) {
    loadPuzzle(puzzleBtn.getAttribute('data-select-puzzle'));
    document.getElementById('sidebar-panel').classList.add('hidden');
    return;
  }

  const zonePileBtn = e.target.closest('[data-zone-pile]');
  if (zonePileBtn) {
    const [controller, zone] = zonePileBtn.getAttribute('data-zone-pile').split(':');
    openZoneModal(controller, zone);
    return;
  }

  const inspectBtn = e.target.closest('[data-inspect-id]');
  if (inspectBtn) {
    e.stopPropagation();
    openCardInspector(inspectBtn.getAttribute('data-inspect-id'));
    return;
  }

  const cardEl = e.target.closest('[data-card-id]');
  if (cardEl) {
    handleCardClick(cardEl.getAttribute('data-card-id'));
  }
});

document.addEventListener('contextmenu', (e) => {
  const cardEl = e.target.closest('[data-card-id]');
  if (cardEl) {
    e.preventDefault();
    openCardInspector(cardEl.getAttribute('data-card-id'));
  }
});

document.addEventListener('touchstart', (e) => {
  const cardEl = e.target.closest('[data-card-id]');
  if (!cardEl) return;
  suppressNextClick = false;
  longPressTimer = setTimeout(() => {
    suppressNextClick = true;
    openCardInspector(cardEl.getAttribute('data-card-id'));
  }, 450);
}, { passive: true });

document.addEventListener('touchmove', () => {
  clearTimeout(longPressTimer);
}, { passive: true });

document.addEventListener('touchend', () => {
  clearTimeout(longPressTimer);
}, { passive: true });

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault();
    handleUndo();
  } else if (e.key === 'Escape') {
    document.getElementById('inspector-modal').classList.add('hidden');
    document.getElementById('zone-modal').classList.add('hidden');
    document.getElementById('sidebar-panel').classList.add('hidden');
    document.getElementById('confirm-modal').classList.add('hidden');
  }
});

document.getElementById('next-step-btn').addEventListener('click', handleNextStep);
document.getElementById('resolve-stack-btn').addEventListener('click', handleResolveStackTop);
document.getElementById('undo-btn').addEventListener('click', handleUndo);
document.getElementById('reset-board-btn').addEventListener('click', () => loadPuzzle(appState.currentPuzzleId));
document.getElementById('try-again-btn').addEventListener('click', () => loadPuzzle(appState.currentPuzzleId));

document.getElementById('next-puzzle-btn').addEventListener('click', () => {
  const idx = PUZZLES.findIndex((p) => p.id === appState.currentPuzzleId);
  const nextPuzzle = PUZZLES[(idx + 1) % PUZZLES.length];
  loadPuzzle(nextPuzzle.id);
});

document.getElementById('cancel-target-btn').addEventListener('click', () => {
  appState.castingSpellId = null;
  appState.customStatusNotice = 'Spell targeting cancelled.';
  renderAll();
});

document.getElementById('reveal-hint-btn').addEventListener('click', () => {
  const puzzle = getCurrentPuzzle();
  if (appState.revealedHints < puzzle.hints.length) {
    appState.revealedHints += 1;
    renderSidebarAndMastery();
  }
});

document.getElementById('close-modal-btn').addEventListener('click', () => {
  document.getElementById('inspector-modal').classList.add('hidden');
});
document.getElementById('inspector-modal').addEventListener('click', () => {
  document.getElementById('inspector-modal').classList.add('hidden');
});

document.getElementById('close-zone-modal-btn').addEventListener('click', () => {
  document.getElementById('zone-modal').classList.add('hidden');
});
document.getElementById('zone-modal').addEventListener('click', () => {
  document.getElementById('zone-modal').classList.add('hidden');
});

document.getElementById('reset-progress-btn').addEventListener('click', () => {
  document.getElementById('confirm-modal').classList.remove('hidden');
});
document.getElementById('cancel-reset-btn').addEventListener('click', () => {
  document.getElementById('confirm-modal').classList.add('hidden');
});
document.getElementById('confirm-reset-btn').addEventListener('click', () => {
  appState.solvedMap = {};
  saveSolvedToStorage({});
  document.getElementById('confirm-modal').classList.add('hidden');
  renderSidebarAndMastery();
});

document.getElementById('mobile-menu-btn').addEventListener('click', () => {
  document.getElementById('sidebar-panel').classList.toggle('hidden');
});
document.getElementById('close-drawer-btn').addEventListener('click', () => {
  document.getElementById('sidebar-panel').classList.add('hidden');
});
document.getElementById('sidebar-panel').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) {
    document.getElementById('sidebar-panel').classList.add('hidden');
  }
});

window.addEventListener('resize', renderBlockingArrows);

loadPuzzle(PUZZLES[0].id);