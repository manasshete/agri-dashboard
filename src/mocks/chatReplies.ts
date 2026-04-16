function snapshotLineValue(snapshot: string | undefined, key: string): string | null {
  if (!snapshot) return null;
  const prefix = `${key}=`;
  const line = snapshot.split("\n").find((l) => l.toLowerCase().startsWith(prefix.toLowerCase()));
  if (!line) return null;
  const v = line.slice(line.indexOf("=") + 1).trim();
  return v || null;
}

type MockFarmContext = {
  farmName: string;
  parcelLabel: string;
  latitude: number;
  longitude: number;
  fieldSnapshot?: string;
  liveWeather?: {
    temperatureC: number;
    windSpeedKmh: number;
    asOf?: string;
  };
};

/** Deterministic mock bot replies for demo — replace with API in production. */
export function getMockBotReply(userText: string, farm?: MockFarmContext): string {
  const t = userText.toLowerCase();
  const place =
    farm?.parcelLabel?.trim() || farm?.farmName?.trim()
      ? `${farm?.farmName ?? ""}${farm?.parcelLabel?.trim() ? ` · ${farm.parcelLabel.trim()}` : ""}`
      : "your field";
  const snapshot = farm?.fieldSnapshot?.toLowerCase() ?? "";
  const snapRaw = farm?.fieldSnapshot;
  const problemLine = snapshotLineValue(snapRaw, "currentProblem");
  const weedLine = snapshotLineValue(snapRaw, "dominantWeed");
  const howLine = snapshotLineValue(snapRaw, "howInferred");

  if (
    (t.includes("weed") ||
      t.includes("problem") ||
      t.includes("wrong") ||
      t.includes("deduce") ||
      t.includes("infer") ||
      t.includes("how do you know")) &&
    (problemLine || weedLine || howLine)
  ) {
    const bits = [
      problemLine ? `Main issue: ${problemLine}` : null,
      weedLine ? `Dominant weed (app estimate): ${weedLine}` : null,
      howLine ? `How inferred: ${howLine}` : null,
    ].filter(Boolean);
    return `For ${place}: ${bits.join(" ")}`;
  }

  if (t.includes("spray") || t.includes("window") || t.includes("wind")) {
    const w = farm?.liveWeather;
    const windLine =
      w && Number.isFinite(w.windSpeedKmh)
        ? ` Current wind from the app for your map location is about ${Math.round(w.windSpeedKmh)} km/h.`
        : "";
    if (snapshot.includes("spraywindow=")) {
      return `Based on ${place}: use the listed spray window from dashboard context and prioritize low-wind slots.${windLine} Avoid spraying when wind rises above ~15 km/h.`;
    }
    return `Based on ${place}: wind-safe spraying is usually early morning or late afternoon.${windLine} Avoid spraying if wind exceeds 15 km/h.`;
  }
  if (t.includes("pest") || t.includes("aphid") || t.includes("yellow")) {
    if (snapshot.includes("zone 3") || snapshot.includes("aphid")) {
      return `For ${place}, the affected area is Zone 3 (high risk). Recommended action: Imidacloprid around 0.5 ml/L with targeted spray only on affected zones.`;
    }
    return `Yellow spots can indicate disease stress or nutrient deficiency. For ${place}, inspect undersides of leaves and confirm pest presence before spraying.`;
  }
  if (t.includes("saving") || t.includes("save") || t.includes("money")) {
    if (snapshot.includes("costsavingsinr=")) {
      return `Dashboard context for ${place} shows measurable savings versus blanket spraying. Continue zone-based spraying to preserve chemical and cost benefits.`;
    }
    return `Using precision spraying on ${place} should reduce chemical usage and improve savings versus blanket spraying.`;
  }
  return `Namaste! I can help with ${place}: spray timing, pest IDs, dosages, and savings. Ask me about affected zones, chemical plan, or today's spray window.`;
}
