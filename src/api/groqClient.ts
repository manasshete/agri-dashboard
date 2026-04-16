const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

export type FarmChatContext = {
  farmName: string;
  parcelLabel: string;
  latitude: number;
  longitude: number;
  /** Compact synthetic/live dashboard snapshot for grounded responses. */
  fieldSnapshot?: string;
  /** Current conditions from the app (Open-Meteo) at the active map location — not on-field sensors. */
  liveWeather?: {
    temperatureC: number;
    windSpeedKmh: number;
    asOf?: string;
  };
};

function buildSystemPrompt(farm?: FarmChatContext): string {
  const base =
    "You are AgriSense, a helpful agricultural advisor for Indian farmers. " +
    "Give clear, practical answers about crops, pests, diseases, spray timing, safety, and savings. " +
    "Use simple language. When mentioning money, use ₹ (INR). " +
    "If unsure, say so and suggest consulting a local agricultural officer. " +
    "Keep replies concise unless the farmer asks for detail.";
  if (!farm) return base;
  const parcel = farm.parcelLabel.trim() ? `, field/parcel: "${farm.parcelLabel.trim()}"` : "";
  const weatherBlock =
    farm.liveWeather &&
    Number.isFinite(farm.liveWeather.temperatureC) &&
    Number.isFinite(farm.liveWeather.windSpeedKmh)
      ? ` The app provides current nearby weather (forecast API at map coordinates): ${Math.round(farm.liveWeather.temperatureC)}°C, wind ${Math.round(farm.liveWeather.windSpeedKmh)} km/h` +
        (farm.liveWeather.asOf ? ` (as of ${farm.liveWeather.asOf}).` : ".") +
        " When the user asks about temperature or wind, use these numbers. Do not say you lack weather data or tell them only to check an app — you may cite these values. " +
        "This is not on-field sensor data; say it is from the app's weather for their map location if asked."
      : "";
  return (
    base +
    ` The farmer's saved farm is "${farm.farmName.trim()}"${parcel}. ` +
    `Their map anchor is approximately latitude ${farm.latitude}, longitude ${farm.longitude} (decimal degrees). ` +
    weatherBlock +
    (farm.fieldSnapshot?.trim()
      ? ` Use the following dashboard field snapshot as authoritative app context:\n${farm.fieldSnapshot.trim()}\n` +
        "When the snapshot includes lines like currentProblem=, dominantWeed=, or howInferred=, use them to answer what is wrong with the field, which weed dominates, and how that was estimated (do not invent different species or methods unless the farmer adds new info)."
      : "")
  );
}

const MAX_TURNS = 24;

export async function sendGroqChat(
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  farm: FarmChatContext | undefined,
  apiKey: string
): Promise<string> {
  const model =
    (import.meta.env.VITE_GROQ_MODEL as string | undefined)?.trim() ||
    "llama-3.3-70b-versatile";

  const recent = messages.length > MAX_TURNS ? messages.slice(-MAX_TURNS) : messages;

  const body = {
    model,
    messages: [{ role: "system" as const, content: buildSystemPrompt(farm) }, ...recent],
    temperature: 0.5,
    max_tokens: 1024,
  };

  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
    error?: { message?: string };
  };

  if (!res.ok) {
    const msg = data.error?.message ?? `Groq API error (${res.status})`;
    throw new Error(msg);
  }

  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("Empty response from Groq");
  return text;
}
