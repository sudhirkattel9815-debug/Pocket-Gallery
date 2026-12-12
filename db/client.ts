import * as SQLite from "expo-sqlite";
import { Artwork } from "../api/museum";

export type AppSettings = {
  highContrast: boolean;
  dataSaver: boolean;
  lastQuery: string;
};

const DEFAULT_SETTINGS: AppSettings = {
  highContrast: false,
  dataSaver: false,
  lastQuery: "cat",
};

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync("pocket_gallery.db");
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS saved_artworks (
          id INTEGER PRIMARY KEY NOT NULL,
          title TEXT NOT NULL,
          creator TEXT,
          creation_date TEXT,
          current_location TEXT,
          tombstone TEXT,
          museum_url TEXT,
          image_url TEXT,
          image_aspect_ratio REAL,
          saved_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS app_state (
          key TEXT PRIMARY KEY NOT NULL,
          value TEXT NOT NULL
        );
      `);
      return db;
    })();
  }
  return dbPromise;
}

export async function loadSettings(): Promise<AppSettings> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ key: string; value: string }>(
    "SELECT key, value FROM app_state WHERE key IN ('highContrast', 'dataSaver', 'lastQuery')"
  );

  const map = new Map<string, string>();
  for (const r of rows) {
    map.set(r.key, r.value);
  }

  return {
    highContrast: map.has("highContrast")
      ? map.get("highContrast") === "1"
      : DEFAULT_SETTINGS.highContrast,
    dataSaver: map.has("dataSaver")
      ? map.get("dataSaver") === "1"
      : DEFAULT_SETTINGS.dataSaver,
    lastQuery: map.has("lastQuery")
      ? map.get("lastQuery") ?? DEFAULT_SETTINGS.lastQuery
      : DEFAULT_SETTINGS.lastQuery,
  };
}

export async function saveSetting(
  key: "highContrast" | "dataSaver" | "lastQuery",
  value: string
): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    "INSERT INTO app_state (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    [key, value]
  );
}

export async function listSavedArtworks(): Promise<Artwork[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{
    id: number;
    title: string;
    creator: string | null;
    creation_date: string | null;
    current_location: string | null;
    tombstone: string | null;
    museum_url: string | null;
    image_url: string | null;
    image_aspect_ratio: number | null;
  }>(
    `SELECT id, title, creator, creation_date, current_location, tombstone, museum_url, image_url, image_aspect_ratio
     FROM saved_artworks
     ORDER BY saved_at DESC`
  );

  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    creator: r.creator,
    creationDate: r.creation_date,
    currentLocation: r.current_location,
    tombstone: r.tombstone,
    museumUrl: r.museum_url,
    imageUrl: r.image_url,
    imageAspectRatio: r.image_aspect_ratio,
  }));
}

export async function saveArtworkToDb(artwork: Artwork): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO saved_artworks (
      id, title, creator, creation_date, current_location, tombstone, museum_url, image_url, image_aspect_ratio, saved_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      creator = excluded.creator,
      creation_date = excluded.creation_date,
      current_location = excluded.current_location,
      tombstone = excluded.tombstone,
      museum_url = excluded.museum_url,
      image_url = excluded.image_url,
      image_aspect_ratio = excluded.image_aspect_ratio,
      saved_at = excluded.saved_at`,
    [
      artwork.id,
      artwork.title,
      artwork.creator,
      artwork.creationDate,
      artwork.currentLocation,
      artwork.tombstone,
      artwork.museumUrl,
      artwork.imageUrl,
      artwork.imageAspectRatio,
      Date.now(),
    ]
  );
}

export async function removeSavedArtworkFromDb(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM saved_artworks WHERE id = ?", [id]);
}
