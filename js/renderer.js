import { MODULES, PUZZLES } from './rules-data.js';
import { appState, getCurrentPuzzle } from './state.js';
import {
  MANA_COLORS,
  MANA_STYLES,
  getAllKeywords,
  getCardStats,
  canPayManaCost
} from './combat-engine.js';

function createManaPipHTML(symbol) {
  const style = MANA_STYLES[symbol] || 'bg-[#5c5346] text-[#f5ebd6] border-[#9e8e76]';
  return `<span class="inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-extrabold border ${style}">${symbol}</span>`;
}

function renderCardHTML(card) {
  const gs = appState.gameState;
  const stats = getCardStats(card);
  const keywords = getAllKeywords(card);

  const isAttacking = gs.attackers.includes(card.instanceId);
  const isSelectedBlocker = appState.selectedBlockerId === card.instanceId;
  const isValidSpellTarget =
    Boolean(appState.castingSpellId) && card.zone === 'battlefield' && card.basePower !== undefined;
  const isValidBlockTarget =
    Boolean(appState.selectedBlockerId) && card.controller === 'opponent' && isAttacking;
  const canCastFromHand =
    card.isSpell && card.zone === 'hand' && canPayManaCost(card.manaCost, gs.manaPool);
  const hasSummoningSickness =
    card.basePower !== undefined && card.summoningSickness && !keywords.includes('Haste');

  const slotClasses = ['mtg-card-slot', 'select-none', 'cursor-pointer'];
  if (card.tapped) slotClasses.push('is-tapped');
  if (isAttacking) slotClasses.push('is-attacking');
  if (isSelectedBlocker) slotClasses.push('is-selected');
  if (canCastFromHand) slotClasses.push('is-spell-ready');
  if (isValidSpellTarget || isValidBlockTarget) slotClasses.push('is-targetable');

  const faceContent = card.fullCardUrl
    ? `<img src="${card.fullCardUrl}" alt="${card.name}" loading="lazy" class="w-full h-full object-cover block" />`
    : `
      <div class="mtg-parchment w-full h-full p-3 flex flex-col justify-between border-2 rounded-[10px]">
        <div class="flex items-center justify-between gap-1">
          <span class="font-mtg-display text-xs font-bold text-[#1f1914] truncate">${card.name}</span>
          <div class="flex items-center gap-0.5 shrink-0">${(card.manaCost || []).map(createManaPipHTML).join('')}</div>
        </div>
        <div class="text-[10px] font-semibold text-[#5c4727] border-y border-[#8c6d38]/40 py-1">${card.typeLine}</div>
        <p class="font-mtg-serif text-xs text-[#1f1914] leading-snug">${card.rulesText}</p>
        ${stats ? `<div class="text-right font-bold text-xs text-[#1f1914]">${stats.power}/${stats.toughness}</div>` : '<div></div>'}
      </div>
    `;

  const statusBadge = isAttacking
    ? '<span class="px-1.5 py-0.5 rounded bg-[#9b2c2c] text-[9px] font-bold uppercase text-white shadow">Attacking</span>'
    : isSelectedBlocker
    ? '<span class="px-1.5 py-0.5 rounded bg-[#d9b15f] text-[9px] font-bold uppercase text-[#1f1914] shadow">Blocking</span>'
    : hasSummoningSickness
    ? '<span class="px-1.5 py-0.5 rounded bg-[#3b3026] border border-[#8c6d38]/60 text-[9px] font-semibold text-[#e5cbb0] shadow">Summoning Sick</span>'
    : '';

  const modBadge =
    stats && (stats.isBuffed || card.damageMarked > 0)
      ? `<div class="px-1.5 py-0.5 rounded text-[10px] font-extrabold shadow border ${
          stats.isBuffed
            ? 'bg-[#1b3b28] border-[#4f8a65] text-[#9bd4b1]'
            : 'bg-[#3b1815] border-[#9b2c2c] text-[#f5b5ae]'
        }">${stats.power}/${stats.toughness}${card.damageMarked > 0 ? ` · ${card.damageMarked}d` : ''}</div>`
      : '';

  return `
    <div data-card-id="${card.instanceId}" class="${slotClasses.join(' ')}">
      <div class="mtg-card-face w-32 sm:w-36 bg-[#1b1511]">
        ${faceContent}
      </div>

      <div class="mt-1.5 flex items-center justify-between gap-1 px-0.5">
        <div class="flex items-center gap-1 min-h-[18px]">
          ${statusBadge}
          ${modBadge}
        </div>
        <button
          type="button"
          data-inspect-id="${card.instanceId}"
          class="px-1.5 py-0.5 rounded bg-[#241d17]/90 hover:bg-[#362b22] text-[9px] font-bold text-[#e5be6a] border border-[#4a3d31]"
          title="Inspect card"
        >
          Info
        </button>
      </div>
    </div>
  `;
}

