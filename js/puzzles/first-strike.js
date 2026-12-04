export const FIRST_STRIKE_PUZZLES = [
  {
    id: 'first-strike-beginner',
    moduleId: 'first-strike',
    difficulty: 'Beginner',
    title: 'Strike Before They Swing',
    crReference: 'CR 702.7b — First Strike Combat Damage Step',
    objective: 'Block Goblin Guide (2/2) with Youthful Knight (2/2 First Strike) so you take 0 damage and your knight survives.',
    summary: 'You are at 2 life. Your opponent attacks with a 2/2 Goblin Guide. You control Youthful Knight (2/2 First Strike) and Grizzly Bears (2/2). Choose the blocker that survives combat.',
    winCondition: 'survive-combat',
    initialState: {
      phase: 'DECLARE_BLOCKERS',
      phaseLabel: 'Declare Blockers',
      playerLife: 2,
      opponentLife: 10,
      manaPool: { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 },
      cards: [
        {
          instanceId: 'opp-berserker',
          name: 'Goblin Guide',
          manaCost: ['R'],
          color: 'R',
          typeLine: 'Creature — Goblin Scout',
          rulesText: 'Haste',
          controller: 'opponent',
          zone: 'battlefield',
          basePower: 2,
          baseToughness: 2,
          damageMarked: 0,
          tapped: true,
          summoningSickness: false,
          keywords: ['Haste']
        },
        {
          instanceId: 'ply-knight-fs',
          name: 'Youthful Knight',
          manaCost: ['1', 'W'],
          color: 'W',
          typeLine: 'Creature — Human Knight',
          rulesText: 'First strike',
          controller: 'player',
          zone: 'battlefield',
          basePower: 2,
          baseToughness: 2,
          damageMarked: 0,
          tapped: false,
          summoningSickness: false,
          keywords: ['First Strike']
        },
        {
          instanceId: 'ply-grizzly',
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
      attackers: ['opp-berserker'],
      blocks: {}
    },
    hints: [
      'Click Youthful Knight, then click Goblin Guide to block.',
      'Youthful Knight deals 2 first-strike damage to Goblin Guide before Goblin Guide can deal regular combat damage.'
    ],
    explanation: 'Under CR 702.7b, Youthful Knight deals 2 damage to Goblin Guide in the First Strike Combat Damage Step. Goblin Guide is destroyed before the Regular Combat Damage Step, leaving Youthful Knight unharmed.'
  },
  {
    id: 'first-strike-intermediate',
    moduleId: 'first-strike',
    difficulty: 'Intermediate',
    title: 'Between the Strikes',
    crReference: 'CR 702.7b & CR 510.4 — First Strike Combat Tricks',
    objective: 'Cast Giant Growth on Youthful Knight and attack with both creatures to deal 2 lethal damage with zero casualties.',
    summary: 'Your opponent is at 2 life and controls an untapped 3/3 Hill Giant. You control Youthful Knight (2/2 First Strike), Grizzly Bears (2/2), an untapped Forest, and Giant Growth (+3/+3) in hand. Buff Youthful Knight and attack with your team.',
    winCondition: 'first-strike-clean-sweep',
    initialState: {
      phase: 'MAIN_1',
      phaseLabel: 'Precombat Main',
      playerLife: 6,
      opponentLife: 2,
      manaPool: { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 },
      cards: [
        {
          instanceId: 'opp-giant-33',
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
          tapped: false,
          summoningSickness: false,
          keywords: []
        },
        {
          instanceId: 'ply-fencer',
          name: 'Youthful Knight',
          manaCost: ['1', 'W'],
          color: 'W',
          typeLine: 'Creature — Human Knight',
          rulesText: 'First strike',
          controller: 'player',
          zone: 'battlefield',
          basePower: 2,
          baseToughness: 2,
          damageMarked: 0,
          tapped: false,
          summoningSickness: false,
          keywords: ['First Strike']
        },
        {
          instanceId: 'ply-squire',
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
          instanceId: 'ply-forest-fs',
          name: 'Forest',
          manaCost: [],
          color: 'G',
          typeLine: 'Basic Land — Forest',
          rulesText: '({T}: Add {G}.)',
          controller: 'player',
          zone: 'battlefield',
          damageMarked: 0,
          tapped: false,
          keywords: [],
          isLand: true,
          manaProduced: 'G'
        },
        {
          instanceId: 'ply-growth-fs',
          name: 'Giant Growth',
          manaCost: ['G'],
          color: 'G',
          typeLine: 'Instant',
          rulesText: 'Target creature gets +3/+3 until end of turn.',
          controller: 'player',
          zone: 'hand',
          damageMarked: 0,
          tapped: false,
          keywords: [],
          isSpell: true,
          targetRequirement: 'creature',
          effect: { powerMod: 3, toughnessMod: 3 }
        }
      ],
      attackers: [],
      blocks: {}
    },
    aiDefense: {
      autoBlocks: [{ blockerId: 'opp-giant-33', attackerId: 'ply-fencer' }]
    },
    hints: [
      'Tap Forest for {G}, cast Giant Growth on Youthful Knight to make it 5/5 First Strike.',
      'Attack with BOTH Youthful Knight and Grizzly Bears. Hill Giant dies to Youthful Knight’s first strike before dealing damage back, while Grizzly Bears hits unblocked for 2 lethal.'
    ],
    explanation: 'Buffing Youthful Knight to 5/5 lets it destroy the 3/3 Hill Giant in the First Strike Combat Damage Step before Hill Giant can deal damage back—so both your creatures survive while Grizzly Bears deals 2 lethal damage.'
  },
  {
    id: 'first-strike-advanced',
    moduleId: 'first-strike',
    difficulty: 'Advanced',
    title: 'Double Strike & Trample',
    crReference: 'CR 702.4b & CR 702.19d — Double Strike + Trample',
    objective: 'Tap Mountain, cast Brute Force on Prophetic Flamespeaker (1/3 Double Strike, Trample), and attack past Centaur Courser for 5 lethal.',
    summary: 'Your opponent is at 5 life and controls an untapped 3/3 Centaur Courser. You control Prophetic Flamespeaker (1/3 Double Strike, Trample), an untapped Mountain, and Brute Force (+3/+3) in hand. Buff Prophetic Flamespeaker to 4/6 and attack!',
    winCondition: 'kill-opponent',
    initialState: {
      phase: 'MAIN_1',
      phaseLabel: 'Precombat Main',
      playerLife: 7,
      opponentLife: 5,
      manaPool: { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 },
      cards: [
        {
          instanceId: 'opp-centaur',
          name: 'Centaur Courser',
          manaCost: ['2', 'G'],
          color: 'G',
          typeLine: 'Creature — Centaur Warrior',
          rulesText: 'No abilities.',
          controller: 'opponent',
          zone: 'battlefield',
          basePower: 3,
          baseToughness: 3,
          damageMarked: 0,
          tapped: false,
          summoningSickness: false,
          keywords: []
        },
        {
          instanceId: 'ply-paladin',
          name: 'Prophetic Flamespeaker',
          manaCost: ['1', 'R', 'R'],
          color: 'R',
          typeLine: 'Creature — Human Shaman',
          rulesText: 'Double strike, trample',
          controller: 'player',
          zone: 'battlefield',
          basePower: 1,
          baseToughness: 3,
          damageMarked: 0,
          tapped: false,
          summoningSickness: false,
          keywords: ['Double Strike', 'Trample']
        },
        {
          instanceId: 'ply-mountain-ds',
          name: 'Mountain',
          manaCost: [],
          color: 'R',
          typeLine: 'Basic Land — Mountain',
          rulesText: '({T}: Add {R}.)',
          controller: 'player',
          zone: 'battlefield',
          damageMarked: 0,
          tapped: false,
          keywords: [],
          isLand: true,
          manaProduced: 'R'
        },
        {
          instanceId: 'ply-brute-force',
          name: 'Brute Force',
          manaCost: ['R'],
          color: 'R',
          typeLine: 'Instant',
          rulesText: 'Target creature gets +3/+3 until end of turn.',
          controller: 'player',
          zone: 'hand',
          damageMarked: 0,
          tapped: false,
          keywords: [],
          isSpell: true,
          targetRequirement: 'creature',
          effect: { powerMod: 3, toughnessMod: 3 }
        }
      ],
      attackers: [],
      blocks: {}
    },
    aiDefense: {
      autoBlocks: [{ blockerId: 'opp-centaur', attackerId: 'ply-paladin' }]
    },
    hints: [
      'Tap Mountain for {R}, cast Brute Force on Prophetic Flamespeaker to make it 4/6, then attack.',
      'First strike step: 3 lethal damage to Centaur Courser + 1 trample to opponent. Regular step: all 4 damage tramples through (1 + 4 = 5 lethal).'
    ],
    explanation: 'Double Strike + Trample (CR 702.4b & CR 702.19d): At 4/6, Prophetic Flamespeaker deals 3 damage to Centaur Courser and 1 trample damage in the First Strike step. Centaur Courser dies, so all 4 damage tramples through in the Regular step for 5 exact lethal.'
  }
];