import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Leaf, SendHorizontal } from "lucide-react";
import { sendChatMessage } from "@/api/chatClient";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { LanguageSelect } from "@/components/ui/LanguageSelect";
import { mockFieldStats, mockFields } from "@/mocks/fields";
import { useFarmSettings } from "@/hooks/useFarmSettings";
import { useDashboardData } from "@/hooks/useDashboardData";
import { useActiveWeatherLocation } from "@/hooks/useActiveWeatherLocation";
import { useLiveWeather } from "@/hooks/useLiveWeather";

type Role = "user" | "assistant";

interface Msg {
  id: string;
  role: Role;
  text: string;
  at: number;
}

const groqConfigured = Boolean(import.meta.env.VITE_GROQ_API_KEY?.trim());

function toTitleCase(v: string): string {
  return v
    .trim()
    .split(/\s+/)
    .map((w) => `${w.charAt(0).toUpperCase()}${w.slice(1)}`)
    .join(" ");
}

export function ChatbotPage() {
  const { t } = useTranslation();
  const { farmName, parcelLabel, latitude, longitude } = useFarmSettings();
  const { data: dashboardData } = useDashboardData();
  const [activeLat, activeLng] = useActiveWeatherLocation([latitude, longitude]);
  const { data: weather } = useLiveWeather(activeLat, activeLng);
  const allFields = dashboardData?.fields?.length ? dashboardData.fields : mockFields;
  const [selectedFieldId, setSelectedFieldId] = useState<string>("");
  const demoField = allFields.find((f) => f.id === selectedFieldId) ?? allFields[0] ?? mockFields[0];
  const selectedInsight = dashboardData?.fieldInsights?.[demoField.id];
  const demoStats = selectedInsight
    ? {
        ...mockFieldStats,
        coveragePct: selectedInsight.coveragePct,
        chemicalsSavedPct: selectedInsight.chemicalsSavedPct,
        threatSummary: selectedInsight.threatSummary,
        threatLevel: selectedInsight.threatLevel,
        sprayWindow: selectedInsight.sprayWindow,
        costSavingsInr: selectedInsight.costSavingsInr,
      }
    : dashboardData?.fieldStats ?? mockFieldStats;
  const demoSprayPlan = dashboardData?.sprayPlan;
  const demoThreats = dashboardData?.threats ?? [];
  const topThreat = dashboardData?.threats?.[0];
  const displayFarmName = toTitleCase((demoField.farmName || farmName).trim());
  const displayParcel = toTitleCase((demoField.fieldName || parcelLabel.trim() || "").trim());
  const demoAcres = Number(demoField.acres.toFixed(1));
  const prompts = useMemo(
    () => [
      {
        q: selectedInsight
          ? `What action should I take for ${selectedInsight.threatSummary} in ${demoField.fieldName}?`
          : topThreat
          ? `What action should I take for ${topThreat.title} in ${topThreat.zoneName}?`
          : "Any urgent pest risk in my field?",
        cat: "Pest & Disease",
      },
      {
        q: demoSprayPlan
          ? `How to spray ${demoSprayPlan.totalChemicalL}L safely over ${demoSprayPlan.zonesToSpray} zones?`
          : `How much spray for ${demoAcres} acres?`,
        cat: "Spray & Dosage",
      },
      {
        q: `Explain my current savings of ₹${demoStats.costSavingsInr.toLocaleString("en-IN")}.`,
        cat: "Reports & Savings",
      },
      {
        q:
          weather && Number.isFinite(weather.windSpeedKmh)
            ? `Is now good to spray with wind ${Math.round(weather.windSpeedKmh)} km/h?`
            : "Is now a good spray window for this field?",
        cat: "Crop Advice",
      },
      {
        q: `What is wrong with ${demoField.fieldName} right now, which weed is most common, and how was that figured out?`,
        cat: "Field health",
      },
    ],
    [selectedInsight, demoField.fieldName, topThreat, demoSprayPlan, demoAcres, demoStats.costSavingsInr, weather]
  );
  const selectedParcelLabel = demoField.fieldName || parcelLabel;

  useEffect(() => {
    if (selectedFieldId) return;
    if (allFields[0]?.id) setSelectedFieldId(allFields[0].id);
  }, [selectedFieldId, allFields]);
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text) return;
    setErr(null);
    setInput("");
    const userMsg: Msg = {
      id: crypto.randomUUID(),
      role: "user",
      text,
      at: Date.now(),
    };
    setMsgs((m) => [...m, userMsg]);
    setTyping(true);
    try {
      const thread = msgs.map((m) => ({ role: m.role, content: m.text }));
      thread.push({ role: "user", content: text });
      const zoneSummary = (dashboardData?.zones ?? [])
        .map((z) => `${z.name}(${z.level}, ${z.acres}ac, status:${z.status})`)
        .join("; ");
      const threatSummary = demoThreats
        .map((th) => `${th.title} in ${th.zoneName} (${th.level}) -> ${th.recommended}`)
        .join("; ");
      const fieldSnapshot = [
        `fieldId=${demoField.id}, field=${demoField.fieldName}, acres=${demoField.acres}, farm=${demoField.farmName}`,
        `coveragePct=${demoStats.coveragePct}, chemicalsSavedPct=${demoStats.chemicalsSavedPct}, costSavingsInr=${demoStats.costSavingsInr}`,
        `threat=${demoStats.threatLevel}:${demoStats.threatSummary}, sprayWindow=${demoStats.sprayWindow}`,
        selectedInsight?.currentProblem
          ? `currentProblem=${selectedInsight.currentProblem.replace(/\s+/g, " ").trim()}`
          : "",
        selectedInsight?.dominantWeed
          ? `dominantWeed=${selectedInsight.dominantWeed.trim()}${
              selectedInsight.weedCoverPctApprox != null
                ? ` (~${selectedInsight.weedCoverPctApprox}% sampled cover)`
                : ""
            }`
          : "",
        selectedInsight?.deductionBasis
          ? `howInferred=${selectedInsight.deductionBasis.replace(/\s+/g, " ").trim()}`
          : "",
        selectedInsight?.keyIssues?.length ? `issues=${selectedInsight.keyIssues.join(" | ")}` : "",
        selectedInsight?.recommendation ? `farmRecommendation=${selectedInsight.recommendation}` : "",
        dashboardData?.sprayPlan
          ? `sprayPlan zones=${dashboardData.sprayPlan.zonesToSpray}/${dashboardData.sprayPlan.totalZones}, totalChemicalL=${dashboardData.sprayPlan.totalChemicalL}, etaHours=${dashboardData.sprayPlan.estimatedHours}, batteries=${dashboardData.sprayPlan.batteryCycles}`
          : "",
        zoneSummary ? `zones: ${zoneSummary}` : "",
        threatSummary ? `threats: ${threatSummary}` : "",
      ]
        .filter(Boolean)
        .join("\n");
      const reply = await sendChatMessage({
        messages: thread,
        farm: {
          farmName: demoField.farmName || farmName,
          parcelLabel: selectedParcelLabel,
          latitude,
          longitude,
          fieldSnapshot,
          liveWeather:
            weather &&
            Number.isFinite(weather.temperatureC) &&
            Number.isFinite(weather.windSpeedKmh)
              ? {
                  temperatureC: weather.temperatureC,
                  windSpeedKmh: weather.windSpeedKmh,
                  asOf: weather.fetchedAt,
                }
              : undefined,
        },
      });
      setMsgs((m) => [
        ...m,
        { id: crypto.randomUUID(), role: "assistant", text: reply, at: Date.now() },
      ]);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Error");
    } finally {
      setTyping(false);
      queueMicrotask(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight }));
    }
  }, [
    input,
    msgs,
    farmName,
    latitude,
    longitude,
    dashboardData,
    demoField,
    demoStats,
    demoThreats,
    selectedInsight,
    selectedParcelLabel,
    weather,
  ]);

  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col gap-4 lg:flex-row">
      <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-72">
        <div>
          <label
            htmlFor="chat-field"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-textSecondary"
          >
            {t("map.fieldSelect")}
          </label>
          <select
            id="chat-field"
            className="mb-3 w-full min-h-touch rounded-button border border-borderDefault bg-cardWhite px-3 py-2 text-sm font-medium"
            value={demoField.id}
            onChange={(e) => setSelectedFieldId(e.target.value)}
          >
            {allFields.map((f) => (
              <option key={f.id} value={f.id}>
                {f.fieldName} · {f.acres} ac
              </option>
            ))}
          </select>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-textSecondary">
            {t("chatPage.suggested")}
          </p>
          <div className="flex flex-col gap-4">
            {Array.from(new Set(prompts.map((p) => p.cat))).map((cat) => (
              <div key={cat}>
                <p className="mb-1.5 text-xs font-medium text-deepNavy">{cat}</p>
                <div className="flex flex-wrap gap-2">
                  {prompts
                    .filter((p) => p.cat === cat)
                    .map((p) => (
                      <button
                        key={p.q}
                        type="button"
                        className="rounded-full border border-borderDefault bg-cardWhite px-3 py-1.5 text-left text-xs font-medium text-textPrimary shadow-sm hover:border-primaryBlue/40 hover:bg-botBubble focus-visible:outline focus-visible:outline-2 focus-visible:outline-primaryBlue"
                        onClick={() => setInput(p.q)}
                      >
                        {p.q}
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <Card className="mt-auto border-agriGreen/20 bg-agriGreen/5">
          <p className="text-xs font-semibold text-agriGreen">{t("chatPage.fieldCardTitle")}</p>
          <p className="mt-1 text-sm font-medium text-textPrimary">
            {displayFarmName}
            {displayParcel ? ` · ${displayParcel}` : ""} — {t("map.acres", { n: demoAcres })}
          </p>
          <p className="mt-2 text-xs text-textSecondary">
            {t("chatPage.lastSpray", { when: selectedInsight?.lastSpray ?? "Today" })}
          </p>
          <p className="text-xs text-textSecondary">
            {t("chatPage.threat", {
              level: demoStats.threatLevel === "high" ? t("map.high") : demoStats.threatLevel,
            })}
          </p>
          <p className="text-xs text-agriGreen">
            {weather
              ? `Weather: ${Math.round(weather.temperatureC)}°C, ${Math.round(weather.windSpeedKmh)} km/h`
              : `${t("chatPage.weatherOk")} ✓`}
          </p>
        </Card>
      </aside>

      <section className="flex min-h-[420px] flex-1 flex-col rounded-card border border-borderDefault bg-cardWhite shadow-card">
        <div
          ref={listRef}
          className="flex-1 space-y-4 overflow-y-auto p-4 md:p-6"
          aria-live="polite"
        >
          {msgs.length === 0 ? (
            <div className="mx-auto flex max-w-md flex-col items-center py-12 text-center">
              <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-botBubble text-3xl" aria-hidden>
                🌾
              </span>
              <h2 className="text-xl font-semibold text-deepNavy">{t("chatPage.welcomeTitle")}</h2>
              <p className="mt-2 text-sm text-textSecondary">
                {t("chatPage.welcomeBody", { farmName })}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {prompts.slice(0, 3).map((p) => (
                  <Button key={p.q} variant="secondary" type="button" onClick={() => setInput(p.q)}>
                    {p.q.length > 28 ? `${p.q.slice(0, 28)}…` : p.q}
                  </Button>
                ))}
              </div>
            </div>
          ) : null}

          {msgs.map((m) =>
            m.role === "user" ? (
              <div key={m.id} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl border border-primaryBlue/30 bg-cardWhite px-4 py-2.5 text-sm text-textPrimary shadow-sm">
                  {m.text}
                  <p className="mt-1 text-[10px] text-textSecondary">
                    {new Date(m.at).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
            ) : (
              <div key={m.id} className="flex justify-start gap-2">
                <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-agriGreen/15" aria-hidden>
                  <Leaf className="h-4 w-4 text-agriGreen" />
                </span>
                <div className="max-w-[85%] rounded-2xl bg-botBubble px-4 py-2.5 text-sm text-textPrimary">
                  {m.text}
                  <MetricHint text={m.text} />
                </div>
              </div>
            )
          )}

          {typing ? (
            <div className="flex items-center gap-2 ps-9 text-sm text-textSecondary">
              <Leaf className="h-4 w-4 animate-pulse text-agriGreen" aria-hidden />
              {t("chatPage.thinking")}
            </div>
          ) : null}
          {err ? <p className="text-sm text-threatRed">{err}</p> : null}
        </div>

        <div className="border-t border-borderDefault p-3 md:p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <div className="shrink-0 sm:min-w-[120px]">
              <LanguageSelect compact />
            </div>
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-button border border-borderDefault bg-cardWhite px-2 py-1">
              <input
                className="min-h-touch min-w-0 flex-1 bg-transparent px-2 text-base outline-none"
                placeholder={t("chatPage.placeholder")}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void send();
                  }
                }}
                maxLength={2000}
                aria-label={t("chatPage.placeholder")}
              />
              <Button
                type="button"
                className="shrink-0 !min-h-10 !px-3"
                disabled={typing || !input.trim()}
                onClick={() => void send()}
                aria-label={t("chatPage.send")}
              >
                <SendHorizontal className="h-5 w-5" />
                <span className="hidden sm:inline">{t("chatPage.send")}</span>
              </Button>
            </div>
          </div>
          {input.length > 200 ? (
            <p className="mt-1 text-end text-[10px] text-textSecondary">{input.length} / 2000</p>
          ) : null}
          <p
            className={`mt-2 text-center text-xs md:text-start ${groqConfigured ? "text-agriGreen" : "text-textSecondary"}`}
          >
            {groqConfigured ? t("chatPage.groqLive") : t("chatPage.groqDemo")}
          </p>
        </div>
      </section>
    </div>
  );
}

function MetricHint({ text }: { text: string }) {
  if (!text.toLowerCase().includes("imidacloprid") && !text.toLowerCase().includes("zone")) {
    return null;
  }
  return (
    <div className="mt-3 rounded-lg border border-borderDefault bg-cardWhite p-3 text-xs shadow-sm">
      <p className="font-semibold text-deepNavy">Chemical: Imidacloprid</p>
      <p className="text-textSecondary">Dose: 0.5 ml per litre</p>
      <p className="text-textSecondary">Total for Zone 3: 12 L</p>
      <p className="text-textSecondary">Best time: 6–8 AM</p>
    </div>
  );
}
