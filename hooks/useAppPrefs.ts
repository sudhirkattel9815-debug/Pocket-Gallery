import { useCallback, useEffect, useState } from "react";
import { Artwork } from "../api/museum";
import {
  listSavedArtworks,
  loadSettings,
  removeSavedArtworkFromDb,
  saveArtworkToDb,
  saveSetting,
} from "../db/client";

export type PrefsState = {
  highContrast: boolean;
  dataSaver: boolean;
  largeFont: boolean;
  lastQuery: string;
};

export function useAppPrefs() {
  const [ready, setReady] = useState(false);
  const [prefsError, setPrefsError] = useState<string | null>(null);
  const [settings, setSettings] = useState<PrefsState>({
    highContrast: false,
    dataSaver: false,
    largeFont: false,
    lastQuery: "cat",
  });
  const [savedItems, setSavedItems] = useState<Artwork[]>([]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setPrefsError(null);
        const [loadedSettings, loadedSaved] = await Promise.all([
          loadSettings(),
          listSavedArtworks(),
        ]);
        if (!active) return;
        setSettings(loadedSettings);
        setSavedItems(loadedSaved);
      } catch {
        if (!active) return;
        setPrefsError("Could not load saved data. Using default settings.");
      } finally {
        if (active) setReady(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const setHighContrast = useCallback(
    async (next: boolean) => {
      const previousValue = settings.highContrast;
      setSettings((prev) => ({ ...prev, highContrast: next }));
      try {
        setPrefsError(null);
        await saveSetting("highContrast", next ? "1" : "0");
      } catch {
        setSettings((prev) => ({ ...prev, highContrast: previousValue }));
        setPrefsError("Could not save High Contrast setting. Restored previous value.");
      }
    },
    [settings.highContrast]
  );

  const setDataSaver = useCallback(
    async (next: boolean) => {
      const previousValue = settings.dataSaver;
      setSettings((prev) => ({ ...prev, dataSaver: next }));
      try {
        setPrefsError(null);
        await saveSetting("dataSaver", next ? "1" : "0");
      } catch {
        setSettings((prev) => ({ ...prev, dataSaver: previousValue }));
        setPrefsError("Could not save Data Saver setting. Restored previous value.");
      }
    },
    [settings.dataSaver]
  );

  const setLargeFont = useCallback(
    async (next: boolean) => {
      const previousValue = settings.largeFont;
      setSettings((prev) => ({ ...prev, largeFont: next }));
      try {
        setPrefsError(null);
        await saveSetting("largeFont", next ? "1" : "0");
      } catch {
        setSettings((prev) => ({ ...prev, largeFont: previousValue }));
        setPrefsError("Could not save Large Font setting. Restored previous value.");
      }
    },
    [settings.largeFont]
  );

  const setLastQuery = useCallback(async (query: string) => {
    const clean = query.trim();
    if (!clean) return;
    setSettings((prev) => ({ ...prev, lastQuery: clean }));
    try {
      await saveSetting("lastQuery", clean);
    } catch {
      // Ignore non-critical query persistence failure
    }
  }, []);

  const toggleSaveArtwork = useCallback(
    async (artwork: Artwork) => {
      try {
        setPrefsError(null);
        const exists = savedItems.some((item) => item.id === artwork.id);
        if (exists) {
          await removeSavedArtworkFromDb(artwork.id);
          setSavedItems((prev) => prev.filter((item) => item.id !== artwork.id));
        } else {
          await saveArtworkToDb(artwork);
          const updated = await listSavedArtworks();
          setSavedItems(updated);
        }
      } catch {
        setPrefsError("Could not update saved artworks on device.");
      }
    },
    [savedItems]
  );

  const removeSavedArtwork = useCallback(async (id: number) => {
    try {
      setPrefsError(null);
      await removeSavedArtworkFromDb(id);
      setSavedItems((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setPrefsError("Could not remove saved artwork.");
    }
  }, []);

  const savedIds = new Set(savedItems.map((item) => item.id));

  return {
    ready,
    prefsError,
    settings,
    savedItems,
    savedIds,
    setHighContrast,
    setDataSaver,
    setLargeFont,
    setLastQuery,
    toggleSaveArtwork,
    removeSavedArtwork,
  };
}