import {
  createContext,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from "react";
import type { AiSettings } from "../ai/types";
import {
  AI_SETTINGS_STORAGE_KEY,
  clearAiSettings,
  readAiSettings,
  sanitizeAiSettings,
  writeAiSettings,
} from "./aiSettingsStorage";

type AiSettingsContextValue = {
  settings: AiSettings;
  updateSettings: (patch: Partial<AiSettings>) => void;
  resetSettings: () => void;
  hasConfiguration: boolean;
};

const AiSettingsContext = createContext<AiSettingsContextValue | null>(null);

function hasConfiguration(settings: AiSettings) {
  return Boolean(settings.baseUrl && settings.model && settings.apiKey);
}

export function AiSettingsProvider({ children }: PropsWithChildren) {
  const [settings, setSettings] = useState<AiSettings>(() => readAiSettings());

  useEffect(() => {
    writeAiSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }

    function handleStorage(event: StorageEvent) {
      if (event.key && event.key !== AI_SETTINGS_STORAGE_KEY) {
        return;
      }

      setSettings(readAiSettings());
    }

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  function updateSettings(patch: Partial<AiSettings>) {
    setSettings((current) => sanitizeAiSettings({ ...current, ...patch }));
  }

  function resetSettings() {
    clearAiSettings();
    setSettings(readAiSettings());
  }

  return (
    <AiSettingsContext.Provider
      value={{
        settings,
        updateSettings,
        resetSettings,
        hasConfiguration: hasConfiguration(settings),
      }}
    >
      {children}
    </AiSettingsContext.Provider>
  );
}

export function useAiSettings() {
  const context = useContext(AiSettingsContext);

  if (!context) {
    throw new Error("useAiSettings must be used within AiSettingsProvider.");
  }

  return context;
}
