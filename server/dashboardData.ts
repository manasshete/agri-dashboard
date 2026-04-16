import type { Plugin } from "vite";
import type { IncomingMessage, ServerResponse } from "node:http";
import { MongoClient } from "mongodb";

type ThreatLevel = "high" | "medium" | "low" | "healthy";

type DashboardDocument = {
  fields: Array<{
    id: string;
    farmName: string;
    fieldName: string;
    acres: number;
  }>;
  fieldInsights?: Record<
    string,
    {
      threatSummary: string;
      threatLevel: ThreatLevel;
      sprayWindow: string;
      costSavingsInr: number;
      chemicalsSavedPct: number;
      coveragePct: number;
      keyIssues: string[];
      recommendation: string;
      lastSpray: string;
      currentProblem: string;
      dominantWeed: string;
      weedCoverPctApprox: number;
      deductionBasis: string;
    }
  >;
  fieldBoundary: [number, number][];
  dronePath?: [number, number][];
  zones: Array<{
    id: string;
    name: string;
    acres: number;
    level: ThreatLevel;
    polygon: [number, number][];
    detection?: string;
    confidencePct?: number;
    recommendedSpray?: string;
    status: "pending" | "scheduled" | "completed" | "skipped";
  }>;
  fieldStats: {
    coveragePct: number;
    chemicalsSavedPct: number;
    threatSummary: string;
    threatLevel: ThreatLevel;
    sprayWindow: string;
    costSavingsInr: number;
  };
  sprayPlan: {
    zonesToSpray: number;
    totalZones: number;
    totalChemicalL: number;
    estimatedHours: number;
    batteryCycles: number;
  };
  threats: Array<{
    id: string;
    title: string;
    zoneId: string;
    zoneName: string;
    acres: number;
    level: ThreatLevel;
    recommended: string;
  }>;
  updatedAt: string;
};

const DEFAULT_DB_NAME = "agrisense";
const DEFAULT_COLLECTION = "dashboard";

const syntheticDocument = (): DashboardDocument => ({
  fields: [
    { id: "demo-field-1", farmName: "Demo Smart Farm", fieldName: "Akola Showcase Plot", acres: 12.8 },
    { id: "demo-field-2", farmName: "Demo Smart Farm", fieldName: "South Cotton Parcel", acres: 9.4 },
  ],
  fieldInsights: {
    "demo-field-1": {
      threatSummary: "Zone 3 Aphid infestation",
      threatLevel: "high",
      sprayWindow: "Today 6-10 AM",
      costSavingsInr: 4120,
      chemicalsSavedPct: 41,
      coveragePct: 79,
      keyIssues: ["Aphid hotspot in Zone 3", "Whitefly spread in Zone 4"],
      recommendation: "Targeted Imidacloprid spray for Zone 3, neem-based follow-up for Zone 4.",
      lastSpray: "Today",
      currentProblem:
        "Main issue is sucking pests: aphids concentrated in Zone 3 with whitefly building in Zone 4; weeds are secondary but Parthenium is the widest-spread species along field margins.",
      dominantWeed: "Parthenium (Congress grass)",
      weedCoverPctApprox: 12,
      deductionBasis:
        "Pest zones from drone RGB + multispectral stress maps aligned with sticky-trap counts (last 48h). Dominant weed from stratified quadrat scouting along drone grid vs CV weed patch map: Parthenium had highest cover share (~12% of sampled quadrats) vs other species.",
    },
    "demo-field-2": {
      threatSummary: "Nutrient stress patch",
      threatLevel: "medium",
      sprayWindow: "Today 4-6 PM",
      costSavingsInr: 2680,
      chemicalsSavedPct: 34,
      coveragePct: 71,
      keyIssues: ["Mild nitrogen stress", "Early sucking pest signs at south edge"],
      recommendation: "Micronutrient foliar mix and monitor pest counts before insecticide use.",
      lastSpray: "Yesterday",
      currentProblem:
        "South edge shows nitrogen stress and early sucking-pest activity below spray threshold; moisture-loving sedges are strongest in furrows.",
      dominantWeed: "Cyperus (nutgrass)",
      weedCoverPctApprox: 8,
      deductionBasis:
        "Nutrient stress inferred from NDVI gradient vs reference rows and leaf chlorosis in scout photos. Nutgrass ranked highest in furrow/wetter strips using drone shape + greenness texture; ~8% of row length dominated by sedges in samples.",
    },
  },
  fieldBoundary: [
    [20.7099, 77.0003],
    [20.7143, 77.0008],
    [20.7148, 77.0066],
    [20.7094, 77.0061],
  ],
  dronePath: [
    [20.7102, 77.0008],
    [20.7141, 77.0012],
    [20.7140, 77.0023],
    [20.7101, 77.0019],
    [20.7102, 77.0031],
    [20.7142, 77.0035],
    [20.7141, 77.0046],
    [20.7101, 77.0042],
    [20.7100, 77.0054],
    [20.7144, 77.0058],
  ],
  zones: [
    {
      id: "z1",
      name: "Zone 1",
      acres: 2.1,
      level: "healthy",
      polygon: [
        [20.7102, 77.0010],
        [20.7119, 77.0012],
        [20.7118, 77.0029],
        [20.7101, 77.0027],
      ],
      status: "completed",
    },
    {
      id: "z3",
      name: "Zone 3",
      acres: 3.2,
      level: "high",
      polygon: [
        [20.7120, 77.0012],
        [20.7140, 77.0014],
        [20.7139, 77.0032],
        [20.7119, 77.0030],
      ],
      detection: "Aphid infestation",
      confidencePct: 82,
      recommendedSpray: "Imidacloprid 0.5ml/L — 14L total",
      status: "pending",
    },
    {
      id: "z4",
      name: "Zone 4",
      acres: 2.6,
      level: "medium",
      polygon: [
        [20.7101, 77.0030],
        [20.7118, 77.0032],
        [20.7117, 77.0050],
        [20.7100, 77.0048],
      ],
      detection: "Whitefly activity",
      confidencePct: 69,
      recommendedSpray: "Neem oil based — 10L total",
      status: "scheduled",
    },
    {
      id: "z6",
      name: "Zone 6",
      acres: 2.0,
      level: "low",
      polygon: [
        [20.7119, 77.0032],
        [20.7141, 77.0034],
        [20.7140, 77.0054],
        [20.7118, 77.0052],
      ],
      detection: "Mild nutrient stress",
      confidencePct: 58,
      recommendedSpray: "Micronutrient foliar mix — 9L total",
      status: "scheduled",
    },
  ],
  fieldStats: {
    coveragePct: 79,
    chemicalsSavedPct: 41,
    threatSummary: "Zone 3",
    threatLevel: "high",
    sprayWindow: "Today 6-10 AM",
    costSavingsInr: 4120,
  },
  sprayPlan: {
    zonesToSpray: 3,
    totalZones: 6,
    totalChemicalL: 33,
    estimatedHours: 2.1,
    batteryCycles: 2,
  },
  threats: [
    {
      id: "t1",
      title: "Aphid Infestation",
      zoneId: "z3",
      zoneName: "Zone 3",
      acres: 3.2,
      level: "high",
      recommended: "Imidacloprid",
    },
    {
      id: "t2",
      title: "Whitefly activity",
      zoneId: "z4",
      zoneName: "Zone 4",
      acres: 2.6,
      level: "medium",
      recommended: "Neem-based spray",
    },
    {
      id: "t3",
      title: "Nutrient stress",
      zoneId: "z6",
      zoneName: "Zone 6",
      acres: 2.0,
      level: "low",
      recommended: "Micronutrient foliar spray",
    },
  ],
  updatedAt: new Date().toISOString(),
});

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function sanitize(doc: DashboardDocument): DashboardDocument {
  const { _id: _ignored, ...rest } = doc as DashboardDocument & { _id?: unknown };
  return {
    ...rest,
    updatedAt: rest.updatedAt || new Date().toISOString(),
  };
}

