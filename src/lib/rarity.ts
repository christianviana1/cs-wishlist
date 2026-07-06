const RARITY_COLORS: Record<string, string> = {
  "Consumer Grade": "#b0c3d9",
  "Industrial Grade": "#5e98d9",
  "Mil-Spec Grade": "#4b69ff",
  Restricted: "#8847ff",
  Classified: "#d32ce6",
  Covert: "#eb4b4b",
  Contraband: "#e4ae39",
  Extraordinary: "#e4ae39",
  "Base Grade": "#b0c3d9",
  "High Grade": "#4b69ff",
  Remarkable: "#8847ff",
  Exotic: "#d32ce6",
  Exceptional: "#d32ce6",
};

const DEFAULT_COLOR = "#4b5563";

export function rarityColor(rarity: string | null | undefined): string {
  if (!rarity) return DEFAULT_COLOR;
  return RARITY_COLORS[rarity] ?? DEFAULT_COLOR;
}
