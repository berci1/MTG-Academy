import { BASIC_ATTACKING_PUZZLES } from './puzzles/basic-attacking.js';
import { BASIC_DEFENDING_PUZZLES } from './puzzles/basic-defending.js';
import { ENCHANTMENT_PUZZLES } from './puzzles/enchantments.js';
import { INSTANT_SORCERY_PUZZLES } from './puzzles/instants-sorceries.js';
import { TRAMPLE_PUZZLES } from './puzzles/trample.js';
import { FIRST_STRIKE_PUZZLES } from './puzzles/first-strike.js';
import { DEATHTOUCH_PUZZLES } from './puzzles/deathtouch.js';

export const KEYWORD_REMINDERS = {
  'Trample': 'CR 702.19b: This creature can deal excess combat damage to the player or planeswalker it is attacking after assigning lethal damage to each blocker.',
  'First Strike': 'CR 702.7b: This creature deals combat damage before creatures without first strike in a dedicated First Strike Combat Damage Step.',
  'Double Strike': 'CR 702.4b: This creature deals both first-strike and regular combat damage.',
  'Deathtouch': 'CR 702.2b: Any nonzero amount of damage this deals to a creature is considered lethal damage.',
  'Indestructible': 'CR 702.12b: Effects that say "destroy" do not destroy this permanent, and lethal damage does not destroy it.',
  'Protection from Green': 'CR 702.16e: This creature cannot be blocked, targeted, dealt damage, or enchanted by anything green.',
  'Protection from Black': 'CR 702.16e: This creature cannot be blocked, targeted, dealt damage, or enchanted by anything black.',
  'Defender': 'CR 702.3b: This creature cannot attack.',
  'Haste': 'CR 702.10b: This creature can attack and tap as soon as it comes under your control.',
  'Cannot Block': 'CR 509.1b: This creature cannot be declared as a blocker.'
};

export const MODULES = [
  {
    id: 'basic-attacking',
    title: 'Module 1: Basic Attacking',
    subtitle: 'Declaring attackers, going wide & Haste'
  },
  {
    id: 'basic-defending',
    title: 'Module 2: Basic Defending',
    subtitle: 'Favorable blocks, gang blocks & chump blocks'
  },
  {
    id: 'enchantments',
    title: 'Module 3: Enchantments',
    subtitle: 'Buff Auras, Pacifism & stacking Auras'
  },
  {
    id: 'instants-sorceries',
    title: 'Module 4: Instants & Sorceries',
    subtitle: 'Sorcery removal vs. instant combat tricks'
  },
  {
    id: 'trample',
    title: 'Module 5: Trample',
    subtitle: 'Excess damage & combat math'
  },
  {
    id: 'first-strike',
    title: 'Module 6: First Strike & Steps',
    subtitle: 'Priority windows & staggered damage'
  },
  {
    id: 'deathtouch',
    title: 'Module 7: Deathtouch & Trample',
    subtitle: 'Lethal thresholds & prevention'
  }
];

export const PUZZLES = [
  ...BASIC_ATTACKING_PUZZLES,
  ...BASIC_DEFENDING_PUZZLES,
  ...ENCHANTMENT_PUZZLES,
  ...INSTANT_SORCERY_PUZZLES,
  ...TRAMPLE_PUZZLES,
  ...FIRST_STRIKE_PUZZLES,
  ...DEATHTOUCH_PUZZLES
];