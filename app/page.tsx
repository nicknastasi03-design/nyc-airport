"use client";

import { BASE } from "@/lib/base";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Plane,
  RefreshCw,
} from "lucide-react";
import MotionShell from "@/components/MotionShell";
import ToolDrawing from "@/components/ToolDrawing";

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

export default function Home() {
  const [origin, setOrigin] = useState<"brooklyn" | "manhattan">("brooklyn");
  const [airport, setAirport] = useState<"JFK" | "LGA" | "EWR">("JFK");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AirportResponse | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const loadRoutes = useCallback(async (orig: string, air: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    try {
      const res = await fetch(
        `${BASE}/api/airport?origin=${encodeURIComponent(orig)}&airport=${encodeURIComponent(air)}`,
        { signal: controller.signal }
      );
      if (res.ok) setData((await res.json()) as AirportResponse);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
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
        <section className="grid gap-8 border-b border-[var(--c-border)] pb-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div className="space-y-3">
            <div className="text-[0.8125rem] font-semibold text-[var(--c-accent)]">
              Live MTA + LIRR + Bus Comparator
            </div>
            <h1 data-reveal-text className="dk-display text-4xl font-semibold text-[var(--c-ink)] sm:text-5xl">
              <span className="line-mask">
                <span className="reveal-item">Fastest way to</span>
              </span>
              <span className="line-mask">
                <span className="reveal-item">JFK, LGA &amp; EWR.</span>
              </span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[var(--c-muted)]">
              Checks live MTA Subway &amp; LIRR alerts in real time so you pick the fastest rail or
              bus route instead of guessing—or paying $90 for an Uber.
            </p>
          </div>

          <div className="space-y-3">
            <ToolDrawing className="mb-6 hidden lg:block" />
            <div className="rounded-xl grid grid-cols-3 overflow-hidden border border-[var(--c-border)] bg-[var(--c-surface)]">
              {(["JFK", "LGA", "EWR"] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAirport(a)}
                  className={`flex items-center justify-center gap-1.5 py-3 text-sm font-bold border-r last:border-r-0 border-[var(--c-border)] ${
                    airport === a ? "nn-key text-[var(--c-surface)]" : "text-[var(--c-ink)] hover:bg-[var(--c-surface-2)]"
                  }`}
                >
                  <Plane className="h-3.5 w-3.5" />
                  {a}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="rounded-xl inline-flex border border-[var(--c-border)] bg-[var(--c-surface)] p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setOrigin("brooklyn")}
                  className={`rounded-md px-3 py-1 font-semibold ${
                    origin === "brooklyn" ? "bg-[var(--c-graphite)] text-[var(--c-surface)]" : "text-[var(--c-muted)]"
                  }`}
                >
                  From Brooklyn
                </button>
                <button
                  type="button"
                  onClick={() => setOrigin("manhattan")}
                  className={`rounded-md px-3 py-1 font-semibold ${
                    origin === "manhattan" ? "bg-[var(--c-graphite)] text-[var(--c-surface)]" : "text-[var(--c-muted)]"
                  }`}
                >
                  From Manhattan
                </button>
              </div>

              <button
                type="button"
                data-magnetic="0.25"
                onClick={() => loadRoutes(origin, airport)}
                className="rounded-lg inline-flex items-center gap-1.5 border border-[var(--c-border)] bg-[var(--c-surface)] px-3 py-1.5 text-xs font-bold text-[var(--c-accent)]"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </button>
            </div>
          </div>
        </section>

        {data && data.feedsOk && (!data.feedsOk.subway || !data.feedsOk.lirr) && (
          <div
            role="status"
            className="rounded-xl border border-[var(--c-warn)] bg-[var(--c-warn-soft)] p-4 text-sm text-[var(--c-warn)]"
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
                r.id === "path-newark"
                  ? false
                  : r.id.startsWith("lirr")
                  ? data.feedsOk?.lirr === false
                  : data.feedsOk?.subway === false;
              return (
              <div
                key={r.id}
                className={`rounded-xl border bg-[var(--c-surface)] p-5 space-y-2.5 ${
                  idx === 0 ? "border-[var(--c-accent)] border-2" : "border-[var(--c-border)]"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[var(--c-surface-2)] px-2 py-0.5 text-[0.8125rem] font-semibold text-[var(--c-accent)]">
                        {r.badge}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-[0.6875rem] font-bold ${
                          alertsUnknown
                            ? "text-[var(--c-muted)]"
                            : r.status === "Good"
                            ? "text-[var(--c-ok)]"
                            : "text-[var(--c-warn)]"
                        }`}
                      >
                        {r.status === "Good" && !alertsUnknown ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <AlertTriangle className="h-3.5 w-3.5" />
                        )}
                        {alertsUnknown
                          ? "Alert status unavailable"
                          : r.status === "Good"
                          ? "No Active Alerts"
                          : "Active MTA Alert"}
                      </span>
                    </div>
                    <h2 className="dk-display mt-1.5 text-xl font-semibold text-[var(--c-ink)]">
                      {r.name}
                    </h2>
                  </div>

                  <div className="text-right font-mono">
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
                      <div key={i} className="bg-[var(--c-warn-soft)] px-3 py-1.5 text-xs text-[var(--c-warn)]">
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
