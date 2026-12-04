export const MANA_COLORS = ['W', 'U', 'B', 'R', 'G', 'C'];

export const MANA_STYLES = {
  W: 'bg-[#f8f3e3] text-[#241d14] border-[#b8a579]',
  U: 'bg-[#2b6cb0] text-white border-[#90cdf4]',
  B: 'bg-[#2b262d] text-[#e2d9eb] border-[#7e6c8f]',
  R: 'bg-[#9b2c2c] text-white border-[#feb2b2]',
  G: 'bg-[#276749] text-white border-[#9ae6b4]',
  C: 'bg-[#a0988c] text-[#1c1713] border-[#d6cfc2]'
};

export function isAuraCard(card) {
  return Boolean(card && card.typeLine && card.typeLine.includes('Aura'));
}

export function isInstantCard(card) {
  return Boolean(card && card.typeLine && card.typeLine.includes('Instant'));
}

export function getAttachedAuras(card, allCards = []) {
  return allCards.filter(
    (c) => c.zone === 'battlefield' && c.attachedTo === card.instanceId
  );
}

export function getCardStats(card, allCards = []) {
  if (card.basePower === undefined || card.baseToughness === undefined) {
    return null;
  }

  const auras = getAttachedAuras(card, allCards);
  let auraPower = 0;
  let auraToughness = 0;

  for (const aura of auras) {
    if (aura.effect) {
      auraPower += aura.effect.powerMod || 0;
      auraToughness += aura.effect.toughnessMod || 0;
    }
  }

  const totalPowerMod = (card.tempPowerMod || 0) + auraPower;
  const totalToughnessMod = (card.tempToughnessMod || 0) + auraToughness;
  const power = card.basePower + totalPowerMod;
  const toughness = card.baseToughness + totalToughnessMod;
  const isBuffed = totalPowerMod > 0 || totalToughnessMod > 0;

  return { power, toughness, isBuffed };
}

export function getAllKeywords(card, allCards = []) {
  const list = [...(card.keywords || []), ...(card.tempKeywords || [])];
  const auras = getAttachedAuras(card, allCards);

  for (const aura of auras) {
    if (aura.effect && aura.effect.addKeyword) {
      list.push(aura.effect.addKeyword);
    }
  }

  return Array.from(new Set(list));
}

export function canAttackThisTurn(card, allCards = []) {
  if (card.basePower === undefined || card.tapped) return false;
  const kws = getAllKeywords(card, allCards);
  if (kws.includes('Defender')) return false;
  if (card.summoningSickness && !kws.includes('Haste')) return false;
  return true;
}

export function canPayManaCost(manaCost, pool) {
  if (!manaCost || manaCost.length === 0) return true;
  const tempPool = { ...pool };
  let genericNeeded = 0;

  for (const pip of manaCost) {
    if (MANA_COLORS.includes(pip)) {
      if (tempPool[pip] > 0) {
        tempPool[pip] -= 1;
      } else {
        return false;
      }
    } else {
      genericNeeded += parseInt(pip, 10) || 0;
    }
  }

  const remaining = Object.values(tempPool).reduce((a, b) => a + b, 0);
  return remaining >= genericNeeded;
}

export function deductManaCost(manaCost, pool) {
  const nextPool = { ...pool };
  let genericNeeded = 0;

  for (const pip of manaCost) {
    if (MANA_COLORS.includes(pip)) {
      nextPool[pip] -= 1;
    } else {
      genericNeeded += parseInt(pip, 10) || 0;
    }
  }

  for (const color of MANA_COLORS) {
    while (genericNeeded > 0 && nextPool[color] > 0) {
      nextPool[color] -= 1;
      genericNeeded -= 1;
    }
  }

  return nextPool;
}

export function canTargetWithSpell(spell, targetCard, allCards = []) {
  if (!spell || !targetCard || targetCard.zone !== 'battlefield' || targetCard.basePower === undefined) {
    return false;
  }
  const targetKws = getAllKeywords(targetCard, allCards);
  if (spell.color === 'G' && targetKws.includes('Protection from Green')) return false;
  if (spell.color === 'B' && targetKws.includes('Protection from Black')) return false;
  return true;
}

export function canCastSpellNow(spell, gameState) {
  if (!spell || !spell.isSpell || spell.zone !== 'hand') return false;
  if (!canPayManaCost(spell.manaCost, gameState.manaPool)) return false;

  if (isInstantCard(spell)) {
    return gameState.phase !== 'COMBAT_DAMAGE';
  }

  return gameState.phase === 'MAIN_1' && gameState.stack.length === 0;
}

