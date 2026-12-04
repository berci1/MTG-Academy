export const TRAMPLE_PUZZLES = [
  {
    id: 'trample-beginner',
    moduleId: 'trample',
    difficulty: 'Beginner',
    title: 'Breaking Through',
    crReference: 'CR 702.19b — Trample Excess Damage',
    objective: 'Attack with Colossal Dreadmaw (6/6 Trample) to deal 4 lethal damage.',
    summary: 'Your opponent is at 4 life and controls an untapped 2/2 Runeclaw Bear. You control a 6/6 Colossal Dreadmaw with Trample. Declare your attack to push lethal damage over their blocker.',
    winCondition: 'kill-opponent',
    initialState: {
      phase: 'DECLARE_ATTACKERS',
      phaseLabel: 'Declare Attackers',
      playerLife: 10,
      opponentLife: 4,
      manaPool: { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 },
      cards: [
        {
          instanceId: 'opp-bear',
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
          instanceId: 'ply-dreadmaw',
          name: 'Colossal Dreadmaw',
          manaCost: ['4', 'G', 'G'],
          color: 'G',
          typeLine: 'Creature — Dinosaur',
          rulesText: 'Trample',
          controller: 'player',
          zone: 'battlefield',
          basePower: 6,
          baseToughness: 6,
          damageMarked: 0,
          tapped: false,
          summoningSickness: false,
          keywords: ['Trample']
        }
      ],
      attackers: [],
      blocks: {}
    },
    aiDefense: {
      autoBlocks: [{ blockerId: 'opp-bear', attackerId: 'ply-dreadmaw' }]
    },
    hints: [
      'Click Colossal Dreadmaw on your battlefield to declare it as an attacker.',
      'Runeclaw Bear has 2 toughness, so 2 damage is lethal to it. The remaining 4 damage tramples to your opponent for exact lethal.'
    ],
    explanation: 'Under CR 702.19b, an attacking creature with Trample assigns lethal damage (equal to toughness) to each blocker before assigning excess damage to the defending player. Colossal Dreadmaw assigns 2 damage to Runeclaw Bear and deals 4 trample damage to your opponent.'
  },
  {
    id: 'trample-intermediate',
    moduleId: 'trample',
    difficulty: 'Intermediate',
    title: 'Surviving the Stampede',
    crReference: 'CR 702.19b & CR 509.1a — Multi-Blocking Trample',
    objective: 'Block Charging Monstrosaur (5/5) with Watchwolf AND Silvercoat Lion so you take 0 damage and keep Llanowar Elves alive.',
    summary: 'You are at 2 life! Your opponent attacks with a 5/5 Charging Monstrosaur (Trample, Haste). You control Watchwolf (3/3), Silvercoat Lion (2/2), and Llanowar Elves (1/1). Double-block with Watchwolf and Silvercoat Lion to absorb all 5 damage without losing your Elves.',
    winCondition: 'exact-monstrosaur-block',
    initialState: {
      phase: 'DECLARE_BLOCKERS',
      phaseLabel: 'Declare Blockers',
      playerLife: 2,
      opponentLife: 12,
      manaPool: { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 },
      cards: [
        {
          instanceId: 'opp-monstrosaur',
          name: 'Charging Monstrosaur',
          manaCost: ['4', 'R'],
          color: 'R',
          typeLine: 'Creature — Dinosaur',
          rulesText: 'Trample, haste',
          controller: 'opponent',
          zone: 'battlefield',
          basePower: 5,
          baseToughness: 5,
          damageMarked: 0,
          tapped: true,
          summoningSickness: false,
          keywords: ['Trample', 'Haste']
        },
        {
          instanceId: 'ply-lion',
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
        },
        {
          instanceId: 'ply-watchwolf',
          name: 'Watchwolf',
          manaCost: ['G', 'W'],
          color: 'G',
          typeLine: 'Creature — Wolf',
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
          instanceId: 'ply-elves',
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
      attackers: ['opp-monstrosaur'],
      blocks: {}
    },
    hints: [
      'Click Watchwolf, then click Charging Monstrosaur. Next, click Silvercoat Lion, then click Charging Monstrosaur.',
      'Watchwolf (3 toughness) + Silvercoat Lion (2 toughness) = 5 total toughness, which absorbs all 5 power of Charging Monstrosaur so 0 trample damage leaks through.'
    ],
    explanation: 'Multiple creatures can block a single attacker (CR 509.1a). Watchwolf (3 toughness) and Silvercoat Lion (2 toughness) combine for 5 toughness, absorbing Charging Monstrosaur’s full 5 power while keeping your Llanowar Elves safe.'
  },
  {
    id: 'trample-advanced',
    moduleId: 'trample',
    difficulty: 'Advanced',
    title: 'The Indestructible Wall',
    crReference: 'CR 702.19b & CR 702.12b — Trample vs. Indestructible',
    objective: 'Tap Forest, cast Giant Growth on Colossal Dreadmaw, and attack past Darksteel Myr for 8 lethal damage.',
    summary: 'Your opponent is at 6 life and controls Darksteel Myr (0/1 Indestructible). You control Colossal Dreadmaw (6/6 Trample), an untapped Forest, and Giant Growth (+3/+3) in hand. Without Giant Growth you only deal 5 trample damage—buff Dreadmaw to push lethal!',
    winCondition: 'kill-opponent',
    initialState: {
      phase: 'MAIN_1',
      phaseLabel: 'Precombat Main',
      playerLife: 8,
      opponentLife: 6,
      manaPool: { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 },
      cards: [
        {
          instanceId: 'opp-bastion',
          name: 'Darksteel Myr',
          manaCost: ['3'],
          color: 'C',
          typeLine: 'Artifact Creature — Myr',
          rulesText: 'Indestructible',
          controller: 'opponent',
          zone: 'battlefield',
          basePower: 0,
          baseToughness: 1,
          damageMarked: 0,
          tapped: false,
          summoningSickness: false,
          keywords: ['Indestructible']
        },
        {
          instanceId: 'ply-charger',
          name: 'Colossal Dreadmaw',
          manaCost: ['4', 'G', 'G'],
          color: 'G',
          typeLine: 'Creature — Dinosaur',
          rulesText: 'Trample',
          controller: 'player',
          zone: 'battlefield',
          basePower: 6,
          baseToughness: 6,
          damageMarked: 0,
          tapped: false,
          summoningSickness: false,
          keywords: ['Trample']
        },
        {
          instanceId: 'ply-forest-trample',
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
          instanceId: 'ply-growth-trample',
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
      autoBlocks: [{ blockerId: 'opp-bastion', attackerId: 'ply-charger' }]
    },
    hints: [
      'Tap Forest for {G}, cast Giant Growth on Colossal Dreadmaw to make it 9/9, then attack.',
      'Indestructible does not increase how much damage Trample must assign to a blocker (still 1 for 0/1 Darksteel Myr), so 8 damage tramples over.'
    ],
    explanation: 'Under CR 702.19b, Trample only requires assigning damage equal to the blocker’s toughness (1). Indestructible (CR 702.12b) prevents Darksteel Myr from being destroyed, while the remaining 8 damage tramples over to win the game.'
  }
];