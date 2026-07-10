const CS2_APP_ID = 730;
const CS2_CONTEXT_ID = 2;
const ICON_BASE_URL = "https://community.cloudflare.steamstatic.com/economy/image/";

export type SteamProfile = {
  personaName: string;
  avatarUrl: string;
};

export async function getPlayerSummary(steamId64: string): Promise<SteamProfile> {
  const apiKey = process.env.STEAM_API_KEY;
  if (!apiKey) {
    throw new Error("STEAM_API_KEY env var is not set");
  }

  const url = new URL("https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/");
  url.searchParams.set("key", apiKey);
  url.searchParams.set("steamids", steamId64);

  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Steam GetPlayerSummaries failed: ${response.status}`);
  }

  const data = await response.json();
  const player = data?.response?.players?.[0];
  if (!player) {
    throw new Error("Steam profile not found");
  }

  return {
    personaName: player.personaname,
    avatarUrl: player.avatarfull,
  };
}

export type InventoryItem = {
  assetId: string;
  marketHashName: string;
  name: string;
  iconUrl: string;
  type: string;
  exterior: string | null;
  rarity: string | null;
  tradable: boolean;
  marketable: boolean;
  stickers: string[];
};

/**
 * Steam's economy image CDN accepts a size suffix to render a bigger version
 * of an item's icon on demand (confirmed empirically — different suffixes
 * return distinctly-sized images from the same hash).
 */
export function steamEconImageUrl(iconUrl: string, size: "128x128" | "256x256" | "512x512" | "900x900" = "512x512"): string {
  return `${iconUrl}/${size}`;
}

type SteamAsset = {
  assetid: string;
  classid: string;
  instanceid: string;
  amount: string;
};

type SteamDescriptionTag = {
  category: string;
  localized_tag_name: string;
};

type SteamItemDescriptionLine = {
  type: string;
  value: string;
};

type SteamDescription = {
  classid: string;
  instanceid: string;
  market_hash_name: string;
  name: string;
  icon_url: string;
  type: string;
  tradable: number;
  marketable: number;
  tags?: SteamDescriptionTag[];
  descriptions?: SteamItemDescriptionLine[];
};

type SteamInventoryResponse = {
  success?: number;
  error?: string;
  assets?: SteamAsset[];
  descriptions?: SteamDescription[];
};

function findTag(tags: SteamDescriptionTag[] | undefined, category: string): string | null {
  return tags?.find((tag) => tag.category === category)?.localized_tag_name ?? null;
}

/**
 * Best-effort sticker names from the item's plain-text description line
 * (e.g. "Sticker: Crown (Foil), Katowice 2019"). Steam's public inventory
 * endpoint doesn't expose per-sticker images/positions — that requires
 * talking to the Game Coordinator, which is out of scope for now.
 */
function parseStickers(lines: SteamItemDescriptionLine[] | undefined): string[] {
  const stickerLine = lines?.find((line) => line.value?.startsWith("Sticker:"));
  if (!stickerLine) return [];
  return stickerLine.value
    .replace(/^Sticker:\s*/, "")
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
}

/**
 * Fetches the user's public CS2 inventory. Steam aggressively rate-limits this
 * unauthenticated endpoint (429s that can last hours), so callers must cache
 * the result rather than calling this on every page view.
 */
export async function fetchSteamInventory(steamId64: string): Promise<InventoryItem[]> {
  const url = `https://steamcommunity.com/inventory/${steamId64}/${CS2_APP_ID}/${CS2_CONTEXT_ID}?l=english&count=2000`;

  const response = await fetchWithRetry(url);

  if (response.status === 403) {
    throw new SteamInventoryError("PRIVATE", "This Steam inventory is private.");
  }
  if (response.status === 429) {
    throw new SteamInventoryError("RATE_LIMITED", "Steam is rate-limiting inventory requests right now. Try again in a few minutes.");
  }
  if (!response.ok) {
    throw new SteamInventoryError("UNKNOWN", `Steam inventory request failed: ${response.status}`);
  }

  const data: SteamInventoryResponse = await response.json();
  if (data.success !== 1) {
    throw new SteamInventoryError("UNKNOWN", data.error ?? "Steam inventory request did not succeed.");
  }

  const descriptionsByKey = new Map<string, SteamDescription>();
  for (const description of data.descriptions ?? []) {
    descriptionsByKey.set(`${description.classid}_${description.instanceid}`, description);
  }

  const items: InventoryItem[] = [];
  for (const asset of data.assets ?? []) {
    const description = descriptionsByKey.get(`${asset.classid}_${asset.instanceid}`);
    if (!description) continue;

    items.push({
      assetId: asset.assetid,
      marketHashName: description.market_hash_name,
      name: description.name,
      iconUrl: `${ICON_BASE_URL}${description.icon_url}`,
      type: description.type,
      exterior: findTag(description.tags, "Exterior"),
      rarity: findTag(description.tags, "Rarity"),
      tradable: description.tradable === 1,
      marketable: description.marketable === 1,
      stickers: parseStickers(description.descriptions),
    });
  }

  return items;
}

export class SteamInventoryError extends Error {
  constructor(
    public code: "PRIVATE" | "RATE_LIMITED" | "UNKNOWN",
    message: string,
  ) {
    super(message);
    this.name = "SteamInventoryError";
  }
}

async function fetchWithRetry(url: string, retries = 2): Promise<Response> {
  let lastResponse: Response | undefined;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const response = await fetch(url, { cache: "no-store" });
    if (response.status !== 429) {
      return response;
    }
    lastResponse = response;
    if (attempt < retries) {
      await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** attempt));
    }
  }
  return lastResponse!;
}