function formatBuffLabel(effect) {
  if (!effect) return '';
  const parts = [];
  if (effect.powerMod || effect.toughnessMod) {
    parts.push(`+${effect.powerMod || 0}/+${effect.toughnessMod || 0}`);
  }
  if (effect.addKeyword) parts.push(effect.addKeyword);
  if (effect.damage) parts.push(`-${effect.damage}`);
  return parts.join(' ');
}

export function resolveTopOfStack(gameState) {
  if (!gameState.stack || gameState.stack.length === 0) {
    return { message: 'The stack is empty.', fx: null };
  }

  const item = gameState.stack.pop();
  const spell = gameState.cards.find((c) => c.instanceId === item.spellId);
  const target = gameState.cards.find((c) => c.instanceId === item.targetId);

  if (!spell) return { message: 'Spell no longer exists.', fx: null };

  if (!target || !canTargetWithSpell(spell, target, gameState.cards)) {
    spell.zone = 'graveyard';
    const msg = `${spell.name} fizzled because its target is no longer legal.`;
    gameState.combatLogs.push(msg);
    return { message: msg, fx: null };
  }

  const buffLabel = formatBuffLabel(spell.effect);

  if (isAuraCard(spell)) {
    spell.zone = 'battlefield';
    spell.attachedTo = target.instanceId;
    const msg = `${spell.name} resolved and attached to ${target.name}.`;
    gameState.combatLogs.push(msg);
    return { message: msg, fx: { targetId: target.instanceId, text: buffLabel } };
  }

  spell.zone = 'graveyard';
  if (spell.effect) {
    if (spell.effect.powerMod) {
      target.tempPowerMod = (target.tempPowerMod || 0) + spell.effect.powerMod;
    }
    if (spell.effect.toughnessMod) {
      target.tempToughnessMod = (target.tempToughnessMod || 0) + spell.effect.toughnessMod;
    }
    if (spell.effect.addKeyword) {
      target.tempKeywords = [...(target.tempKeywords || []), spell.effect.addKeyword];
    }
    if (spell.effect.damage) {
      target.damageMarked = (target.damageMarked || 0) + spell.effect.damage;
      runStateBasedActions(gameState);
    }
  }

  const msg = `${spell.name} resolved targeting ${target.name}.`;
  gameState.combatLogs.push(msg);
  return { message: msg, fx: { targetId: target.instanceId, text: buffLabel } };
}

export function assignAiBlockers(puzzle, gameState) {
  if (!puzzle.aiDefense || gameState.attackers.length === 0) return;

  const cardsMap = Object.fromEntries(gameState.cards.map((c) => [c.instanceId, c]));
  gameState.blocks = {};
  const usedBlockers = new Set();

  for (const rule of puzzle.aiDefense.autoBlocks || []) {
    const blocker = cardsMap[rule.blockerId];
    if (
      gameState.attackers.includes(rule.attackerId) &&
      blocker &&
      blocker.zone === 'battlefield' &&
      !blocker.tapped &&
      !getAllKeywords(blocker, gameState.cards).includes('Cannot Block')
    ) {
      gameState.blocks[rule.blockerId] = rule.attackerId;
      usedBlockers.add(rule.blockerId);
      gameState.combatLogs.push(
        `Opponent blocks ${cardsMap[rule.attackerId].name} with ${blocker.name}.`
      );
    }
  }

  const availableBlockers = gameState.cards.filter(
    (c) =>
      c.controller === 'opponent' &&
      c.zone === 'battlefield' &&
      c.basePower !== undefined &&
      !c.tapped &&
      !usedBlockers.has(c.instanceId) &&
      !getAllKeywords(c, gameState.cards).includes('Cannot Block')
  );

  const unblockedAttackers = gameState.attackers.filter(
    (attId) => !Object.values(gameState.blocks).includes(attId)
  );

  for (const blocker of availableBlockers) {
    if (unblockedAttackers.length === 0) break;
    const targetAttId = unblockedAttackers.shift();
    gameState.blocks[blocker.instanceId] = targetAttId;
    gameState.combatLogs.push(
      `Opponent blocks ${cardsMap[targetAttId].name} with ${blocker.name}.`
    );
  }
}

export function combatHasFirstOrDoubleStrike(gameState) {
  const combatIds = new Set([
    ...gameState.attackers,
    ...Object.keys(gameState.blocks || {})
  ]);

  return gameState.cards.some((card) => {
    if (card.zone !== 'battlefield' || !combatIds.has(card.instanceId)) return false;
    const kws = getAllKeywords(card, gameState.cards);
    return kws.includes('First Strike') || kws.includes('Double Strike');
  });
}

