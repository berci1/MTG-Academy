import { PUZZLES } from './rules-data.js';

const STORAGE_KEY = 'planeswalker_academy_solved_v1';
const SCRYFALL_CACHE_KEY = 'planeswalker_academy_scryfall_v4';

export function loadSolvedFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (err) {
    return {};
  }
}

export function saveSolvedToStorage(solvedObj) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(solvedObj));
  } catch (err) {
    // Ignore storage quota errors
  }
}

function loadScryfallCache() {
  try {
    const raw = localStorage.getItem(SCRYFALL_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (err) {
    return {};
  }
}

function saveScryfallCache() {
  try {
    localStorage.setItem(SCRYFALL_CACHE_KEY, JSON.stringify(scryfallMemoryCache));
  } catch (err) {
    // Ignore storage quota errors
  }
}

export const scryfallMemoryCache = loadScryfallCache();

export const appState = {
  currentPuzzleId: PUZZLES[0].id,
  solvedMap: loadSolvedFromStorage(),
  gameState: null,
  history: [],
  selectedBlockerId: null,
  castingSpellId: null,
  revealedHints: 0,
  combatResult: null,
  customStatusNotice: null
};

export function pushUndoSnapshot() {
  if (!appState.gameState) return;
  appState.history.push({
    gameState: JSON.parse(JSON.stringify(appState.gameState)),
    combatResult: appState.combatResult ? JSON.parse(JSON.stringify(appState.combatResult)) : null,
    customStatusNotice: appState.customStatusNotice
  });
  if (appState.history.length > 40) {
    appState.history.shift();
  }
}

export function popUndoSnapshot() {
  if (appState.history.length === 0) return false;
  const snapshot = appState.history.pop();
  appState.gameState = snapshot.gameState;
  appState.combatResult = snapshot.combatResult;
  appState.customStatusNotice = 'Undid last action.';
  appState.selectedBlockerId = null;
  appState.castingSpellId = null;
  return true;
}

export function getCurrentPuzzle() {
  return PUZZLES.find((p) => p.id === appState.currentPuzzleId) || PUZZLES[0];
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getFullCardUrl(scryfallData) {
  if (!scryfallData || !scryfallData.image_uris) return null;
  const uris = scryfallData.image_uris;
  return uris.normal || uris.large || uris.display || null;
}

async function fetchScryfallCard(cardName) {
  const key = cardName.trim().toLowerCase();
  if (scryfallMemoryCache[key]) {
    return scryfallMemoryCache[key];
  }

  const url = `https://api.scryfall.com/cards/named?exact=${encodeURIComponent(cardName)}`;
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json;q=0.9,*/*;q=0.8'
    }
  });

  if (!res.ok) {
    throw new Error(`Scryfall lookup failed for "${cardName}" (${res.status})`);
  }

  const data = await res.json();
  const compact = {
    name: data.name,
    artist: data.artist || 'Wizards of the Coast',
    image_uris: data.image_uris
      ? {
          normal: data.image_uris.normal || null,
          large: data.image_uris.large || null,
          display: data.image_uris.display || null
        }
      : null
  };

  scryfallMemoryCache[key] = compact;
  saveScryfallCache();
  return compact;
}

export async function hydratePuzzleArt(gameState, onComplete) {
  const uniqueNames = Array.from(new Set(gameState.cards.map((c) => c.name)));

  for (const name of uniqueNames) {
    const isCached = Boolean(scryfallMemoryCache[name.trim().toLowerCase()]);
    try {
      const sfCard = await fetchScryfallCard(name);
      const fullUrl = getFullCardUrl(sfCard);

      for (const card of gameState.cards) {
        if (card.name === name) {
          if (fullUrl) card.fullCardUrl = fullUrl;
          card.artist = sfCard.artist;
        }
      }
    } catch (err) {
      // Keep fallback card if offline or rate-limited
    }

    if (!isCached) {
      await sleep(250);
    }
  }

  if (typeof onComplete === 'function') {
    onComplete();
  }
}