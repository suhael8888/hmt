const STORAGE_KEY = 'hammer_time_progress_v1';

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { unlockedLevels: 1, highScores: {} };
    const parsed = JSON.parse(raw);
    return {
      unlockedLevels: Math.max(1, Math.min(10, Number(parsed.unlockedLevels) || 1)),
      highScores: parsed.highScores && typeof parsed.highScores === 'object' ? parsed.highScores : {},
    };
  } catch {
    return { unlockedLevels: 1, highScores: {} };
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordLevelCompletion(progress, levelId, score, totalLevels = 10) {
  const prevBest = progress.highScores[levelId] || 0;
  if (score > prevBest) {
    progress.highScores[levelId] = score;
  }
  if (levelId >= progress.unlockedLevels && levelId < totalLevels) {
    progress.unlockedLevels = levelId + 1;
  }
  saveProgress(progress);
  return progress;
}
