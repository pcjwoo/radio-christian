import { Fragment, useMemo } from "react";
import logo from "../assets/logo.svg";
import { getVerse } from "../lib/verses";
import type { HealthView } from "../lib/streamHealth";
import { healthView, useStore } from "../store/useStore";
import { googleMapsConfig } from "./map/googleMapStyle";

const SHORTCUTS: Array<[string, string]> = [
  ["Space", "Play or pause"],
  ["← →", "Previous or next station"],
  ["↑ ↓", "Volume"],
  ["/ or S", "Search stations"],
  ["L", "Stations"],
  ["Esc", "Back to the map"],
];

const CREDITS: Array<{ role: string; name: string; href: string; licence?: string }> = [
  { role: "Station data", name: "Radio Browser", href: "https://www.radio-browser.info/" },
  ...(googleMapsConfig.apiKey
    ? [{ role: "Map", name: "Google Maps Platform", href: "https://mapsplatform.google.com/" }]
    : [
        {
          role: "Map",
          name: "Natural Earth",
          href: "https://www.naturalearthdata.com/",
          licence: "Public domain",
        },
        {
          role: "Map movement",
          name: "Leaflet",
          href: "https://leafletjs.com/",
          licence: "BSD-2-Clause",
        },
      ]),
  {
    role: "HLS playback",
    name: "hls.js",
    href: "https://github.com/video-dev/hls.js",
    licence: "Apache-2.0",
  },
  { role: "Tuning sound", name: "Tone.js", href: "https://tonejs.github.io/", licence: "MIT" },
  { role: "Icons", name: "Phosphor Icons", href: "https://phosphoricons.com/", licence: "MIT" },
  {
    role: "Typeface",
    name: "Schibsted Grotesk",
    href: "https://github.com/schibsted/schibsted-grotesk",
    licence: "SIL OFL 1.1",
  },
  { role: "Interface", name: "React", href: "https://react.dev/", licence: "MIT" },
  { role: "State", name: "Zustand", href: "https://github.com/pmndrs/zustand", licence: "MIT" },
  { role: "Build", name: "Vite", href: "https://vite.dev/", licence: "MIT" },
  { role: "Design rules", name: "Incipit", href: "https://github.com/iwjong/incipit" },
];

export function AboutPage() {
  const stations = useStore((s) => s.stations);
  const health = useStore((s) => s.health);
  const checking = useStore((s) => s.checking);
  const recheckAll = useStore((s) => s.recheckAll);
  const tuningSound = useStore((s) => s.tuningSound);
  const setTuningSound = useStore((s) => s.setTuningSound);
  const showLegacyStreams = useStore((s) => s.showLegacyStreams);
  const setShowLegacyStreams = useStore((s) => s.setShowLegacyStreams);
  const verse = getVerse();

  const counts = useMemo(() => {
    const n: Record<HealthView, number> = { ok: 0, unknown: 0, down: 0 };
    for (const station of stations) n[healthView(health, station.id)] += 1;
    return n;
  }, [stations, health]);

  return (
    <main className="screen page">
      <header className="page-head">
        <h1>About</h1>
      </header>

      <div className="stack">
        <img src={logo} alt="Radio Christian" width="96" height="96" />
        <p>
          Christian radio stations from around the world, on a map: worship, gospel, hymns and the Word.
        </p>
        <p>
          The app was designed by{" "}
          <a href="https://www.threads.com/@iwjong" target="_blank" rel="noreferrer">
            iwjong
          </a>
          . This is a green edition of{" "}
          <a href="https://iwjong.github.io/radio-klassik/" target="_blank" rel="noreferrer">
            the original Radio Klassik
          </a>
          . Stations come from an open directory that anyone can add to, so a station here is
          not an endorsement of what it teaches.
        </p>
      </div>

      <section className="section" aria-labelledby="check-title">
        <h2 id="check-title">Station check</h2>
        <p>
          This browser opens the 300 best-known streams once to hear whether they answer; the button
          below does that for all of them. A stream that answers counts as on air for a day. One that does not gets a small square, is marked off air, and is tried
          again after six hours.
        </p>
        <dl className="facts num">
          <dt>On air</dt>
          <dd>{counts.ok}</dd>
          <dt>Off air</dt>
          <dd>{counts.down}</dd>
          <dt>Not checked</dt>
          <dd>{counts.unknown}</dd>
        </dl>
        <div className="actions">
          <button type="button" className="btn" disabled={checking !== null} onClick={recheckAll}>
            Check all stations again
          </button>
        </div>
        <p className="num" role="status">
          {checking ? `Checking ${checking.done} of ${checking.total}` : ""}
        </p>
      </section>

      <section className="section" aria-labelledby="settings-title">
        <h2 id="settings-title">Settings</h2>
        <ul className="rows">
          <li className="row">
            <span className="grow" id="tuning-label">
              Tuning sound between stations
            </span>
            <button
              type="button"
              role="switch"
              className="switch"
              aria-checked={tuningSound}
              aria-labelledby="tuning-label"
              onClick={() => setTuningSound(!tuningSound)}
            />
          </li>
          <li className="row">
            <span className="grow" id="legacy-label">
              Include plain HTTP streams, which a secure page may not play
            </span>
            <button
              type="button"
              role="switch"
              className="switch"
              aria-checked={showLegacyStreams}
              aria-labelledby="legacy-label"
              onClick={() => setShowLegacyStreams(!showLegacyStreams)}
            />
          </li>
        </ul>
      </section>

      <section className="section" aria-labelledby="keys-title">
        <h2 id="keys-title">Keyboard</h2>
        <dl className="facts">
          {SHORTCUTS.map(([keys, action]) => (
            <Fragment key={keys}>
              <dt>
                <kbd>{keys}</kbd>
              </dt>
              <dd>{action}</dd>
            </Fragment>
          ))}
        </dl>
      </section>

      <section className="section" aria-labelledby="verse-title">
        <h2 id="verse-title">A verse</h2>
        <figure className="quote">
          <blockquote>“{verse.text}”</blockquote>
          <figcaption>{verse.reference} (KJV)</figcaption>
        </figure>
      </section>

      <section className="section" aria-labelledby="credits-title">
        <h2 id="credits-title">Credits</h2>
        <ul className="rows">
          {CREDITS.map(({ role, name, href, licence }) => (
            <li className="row" key={name}>
              <span className="grow">
                <strong>{role}</strong>
                <br />
                <a href={href} target="_blank" rel="noreferrer">
                  {name}
                </a>
              </span>
              {licence && <span>{licence}</span>}
            </li>
          ))}
        </ul>
        <p>Each station’s stream belongs to its broadcaster.</p>
      </section>
    </main>
  );
}