export function runStateBasedActions(gameState, events = []) {
  const cardsMap = Object.fromEntries(gameState.cards.map((c) => [c.instanceId, c]));

  for (const card of gameState.cards) {
    if (card.zone !== 'battlefield') continue;
    const stats = getCardStats(card, gameState.cards);
    if (!stats) continue;

    const keywords = getAllKeywords(card, gameState.cards);
    const isIndestructible = keywords.includes('Indestructible');
    const hasLethal = card.damageMarked >= stats.toughness || Boolean(card.deathtouched);

    if (hasLethal && !isIndestructible) {
      card.zone = 'graveyard';
      events.push({ type: 'death', cardId: card.instanceId });
      gameState.combatLogs.push(
        `State-Based Action: ${card.name} takes lethal damage and is destroyed.`
      );
    } else if (hasLethal && isIndestructible) {
      gameState.combatLogs.push(
        `State-Based Action: ${card.name} has ${card.damageMarked} damage marked, but survives due to Indestructible!`
      );
    }
  }

  for (const card of gameState.cards) {
    if (card.zone === 'battlefield' && isAuraCard(card)) {
      const host = cardsMap[card.attachedTo];
      if (!host || host.zone !== 'battlefield') {
        card.zone = 'graveyard';
        card.attachedTo = null;
        gameState.combatLogs.push(
          `State-Based Action: ${card.name} is unattached and put into the graveyard.`
        );
      }
    }
  }
}

