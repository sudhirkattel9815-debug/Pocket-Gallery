import * as SQLite from "expo-sqlite";
import {drizzle} from "drizzle-orm/expo-sqlite";
import {sqliteTable,integer,text} from "drizzle-orm/sqlite-core";
import {desc,eq} from "drizzle-orm";
import type {Artwork} from "../types/artwork";
const table=sqliteTable("favorites",{artworkId:integer("artwork_id").primaryKey(),title:text("title").notNull(),creator:text("creator").notNull(),imageUrl:text("image_url"),date:text("date"),savedAt:integer("saved_at").notNull()});
const sqlite=SQLite.openDatabaseSync("pocket-gallery.db");
const db=drizzle(sqlite);
export function initializeDatabase(){sqlite.execSync("CREATE TABLE IF NOT EXISTS favorites (artwork_id INTEGER PRIMARY KEY NOT NULL,title TEXT NOT NULL,creator TEXT NOT NULL,image_url TEXT,date TEXT,saved_at INTEGER NOT NULL);")}
export async function listFavorites():Promise<Artwork[]>{const rows=await db.select().from(table).orderBy(desc(table.savedAt));return rows.map(r=>({id:r.artworkId,title:r.title,creator:r.creator,imageUrl:r.imageUrl||undefined,date:r.date||undefined}));}
export async function saveFavorite(a:Artwork){await db.insert(table).values({artworkId:a.id,title:a.title,creator:a.creator,imageUrl:a.imageUrl||null,date:a.date||null,savedAt:Date.now()}).onConflictDoUpdate({target:table.artworkId,set:{title:a.title,creator:a.creator,imageUrl:a.imageUrl||null,date:a.date||null,savedAt:Date.now()}});}
export async function removeFavorite(id:number){await db.delete(table).where(eq(table.artworkId,id));}