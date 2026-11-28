export const KEYWORD_REMINDERS = {
  'Trample': 'CR 702.19b: This creature can deal excess combat damage to the player or planeswalker it is attacking after assigning lethal damage to each blocker.',
  'First Strike': 'CR 702.7b: This creature deals combat damage before creatures without first strike in a dedicated First Strike Combat Damage Step.',
  'Double Strike': 'CR 702.4b: This creature deals both first-strike and regular combat damage.',
  'Deathtouch': 'CR 702.2b: Any nonzero amount of damage this deals to a creature is considered lethal damage.',
  'Indestructible': 'CR 702.12b: Effects that say "destroy" do not destroy this permanent, and lethal damage does not destroy it.',
  'Protection from Green': 'CR 702.16e: This creature cannot be blocked, targeted, dealt damage, or enchanted by anything green.',
  'Protection from Black': 'CR 702.16e: This creature cannot be blocked, targeted, dealt damage, or enchanted by anything black.',
  'Defender': 'CR 702.3b: This creature cannot attack.',
  'Haste': 'CR 702.10b: This creature can attack and tap as soon as it comes under your control.'
};

export const MODULES = [
  {
    id: 'trample',
    title: 'Module 1: Trample',
    subtitle: 'Excess damage & combat math'
  },
  {
    id: 'first-strike',
    title: 'Module 2: First Strike & Steps',
    subtitle: 'Priority windows & staggered damage'
  },
  {
    id: 'deathtouch',
    title: 'Module 3: Deathtouch & Trample',
    subtitle: 'Lethal thresholds & prevention'
  }
];