export function executeDamageStep(gameState, stepType) {
  const events = [];
  const stepLabel =
    stepType === 'first-strike' ? 'First Strike Combat Damage Step' : 'Regular Combat Damage Step';
  const cardsMap = Object.fromEntries(gameState.cards.map((c) => [c.instanceId, c]));
  let damageDealtInStep = false;

  for (const attId of gameState.attackers) {
    const attacker = cardsMap[attId];
    if (!attacker || attacker.zone !== 'battlefield') continue;

    const attStats = getCardStats(attacker, gameState.cards);
    if (!attStats) continue;

    const attKeywords = getAllKeywords(attacker, gameState.cards);
    const hasFirst = attKeywords.includes('First Strike');
    const hasDouble = attKeywords.includes('Double Strike');
    const hasTrample = attKeywords.includes('Trample');
    const hasDeathtouch = attKeywords.includes('Deathtouch');

    const dealsDamageThisStep =
      stepType === 'first-strike' ? hasFirst || hasDouble : !hasFirst || hasDouble;

    const survivingBlockerIds = Object.keys(gameState.blocks).filter(
      (bId) =>
        gameState.blocks[bId] === attId &&
        cardsMap[bId] &&
        cardsMap[bId].zone === 'battlefield'
    );
    const wasBlocked = Object.values(gameState.blocks).includes(attId);

    if (dealsDamageThisStep && attStats.power > 0) {
      damageDealtInStep = true;

      if (!wasBlocked) {
        if (attacker.controller === 'player') {
          gameState.opponentLife -= attStats.power;
          events.push({ type: 'life', controller: 'opponent', amount: attStats.power });
          gameState.combatLogs.push(
            `[${stepLabel}] ${attacker.name} is unblocked and deals ${attStats.power} damage to Opponent (Life: ${gameState.opponentLife}).`
          );
        } else {
          gameState.playerLife -= attStats.power;
          events.push({ type: 'life', controller: 'player', amount: attStats.power });
          gameState.combatLogs.push(
            `[${stepLabel}] ${attacker.name} is unblocked and deals ${attStats.power} damage to You (Life: ${gameState.playerLife}).`
          );
        }
      } else if (survivingBlockerIds.length === 0 && wasBlocked) {
        if (hasTrample) {
          if (attacker.controller === 'player') {
            gameState.opponentLife -= attStats.power;
            events.push({ type: 'life', controller: 'opponent', amount: attStats.power, isTrample: true });
            gameState.combatLogs.push(
              `[${stepLabel}] All blockers were destroyed! With Trample (CR 702.19d), ${attacker.name} assigns all ${attStats.power} damage to Opponent (Life: ${gameState.opponentLife}).`
            );
          } else {
            gameState.playerLife -= attStats.power;
            events.push({ type: 'life', controller: 'player', amount: attStats.power, isTrample: true });
            gameState.combatLogs.push(
              `[${stepLabel}] All blockers were destroyed! ${attacker.name} tramples over for ${attStats.power} damage to You (Life: ${gameState.playerLife}).`
            );
          }
        } else {
          gameState.combatLogs.push(
            `[${stepLabel}] ${attacker.name} was blocked and lacks Trample, so 0 damage is dealt to the defending player.`
          );
        }
      } else {
        let remainingPower = attStats.power;

        for (let i = 0; i < survivingBlockerIds.length; i++) {
          const bId = survivingBlockerIds[i];
          const blocker = cardsMap[bId];
          const bStats = getCardStats(blocker, gameState.cards);
          if (!bStats) continue;

          const bKeywords = getAllKeywords(blocker, gameState.cards);
          const existingDamage = blocker.damageMarked || 0;
          const lethalNeeded = hasDeathtouch
            ? existingDamage >= 1
              ? 0
              : 1
            : Math.max(0, bStats.toughness - existingDamage);

          const isLastBlocker = i === survivingBlockerIds.length - 1;
          const assignedDamage = hasTrample
            ? Math.min(remainingPower, lethalNeeded)
            : isLastBlocker
            ? remainingPower
            : Math.min(remainingPower, lethalNeeded);

          remainingPower -= assignedDamage;

          const isProtected =
            (attacker.color === 'G' && bKeywords.includes('Protection from Green')) ||
            (attacker.color === 'B' && bKeywords.includes('Protection from Black'));

          if (isProtected) {
            events.push({ type: 'prevented', targetId: blocker.instanceId });
            gameState.combatLogs.push(
              `[${stepLabel}] ${attacker.name} assigns ${assignedDamage} lethal damage to ${blocker.name} (${
                hasDeathtouch ? 'Deathtouch = 1 lethal' : `Toughness ${bStats.toughness}`
              }), which is PREVENTED by Protection (CR 702.16e)!`
            );
          } else {
            blocker.damageMarked = (blocker.damageMarked || 0) + assignedDamage;
            if (assignedDamage > 0) {
              events.push({ type: 'damage', targetId: blocker.instanceId, amount: assignedDamage });
            }
            if (hasDeathtouch && assignedDamage > 0) {
              blocker.deathtouched = true;
            }
            gameState.combatLogs.push(
              `[${stepLabel}] ${attacker.name} assigns ${assignedDamage} damage to ${blocker.name}${
                hasDeathtouch ? ' (Deathtouch lethal)' : ''
              }.`
            );
          }
        }

        if (hasTrample && remainingPower > 0) {
          if (attacker.controller === 'player') {
            gameState.opponentLife -= remainingPower;
            events.push({ type: 'life', controller: 'opponent', amount: remainingPower, isTrample: true });
            gameState.combatLogs.push(
              `[${stepLabel}] Trample pushes ${remainingPower} excess damage through to Opponent (Life: ${gameState.opponentLife})!`
            );
          } else {
            gameState.playerLife -= remainingPower;
            events.push({ type: 'life', controller: 'player', amount: remainingPower, isTrample: true });
            gameState.combatLogs.push(
              `[${stepLabel}] Trample pushes ${remainingPower} excess damage through to You (Life: ${gameState.playerLife})!`
            );
          }
        }
      }
    }

    for (const bId of survivingBlockerIds) {
      const blocker = cardsMap[bId];
      const bStats = getCardStats(blocker, gameState.cards);
      if (!bStats) continue;

      const bKeywords = getAllKeywords(blocker, gameState.cards);
      const bFirst = bKeywords.includes('First Strike');
      const bDouble = bKeywords.includes('Double Strike');
      const bDeathtouch = bKeywords.includes('Deathtouch');

      const blockerDealsNow =
        stepType === 'first-strike' ? bFirst || bDouble : !bFirst || bDouble;

      if (blockerDealsNow && bStats.power > 0) {
        damageDealtInStep = true;
        attacker.damageMarked = (attacker.damageMarked || 0) + bStats.power;
        events.push({ type: 'damage', targetId: attacker.instanceId, amount: bStats.power });
        if (bDeathtouch) {
          attacker.deathtouched = true;
        }
        gameState.combatLogs.push(
          `[${stepLabel}] ${blocker.name} deals ${bStats.power} damage to ${attacker.name}.`
        );
      }
    }
  }

  if (damageDealtInStep) {
    runStateBasedActions(gameState, events);
  }

  return events;
}

