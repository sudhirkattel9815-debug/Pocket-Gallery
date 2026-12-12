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
  lastQuery: string;
};

export function useAppPrefs() {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<PrefsState>({
    highContrast: false,
    dataSaver: false,
    lastQuery: "cat",
  });
  const [savedItems, setSavedItems] = useState<Artwork[]>([]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [loadedSettings, loadedSaved] = await Promise.all([
          loadSettings(),
          listSavedArtworks(),
        ]);
        if (!active) return;
        setSettings(loadedSettings);
        setSavedItems(loadedSaved);
      } finally {
        if (active) setReady(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const setHighContrast = useCallback(async (next: boolean) => {
    setSettings((prev) => ({ ...prev, highContrast: next }));
    await saveSetting("highContrast", next ? "1" : "0");
  }, []);

  const setDataSaver = useCallback(async (next: boolean) => {
    setSettings((prev) => ({ ...prev, dataSaver: next }));
    await saveSetting("dataSaver", next ? "1" : "0");
  }, []);

  const setLastQuery = useCallback(async (query: string) => {
    const clean = query.trim();
    if (!clean) return;
    setSettings((prev) => ({ ...prev, lastQuery: clean }));
    await saveSetting("lastQuery", clean);
  }, []);

  const toggleSaveArtwork = useCallback(
    async (artwork: Artwork) => {
      const exists = savedItems.some((item) => item.id === artwork.id);
      if (exists) {
        await removeSavedArtworkFromDb(artwork.id);
        setSavedItems((prev) => prev.filter((item) => item.id !== artwork.id));
      } else {
        await saveArtworkToDb(artwork);
        const updated = await listSavedArtworks();
        setSavedItems(updated);
      }
    },
    [savedItems]
  );

  const removeSavedArtwork = useCallback(async (id: number) => {
    await removeSavedArtworkFromDb(id);
    setSavedItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const savedIds = new Set(savedItems.map((item) => item.id));

  return {
    ready,
    settings,
    savedItems,
    savedIds,
    setHighContrast,
    setDataSaver,
    setLastQuery,
    toggleSaveArtwork,
    removeSavedArtwork,
  };
}
