import { AppState } from "../types";
import { createInitialState } from "../data/seedData";

const STORAGE_KEY = "agilli_test_state_v1";

function storageKey(uid?: string) {
  return uid ? `${STORAGE_KEY}:google:${uid}` : STORAGE_KEY;
}

export function loadAppState(uid?: string, accountName?: string): AppState {
  const fallback = createInitialState(accountName);
  try {
    const raw = window.localStorage.getItem(storageKey(uid));
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;

    if (
      !parsed ||
      !parsed.profile ||
      !Array.isArray(parsed.questions) ||
      !Array.isArray(parsed.tests) ||
      !Array.isArray(parsed.attempts)
    ) {
      return fallback;
    }

    return {
      profile: parsed.profile,
      questions: parsed.questions.length > 0 ? parsed.questions : fallback.questions,
      tests: parsed.tests.length > 0 ? parsed.tests : fallback.tests,
      attempts: parsed.attempts,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : fallback.notifications,
    };
  } catch {
    return fallback;
  }
}

export function saveAppState(state: AppState, uid?: string): void {
  try {
    window.localStorage.setItem(storageKey(uid), JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetAppState(uid?: string, accountName?: string): AppState {
  const initial = createInitialState(accountName);
  saveAppState(initial, uid);
  return initial;
}
