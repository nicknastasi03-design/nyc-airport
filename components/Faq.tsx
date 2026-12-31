import type { ReactNode } from "react";
import { FAQ, RELATED, SITE } from "@/lib/seo";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": `${SITE.url}#app`,
      name: SITE.name,
      url: SITE.url,
      description: SITE.tagline,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      isPartOf: { "@type": "WebSite", name: "NYC Now", url: "https://nycnow.app/" },
      publisher: { "@type": "Organization", name: "Drevic", url: "https://drevic.com" },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE.url}#faq`,
      mainEntity: FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

// Official figures checked 2026-12-29. Sources are linked under the table.
const TRIPS: Array<[string, string, string, string]> = [
  ["JFK from Penn Station", "E train, AirTrain", "$11.75", "50 min"],
  ["JFK from Penn Station", "LIRR, AirTrain", "$14, peak $16", "30 min"],
  ["JFK from Grand Central", "E train, AirTrain", "$11.75", "55 min"],
  ["JFK from Grand Central", "LIRR, AirTrain", "$14, peak $16", "30 min"],
  ["JFK from Lower Manhattan", "A train, AirTrain", "$11.75", "60 min"],
  ["JFK from Downtown Brooklyn", "A train, AirTrain", "$11.75", "60+ min"],
  ["JFK from Downtown Brooklyn", "LIRR at Atlantic Terminal, AirTrain", "$14, peak $16", "50+ min"],
  ["LaGuardia (Terminals B, C)", "Subway to Jackson Heights, Q70 bus", "$3", "Not listed"],
  ["LaGuardia from 125th St", "M60 bus", "$3", "Not listed"],
  ["Newark from Penn Station", "NJ Transit, AirTrain", "$17.25", "30 min"],
  ["Newark from Brooklyn", "Subway to Penn Station, NJ Transit", "$20.25", "Not listed"],
  ["Newark from Grand Central, Bryant Park or Port Authority", "Express bus", "$23.50", "50 min"],
];

const SOURCES = [
  ["JFK airport", "https://www.jfkairport.com/to-from-airport/public-transportation"],
  ["JFK AirTrain", "https://www.jfkairport.com/to-from-airport/air-train"],
  ["LaGuardia airport", "https://www.laguardiaairport.com/to-from-airport/public-transportation"],
  ["MTA buses", "https://www.mta.info/guides/riding-the-bus"],
  ["NJ Transit", "https://www.njtransit.com/airport"],
  ["Newark airport", "https://www.newarkairport.com/to-from-airport/public-transportation"],
  ["Newark AirTrain", "https://www.newarkairport.com/to-from-airport/air-train"],
];

const LINK = "font-semibold text-[var(--c-accent)] hover:underline";

/** Server-rendered fare table, questions, related tools and structured data, shown above the footer. */
export default function Faq(): ReactNode {
  return (
    <>
      <section aria-labelledby="fares-heading" className="mt-14">
        <h2 id="fares-heading" className="dk-display text-2xl font-semibold sm:text-3xl">
          Airport fares and typical times
        </h2>
        <div className="nn-sheet mt-4 overflow-x-auto">
          <table className="ap-fares w-full text-left text-sm">
            <thead>
              <tr>
                {["Trip", "Route", "Fare", "Time"].map((h) => (
                  <th key={h} scope="col" className="px-2 py-2 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--c-border)] border-t border-[var(--c-border)]">
              {TRIPS.map(([trip, route, fare, time]) => (
                <tr key={trip + route}>
                  <th scope="row" className="px-2 py-2 align-top font-semibold">{trip}</th>
                  <td className="px-2 py-2 align-top text-[var(--c-muted)]">{route}</td>
                  <td className="px-2 py-2 align-top">{fare}</td>
                  <td className="px-2 py-2 align-top text-[var(--c-muted)]">{time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--c-muted)]">
          <p>
            Three riders to JFK by subway pay $26.75: $9 in subway fares plus a $17.75 AirTrain group fare
            ($8.75 for the first rider, $4.50 for each extra one, up to 5). All must tap the same card or phone
            within 5 minutes. One rider who keeps using one card pays at most $43.50 in AirTrain fares in 30 days.
          </p>
          <p>
            Buying the NJ Transit ticket on board adds $5. Late at night, check{" "}
            <a href="https://nycnow.app/night" className={LINK}>overnight train service</a>. With bags or a group,
            compare the <a href="https://nycnow.app/taxi" className={LINK}>cab fare to the airport</a>.
          </p>
          <p>
            Checked December 29, 2026. Times are the airport&apos;s estimates, not live. NYC Now is not the city or
            the MTA. Sources:{" "}
            {SOURCES.map(([name, href], i) => (
              <span key={href}>
                {i > 0 && ", "}
                <a href={href} className={LINK}>{name}</a>
              </span>
            ))}
            .
          </p>
        </div>
      </section>
      <section aria-labelledby="faq-heading" className="mt-14">
        <h2 id="faq-heading" className="dk-display text-2xl font-semibold sm:text-3xl">
          Questions
        </h2>
        <div className="nn-sheet mt-4 divide-y divide-[var(--c-border)]">
          {FAQ.map((f) => (
            <details key={f.q} className="group px-4 py-3 sm:px-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">
                <h3 className="text-base">{f.q}</h3>
                <span aria-hidden="true" className="text-[var(--c-muted)] transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-[var(--c-muted)]">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      <section aria-labelledby="related-heading" className="mt-10">
        <h2 id="related-heading" className="dk-display text-2xl font-semibold sm:text-3xl">
          Related tools
        </h2>
        <ul className="mt-3 text-sm text-[var(--c-muted)]">
          {RELATED.map((r) => (
            <li key={r.slug}>
              <a href={r.slug === "subway" ? "https://nycsubway.app/" : `https://nycnow.app/${r.slug}`} className="inline-flex min-h-11 items-center font-semibold text-[var(--c-accent)] hover:underline">
                {r.name}
              </a>
              : {r.what}
            </li>
          ))}
        </ul>
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
