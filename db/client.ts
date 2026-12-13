import { desc, eq, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";
import * as SQLite from "expo-sqlite";
import { Artwork } from "../api/museum";

export type AppSettings = {
  highContrast: boolean;
  dataSaver: boolean;
  largeFont: boolean;
  lastQuery: string;
};

const DEFAULT_SETTINGS: AppSettings = {
  highContrast: false,
  dataSaver: false,
  largeFont: false,
  lastQuery: "cat",
};

export const savedArtworksTable = sqliteTable("saved_artworks", {
  id: integer("id").primaryKey().notNull(),
  title: text("title").notNull(),
  creator: text("creator"),
  creationDate: text("creation_date"),
  currentLocation: text("current_location"),
  tombstone: text("tombstone"),
  museumUrl: text("museum_url"),
  imageUrl: text("image_url"),
  imageAspectRatio: real("image_aspect_ratio"),
  savedAt: integer("saved_at").notNull(),
});

export const appStateTable = sqliteTable("app_state", {
  key: text("key").primaryKey().notNull(),
  value: text("value").notNull(),
});

let expoDbPromise: Promise<SQLite.SQLiteDatabase> | null = null;
let drizzleDbPromise: Promise<ReturnType<typeof drizzle>> | null = null;

async function getExpoDb(): Promise<SQLite.SQLiteDatabase> {
  if (!expoDbPromise) {
    expoDbPromise = (async () => {
      try {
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
      } catch (err) {
        expoDbPromise = null;
        throw err;
      }
    })();
  }
  return expoDbPromise;
}

async function getDrizzleDb() {
  if (!drizzleDbPromise) {
    drizzleDbPromise = (async () => {
      try {
        const expoDb = await getExpoDb();
        return drizzle(expoDb);
      } catch (err) {
        drizzleDbPromise = null;
        throw err;
      }
    })();
  }
  return drizzleDbPromise;
}

export async function loadSettings(): Promise<AppSettings> {
  const db = await getDrizzleDb();
  const rows = await db
    .select()
    .from(appStateTable)
    .where(
      inArray(appStateTable.key, [
        "highContrast",
        "dataSaver",
        "largeFont",
        "lastQuery",
      ])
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
    largeFont: map.has("largeFont")
      ? map.get("largeFont") === "1"
      : DEFAULT_SETTINGS.largeFont,
    lastQuery: map.has("lastQuery")
      ? map.get("lastQuery") ?? DEFAULT_SETTINGS.lastQuery
      : DEFAULT_SETTINGS.lastQuery,
  };
}

export async function saveSetting(
  key: "highContrast" | "dataSaver" | "largeFont" | "lastQuery",
  value: string
): Promise<void> {
  const db = await getDrizzleDb();
  await db
    .insert(appStateTable)
    .values({ key, value })
    .onConflictDoUpdate({
      target: appStateTable.key,
      set: { value },
    });
}

export async function listSavedArtworks(): Promise<Artwork[]> {
  const db = await getDrizzleDb();
  const rows = await db
    .select()
    .from(savedArtworksTable)
    .orderBy(desc(savedArtworksTable.savedAt));

  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    creator: r.creator ?? null,
    creationDate: r.creationDate ?? null,
    currentLocation: r.currentLocation ?? null,
    tombstone: r.tombstone ?? null,
    museumUrl: r.museumUrl ?? null,
    imageUrl: r.imageUrl ?? null,
    imageAspectRatio: r.imageAspectRatio ?? null,
  }));
}

export async function saveArtworkToDb(artwork: Artwork): Promise<void> {
  const db = await getDrizzleDb();
  const savedAt = Date.now();
  await db
    .insert(savedArtworksTable)
    .values({
      id: artwork.id,
      title: artwork.title,
      creator: artwork.creator ?? null,
      creationDate: artwork.creationDate ?? null,
      currentLocation: artwork.currentLocation ?? null,
      tombstone: artwork.tombstone ?? null,
      museumUrl: artwork.museumUrl ?? null,
      imageUrl: artwork.imageUrl ?? null,
      imageAspectRatio: artwork.imageAspectRatio ?? null,
      savedAt,
    })
    .onConflictDoUpdate({
      target: savedArtworksTable.id,
      set: {
        title: artwork.title,
        creator: artwork.creator ?? null,
        creationDate: artwork.creationDate ?? null,
        currentLocation: artwork.currentLocation ?? null,
        tombstone: artwork.tombstone ?? null,
        museumUrl: artwork.museumUrl ?? null,
        imageUrl: artwork.imageUrl ?? null,
        imageAspectRatio: artwork.imageAspectRatio ?? null,
        savedAt,
      },
    });
}

export async function removeSavedArtworkFromDb(id: number): Promise<void> {
  const db = await getDrizzleDb();
  await db.delete(savedArtworksTable).where(eq(savedArtworksTable.id, id));
}