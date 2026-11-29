import { PUZZLES } from './rules-data.js';
import {
  appState,
  getCurrentPuzzle,
  saveSolvedToStorage,
  hydratePuzzleArt
} from './state.js';
import {
  canAttackThisTurn,
  canPayManaCost,
  canTargetWithSpell,
  deductManaCost,
  resolveCombatSimulation
} from './combat-engine.js';
import {
  renderAll,
  renderSidebarAndMastery,
  renderBlockingArrows,
  openCardInspector,
  openZoneModal
} from './renderer.js';

function loadPuzzle(puzzleId) {
  const puzzle = PUZZLES.find((p) => p.id === puzzleId) || PUZZLES[0];
  appState.currentPuzzleId = puzzle.id;
  appState.gameState = JSON.parse(JSON.stringify(puzzle.initialState));
  appState.selectedBlockerId = null;
  appState.castingSpellId = null;
  appState.revealedHints = 0;
  appState.combatResult = null;
  appState.customStatusNotice = null;
  renderAll();
  hydratePuzzleArt(appState.gameState, () => {
    renderAll();
    requestAnimationFrame(renderBlockingArrows);
  });
}

function handleCardClick(instanceId) {
  if (appState.combatResult) return;
  const gs = appState.gameState;
  const card = gs.cards.find((c) => c.instanceId === instanceId);
  if (!card) return;

  // 1. Spell Targeting Mode
  if (appState.castingSpellId) {
    const spell = gs.cards.find((c) => c.instanceId === appState.castingSpellId);
    if (spell && card.zone === 'battlefield' && card.basePower !== undefined) {
      if (!canTargetWithSpell(spell, card)) {
        appState.customStatusNotice = `${card.name} has Protection and cannot be targeted by ${spell.name}!`;
        renderAll();
        return;
      }

      gs.manaPool = deductManaCost(spell.manaCost, gs.manaPool);
      spell.zone = 'graveyard';

      if (spell.effect) {
        if (spell.effect.powerMod) {
          card.tempPowerMod = (card.tempPowerMod || 0) + spell.effect.powerMod;
        }
        if (spell.effect.toughnessMod) {
          card.tempToughnessMod = (card.tempToughnessMod || 0) + spell.effect.toughnessMod;
        }
        if (spell.effect.addKeyword) {
          card.tempKeywords = [...(card.tempKeywords || []), spell.effect.addKeyword];
        }
      }

      appState.castingSpellId = null;
      appState.customStatusNotice = `Resolved ${spell.name} targeting ${card.name}!`;
      renderAll();
      return;
    }

    appState.castingSpellId = null;
    appState.customStatusNotice = 'Spell targeting cancelled.';
    renderAll();
    return;
  }

  // 2. Tap / Untap Lands (only untap if mana is still unspent)
  if (card.isLand && card.controller === 'player' && card.zone === 'battlefield') {
    const color = card.manaProduced || 'C';
    if (!card.tapped) {
      card.tapped = true;
      gs.manaPool[color] += 1;
      appState.customStatusNotice = `Tapped ${card.name} for {${color}}.`;
    } else if (gs.manaPool[color] > 0) {
      card.tapped = false;
      gs.manaPool[color] -= 1;
      appState.customStatusNotice = `Untapped ${card.name}.`;
    } else {
      appState.customStatusNotice = `${card.name}'s mana was already spent.`;
    }
    renderAll();
    return;
  }

  // 3. Cast Spell from Hand
  if (card.isSpell && card.controller === 'player' && card.zone === 'hand') {
    if (!canPayManaCost(card.manaCost, gs.manaPool)) {
      appState.customStatusNotice = 'Not enough mana! Click your untapped land first.';
      renderAll();
      return;
    }
    appState.castingSpellId = card.instanceId;
    appState.customStatusNotice = `Select a highlighted creature to target with ${card.name}...`;
    renderAll();
    return;
  }

  // 4. Toggle Attackers (taps on declare, untaps on cancel)
  if (
    (gs.phase === 'MAIN_1' || gs.phase === 'DECLARE_ATTACKERS') &&
    card.controller === 'player' &&
    card.zone === 'battlefield' &&
    card.basePower !== undefined
  ) {
    const idx = gs.attackers.indexOf(card.instanceId);
    if (idx >= 0) {
      gs.attackers.splice(idx, 1);
      card.tapped = false;
      appState.customStatusNotice = `Removed ${card.name} from attackers.`;
    } else {
      if (!canAttackThisTurn(card)) {
        appState.customStatusNotice = `${card.name} cannot attack right now (tapped, defender, or summoning sick).`;
        renderAll();
        return;
      }
      gs.attackers.push(card.instanceId);
      card.tapped = true;
      gs.phase = 'DECLARE_ATTACKERS';
      gs.phaseLabel = 'Declare Attackers';
      appState.customStatusNotice = `Declared ${card.name} as an attacker.`;
    }
    renderAll();
    return;
  }

  // 5. Assign Blockers
  if (gs.phase === 'DECLARE_BLOCKERS') {
    if (
      card.controller === 'player' &&
      card.zone === 'battlefield' &&
      card.basePower !== undefined &&
      !card.tapped
    ) {
      if (gs.blocks[card.instanceId]) {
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
      gs.blocks[appState.selectedBlockerId] = card.instanceId;
      const blockerCard = gs.cards.find((c) => c.instanceId === appState.selectedBlockerId);
      appState.customStatusNotice = `${blockerCard ? blockerCard.name : 'Blocker'} is now blocking ${card.name}!`;
      appState.selectedBlockerId = null;
      renderAll();
    }
  }
}

function handleResolveCombat() {
  const puzzle = getCurrentPuzzle();
  const result = resolveCombatSimulation(puzzle, appState.gameState);
  appState.combatResult = result;
  appState.gameState.playerLife = result.playerLife;
  appState.gameState.opponentLife = result.opponentLife;
  appState.gameState.cards = result.cards;
  appState.gameState.phaseLabel = 'Combat Resolution';

  if (result.victory) {
    appState.solvedMap[puzzle.id] = true;
    saveSolvedToStorage(appState.solvedMap);
  }
  renderAll();
}

document.addEventListener('click', (e) => {
  const puzzleBtn = e.target.closest('[data-select-puzzle]');
  if (puzzleBtn) {
    loadPuzzle(puzzleBtn.getAttribute('data-select-puzzle'));
    if (window.innerWidth < 1024) {
      document.getElementById('sidebar-panel').classList.add('hidden');
    }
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

document.getElementById('resolve-combat-btn').addEventListener('click', handleResolveCombat);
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

window.addEventListener('resize', renderBlockingArrows);

loadPuzzle(PUZZLES[0].id);