export function renderSidebarAndMastery() {
  const solvedCount = Object.keys(appState.solvedMap).length;
  document.getElementById('mastery-count').textContent = `${solvedCount} / ${PUZZLES.length}`;
  document.getElementById('mastery-bar').style.width = `${(solvedCount / PUZZLES.length) * 100}%`;

  const current = getCurrentPuzzle();
  const curriculumContainer = document.getElementById('curriculum-list');

  curriculumContainer.innerHTML = MODULES.map((mod) => {
    const modPuzzles = PUZZLES.filter((p) => p.moduleId === mod.id);
    const isCurrentMod = current.moduleId === mod.id;

    const itemsHTML = modPuzzles
      .map((puz) => {
        const isActive = puz.id === current.id;
        const isSolved = Boolean(appState.solvedMap[puz.id]);
        const badgeColor =
          puz.difficulty === 'Beginner'
            ? 'text-[#9bd4b1] bg-[#276749]/25 border-[#3b7a57]/50'
            : puz.difficulty === 'Intermediate'
            ? 'text-[#e5be6a] bg-[#c59b43]/20 border-[#c59b43]/40'
            : 'text-[#eb9b93] bg-[#9b2c2c]/25 border-[#9b2c2c]/50';

        return `
          <button
            type="button"
            data-select-puzzle="${puz.id}"
            class="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs transition ${
              isActive
                ? 'bg-[#c59b43]/20 text-[#f7efe0] border border-[#c59b43]/50 font-semibold'
                : 'hover:bg-[#2c241d] text-[#d8cbb6] border border-transparent'
            }"
          >
            <div class="flex items-center gap-1.5 truncate">
              <span class="${isSolved ? 'text-[#68b889] font-bold' : 'text-[#6e5e4e]'}">
                ${isSolved ? '✔' : '○'}
              </span>
              <span class="truncate">${puz.title}</span>
            </div>
            <span class="text-[9px] font-bold px-1.5 py-0.5 rounded border shrink-0 ml-1 ${badgeColor}">
              ${puz.difficulty}
            </span>
          </button>
        `;
      })
      .join('');

    return `
      <div class="rounded-lg border p-2.5 transition ${
        isCurrentMod ? 'bg-[#2a221c] border-[#c59b43]/45' : 'bg-[#181310]/80 border-[#332921]'
      }">
        <div class="mb-2">
          <div class="font-mtg-display text-xs font-bold text-[#f5ebd6]">${mod.title}</div>
          <div class="text-[10px] text-[#a89882]">${mod.subtitle}</div>
        </div>
        <div class="space-y-1">${itemsHTML}</div>
      </div>
    `;
  }).join('');

  const hintBtn = document.getElementById('reveal-hint-btn');
  hintBtn.textContent = `Reveal Hint (${appState.revealedHints}/${current.hints.length})`;
  hintBtn.disabled = appState.revealedHints >= current.hints.length;
  hintBtn.classList.toggle('opacity-50', appState.revealedHints >= current.hints.length);

  const hintsContainer = document.getElementById('hints-container');
  if (appState.revealedHints === 0) {
    hintsContainer.innerHTML =
      '<p class="text-xs text-[#a89882] leading-relaxed">Need a nudge on combat math or rule priority? Reveal up to 2 progressive hints.</p>';
  } else {
    hintsContainer.innerHTML = current.hints
      .slice(0, appState.revealedHints)
      .map(
        (hintText, idx) => `
        <div class="p-2.5 rounded-lg bg-[#17130f] border border-[#c59b43]/35 text-xs text-[#e5cbb0] leading-relaxed">
          <strong class="text-[#e5be6a]">Hint ${idx + 1}:</strong> ${hintText}
        </div>
      `
      )
      .join('');
  }
}