export const PUZZLES = [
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
  },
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
  },
  {
    id: 'deathtouch-beginner',
    moduleId: 'deathtouch',
    difficulty: 'Beginner',
    title: 'One Drop of Venom',
    crReference: 'CR 702.2b — Deathtouch Lethal Damage',
    objective: 'Attack with Typhoid Rats (1/1 Deathtouch) so Craw Wurm (6/4) blocks and is destroyed.',
    summary: 'Your opponent controls a 6/4 Craw Wurm. You control a 1/1 Typhoid Rats with Deathtouch. Declare an attack to trade up against the Wurm.',
    winCondition: 'trade-with-5-5',
    initialState: {
      phase: 'DECLARE_ATTACKERS',
      phaseLabel: 'Declare Attackers',
      playerLife: 10,
      opponentLife: 10,
      manaPool: { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 },
      cards: [
        {
          instanceId: 'opp-wurm-55',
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
          tapped: false,
          summoningSickness: false,
          keywords: []
        },
        {
          instanceId: 'ply-rats',
          name: 'Typhoid Rats',
          manaCost: ['B'],
          color: 'B',
          typeLine: 'Creature — Rat',
          rulesText: 'Deathtouch',
          controller: 'player',
          zone: 'battlefield',
          basePower: 1,
          baseToughness: 1,
          damageMarked: 0,
          tapped: false,
          summoningSickness: false,
          keywords: ['Deathtouch']
        }
      ],
      attackers: [],
      blocks: {}
    },
    aiDefense: {
      autoBlocks: [{ blockerId: 'opp-wurm-55', attackerId: 'ply-rats' }]
    },
    hints: [
      'Click Typhoid Rats to declare it as an attacker.',
      'Any nonzero damage dealt by a creature with Deathtouch is lethal damage (CR 702.2b).'
    ],
    explanation: 'Any nonzero amount of damage dealt to a creature by a source with Deathtouch is lethal damage (CR 702.2b), destroying the 6/4 Craw Wurm.'
  },
  {
    id: 'deathtouch-intermediate',
    moduleId: 'deathtouch',
    difficulty: 'Intermediate',
    title: 'The Deadliest Combo',
    crReference: 'CR 702.2c & CR 702.19b — Deathtouch + Trample',
    objective: 'Tap Swamp, cast Coat with Venom on Colossal Dreadmaw, and attack past Wall of Frost for 6 lethal.',
    summary: 'Your opponent is at 5 life and controls 0/7 Wall of Frost. You control Colossal Dreadmaw (6/6 Trample), an untapped Swamp, and Coat with Venom (+1/+2 and Deathtouch) in hand. Push lethal past the 0/7 Wall!',
    winCondition: 'kill-opponent',
    initialState: {
      phase: 'MAIN_1',
      phaseLabel: 'Precombat Main',
      playerLife: 8,
      opponentLife: 5,
      manaPool: { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 },
      cards: [
        {
          instanceId: 'opp-wall-06',
          name: 'Wall of Frost',
          manaCost: ['1', 'U', 'U'],
          color: 'U',
          typeLine: 'Creature — Wall',
          rulesText: 'Defender',
          controller: 'opponent',
          zone: 'battlefield',
          basePower: 0,
          baseToughness: 7,
          damageMarked: 0,
          tapped: false,
          summoningSickness: false,
          keywords: ['Defender']
        },
        {
          instanceId: 'ply-rhino-dt',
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
          instanceId: 'ply-swamp-dt',
          name: 'Swamp',
          manaCost: [],
          color: 'B',
          typeLine: 'Basic Land — Swamp',
          rulesText: '({T}: Add {B}.)',
          controller: 'player',
          zone: 'battlefield',
          damageMarked: 0,
          tapped: false,
          keywords: [],
          isLand: true,
          manaProduced: 'B'
        },
        {
          instanceId: 'ply-venom-spell',
          name: 'Coat with Venom',
          manaCost: ['B'],
          color: 'B',
          typeLine: 'Instant',
          rulesText: 'Target creature gets +1/+2 and gains deathtouch until end of turn.',
          controller: 'player',
          zone: 'hand',
          damageMarked: 0,
          tapped: false,
          keywords: [],
          isSpell: true,
          targetRequirement: 'creature',
          effect: { powerMod: 1, toughnessMod: 2, addKeyword: 'Deathtouch' }
        }
      ],
      attackers: [],
      blocks: {}
    },
    aiDefense: {
      autoBlocks: [{ blockerId: 'opp-wall-06', attackerId: 'ply-rhino-dt' }]
    },
    hints: [
      'Tap Swamp for {B}, click Coat with Venom in hand, and target Colossal Dreadmaw to make it 7/8 with Deathtouch and Trample.',
      'With Deathtouch + Trample, 1 damage is lethal to the 0/7 Wall, so 6 excess damage tramples over to defeat your opponent.'
    ],
    explanation: 'Deathtouch makes 1 damage lethal (CR 702.2b), and Trample allows excess damage after lethal is assigned to hit the defending player (CR 702.19b)—1 to Wall of Frost and 6 to your opponent.'
  },
  {
    id: 'deathtouch-advanced',
    moduleId: 'deathtouch',
    difficulty: 'Advanced',
    title: 'Protection vs. Trample + Deathtouch',
    crReference: 'CR 702.16e & CR 702.19b — Damage Assignment vs. Prevention',
    objective: 'Tap Forest, cast Rancor on Glissa Sunslayer (3/3 First Strike, Deathtouch), and attack past Mirran Crusader for 4 lethal.',
    summary: 'Your opponent is at 4 life and controls Mirran Crusader (2/2 Double Strike, Protection from Black and from Green). You control Glissa Sunslayer (3/3 First Strike, Deathtouch), an untapped Forest, and Rancor (+2/+0, Trample) in hand. Protection prevents all damage from Black/Green sources—can you still deal 4 lethal?',
    winCondition: 'kill-opponent',
    initialState: {
      phase: 'MAIN_1',
      phaseLabel: 'Precombat Main',
      playerLife: 9,
      opponentLife: 4,
      manaPool: { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 },
      cards: [
        {
          instanceId: 'opp-paladin-prot',
          name: 'Mirran Crusader',
          manaCost: ['1', 'W', 'W'],
          color: 'W',
          typeLine: 'Creature — Human Knight',
          rulesText: 'Double strike, protection from black and from green',
          controller: 'opponent',
          zone: 'battlefield',
          basePower: 2,
          baseToughness: 2,
          damageMarked: 0,
          tapped: false,
          summoningSickness: false,
          keywords: ['Double Strike', 'Protection from Black', 'Protection from Green']
        },
        {
          instanceId: 'ply-wurm-dt',
          name: 'Glissa Sunslayer',
          manaCost: ['1', 'B', 'G'],
          color: 'G',
          typeLine: 'Legendary Creature — Phyrexian Zombie Elf',
          rulesText: 'First strike, deathtouch',
          controller: 'player',
          zone: 'battlefield',
          basePower: 3,
          baseToughness: 3,
          damageMarked: 0,
          tapped: false,
          summoningSickness: false,
          keywords: ['First Strike', 'Deathtouch']
        },
        {
          instanceId: 'ply-forest-prot',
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
          instanceId: 'ply-rancor',
          name: 'Rancor',
          manaCost: ['G'],
          color: 'G',
          typeLine: 'Enchantment — Aura',
          rulesText: 'Enchanted creature gets +2/+0 and has trample.',
          controller: 'player',
          zone: 'hand',
          damageMarked: 0,
          tapped: false,
          keywords: [],
          isSpell: true,
          targetRequirement: 'creature',
          effect: { powerMod: 2, toughnessMod: 0, addKeyword: 'Trample' }
        }
      ],
      attackers: [],
      blocks: {}
    },
    aiDefense: {
      autoBlocks: [{ blockerId: 'opp-paladin-prot', attackerId: 'ply-wurm-dt' }]
    },
    hints: [
      'Tap Forest for {G}, cast Rancor on Glissa Sunslayer to make her 5/3 with First Strike, Deathtouch, and Trample, then attack.',
      '1 damage is assigned to Mirran Crusader (and prevented by protection), while the remaining 4 damage tramples over to your opponent for exact lethal!'
    ],
    explanation: 'Protection prevents damage when it is dealt (CR 702.16e), not when it is assigned. Glissa Sunslayer (5/3 First Strike, Deathtouch, Trample) assigns 1 lethal damage to Mirran Crusader—which is prevented—and tramples over for 4 exact lethal damage!'
  }
];