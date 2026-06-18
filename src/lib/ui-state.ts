const UI_STATE_KEY = "smoke-record-ui-state-v1";

type UiState = {
  overLimitDismissedDateKey?: string;
};

type OverLimitDialogInput = {
  beforeCount: number;
  afterCount: number;
  limit: number;
  dateKey: string;
  dismissedDateKey?: string;
};

export function shouldShowOverLimitDialog({
  beforeCount,
  afterCount,
  limit,
  dateKey,
  dismissedDateKey,
}: OverLimitDialogInput) {
  return dismissedDateKey !== dateKey && beforeCount <= limit && afterCount > limit;
}

export function loadUiState(): UiState {
  try {
    const raw = localStorage.getItem(UI_STATE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as UiState;
    return typeof parsed.overLimitDismissedDateKey === "string" ? parsed : {};
  } catch {
    return {};
  }
}

export function dismissOverLimitDialog(dateKey: string) {
  try {
    localStorage.setItem(UI_STATE_KEY, JSON.stringify({ overLimitDismissedDateKey: dateKey }));
  } catch {
    // The reminder is non-critical; recording must still work when UI state cannot persist.
  }
}