export function renderBlockingArrows() {
  const boardEl = document.getElementById('tabletop-board');
  const arrowsGroup = document.getElementById('blocking-arrows-group');
  if (!boardEl || !arrowsGroup) return;

  const boardRect = boardEl.getBoundingClientRect();
  const blocks = appState.gameState.blocks || {};
  let svgMarkup = '';

  for (const [blockerId, attackerId] of Object.entries(blocks)) {
    const blockerEl = boardEl.querySelector(`[data-card-id="${blockerId}"]`);
    const attackerEl = boardEl.querySelector(`[data-card-id="${attackerId}"]`);
    if (blockerEl && attackerEl) {
      const bRect = blockerEl.getBoundingClientRect();
      const aRect = attackerEl.getBoundingClientRect();
      const x1 = bRect.left + bRect.width / 2 - boardRect.left;
      const y1 = bRect.top + bRect.height * 0.2 - boardRect.top;
      const x2 = aRect.left + aRect.width / 2 - boardRect.left;
      const y2 = aRect.bottom - aRect.height * 0.2 - boardRect.top;

      svgMarkup += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#d9b15f" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#block-arrowhead)" />`;
    }
  }

  arrowsGroup.innerHTML = svgMarkup;
}

export function openCardInspector(instanceId) {
  const card = appState.gameState.cards.find((c) => c.instanceId === instanceId);
  if (!card) return;

  const artContainer = document.getElementById('modal-card-artwork');
  const creditContainer = document.getElementById('modal-card-credit');

  if (card.fullCardUrl) {
    artContainer.innerHTML = `
      <img
        src="${card.fullCardUrl}"
        alt="${card.name}"
        class="w-72 rounded-xl shadow-2xl border border-[#8c6d38]"
      />
    `;
    creditContainer.textContent = `Illus. ${card.artist || 'Wizards of the Coast'} • © Wizards of the Coast`;
  } else {
    const stats = getCardStats(card);
    artContainer.innerHTML = `
      <div class="mtg-parchment w-64 aspect-[63/88] rounded-xl border-2 p-4 flex flex-col justify-between shadow-2xl">
        <div class="flex items-center justify-between gap-1">
          <span class="font-mtg-display text-sm font-bold text-[#1f1914]">${card.name}</span>
          <div class="flex items-center gap-0.5">${(card.manaCost || []).map(createManaPipHTML).join('')}</div>
        </div>
        <div class="text-xs font-semibold text-[#5c4727] border-y border-[#8c6d38]/40 py-1">${card.typeLine}</div>
        <p class="font-mtg-serif text-base text-[#1f1914] leading-snug">${card.rulesText}</p>
        ${stats ? `<div class="text-right font-bold text-sm text-[#1f1914]">${stats.power}/${stats.toughness}</div>` : '<div></div>'}
      </div>
    `;
    creditContainer.textContent = card.name;
  }

  document.getElementById('inspector-modal').classList.remove('hidden');
}