export function evaluatePuzzleResult(puzzle, gameState) {
  const cardsMap = Object.fromEntries(gameState.cards.map((c) => [c.instanceId, c]));
  const logs = [...gameState.combatLogs];
  const { playerLife, opponentLife, blocks } = gameState;

  let victory = false;
  if (puzzle.winCondition === 'kill-opponent') {
    victory = opponentLife <= 0;
    if (!victory) {
      logs.push(`Result: Opponent survived at ${opponentLife} life. Check the combat math and try again!`);
    }
  } else if (puzzle.winCondition === 'first-strike-clean-sweep') {
    const knightAlive = cardsMap['ply-fencer'] && cardsMap['ply-fencer'].zone === 'battlefield';
    const bearsAlive = cardsMap['ply-squire'] && cardsMap['ply-squire'].zone === 'battlefield';
    victory = opponentLife <= 0 && knightAlive && bearsAlive;
    if (!victory) {
      logs.push(
        'Result: Either Opponent survived or one of your creatures died. Buff Youthful Knight with Giant Growth and attack with both!'
      );
    }
  } else if (puzzle.winCondition === 'exact-monstrosaur-block') {
    const blockedByLion = blocks['ply-lion'] === 'opp-monstrosaur';
    const blockedByWolf = blocks['ply-watchwolf'] === 'opp-monstrosaur';
    const blockedByElves = blocks['ply-elves'] === 'opp-monstrosaur';
    const elvesAlive = cardsMap['ply-elves'] && cardsMap['ply-elves'].zone === 'battlefield';
    victory = playerLife === 2 && blockedByLion && blockedByWolf && !blockedByElves && elvesAlive;
    if (!victory) {
      logs.push(
        'Result: Block Charging Monstrosaur (5/5) with Watchwolf (3/3) and Silvercoat Lion (2/2) only so you take 0 damage and keep Llanowar Elves alive.'
      );
    }
  } else if (puzzle.winCondition === 'survive-combat') {
    const knight = cardsMap['ply-knight-fs'];
    const berserker = cardsMap['opp-berserker'];
    const onlyKnightBlocked =
      Object.keys(blocks).length === 1 && blocks['ply-knight-fs'] === 'opp-berserker';
    victory =
      onlyKnightBlocked &&
      playerLife === 2 &&
      knight &&
      knight.zone === 'battlefield' &&
      berserker &&
      berserker.zone === 'graveyard';
    if (!victory) {
      logs.push('Result: Block Goblin Guide with Youthful Knight alone so you take 0 damage and your knight survives.');
    }
  } else if (puzzle.winCondition === 'trade-with-5-5') {
    const wurm = cardsMap['opp-wurm-55'];
    victory = wurm && wurm.zone === 'graveyard';
    if (!victory) {
      logs.push('Result: Craw Wurm is still alive. Attack with Typhoid Rats!');
    }
  } else if (puzzle.winCondition === 'defend-favorable') {
    const giantAlive = cardsMap['ply-giant-def'] && cardsMap['ply-giant-def'].zone === 'battlefield';
    const elvesAlive = cardsMap['ply-elves-def'] && cardsMap['ply-elves-def'].zone === 'battlefield';
    const pikerDead = cardsMap['opp-piker'] && cardsMap['opp-piker'].zone === 'graveyard';
    victory = playerLife === 2 && giantAlive && elvesAlive && pikerDead;
    if (!victory) {
      logs.push('Result: Block Goblin Piker with Hill Giant so you take 0 damage and keep all your creatures alive.');
    }
  } else if (puzzle.winCondition === 'defend-gang-block') {
    const giantDead = cardsMap['opp-giant-gang'] && cardsMap['opp-giant-gang'].zone === 'graveyard';
    victory = playerLife === 3 && giantDead;
    if (!victory) {
      logs.push('Result: Double-block Hill Giant with BOTH Grizzly Bears and Silvercoat Lion to destroy it.');
    }
  } else if (puzzle.winCondition === 'defend-chump') {
    const giantAlive = cardsMap['ply-giant-chump'] && cardsMap['ply-giant-chump'].zone === 'battlefield';
    victory = playerLife === 4 && giantAlive;
    if (!victory) {
      logs.push('Result: Block Craw Wurm with Llanowar Elves alone to take 0 damage and save Hill Giant.');
    }
  } else if (puzzle.winCondition === 'spell-win-combat') {
    const bearAlive = cardsMap['ply-bears-inst'] && cardsMap['ply-bears-inst'].zone === 'battlefield';
    const giantDead = cardsMap['opp-giant-inst'] && cardsMap['opp-giant-inst'].zone === 'graveyard';
    victory = bearAlive && giantDead;
    if (!victory) {
      logs.push('Result: Attack with Grizzly Bears and cast Giant Growth on it so it destroys Hill Giant and survives.');
    }
  }

  return {
    victory,
    playerLife,
    opponentLife,
    logs
  };
}