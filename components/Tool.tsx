"use client";

import { BASE } from "@/lib/base";
import { steadyFetch } from "@/lib/load";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Plane,
  RefreshCw,
} from "lucide-react";
import MotionShell from "@/components/MotionShell";
import ToolModel, { ToolLcd } from "@/components/ToolModel";

interface RouteOption {
  id: string;
  name: string;
  steps: string;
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

  return (
    <div className="min-h-screen overflow-x-hidden">
      <MotionShell />
      <main className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14 space-y-8">
        <section className="nn-hero">
          <div className="space-y-3">
            <div className="text-[0.8125rem] font-semibold text-[var(--c-accent)]">
              Subway and LIRR alerts, live
            </div>
            <h1 data-reveal-text className="dk-display text-4xl font-semibold text-[var(--c-ink)] sm:text-5xl">
              <span className="line-mask">
                <span className="reveal-item">How to get to</span>
              </span>{" "}
              <span className="line-mask">
                <span className="reveal-item">JFK, LaGuardia &amp; Newark.</span>
              </span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[var(--c-muted)]">
              By train to JFK: subway or LIRR, then the AirTrain, $11.75 to $16. LaGuardia: $3 by
              subway and bus. Newark: NJ Transit from Penn Station, $17.25.
            </p>
          </div>

          <ToolModel slug="airport" />
          <div className="nn-deck">
            <ToolLcd label={`${airport} from ${origin === "brooklyn" ? "Brooklyn" : "Manhattan"}`} value={data?.routes[0] ? `~${data.routes[0].estMins} min` : undefined} note={data?.routes[0] && !loading ? data.routes[0].name : failed ? "The live alerts didn't load. Press Refresh to try again" : "Checking live MTA and LIRR alerts"} busy={loading} />
            <div className="nn-ctl">
            <div className="nn-keys is-grid">
              {(["JFK", "LGA", "EWR"] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAirport(a)}
                  className={`nn-k ${
                    airport === a ? "is-on" : ""
                  }`}
                >
                  <Plane className="h-3.5 w-3.5" />
                  {a}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="nn-keys justify-self-start">
                <button
                  type="button"
                  onClick={() => setOrigin("brooklyn")}
                  className={`nn-k ${
                    origin === "brooklyn" ? "is-on" : ""
                  }`}
                >
                  From Brooklyn
                </button>
                <button
                  type="button"
                  onClick={() => setOrigin("manhattan")}
                  className={`nn-k ${
                    origin === "manhattan" ? "is-on" : ""
                  }`}
                >
                  From Manhattan
                </button>
              </div>

              <button
                type="button"
                data-magnetic="0.25"
                onClick={() => loadRoutes(origin, airport)}
                className="nn-k"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </button>
            </div>
            </div>
          </div>
        </section>

        {data && data.feedsOk && (!data.feedsOk.subway || !data.feedsOk.lirr) && (
          <div
            role="status"
            className="nn-note bg-[var(--c-warn-soft)] p-4 text-sm text-[var(--c-warn)]"
          >
            Some city data didn&apos;t load (
            {[!data.feedsOk.subway && "MTA subway alerts", !data.feedsOk.lirr && "LIRR alerts"]
              .filter(Boolean)
              .join(", ")}
            ). Try again in a minute.
          </div>
        )}

        {data && (
          <section aria-live="polite" aria-busy={loading} className="space-y-3">
            {data.routes.map((r, idx) => {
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
              return (
              <div
                key={r.id}
                className={`nn-sheet space-y-2.5 ${
                  idx === 0 ? "is-lead" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[var(--c-surface-2)] px-2 py-0.5 text-[0.8125rem] font-semibold text-[var(--c-accent)]">
                        {r.badge}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-[0.6875rem] font-bold ${
                          alertsUnknown || notChecked
                            ? "text-[var(--c-muted)]"
                            : r.status === "Good"
                            ? "text-[var(--c-ok)]"
                            : "text-[var(--c-warn)]"
                        }`}
                      >
                        {r.status === "Good" && !alertsUnknown && !notChecked ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <AlertTriangle className="h-3.5 w-3.5" />
                        )}
                        {alertsUnknown && r.id !== "path-newark"
                          ? "Alert status unavailable"
                          : notChecked
                          ? notChecked
                          : r.status === "Good"
                          ? r.id.startsWith("lirr")
                            ? "No LIRR Delay Alerts"
                            : "No Active Alerts"
                          : "Active MTA Alert"}
                      </span>
                    </div>
                    <h2 className="dk-display mt-1.5 text-xl font-semibold text-[var(--c-ink)]">
                      {r.name}
                    </h2>
                  </div>

                  <div className="shrink-0 text-right font-mono">
                    <div className="flex items-center justify-end gap-1 text-xl font-bold text-[var(--c-ink)]">
                      <Clock className="h-4 w-4 text-[var(--c-accent)]" />~{r.estMins}m
                    </div>
                    <div className="text-xs text-[var(--c-muted)]">{r.cost}</div>
                  </div>
                </div>

                <p className="text-sm text-[var(--c-muted)]">{r.steps}</p>

                {r.alerts.length > 0 && (
                  <div className="border-t border-[var(--c-border)] pt-2 space-y-1">
                    {r.alerts.map((al, i) => (
                      <div key={i} className="border-l-[3px] border-l-[var(--c-ink)] bg-[var(--c-surface)] px-3 py-1.5 text-xs text-[var(--c-ink)]">
                        {al}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              );
            })}
          </section>
        )}

        {children}


        <footer className="mt-14 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--c-border)] pt-6 text-xs text-[var(--c-muted)]">
          <span>Built by Drevic. Need a custom web app or site?</span>
          <a
            href="https://drevic.com?ref=airport"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[var(--c-accent)] hover:underline"
          >
            drevic.com
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </footer>
      </main>
    </div>
  );
}