export function renderAll() {
  const puzzle = getCurrentPuzzle();
  const gs = appState.gameState;

  renderSidebarAndMastery();

  const diffBadge = document.getElementById('puzzle-difficulty-badge');
  diffBadge.textContent = puzzle.difficulty;
  diffBadge.className =
    'px-2.5 py-0.5 rounded text-xs font-bold border ' +
    (puzzle.difficulty === 'Beginner'
      ? 'text-[#9bd4b1] bg-[#276749]/25 border-[#3b7a57]/50'
      : puzzle.difficulty === 'Intermediate'
      ? 'text-[#e5be6a] bg-[#c59b43]/20 border-[#c59b43]/40'
      : 'text-[#eb9b93] bg-[#9b2c2c]/25 border-[#9b2c2c]/50');

  document.getElementById('puzzle-title').textContent = puzzle.title;
  document.getElementById('puzzle-cr-badge').textContent = puzzle.crReference;
  document.getElementById('puzzle-summary').textContent = puzzle.summary;
  document.getElementById('puzzle-objective').textContent = puzzle.objective;

  document.getElementById('opponent-life').textContent = gs.opponentLife;
  document.getElementById('player-life').textContent = gs.playerLife;
  document.getElementById('phase-badge').textContent = `Phase: ${gs.phaseLabel}`;

  const opponentCards = gs.cards.filter((c) => c.controller === 'opponent' && c.zone === 'battlefield');
  const playerCards = gs.cards.filter((c) => c.controller === 'player' && c.zone === 'battlefield');
  const handCards = gs.cards.filter((c) => c.controller === 'player' && c.zone === 'hand');

  document.getElementById('opponent-battlefield').innerHTML =
    opponentCards.length > 0
      ? opponentCards.map(renderCardHTML).join('')
      : '<span class="text-xs text-[#7a6b5a] italic">No creatures on opponent battlefield</span>';

  document.getElementById('player-battlefield').innerHTML =
    playerCards.length > 0
      ? playerCards.map(renderCardHTML).join('')
      : '<span class="text-xs text-[#7a6b5a] italic">No permanents on your battlefield</span>';

  const manaContainer = document.getElementById('mana-pool-badges');
  const totalMana = MANA_COLORS.reduce((sum, c) => sum + gs.manaPool[c], 0);
  if (totalMana === 0) {
    manaContainer.innerHTML = '<span class="text-[#7a6b5a] italic">Empty</span>';
  } else {
    manaContainer.innerHTML = MANA_COLORS.map((color) =>
      Array.from({ length: gs.manaPool[color] })
        .map(() => createManaPipHTML(color))
        .join('')
    ).join('');
  }

  const handWrapper = document.getElementById('player-hand-wrapper');
  if (handCards.length === 0) {
    handWrapper.classList.add('hidden');
  } else {
    handWrapper.classList.remove('hidden');
    document.getElementById('player-hand').innerHTML = handCards.map(renderCardHTML).join('');
  }

  const promptEl = document.getElementById('action-prompt');
  if (appState.customStatusNotice) {
    promptEl.innerHTML = `<span class="text-[#e5be6a] font-semibold">${appState.customStatusNotice}</span>`;
  } else if (gs.phase === 'DECLARE_BLOCKERS') {
    promptEl.textContent = 'Click your untapped blocker, then click the attacking creature to assign a block.';
  } else {
    promptEl.textContent = 'Tap lands for mana, cast instants from hand, or click creatures to toggle attacking.';
  }

  const cancelBtn = document.getElementById('cancel-target-btn');
  cancelBtn.classList.toggle('hidden', !appState.castingSpellId);

  const resolveBtn = document.getElementById('resolve-combat-btn');
  resolveBtn.classList.toggle('hidden', Boolean(appState.combatResult));

  const resPanel = document.getElementById('resolution-panel');
  if (!appState.combatResult) {
    resPanel.classList.add('hidden');
  } else {
    const res = appState.combatResult;
    resPanel.classList.remove('hidden');
    resPanel.className = `rounded-xl border-2 p-5 shadow-xl space-y-4 ${
      res.victory
        ? 'bg-[#17261d] border-[#4f8a65]'
        : 'bg-[#291715] border-[#9b2c2c]'
    }`;

    const iconEl = document.getElementById('resolution-icon');
    iconEl.textContent = res.victory ? '✔' : '✖';
    iconEl.className = `w-10 h-10 rounded-lg flex items-center justify-center text-xl font-extrabold ${
      res.victory
        ? 'bg-[#276749]/35 text-[#9bd4b1] border border-[#4f8a65]'
        : 'bg-[#9b2c2c]/35 text-[#eb9b93] border border-[#9b2c2c]'
    }`;

    document.getElementById('resolution-heading').textContent = res.victory
      ? 'Puzzle Solved! Rule Mastered.'
      : 'Combat Failed — Review the Rules Log';
    document.getElementById('resolution-subheading').textContent = puzzle.crReference;

    document.getElementById('next-puzzle-btn').classList.toggle('hidden', !res.victory);

    document.getElementById('combat-log-list').innerHTML = res.logs
      .map(
        (line) => `
        <div class="text-xs font-mono text-[#e5cbb0] flex items-start gap-2">
          <span class="text-[#d9b15f] shrink-0">›</span>
          <span>${line}</span>
        </div>
      `
      )
      .join('');

    document.getElementById('judge-explanation-text').textContent = puzzle.explanation;
  }

  requestAnimationFrame(renderBlockingArrows);
}