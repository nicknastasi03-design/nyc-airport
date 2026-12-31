import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 30;

// Fares checked 2026-12-28: subway $3.00, AirTrain JFK $8.75, LIRR CityTicket $5.25 off-peak / $7.25 peak.
// Checked 2026-12-29: NJ Transit NY Penn to Newark Airport $17.25 (includes AirTrain). PATH fare not confirmed.
// AirTrain prices may rise in 2027.

const SUBWAY_ALERTS_URL =
  "https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/camsys%2Fsubway-alerts.json";
const LIRR_ALERTS_URL =
  "https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/camsys%2Flirr-alerts.json";

interface MtaEntity {
  id?: string;
  alert?: {
    active_period?: Array<{ start?: number | string; end?: number | string }>;
    informed_entity?: Array<{ route_id?: string }>;
    header_text?: { translation?: Array<{ text?: string }> };
    effect?: string;
  };
}

/** The feed also carries work planned weeks ahead. Only what is in effect right now changes a trip today. */
function inEffect(e: MtaEntity): boolean {
  const now = Date.now() / 1000;
  const spans = e.alert?.active_period ?? [];
  return !spans.length || spans.some((p) => Number(p.start || 0) <= now && now < (Number(p.end) || Infinity));
}

async function fetchJson<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": "NYCAirport/1.0" },
      signal: controller.signal,
      // Never stored: Next would hand the first visitor after a quiet spell an answer of any age.
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.searchParams.get("origin") || "brooklyn";
  const airport = request.nextUrl.searchParams.get("airport") || "JFK";

  const [subRes, lirrRes] = await Promise.allSettled([
    fetchJson<{ entity?: MtaEntity[] }>(SUBWAY_ALERTS_URL),
    fetchJson<{ entity?: MtaEntity[] }>(LIRR_ALERTS_URL),
  ]);

  const subwayAlerts = (subRes.status === "fulfilled" ? subRes.value.entity || [] : []).filter(inEffect).map((e) => ({
    id: e.id || "",
    routes: (e.alert?.informed_entity || []).map((x) => x.route_id).filter(Boolean) as string[],
    header: e.alert?.header_text?.translation?.[0]?.text || "",
    effect: e.alert?.effect || "ALERT",
  }));

  const lirrAlerts = (lirrRes.status === "fulfilled" ? lirrRes.value.entity || [] : []).filter(inEffect).map((e) => ({
    id: e.id || "",
    header: e.alert?.header_text?.translation?.[0]?.text || "",
    effect: e.alert?.effect || "ALERT",
  }));

  const findRouteAlerts = (routes: string[]) =>
    subwayAlerts.filter((a) => a.routes.some((r) => routes.includes(r))).slice(0, 3);

  const lirrDelays = lirrAlerts.filter((a) => /delay|suspend|cancel/i.test(a.header));
  const lirrHasDelay = lirrDelays.length > 0;

  type RouteOption = {
    id: string;
    name: string;
    steps: string;
    estMins: number;
    cost: string;
    status: "Good" | "Caution" | "Delayed";
    alerts: string[];
    badge: string;
  };

  const routes: RouteOption[] = [];

  if (airport === "JFK") {
    const aAlerts = findRouteAlerts(["A"]);
    const eAlerts = findRouteAlerts(["E"]);
    const bqAlerts = findRouteAlerts(["2", "3", "B", "Q"]);

    if (origin === "brooklyn") {
      routes.push({
        id: "lirr-atlantic",
        name: "LIRR (Atlantic Terminal) → Jamaica → AirTrain",
        steps: "B/Q/2/3 to Atlantic → LIRR to Jamaica (19m) → AirTrain",
        estMins: lirrHasDelay ? 66 : 50,
        cost: "$14–$16, +$3 subway",
        status: lirrHasDelay ? "Caution" : "Good",
        alerts: lirrDelays.slice(0, 2).map((a) => a.header),
        badge: lirrHasDelay ? "Check LIRR" : "Fastest",
      });
      routes.push({
        id: "a-howard",
        name: "A Train (Far Rockaway) → Howard Beach → AirTrain",
        steps: "Subway to Nostrand/Hoyt-Schermerhorn → A to Howard Beach → AirTrain",
        estMins: aAlerts.length ? 77 : 60,
        cost: "$11.75",
        status: aAlerts.length ? "Caution" : "Good",
        alerts: aAlerts.map((a) => a.header),
        badge: "Cheapest",
      });
      routes.push({
        id: "e-sutphin",
        name: "2/3/B/Q → E Train → Sutphin Blvd → AirTrain",
        steps: "Connect to E train → Sutphin Blvd-Archer Av → AirTrain",
        estMins: eAlerts.length || bqAlerts.length ? 78 : 65,
        cost: "$11.75",
        status: eAlerts.length || bqAlerts.length ? "Caution" : "Good",
        alerts: [...eAlerts, ...bqAlerts].slice(0, 2).map((a) => a.header),
        badge: "Backup",
      });
    } else {
      routes.push({
        id: "lirr-penn",
        name: "LIRR (Penn / Grand Central) → Jamaica → AirTrain",
        steps: "LIRR CityTicket/Peak to Jamaica (20m) → JFK AirTrain",
        estMins: lirrHasDelay ? 46 : 30,
        cost: "$14.00–$16.00",
        status: lirrHasDelay ? "Caution" : "Good",
        alerts: lirrDelays.slice(0, 2).map((a) => a.header),
        badge: lirrHasDelay ? "Check LIRR" : "Fastest",
      });
      routes.push({
        id: "e-sutphin",
        name: "E Train → Sutphin Blvd-Archer Av → AirTrain",
        steps: "Direct E train from Midtown → Sutphin Blvd → AirTrain",
        estMins: eAlerts.length ? 68 : 54,
        cost: "$11.75",
        status: eAlerts.length ? "Caution" : "Good",
        alerts: eAlerts.map((a) => a.header),
        badge: "Cheapest",
      });
      routes.push({
        id: "a-howard",
        name: "A Train (Far Rockaway) → Howard Beach → AirTrain",
        steps: "Direct A train from Lower Manhattan/Penn → Howard Beach → AirTrain",
        estMins: aAlerts.length ? 72 : 60,
        cost: "$11.75",
        status: aAlerts.length ? "Caution" : "Good",
        alerts: aAlerts.map((a) => a.header),
        badge: "One-Seat",
      });
    }
  } else if (airport === "LGA") {
    const efmrAlerts = findRouteAlerts(["E", "F", "M", "R", "7"]);
    const nqAlerts = findRouteAlerts(["N", "W", "Q", "2", "3"]);

    routes.push({
      id: "q70-jackson",
      name: "Subway to Jackson Hts → Free Q70 LaGuardia Link",
      steps: "E/F/M/R/7 to 74 St-Jackson Hts → Free Q70 bus to LGA Terminals B and C",
      estMins: efmrAlerts.length ? 62 : origin === "brooklyn" ? 54 : 38,
      cost: "$3.00",
      status: efmrAlerts.length ? "Caution" : "Good",
      alerts: efmrAlerts.map((a) => a.header),
      badge: "$3.00, free Q70",
    });
    routes.push({
      id: "m60-125",
      name: "M60 SBS (125th St / Astoria Blvd) → LGA",
      steps: "2/3/4/5/6/A/B/C/D to 125 St (or N/W to Astoria Blvd) → M60 SBS",
      estMins: nqAlerts.length ? 68 : 52,
      cost: "$3.00",
      status: nqAlerts.length ? "Caution" : "Good",
      alerts: nqAlerts.map((a) => a.header),
      badge: "Uptown / Astoria",
    });
  } else {
    const aceAlerts = findRouteAlerts(["A", "C", "E", "1", "2", "3"]);
    routes.push({
      id: "njt-penn",
      name: "NJ Transit (Penn Station) → EWR AirTrain",
      steps: "Subway to Penn Station → NJ Transit NEC/NJCL to Newark Airport → AirTrain",
      estMins: aceAlerts.length ? 55 : origin === "brooklyn" ? 52 : 30,
      cost: origin === "brooklyn" ? "$20.25 with subway" : "$17.25",
      status: aceAlerts.length ? "Caution" : "Good",
      alerts: aceAlerts.map((a) => a.header),
      badge: "Fastest",
    });
    routes.push({
      id: "path-newark",
      name: "PATH (WTC) → Newark Penn → NJ Transit",
      steps: "PATH from WTC to Newark Penn → NJ Transit to Newark Airport station → AirTrain",
      estMins: 58,
      cost: "About $12 + PATH fare",
      status: "Good",
      alerts: [],
      badge: "Via PATH",
    });
  }

  routes.sort((a, b) => a.estMins - b.estMins);

  const allOk = subRes.status === "fulfilled" && lirrRes.status === "fulfilled";

  return NextResponse.json(
    {
      origin,
      airport,
      routes,
      feedsOk: {
        subway: subRes.status === "fulfilled",
        lirr: lirrRes.status === "fulfilled",
      },
      checkedAt: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": allOk ? "public, s-maxage=60, stale-while-revalidate=180" : "no-store",
      },
    }
  );
}