function isDashboardDocument(v: unknown): v is DashboardDocument {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    Array.isArray(o.fields) &&
    Array.isArray(o.fieldBoundary) &&
    Array.isArray(o.zones) &&
    !!o.fieldStats &&
    !!o.sprayPlan &&
    Array.isArray(o.threats)
  );
}

export function dashboardDataPlugin(env: Record<string, string>): Plugin {
  const mongoUri = (env.MONGODB_URI ?? "").trim();
  const dbName = (env.MONGODB_DB_NAME ?? DEFAULT_DB_NAME).trim();
  const collectionName = (env.MONGODB_DASHBOARD_COLLECTION ?? DEFAULT_COLLECTION).trim();
  const seedOnStart =
    (env.MONGODB_SEED_SYNTHETIC ?? "true").trim().toLowerCase() === "true";

  let client: MongoClient | null = null;
  let cache: DashboardDocument | null = null;
  let cacheAt = 0;

  const getSynthetic = (): DashboardDocument => sanitize(syntheticDocument());

  const getFromMongo = async (): Promise<DashboardDocument | null> => {
    if (!mongoUri) return null;

    if (!client) {
      client = new MongoClient(mongoUri);
      await client.connect();
    }

    const col = client.db(dbName).collection(collectionName);
    if (seedOnStart) {
      const synthetic = getSynthetic();
      await col.replaceOne({}, synthetic, { upsert: true });
    }
    const raw = await col.findOne({});
    let doc: DashboardDocument | null = isDashboardDocument(raw) ? sanitize(raw) : null;
    if (!doc) {
      doc = getSynthetic();
      await col.insertOne(doc);
      console.info("[dashboard-data] seeded synthetic dashboard document.");
    }
    return doc;
  };

  return {
    name: "agrisense-dashboard-data",
    configureServer(server) {
      if (mongoUri) {
        console.info(`[dashboard-data] using MongoDB collection ${dbName}.${collectionName}`);
      } else {
        console.warn("[dashboard-data] MONGODB_URI missing, serving in-memory synthetic data.");
      }

      server.middlewares.use(
        "/api/dashboard-data",
        async (_req: IncomingMessage, res: ServerResponse) => {
          try {
            const now = Date.now();
            if (cache && now - cacheAt < 15000) {
              sendJson(res, 200, cache);
              return;
            }

            const doc = (await getFromMongo()) ?? getSynthetic();
            cache = doc;
            cacheAt = now;
            sendJson(res, 200, doc);
          } catch (err) {
            console.warn("[dashboard-data] failed:", err);
            sendJson(res, 500, { error: "dashboard_data_failed" });
          }
        }
      );
    },
    async closeBundle() {
      if (client) {
        await client.close();
        client = null;
      }
    },
  };
}
