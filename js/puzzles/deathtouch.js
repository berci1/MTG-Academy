export const DEATHTOUCH_PUZZLES = [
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