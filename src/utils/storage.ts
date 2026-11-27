import { AppState } from "../types";
import { createInitialState } from "../data/seedData";

const STORAGE_KEY = "agilli_test_state_v1";

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialState();
      saveAppState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const fallback = createInitialState();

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
    return createInitialState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetAppState(): AppState {
  const initial = createInitialState();
  saveAppState(initial);
  return initial;
}
