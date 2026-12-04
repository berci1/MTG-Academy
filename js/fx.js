function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function spawnFloatingText(targetEl, text, variant = 'damage') {
  if (!targetEl) return;
  const rect = targetEl.getBoundingClientRect();
  const badge = document.createElement('div');
  badge.className = `fx-float-badge fx-${variant}`;
  badge.textContent = text;
  badge.style.left = `${rect.left + rect.width / 2}px`;
  badge.style.top = `${rect.top + rect.height * 0.35}px`;

  document.body.appendChild(badge);
  setTimeout(() => badge.remove(), 1850);
}

export function playBuffEffect(targetCardId, text) {
  const el = document.querySelector(`[data-card-id="${targetCardId}"]`);
  if (el && text) {
    spawnFloatingText(el, text, 'buff');
  }
}

export async function playCombatClash(gameState, events = []) {
  // 1. Lunge all active attackers
  for (const attId of gameState.attackers) {
    const attCard = gameState.cards.find((c) => c.instanceId === attId);
    const el = document.querySelector(`[data-card-id="${attId}"]`);
    if (el && attCard) {
      const cls = attCard.controller === 'player' ? 'anim-lunge-up' : 'anim-lunge-down';
      el.classList.add(cls);
      setTimeout(() => el.classList.remove(cls), 360);
    }
  }

  await wait(240);

  // 2. Creature combat damage & protection prevention
  const creatureEvents = events.filter(
    (ev) => ev.type === 'damage' || ev.type === 'prevented'
  );
  if (creatureEvents.length > 0) {
    for (const ev of creatureEvents) {
      const el = document.querySelector(`[data-card-id="${ev.targetId}"]`);
      if (ev.type === 'damage') {
        spawnFloatingText(el, `-${ev.amount}`, 'damage');
      } else {
        spawnFloatingText(el, 'Prevented', 'prevented');
      }
    }
    await wait(650);
  }

  // 3. Player life / Trample damage
  const lifeEvents = events.filter((ev) => ev.type === 'life');
  if (lifeEvents.length > 0) {
    for (const ev of lifeEvents) {
      const lifeId = ev.controller === 'player' ? 'player-life' : 'opponent-life';
      const el = document.getElementById(lifeId)?.parentElement;
      const label = ev.isTrample ? `Trample -${ev.amount}` : `-${ev.amount}`;
      const variant = ev.isTrample ? 'trample' : 'damage';
      spawnFloatingText(el, label, variant);
    }
    await wait(650);
  }

  // 4. Dissolve creatures that died this step
  const deaths = events.filter((ev) => ev.type === 'death');
  if (deaths.length > 0) {
    for (const ev of deaths) {
      const el = document.querySelector(`[data-card-id="${ev.cardId}"]`);
      if (el) el.classList.add('anim-dissolve');
    }
    await wait(500);
  } else {
    await wait(300);
  }
}