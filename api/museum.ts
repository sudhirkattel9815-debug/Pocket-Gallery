const BASE = "https://openaccess-api.clevelandart.org/api/artworks/";

type ApiImageInfo = {
  url?: string;
  width?: string;
  height?: string;
};

type ApiArtwork = {
  id: number;
  title?: string;
  creation_date?: string | null;
  current_location?: string | null;
  tombstone?: string | null;
  url?: string | null;
  creators?: { description?: string }[];
  images?: {
    web?: ApiImageInfo;
  } | null;
};

export type Artwork = {
  id: number;
  title: string;
  creator: string | null;
  creationDate: string | null;
  currentLocation: string | null;
  tombstone: string | null;
  museumUrl: string | null;
  imageUrl: string | null;
  imageAspectRatio: number | null;
};

function parseAspectRatio(width?: string, height?: string): number | null {
  const w = Number(width);
  const h = Number(height);
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
    return null;
  }
  return w / h;
}

function cleanText(value?: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function searchArtworks(
  query: string,
  skip = 0,
  limit = 12,
  signal?: AbortSignal
): Promise<{ total: number; items: Artwork[] }> {
  const cleanQuery = query.trim();
  const url =
    BASE +
    "?q=" +
    encodeURIComponent(cleanQuery) +
    "&has_image=1&cc0=1" +
    "&skip=" +
    skip +
    "&limit=" +
    limit +
    "&fields=id,title,creators,creation_date,current_location,tombstone,url,images";

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error("REQUEST_FAILED");
  }

  const json: { info?: { total?: number }; data?: ApiArtwork[] } =
    await response.json();

  const items: Artwork[] = (json.data ?? []).map((a) => {
    const web = a.images?.web;
    return {
      id: a.id,
      title: cleanText(a.title) ?? "Untitled artwork",
      creator: cleanText(a.creators?.[0]?.description),
      creationDate: cleanText(a.creation_date),
      currentLocation: cleanText(a.current_location),
      tombstone: cleanText(a.tombstone),
      museumUrl: cleanText(a.url),
      imageUrl: cleanText(web?.url),
      imageAspectRatio: parseAspectRatio(web?.width, web?.height),
    };
  });

  return {
    total: typeof json.info?.total === "number" ? json.info.total : items.length,
    items,
  };
}
