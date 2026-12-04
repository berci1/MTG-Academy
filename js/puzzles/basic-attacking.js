export const BASIC_ATTACKING_PUZZLES = [
  {
    id: 'attack-beginner',
    moduleId: 'basic-attacking',
    difficulty: 'Beginner',
    title: 'Open Battlefield',
    crReference: 'CR 508.1 — Declaring Attackers',
    objective: 'Attack with Grizzly Bears (2/2) to deal 2 lethal damage to your opponent.',
    summary: 'Your opponent is at 2 life with no creatures to block. Click Grizzly Bears to declare it as an attacker, then advance through combat.',
    winCondition: 'kill-opponent',
    initialState: {
      phase: 'DECLARE_ATTACKERS',
      phaseLabel: 'Declare Attackers',
      playerLife: 10,
      opponentLife: 2,
      manaPool: { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 },
      cards: [
        {
          instanceId: 'ply-bears-1',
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
        }
      ],
      attackers: [],
      blocks: {}
    },
    aiDefense: { autoBlocks: [] },
    hints: [
      'Click Grizzly Bears to tap it and declare it as an attacker.',
      'Click Confirm Attackers, then Combat Damage to deal 2 unblocked damage.'
    ],
    explanation: 'Under CR 508.1, attacking creatures tap when declared. Because your opponent has no blockers, Grizzly Bears deals its full 2 power directly to your opponent.'
  },
  {
    id: 'attack-intermediate',
    moduleId: 'basic-attacking',
    difficulty: 'Intermediate',
    title: 'Going Wide',
    crReference: 'CR 509.1a — One Blocker Per Creature',
    objective: 'Attack with BOTH Grizzly Bears and Silvercoat Lion so one gets through for 2 lethal damage.',
    summary: 'Your opponent is at 2 life and controls a single 2/2 Runeclaw Bear. A creature can only block one attacker—attack with both of your creatures to push lethal!',
    winCondition: 'kill-opponent',
    initialState: {
      phase: 'DECLARE_ATTACKERS',
      phaseLabel: 'Declare Attackers',
      playerLife: 10,
      opponentLife: 2,
      manaPool: { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 },
      cards: [
        {
          instanceId: 'opp-bear-wide',
          name: 'Runeclaw Bear',
          manaCost: ['1', 'G'],
          color: 'G',
          typeLine: 'Creature — Bear',
          rulesText: 'No abilities.',
          controller: 'opponent',
          zone: 'battlefield',
          basePower: 2,
          baseToughness: 2,
          damageMarked: 0,
          tapped: false,
          summoningSickness: false,
          keywords: []
        },
        {
          instanceId: 'ply-bears-wide',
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
          instanceId: 'ply-lion-wide',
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
      attackers: [],
      blocks: {}
    },
    aiDefense: {
      autoBlocks: [{ blockerId: 'opp-bear-wide', attackerId: 'ply-bears-wide' }]
    },
    hints: [
      'Click both Grizzly Bears and Silvercoat Lion to declare both as attackers.',
      'Runeclaw Bear can only block one attacker, leaving the other unblocked for 2 exact lethal.'
    ],
    explanation: 'Unless an ability says otherwise, each blocking creature can only block one attacking creature (CR 509.1a). Attacking with two creatures guarantees one gets past a single blocker.'
  },
  {
    id: 'attack-advanced',
    moduleId: 'basic-attacking',
    difficulty: 'Advanced',
    title: 'Summoning Sickness & Haste',
    crReference: 'CR 302.6 & CR 702.10b — Summoning Sickness vs. Haste',
    objective: 'Attack with Goblin Guide (2/2 Haste) to deal 2 lethal damage.',
    summary: 'Both of your creatures entered the battlefield this turn. Runeclaw Bear has summoning sickness and cannot attack, but Goblin Guide has Haste!',
    winCondition: 'kill-opponent',
    initialState: {
      phase: 'DECLARE_ATTACKERS',
      phaseLabel: 'Declare Attackers',
      playerLife: 10,
      opponentLife: 2,
      manaPool: { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 },
      cards: [
        {
          instanceId: 'ply-sick-bear',
          name: 'Runeclaw Bear',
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
          summoningSickness: true,
          keywords: []
        },
        {
          instanceId: 'ply-haste-guide',
          name: 'Goblin Guide',
          manaCost: ['R'],
          color: 'R',
          typeLine: 'Creature — Goblin Scout',
          rulesText: 'Haste',
          controller: 'player',
          zone: 'battlefield',
          basePower: 2,
          baseToughness: 2,
          damageMarked: 0,
          tapped: false,
          summoningSickness: true,
          keywords: ['Haste']
        }
      ],
      attackers: [],
      blocks: {}
    },
    aiDefense: { autoBlocks: [] },
    hints: [
      'Runeclaw Bear has Summoning Sickness and cannot attack the turn it enters.',
      'Click Goblin Guide—Haste lets it ignore summoning sickness and attack immediately!'
    ],
    explanation: 'A creature cannot attack unless you have controlled it continuously since the beginning of your most recent turn (CR 302.6). Haste (CR 702.10b) overrides summoning sickness.'
  }
];