export const INSTANT_SORCERY_PUZZLES = [
  {
    id: 'spell-beginner',
    moduleId: 'instants-sorceries',
    difficulty: 'Beginner',
    title: 'Sorcery-Speed Removal',
    crReference: 'CR 307.1 — Casting Sorceries',
    objective: 'Cast Flame Slash on Runeclaw Bear in your Main Phase, then attack with Watchwolf for 3 lethal.',
    summary: 'Your opponent is at 3 life with a 2/2 Runeclaw Bear. Flame Slash is a Sorcery—cast it during your Main Phase to destroy the blocker before combat!',
    winCondition: 'kill-opponent',
    initialState: {
      phase: 'MAIN_1',
      phaseLabel: 'Precombat Main',
      playerLife: 10,
      opponentLife: 3,
      manaPool: { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 },
      cards: [
        {
          instanceId: 'opp-bear-sorc',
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
          instanceId: 'ply-wolf-sorc',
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
          instanceId: 'ply-mountain-sorc',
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
          instanceId: 'ply-flame-slash',
          name: 'Flame Slash',
          manaCost: ['R'],
          color: 'R',
          typeLine: 'Sorcery',
          rulesText: 'Flame Slash deals 4 damage to target creature.',
          controller: 'player',
          zone: 'hand',
          damageMarked: 0,
          tapped: false,
          keywords: [],
          isSpell: true,
          targetRequirement: 'creature',
          effect: { damage: 4 }
        }
      ],
      attackers: [],
      blocks: {}
    },
    aiDefense: {
      autoBlocks: [{ blockerId: 'opp-bear-sorc', attackerId: 'ply-wolf-sorc' }]
    },
    hints: [
      'Tap Mountain for {R}, cast Flame Slash targeting Runeclaw Bear, and resolve the Stack.',
      'Once Runeclaw Bear is destroyed, attack with Watchwolf for 3 unblocked lethal damage.'
    ],
    explanation: 'Sorceries can only be cast during your Main Phase while the Stack is empty (CR 307.1). Removing the blocker pre-combat lets Watchwolf connect for lethal.'
  },
  {
    id: 'spell-intermediate',
    moduleId: 'instants-sorceries',
    difficulty: 'Intermediate',
    title: 'Instant-Speed Trick',
    crReference: 'CR 304.1 — Casting Instants During Combat',
    objective: 'Attack with Grizzly Bears, let Hill Giant block, then cast Giant Growth to win combat and keep your Bear alive.',
    summary: 'Your opponent controls a 3/3 Hill Giant. Instants can be cast during combat! Attack with Grizzly Bears (2/2), and cast Giant Growth (+3/+3) so it survives and destroys Hill Giant.',
    winCondition: 'spell-win-combat',
    initialState: {
      phase: 'DECLARE_ATTACKERS',
      phaseLabel: 'Declare Attackers',
      playerLife: 10,
      opponentLife: 10,
      manaPool: { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 },
      cards: [
        {
          instanceId: 'opp-giant-inst',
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
          instanceId: 'ply-bears-inst',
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
          instanceId: 'ply-forest-inst',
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
          instanceId: 'ply-growth-inst',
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
      autoBlocks: [{ blockerId: 'opp-giant-inst', attackerId: 'ply-bears-inst' }]
    },
    hints: [
      'Attack with Grizzly Bears and click Confirm Attackers so Hill Giant blocks.',
      'During Declare Blockers, tap Forest, cast Giant Growth on Grizzly Bears (making it 5/5), resolve the Stack, and proceed to Combat Damage!'
    ],
    explanation: 'Unlike Sorceries, Instants can be cast any time you have priority—including after blockers are declared (CR 304.1). Turning Grizzly Bears into a 5/5 destroys Hill Giant while keeping your Bear alive.'
  },
  {
    id: 'spell-advanced',
    moduleId: 'instants-sorceries',
    difficulty: 'Advanced',
    title: 'Sorcery + Instant Finish',
    crReference: 'CR 307.1 & CR 304.1 — Combining Spell Speeds',
    objective: 'Clear Hill Giant with Flame Slash, buff Watchwolf with Giant Growth, and attack for 6 lethal.',
    summary: 'Your opponent is at 6 life with a 3/3 Hill Giant. Combine your Sorcery removal (Flame Slash) and Instant buff (Giant Growth) to deal exact lethal!',
    winCondition: 'kill-opponent',
    initialState: {
      phase: 'MAIN_1',
      phaseLabel: 'Precombat Main',
      playerLife: 10,
      opponentLife: 6,
      manaPool: { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 },
      cards: [
        {
          instanceId: 'opp-giant-combo',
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
          instanceId: 'ply-wolf-combo',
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
          instanceId: 'ply-mountain-combo',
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
          instanceId: 'ply-forest-combo',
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
          instanceId: 'ply-flame-combo',
          name: 'Flame Slash',
          manaCost: ['R'],
          color: 'R',
          typeLine: 'Sorcery',
          rulesText: 'Flame Slash deals 4 damage to target creature.',
          controller: 'player',
          zone: 'hand',
          damageMarked: 0,
          tapped: false,
          keywords: [],
          isSpell: true,
          targetRequirement: 'creature',
          effect: { damage: 4 }
        },
        {
          instanceId: 'ply-growth-combo',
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
      autoBlocks: [{ blockerId: 'opp-giant-combo', attackerId: 'ply-wolf-combo' }]
    },
    hints: [
      'In Main Phase, tap Mountain and cast Flame Slash on Hill Giant to destroy it.',
      'Tap Forest, cast Giant Growth on Watchwolf (6/6), and attack for 6 exact lethal!'
    ],
    explanation: 'Casting your Sorcery (Flame Slash) during Main Phase removes the blocker, and Giant Growth pushes Watchwolf to 6 power for exact lethal.'
  }
];