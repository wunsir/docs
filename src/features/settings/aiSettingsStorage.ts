import type { AiSettings } from "../ai/types";

export const AI_SETTINGS_STORAGE_KEY = "club-match-platform.ai-settings";

export const defaultAiSettings: AiSettings = {
  baseUrl: "",
  model: "gpt-4o-mini",
  apiKey: "",
  enabled: false,
};

export function readAiSettings() {
  if (typeof window === "undefined") {
    return defaultAiSettings;
  }

  const raw = window.localStorage.getItem(AI_SETTINGS_STORAGE_KEY);
  if (!raw) {
    return defaultAiSettings;
  }

  try {
    return sanitizeAiSettings(JSON.parse(raw) as Partial<AiSettings>);
  } catch {
    return defaultAiSettings;
  }
}

export function sanitizeAiSettings(settings: Partial<AiSettings>): AiSettings {
  return {
    ...defaultAiSettings,
    ...settings,
    baseUrl: settings.baseUrl?.trim() ?? defaultAiSettings.baseUrl,
    model: settings.model?.trim() ?? defaultAiSettings.model,
    apiKey: settings.apiKey?.trim() ?? defaultAiSettings.apiKey,
    enabled: settings.enabled ?? defaultAiSettings.enabled,
  };
}

export function writeAiSettings(settings: AiSettings) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    AI_SETTINGS_STORAGE_KEY,
    JSON.stringify(sanitizeAiSettings(settings)),
  );
}

export function clearAiSettings() {
  writeAiSettings(defaultAiSettings);
}
