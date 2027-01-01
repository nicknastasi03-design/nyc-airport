"use client";

import { BASE } from "@/lib/base";
import { steadyFetch } from "@/lib/load";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, RefreshCw } from "lucide-react";
import MotionShell from "@/components/MotionShell";
import ToolModel, { ToolLcd } from "@/components/ToolModel";

interface RouteOption {
  id: string;
  name: string;
  steps: string[];
  estMins: number;
  cost: string;
  status: "Good" | "Caution" | "Delayed";
  alerts: string[];
  badge: string;
}

interface AirportResponse {
  origin: string;
  airport: string;
  routes: RouteOption[];
  checkedAt: string;
  feedsOk?: { subway: boolean; lirr: boolean };
}

const AIRPORTS = [["JFK", "JFK"], ["LGA", "LaGuardia"], ["EWR", "Newark"]] as const;
const AIRPORT_NAME: Record<string, string> = Object.fromEntries(AIRPORTS);
const BOROUGH: Record<string, string> = { brooklyn: "Brooklyn", manhattan: "Manhattan" };

export default function Tool({ children }: { children?: ReactNode }) {
  const [origin, setOrigin] = useState<"brooklyn" | "manhattan">("brooklyn");
  const [airport, setAirport] = useState<"JFK" | "LGA" | "EWR">("JFK");
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [data, setData] = useState<AirportResponse | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const loadRoutes = useCallback(async (orig: string, air: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setFailed(false);
    try {
      const res = await steadyFetch(
        `${BASE}/api/airport?origin=${encodeURIComponent(orig)}&airport=${encodeURIComponent(air)}`,
        { signal: controller.signal }
      );
      if (!res.ok) throw new Error(String(res.status));
      setData((await res.json()) as AirportResponse);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setData(null);
      setFailed(true);
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => loadRoutes(origin, airport), 0);
    return () => clearTimeout(t);
  }, [origin, airport, loadRoutes]);

  const best = data?.routes[0];
  const trip = `${AIRPORT_NAME[data?.airport ?? airport]} from ${BOROUGH[data?.origin ?? origin]}`;
  const down = data?.feedsOk
    ? [!data.feedsOk.subway && "MTA subway alerts", !data.feedsOk.lirr && "LIRR alerts"].filter(Boolean).join(", ")
    : "";
  const refresh = () => loadRoutes(origin, airport);

  return (
    <div className="min-h-screen">
      <MotionShell />
      <main className="mx-auto max-w-5xl px-4 pb-24 sm:px-6">
        <section className="nn-hero">
          <div>
            <h1>How to get to JFK, LaGuardia &amp; Newark.</h1>
            <p>
              By train to JFK: subway or LIRR, then the AirTrain, $11.75 to $16. LaGuardia: $3 by
              subway and bus. Newark: NJ Transit from Penn Station, $17.25.
            </p>
          </div>

          <ToolModel slug="airport" />
          <div className="nn-deck">
            {best ? (
              <ToolLcd
                value={`${best.estMins} min`}
                note={`about, from ${BOROUGH[data.origin]} to ${AIRPORT_NAME[data.airport]}`}
                label={best.name}
                busy={loading}
                share={down ? null : { slug: "airport", title: trip, answer: `About ${best.estMins} min`, notes: [`${best.name}.`, "An estimate from live MTA and LIRR alerts when this was checked."] }}
              />
            ) : failed && !loading ? (
              <ToolLcd value="No answer." note="The live alerts didn't load." label={trip} />
            ) : (
              <ToolLcd value="Checking" note="Reading live MTA and LIRR alerts" label={trip} busy />
            )}
            <div className="nn-ctl">
              {failed && !loading && (
                <>
                  <p role="alert" className="sr-only">The live alerts didn&apos;t load.</p>
                  <button type="button" onClick={refresh} className="nn-key min-h-13 rounded-xl px-5">
                    Try again
                  </button>
                </>
              )}
              <div className="nn-keys is-grid" role="group" aria-label="Airport">
                {AIRPORTS.map(([code, name]) => (
                  <button key={code} type="button" aria-pressed={airport === code} onClick={() => setAirport(code)} className="nn-k">
                    {name}
                  </button>
                ))}
              </div>
              <div className="nn-keys" role="group" aria-label="Leaving from">
                {(["brooklyn", "manhattan"] as const).map((o) => (
                  <button key={o} type="button" aria-pressed={origin === o} onClick={() => setOrigin(o)} className="nn-k">
                    From {BOROUGH[o]}
                  </button>
                ))}
              </div>
              {down && (
                <p role="status" className="nn-note">
                  Some city data didn&apos;t load ({down}). Try again in a minute.
                </p>
              )}
            </div>
          </div>
        </section>

        {data && (
          <section aria-live="polite" aria-busy={loading} aria-labelledby="routes-heading" className="ap-routes">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
              <div>
                <h2 id="routes-heading" className="dk-display text-[2rem]">{trip}</h2>
                <p className="mt-2 text-[0.9375rem] text-[var(--c-muted)]">
                  Times are rough. Alerts checked {new Date(data.checkedAt).toLocaleTimeString("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" })}.
                </p>
              </div>
              <button type="button" onClick={refresh} className="nn-key inline-flex min-h-13 items-center gap-2 rounded-xl px-5">
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden />
                Refresh
              </button>
            </div>

            <ol className="mt-6">
              {data.routes.map((r) => {
                const alertsUnknown =
                  r.id.startsWith("lirr")
                    ? data.feedsOk?.lirr === false
                    : data.feedsOk?.subway === false;
                // NJ Transit, PATH and bus alerts are not read, so never show those routes as clear.
                const notChecked =
                  r.id === "path-newark"
                    ? "PATH and NJ Transit alerts not checked"
                    : r.id === "njt-penn" && r.status === "Good"
                    ? "NJ Transit alerts not checked"
                    : (r.id === "q70-jackson" || r.id === "m60-125") && r.status === "Good"
                    ? "Bus alerts not checked"
                    : null;
                const clear = r.status === "Good" && !alertsUnknown && !notChecked;
                return (
                  <li key={r.id} className="grid gap-x-10 gap-y-3 border-t border-[var(--c-border)] py-6 sm:grid-cols-[13rem_minmax(0,1fr)]">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 sm:block">
                      <p className="ap-time">{r.estMins} min</p>
                      <p className="text-[1.0625rem] font-bold sm:mt-2">{r.cost}</p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[0.9375rem] font-bold text-[var(--c-accent)]">{r.badge}</p>
                      <h3 className="mt-1 text-[1.5rem] leading-[1.1]">{r.name}</h3>
                      <ol className="mt-3 list-decimal space-y-1 pl-5 text-base leading-snug">
                        {r.steps.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ol>
                      <p className={`mt-3 flex items-start gap-2 text-[0.9375rem] font-semibold ${clear ? "text-[var(--c-ok)]" : alertsUnknown || notChecked ? "text-[var(--c-muted)]" : "text-[var(--c-warn)]"}`}>
                        {clear ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />}
                        {alertsUnknown && r.id !== "path-newark"
                          ? "Alert status unavailable"
                          : notChecked
                          ? notChecked
                          : r.status === "Good"
                          ? r.id.startsWith("lirr")
                            ? "No LIRR delay alerts"
                            : "No active alerts"
                          : "Active MTA alert"}
                      </p>
                      {r.alerts.map((al, i) => (
                        <p key={i} className="mt-2 border-l-4 border-[var(--c-warn)] pl-3 text-[0.9375rem] leading-snug">
                          {al}
                        </p>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        )}

        {children}

        <footer className="mt-14 flex flex-wrap items-center justify-between gap-x-4 border-t border-[var(--c-border)] pt-4 text-[0.875rem] text-[var(--c-muted)]">
          <span>Built by Drevic. Need a custom web app or site?</span>
          <a href="https://drevic.com?ref=airport" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center font-semibold text-[var(--c-accent)] underline underline-offset-4">
            drevic.com
          </a>
        </footer>
      </main>
    </div>
  );
}
