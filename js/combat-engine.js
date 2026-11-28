export const MANA_COLORS = ['W', 'U', 'B', 'R', 'G', 'C'];

export const MANA_STYLES = {
  W: 'bg-[#f8f3e3] text-[#241d14] border-[#b8a579]',
  U: 'bg-[#2b6cb0] text-white border-[#90cdf4]',
  B: 'bg-[#2b262d] text-[#e2d9eb] border-[#7e6c8f]',
  R: 'bg-[#9b2c2c] text-white border-[#feb2b2]',
  G: 'bg-[#276749] text-white border-[#9ae6b4]',
  C: 'bg-[#a0988c] text-[#1c1713] border-[#d6cfc2]'
};

export function getCardStats(card) {
  if (card.basePower === undefined || card.baseToughness === undefined) {
    return null;
  }
  const power = card.basePower + (card.tempPowerMod || 0);
  const toughness = card.baseToughness + (card.tempToughnessMod || 0);
  const isBuffed = (card.tempPowerMod || 0) > 0 || (card.tempToughnessMod || 0) > 0;
  return { power, toughness, isBuffed };
}

export function getAllKeywords(card) {
  const list = [...(card.keywords || []), ...(card.tempKeywords || [])];
  return Array.from(new Set(list));
}

export function canAttackThisTurn(card) {
  if (card.basePower === undefined || card.tapped) return false;
  const kws = getAllKeywords(card);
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

export function canTargetWithSpell(spell, targetCard) {
  if (!spell || !targetCard || targetCard.zone !== 'battlefield' || targetCard.basePower === undefined) {
    return false;
  }
  const targetKws = getAllKeywords(targetCard);
  if (spell.color === 'G' && targetKws.includes('Protection from Green')) return false;
  if (spell.color === 'B' && targetKws.includes('Protection from Black')) return false;
  return true;
}

export function resolveCombatSimulation(puzzle, gameState) {
  const logs = [];
  const cardsMap = {};

  for (const card of gameState.cards) {
    cardsMap[card.instanceId] = JSON.parse(JSON.stringify(card));
  }

  let playerLife = gameState.playerLife;
  let opponentLife = gameState.opponentLife;
  const attackers = [...gameState.attackers];
  let blocks = { ...gameState.blocks };

  // Smart AI blocking on player's attack puzzles
  if (puzzle.aiDefense && attackers.length > 0) {
    blocks = {};
    const usedBlockers = new Set();

    for (const rule of puzzle.aiDefense.autoBlocks || []) {
      const blocker = cardsMap[rule.blockerId];
      if (
        attackers.includes(rule.attackerId) &&
        blocker &&
        blocker.zone === 'battlefield' &&
        !blocker.tapped
      ) {
        blocks[rule.blockerId] = rule.attackerId;
        usedBlockers.add(rule.blockerId);
        logs.push(
          `Opponent blocks ${cardsMap[rule.attackerId].name} with ${blocker.name}.`
        );
      }
    }

    // Fallback: any remaining untapped opponent creature blocks an unblocked attacker
    const availableBlockers = Object.values(cardsMap).filter(
      (c) =>
        c.controller === 'opponent' &&
        c.zone === 'battlefield' &&
        c.basePower !== undefined &&
        !c.tapped &&
        !usedBlockers.has(c.instanceId)
    );

    const unblockedAttackers = attackers.filter(
      (attId) => !Object.values(blocks).includes(attId)
    );

    for (const blocker of availableBlockers) {
      if (unblockedAttackers.length === 0) break;
      const targetAttId = unblockedAttackers.shift();
      blocks[blocker.instanceId] = targetAttId;
      logs.push(
        `Opponent blocks ${cardsMap[targetAttId].name} with ${blocker.name}.`
      );
    }
  }

  if (attackers.length === 0) {
    return {
      victory: false,
      playerLife,
      opponentLife,
      logs: ['No attackers were declared! Click your creature(s) to attack before resolving combat.'],
      cards: Object.values(cardsMap)
    };
  }

  function runDamageStep(stepType) {
    const stepLabel =
      stepType === 'first-strike' ? 'First Strike Combat Damage Step' : 'Regular Combat Damage Step';
    let damageDealtInStep = false;

    for (const attId of attackers) {
      const attacker = cardsMap[attId];
      if (!attacker || attacker.zone !== 'battlefield') continue;

      const attStats = getCardStats(attacker);
      if (!attStats) continue;

      const attKeywords = getAllKeywords(attacker);
      const hasFirst = attKeywords.includes('First Strike');
      const hasDouble = attKeywords.includes('Double Strike');
      const hasTrample = attKeywords.includes('Trample');
      const hasDeathtouch = attKeywords.includes('Deathtouch');

      const dealsDamageThisStep =
        stepType === 'first-strike' ? hasFirst || hasDouble : !hasFirst || hasDouble;

      const survivingBlockerIds = Object.keys(blocks).filter(
        (bId) => blocks[bId] === attId && cardsMap[bId] && cardsMap[bId].zone === 'battlefield'
      );
      const wasBlocked = Object.values(blocks).includes(attId);

      if (dealsDamageThisStep && attStats.power > 0) {
        damageDealtInStep = true;

        if (!wasBlocked) {
          if (attacker.controller === 'player') {
            opponentLife -= attStats.power;
            logs.push(
              `[${stepLabel}] ${attacker.name} is unblocked and deals ${attStats.power} damage to Opponent (Life: ${opponentLife}).`
            );
          } else {
            playerLife -= attStats.power;
            logs.push(
              `[${stepLabel}] ${attacker.name} is unblocked and deals ${attStats.power} damage to You (Life: ${playerLife}).`
            );
          }
        } else if (survivingBlockerIds.length === 0 && wasBlocked) {
          if (hasTrample) {
            if (attacker.controller === 'player') {
              opponentLife -= attStats.power;
              logs.push(
                `[${stepLabel}] All blockers were destroyed! With Trample (CR 702.19d), ${attacker.name} assigns all ${attStats.power} damage to Opponent (Life: ${opponentLife}).`
              );
            } else {
              playerLife -= attStats.power;
              logs.push(
                `[${stepLabel}] All blockers were destroyed! ${attacker.name} tramples over for ${attStats.power} damage to You (Life: ${playerLife}).`
              );
            }
          } else {
            logs.push(
              `[${stepLabel}] ${attacker.name} was blocked and lacks Trample, so 0 damage is dealt to the defending player.`
            );
          }
        } else {
          let remainingPower = attStats.power;

          for (let i = 0; i < survivingBlockerIds.length; i++) {
            const bId = survivingBlockerIds[i];
            const blocker = cardsMap[bId];
            const bStats = getCardStats(blocker);
            if (!bStats) continue;

            const bKeywords = getAllKeywords(blocker);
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
              logs.push(
                `[${stepLabel}] ${attacker.name} assigns ${assignedDamage} lethal damage to ${blocker.name} (${
                  hasDeathtouch ? 'Deathtouch = 1 lethal' : `Toughness ${bStats.toughness}`
                }), which is PREVENTED by Protection (CR 702.16e)!`
              );
            } else {
              blocker.damageMarked = (blocker.damageMarked || 0) + assignedDamage;
              if (hasDeathtouch && assignedDamage > 0) {
                blocker.deathtouched = true;
              }
              logs.push(
                `[${stepLabel}] ${attacker.name} assigns ${assignedDamage} damage to ${blocker.name}${
                  hasDeathtouch ? ' (Deathtouch lethal)' : ''
                }.`
              );
            }
          }

          if (hasTrample && remainingPower > 0) {
            if (attacker.controller === 'player') {
              opponentLife -= remainingPower;
              logs.push(
                `[${stepLabel}] Trample pushes ${remainingPower} excess damage through to Opponent (Life: ${opponentLife})!`
              );
            } else {
              playerLife -= remainingPower;
              logs.push(
                `[${stepLabel}] Trample pushes ${remainingPower} excess damage through to You (Life: ${playerLife})!`
              );
            }
          }
        }
      }

      for (const bId of survivingBlockerIds) {
        const blocker = cardsMap[bId];
        const bStats = getCardStats(blocker);
        if (!bStats) continue;

        const bKeywords = getAllKeywords(blocker);
        const bFirst = bKeywords.includes('First Strike');
        const bDouble = bKeywords.includes('Double Strike');
        const bDeathtouch = bKeywords.includes('Deathtouch');

        const blockerDealsNow =
          stepType === 'first-strike' ? bFirst || bDouble : !bFirst || bDouble;

        if (blockerDealsNow && bStats.power > 0) {
          damageDealtInStep = true;
          attacker.damageMarked = (attacker.damageMarked || 0) + bStats.power;
          if (bDeathtouch) {
            attacker.deathtouched = true;
          }
          logs.push(
            `[${stepLabel}] ${blocker.name} deals ${bStats.power} damage to ${attacker.name}.`
          );
        }
      }
    }

    if (damageDealtInStep) {
      for (const card of Object.values(cardsMap)) {
        if (card.zone !== 'battlefield') continue;
        const stats = getCardStats(card);
        if (!stats) continue;

        const keywords = getAllKeywords(card);
        const isIndestructible = keywords.includes('Indestructible');
        const hasLethal = card.damageMarked >= stats.toughness || Boolean(card.deathtouched);

        if (hasLethal && !isIndestructible) {
          card.zone = 'graveyard';
          logs.push(`State-Based Action: ${card.name} takes lethal damage and is destroyed.`);
        } else if (hasLethal && isIndestructible) {
          logs.push(
            `State-Based Action: ${card.name} has ${card.damageMarked} damage marked, but survives due to Indestructible!`
          );
        }
      }
    }
  }

  const hasAnyFirstOrDoubleStrike = Object.values(cardsMap).some((card) => {
    if (card.zone !== 'battlefield') return false;
    const kws = getAllKeywords(card);
    return kws.includes('First Strike') || kws.includes('Double Strike');
  });

  if (hasAnyFirstOrDoubleStrike) {
    runDamageStep('first-strike');
  }
  runDamageStep('regular');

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
  }

  return {
    victory,
    playerLife,
    opponentLife,
    logs,
    cards: Object.values(cardsMap)
  };
}