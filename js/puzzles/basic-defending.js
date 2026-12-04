export const BASIC_DEFENDING_PUZZLES = [
  {
    id: 'defend-beginner',
    moduleId: 'basic-defending',
    difficulty: 'Beginner',
    title: 'Favorable Block',
    crReference: 'CR 509.1 — Assigning Blockers',
    objective: 'Block Goblin Piker (2/1) with Hill Giant (3/3) so you take 0 damage and lose no creatures.',
    summary: 'You are at 2 life and your opponent attacks with a 2/1 Goblin Piker. Block with the creature large enough to survive the 2 damage.',
    winCondition: 'defend-favorable',
    initialState: {
      phase: 'DECLARE_BLOCKERS',
      phaseLabel: 'Declare Blockers',
      playerLife: 2,
      opponentLife: 10,
      manaPool: { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 },
      cards: [
        {
          instanceId: 'opp-piker',
          name: 'Goblin Piker',
          manaCost: ['1', 'R'],
          color: 'R',
          typeLine: 'Creature — Goblin Warrior',
          rulesText: 'No abilities.',
          controller: 'opponent',
          zone: 'battlefield',
          basePower: 2,
          baseToughness: 1,
          damageMarked: 0,
          tapped: true,
          summoningSickness: false,
          keywords: []
        },
        {
          instanceId: 'ply-giant-def',
          name: 'Hill Giant',
          manaCost: ['3', 'R'],
          color: 'R',
          typeLine: 'Creature — Giant',
          rulesText: 'No abilities.',
          controller: 'player',
          zone: 'battlefield',
          basePower: 3,
          baseToughness: 3,
          damageMarked: 0,
          tapped: false,
          summoningSickness: false,
          keywords: []
        },
        {
          instanceId: 'ply-elves-def',
          name: 'Llanowar Elves',
          manaCost: ['G'],
          color: 'G',
          typeLine: 'Creature — Elf Druid',
          rulesText: '{T}: Add {G}.',
          controller: 'player',
          zone: 'battlefield',
          basePower: 1,
          baseToughness: 1,
          damageMarked: 0,
          tapped: false,
          summoningSickness: false,
          keywords: []
        }
      ],
      attackers: ['opp-piker'],
      blocks: {}
    },
    hints: [
      'Click Hill Giant, then click the attacking Goblin Piker to assign a block.',
      'Hill Giant (3/3) deals 3 lethal damage to Goblin Piker (2/1) and survives with 2 damage marked.'
    ],
    explanation: 'Blocking a 2/1 with a 3/3 destroys the attacker while your blocker survives—this is called a favorable block.'
  },
  {
    id: 'defend-intermediate',
    moduleId: 'basic-defending',
    difficulty: 'Intermediate',
    title: 'Gang Blocking',
    crReference: 'CR 509.1a — Multi-Blocking',
    objective: 'Double-block Hill Giant (3/3) with BOTH Grizzly Bears and Silvercoat Lion to destroy it.',
    summary: 'Your opponent attacks with a 3/3 Hill Giant while you are at 3 life. Neither of your 2/2 creatures can kill it alone—block with both!',
    winCondition: 'defend-gang-block',
    initialState: {
      phase: 'DECLARE_BLOCKERS',
      phaseLabel: 'Declare Blockers',
      playerLife: 3,
      opponentLife: 10,
      manaPool: { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 },
      cards: [
        {
          instanceId: 'opp-giant-gang',
          name: 'Hill Giant',
          manaCost: ['3', 'R'],
          color: 'R',
          typeLine: 'Creature — Giant',
          rulesText: 'No abilities.',
          controller: 'opponent',
          zone: 'battlefield',
          basePower: 3,
          baseToughness: 3,
          damageMarked: 0,
          tapped: true,
          summoningSickness: false,
          keywords: []
        },
        {
          instanceId: 'ply-bears-gang',
          name: 'Grizzly Bears',
          manaCost: ['1', 'G'],
          color: 'G',
          typeLine: 'Creature — Bear',
          rulesText: 'No abilities.',
          controller: 'player',
          zone: 'battlefield',
          basePower: 2,
          baseToughness: 2,
          damageMarked: 0,
          tapped: false,
          summoningSickness: false,
          keywords: []
        },
        {
          instanceId: 'ply-lion-gang',
          name: 'Silvercoat Lion',
          manaCost: ['1', 'W'],
          color: 'W',
          typeLine: 'Creature — Cat',
          rulesText: 'No abilities.',
          controller: 'player',
          zone: 'battlefield',
          basePower: 2,
          baseToughness: 2,
          damageMarked: 0,
          tapped: false,
          summoningSickness: false,
          keywords: []
        }
      ],
      attackers: ['opp-giant-gang'],
      blocks: {}
    },
    hints: [
      'Click Grizzly Bears, then click Hill Giant. Next, click Silvercoat Lion, then click Hill Giant.',
      'Together your two 2/2 creatures deal 4 total damage—enough to destroy the 3/3 Hill Giant!'
    ],
    explanation: 'Multiple creatures can block a single attacker (CR 509.1a). Your two 2/2 blockers combine for 4 combat damage to destroy the 3/3 Hill Giant, while Hill Giant only has 3 power—so one of your blockers even survives!'
  },
  {
    id: 'defend-advanced',
    moduleId: 'basic-defending',
    difficulty: 'Advanced',
    title: 'Chump Blocking',
    crReference: 'CR 510.1c — Blocked Attackers Deal 0 to Players',
    objective: 'Block Craw Wurm (6/4) with Llanowar Elves alone so you take 0 damage and save Hill Giant.',
    summary: 'You are at 4 life and a 6/4 Craw Wurm is attacking. Craw Wurm does NOT have Trample—sacrifice your smallest creature to absorb all 6 damage and keep Hill Giant alive!',
    winCondition: 'defend-chump',
    initialState: {
      phase: 'DECLARE_BLOCKERS',
      phaseLabel: 'Declare Blockers',
      playerLife: 4,
      opponentLife: 10,
      manaPool: { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 },
      cards: [
        {
          instanceId: 'opp-wurm-chump',
          name: 'Craw Wurm',
          manaCost: ['4', 'G', 'G'],
          color: 'G',
          typeLine: 'Creature — Wurm',
          rulesText: 'No abilities.',
          controller: 'opponent',
          zone: 'battlefield',
          basePower: 6,
          baseToughness: 4,
          damageMarked: 0,
          tapped: true,
          summoningSickness: false,
          keywords: []
        },
        {
          instanceId: 'ply-elves-chump',
          name: 'Llanowar Elves',
          manaCost: ['G'],
          color: 'G',
          typeLine: 'Creature — Elf Druid',
          rulesText: '{T}: Add {G}.',
          controller: 'player',
          zone: 'battlefield',
          basePower: 1,
          baseToughness: 1,
          damageMarked: 0,
          tapped: false,
          summoningSickness: false,
          keywords: []
        },
        {
          instanceId: 'ply-giant-chump',
          name: 'Hill Giant',
          manaCost: ['3', 'R'],
          color: 'R',
          typeLine: 'Creature — Giant',
          rulesText: 'No abilities.',
          controller: 'player',
          zone: 'battlefield',
          basePower: 3,
          baseToughness: 3,
          damageMarked: 0,
          tapped: false,
          summoningSickness: false,
          keywords: []
        }
      ],
      attackers: ['opp-wurm-chump'],
      blocks: {}
    },
    hints: [
      'Click Llanowar Elves, then click Craw Wurm to block.',
      'Because Craw Wurm lacks Trample, even a 1/1 blocker stops all 6 damage from reaching you—saving your 3/3 Hill Giant.'
    ],
    explanation: 'A blocked creature without Trample assigns all of its combat damage to its blocker(s) and deals 0 damage to the defending player (CR 510.1c). Chump blocking with a 1/1 saves both your life total and your 3/3.'
  }
];