"use client";

import { BASE } from "@/lib/base";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  MapPin,
  Plane,
  RefreshCw,
  TrainFront,
} from "lucide-react";
import MotionShell from "@/components/MotionShell";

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
      <header className="sticky top-0 z-30 border-b border-[#bfd0e6] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="dk-display text-lg sm:text-xl font-bold text-[#102541] whitespace-nowrap">
              NYC Airport
            </span>
            <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-widest text-[#1557a0]">
              airport.nycsubway.app
            </span>
          </div>

          <nav className="flex shrink-0 items-center gap-2.5 sm:gap-3 text-xs font-medium text-[#53657d]">
            <a href="https://nycsubway.app" className="inline-flex items-center gap-1 hover:underline">
              <TrainFront className="h-3.5 w-3.5 text-[#1557a0]" />
              Subway
            </a>
            <a href="https://crowd.nycsubway.app" className="hover:underline">
              Crowds
            </a>
            <a href="https://pitstop.nycsubway.app" className="hidden sm:inline hover:underline">
              Pitstop
            </a>
            <a
              href="https://www.checkmyblock.me"
              className="inline-flex items-center gap-1 font-semibold text-[#102541] hover:underline"
            >
              <MapPin className="h-3.5 w-3.5 text-[#1557a0]" />
              CheckMyBlock
              <ArrowUpRight className="h-3 w-3 opacity-60" />
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14 space-y-8">
        <section className="grid gap-8 border-b border-[#bfd0e6] pb-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div className="space-y-3">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1557a0]">
              Live MTA + LIRR + Bus Comparator
            </div>
            <h1 data-reveal-text className="dk-display text-4xl font-semibold text-[#102541] sm:text-5xl">
              <span className="line-mask">
                <span className="reveal-item">Fastest way to</span>
              </span>
              <span className="line-mask">
                <span className="reveal-item">JFK, LGA &amp; EWR.</span>
              </span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#53657d]">
              Checks live MTA Subway &amp; LIRR alerts in real time so you pick the fastest rail or
              bus route instead of guessing—or paying $90 for an Uber.
            </p>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-3 border border-[#bfd0e6] bg-white">
              {(["JFK", "LGA", "EWR"] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAirport(a)}
                  className={`flex items-center justify-center gap-1.5 py-3 text-sm font-bold border-r last:border-r-0 border-[#bfd0e6] ${
                    airport === a ? "bg-[#1557a0] text-white" : "text-[#102541] hover:bg-[#d7e5f7]"
                  }`}
                >
                  <Plane className="h-3.5 w-3.5" />
                  {a}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex border border-[#bfd0e6] bg-white p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setOrigin("brooklyn")}
                  className={`px-3 py-1 font-semibold ${
                    origin === "brooklyn" ? "bg-[#102541] text-white" : "text-[#53657d]"
                  }`}
                >
                  From Brooklyn
                </button>
                <button
                  type="button"
                  onClick={() => setOrigin("manhattan")}
                  className={`px-3 py-1 font-semibold ${
                    origin === "manhattan" ? "bg-[#102541] text-white" : "text-[#53657d]"
                  }`}
                >
                  From Manhattan
                </button>
              </div>

              <button
                type="button"
                data-magnetic="0.25"
                onClick={() => loadRoutes(origin, airport)}
                className="inline-flex items-center gap-1.5 border border-[#bfd0e6] bg-white px-3 py-1.5 text-xs font-bold text-[#1557a0]"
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
            className="border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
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
                className={`border bg-white p-5 space-y-2.5 ${
                  idx === 0 ? "border-[#1557a0] border-2" : "border-[#bfd0e6]"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="bg-[#d7e5f7] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#1557a0]">
                        {r.badge}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-[11px] font-bold ${
                          alertsUnknown
                            ? "text-[#53657d]"
                            : r.status === "Good"
                            ? "text-emerald-700"
                            : "text-amber-700"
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
                    <h2 className="dk-display mt-1.5 text-xl font-semibold text-[#102541]">
                      {r.name}
                    </h2>
                  </div>

                  <div className="text-right font-mono">
                    <div className="flex items-center justify-end gap-1 text-xl font-bold text-[#102541]">
                      <Clock className="h-4 w-4 text-[#1557a0]" />~{r.estMins}m
                    </div>
                    <div className="text-xs text-[#53657d]">{r.cost}</div>
                  </div>
                </div>

                <p className="text-sm text-[#53657d]">{r.steps}</p>

                {r.alerts.length > 0 && (
                  <div className="border-t border-[#bfd0e6] pt-2 space-y-1">
                    {r.alerts.map((al, i) => (
                      <div key={i} className="bg-amber-50 px-3 py-1.5 text-xs text-amber-900">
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

        <footer className="mt-14 flex flex-wrap items-center justify-between gap-2 border-t border-[#bfd0e6] pt-6 text-xs text-[#53657d]">
          <span>Built by Drevic — Need a custom web app or site?</span>
          <a
            href="https://drevic.com?ref=airport"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[#1557a0] hover:underline"
          >
            drevic.com
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </footer>
      </main>
    </div>
  );
}
