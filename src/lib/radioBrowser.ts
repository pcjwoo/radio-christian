import type { RawStation, Station } from "./types";
import { countryCentroid, countryName, regionCentroid } from "./geo";
import { isChristianStation } from "./christianFilter";
import { applyCuratedStationLayer, findCuratedStation } from "./curatedStations";
import { isHlsUrl } from "./streamHealth";

const DISCOVERY_URL = "https://all.api.radio-browser.info/json/servers";
const DEFAULT_MIRRORS = ["https://de1.api.radio-browser.info"];
const LAST_MIRROR_KEY = "radio-christian:last-radio-browser-mirror";
const DEFAULT_TIMEOUT_MS = 8500;

let discoveredMirrors: Promise<string[] | null> | null = null;
let CURRENT_MIRROR = readLastMirror() ?? DEFAULT_MIRRORS[0];

export type MirrorFailureReason =
  | "dns"
  | "timeout"
  | "http"
  | "network"
  | "parse";

export interface MirrorFailure {
  mirror: string;
  reason: MirrorFailureReason;
  message: string;
  status?: number;
}

export class RadioBrowserError extends Error {
  failures: MirrorFailure[];

  constructor(message: string, failures: MirrorFailure[] = []) {
    super(message);
    this.name = "RadioBrowserError";
    this.failures = failures;
  }
}

interface MirrorServer {
  name?: string;
}

interface FetchWithTimeoutInit extends RequestInit {
  timeoutMs: number;
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

export function isSecureStreamUrl(url: string): boolean {
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}

export function normalizeTags(raw: string): string[] {
  return raw
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
}

/** Which of two entries for the same station to keep: the one with more behind it. */
function curationScore(r: RawStation, url: string): number {
  return (
    (isSecureStreamUrl(url) ? 1.5 : 0) +
    (r.votes >= 100 ? 0.5 : 0) +
    (r.votes >= 1000 ? 0.5 : 0) +
    (r.codec ? 0.25 : 0) +
    (r.bitrate > 0 ? 0.25 : 0)
  );
}

/**
 * Where to draw a station: its own place, or near the middle of its state or its country. The
 * directory also has the middle of a country typed in as a place, so that counts as no place.
 */
function placeOf(r: RawStation): { lat: number; lng: number } | null {
  const { geo_lat: lat, geo_long: lng } = r;
  const country = countryCentroid(r.countrycode);
  if (lat != null && lng != null && !(lat === 0 && lng === 0)) {
    const isMiddle =
      country && Math.abs(lat - country.lat) < 0.01 && Math.abs(lng - country.lng) < 0.01;
    if (!isMiddle) return { lat, lng };
  }
  const region = regionCentroid(r.countrycode, r.state);
  if (region) return nudge(region, r.stationuuid, 1.2);
  return country && nudge(country, r.stationuuid, 2.6);
}

/** The same small step every time for the same station, inside a box this many degrees wide. */
function nudge(at: { lat: number; lng: number }, id: string, degrees: number) {
  const seed = hashSeed(id);
  return {
    lat: at.lat + ((seed % 1000) / 1000 - 0.5) * degrees,
    lng: at.lng + (((seed >> 10) % 1000) / 1000 - 0.5) * degrees * 1.3,
  };
}

/** Stations at the very same point would hide each other: all but the first step aside. */
function spreadStacks(stations: Station[]): Station[] {
  const taken = new Set<string>();
  return stations.map((station) => {
    const key = `${station.lat.toFixed(3)},${station.lng.toFixed(3)}`;
    if (!taken.has(key)) {
      taken.add(key);
      return station;
    }
    return { ...station, ...nudge(station, station.id, 0.4) };
  });
}

export function mapStation(
  r: RawStation,
  opts: { includeLegacyStreams?: boolean } = {},
): Station | null {
  const url = r.url_resolved || r.url;
  if (!url) return null;
  const isSecureStream = isSecureStreamUrl(url);
  if (!opts.includeLegacyStreams && !isSecureStream) return null;
  if (r.lastcheckok !== 1) return null;

  const tags = normalizeTags(r.tags || "");
  if (!isChristianStation({ name: r.name, tags, countryCode: r.countrycode })) return null;

  const place =
    findCuratedStation({ name: r.name, countryCode: r.countrycode })?.location ?? placeOf(r);
  if (!place) return null;

  return applyCuratedStationLayer({
    id: r.stationuuid,
    name: r.name.trim(),
    url,
    homepage: r.homepage,
    favicon: r.favicon,
    // The directory says "The Republic Of Korea"; a list is easier to read with South Korea under S.
    country: countryName(r.countrycode) ?? r.country,
    countryCode: r.countrycode,
    state: r.state,
    language: r.language,
    tags,
    codec: r.codec,
    bitrate: r.bitrate,
    votes: r.votes,
    clickCount: r.clickcount,
    ...place,
    isSecureStream,
    hls: r.hls === 1 || isHlsUrl(url),
    curationScore: curationScore(r, url),
  });
}

function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

async function tryFetch(
  path: string,
  init?: RequestInit & { timeoutMs?: number },
): Promise<Response | null> {
  const mirrors = await resolveMirrors(init);
  if (mirrors === null) return null;

  const failures: MirrorFailure[] = [];
  for (const mirror of mirrors) {
    try {
      const res = await fetchWithTimeout(`${mirror}${path}`, {
        ...init,
        timeoutMs: init?.timeoutMs ?? DEFAULT_TIMEOUT_MS,
      });
      if (res === null) return null;
      if (res.ok) {
        setCurrentMirror(mirror);
        return res;
      }
      failures.push({
        mirror,
        reason: "http",
        status: res.status,
        message: `HTTP ${res.status}`,
      });
    } catch (error) {
      if (isAbortError(error)) return null;
      failures.push({
        mirror,
        reason: classifyFailure(error),
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }

  throw new RadioBrowserError("All Radio Browser mirrors failed.", failures);
}

/** The searches start together, so they share one question for the list of servers. */
async function resolveMirrors(
  init?: RequestInit & { timeoutMs?: number },
): Promise<string[] | null> {
  discoveredMirrors ??= discoverMirrors(init);
  const mirrors = await discoveredMirrors;
  if (mirrors) return orderMirrors(mirrors);
  discoveredMirrors = null; // cancelled, so the next load asks again
  return init?.signal?.aborted ? null : resolveMirrors(init);
}

async function discoverMirrors(
  init?: RequestInit & { timeoutMs?: number },
): Promise<string[] | null> {
  try {
    const res = await fetchWithTimeout(DISCOVERY_URL, {
      signal: init?.signal,
      timeoutMs: init?.timeoutMs ?? DEFAULT_TIMEOUT_MS,
    });
    if (res === null) return null;
    if (!res.ok) return DEFAULT_MIRRORS;

    const servers = (await res.json()) as MirrorServer[];
    const mirrors = servers
      .map((server) => server.name)
      .filter((name): name is string => Boolean(name))
      .map(normalizeMirror);
    return mirrors.length > 0 ? mirrors : DEFAULT_MIRRORS;
  } catch (error) {
    return isAbortError(error) ? null : DEFAULT_MIRRORS;
  }
}

async function fetchWithTimeout(
  url: string,
  init: FetchWithTimeoutInit,
): Promise<Response | null> {
  const controller = new AbortController();
  let didTimeout = false;
  const abortFromParent = () => {
    controller.abort(new DOMException("Request aborted", "AbortError"));
  };

  if (init.signal?.aborted) return null;
  init.signal?.addEventListener("abort", abortFromParent, { once: true });
  const timeoutId = setTimeout(() => {
    didTimeout = true;
    controller.abort(new DOMException("Request timed out", "TimeoutError"));
  }, init.timeoutMs);

  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        "User-Agent": "Radio-Christian/1.0",
        ...(init.headers || {}),
      },
    });
  } catch (error) {
    if (didTimeout) {
      throw new Error(`Timed out after ${init.timeoutMs}ms`, { cause: error });
    }
    if (isAbortError(error) || init.signal?.aborted) return null;
    throw error;
  } finally {
    clearTimeout(timeoutId);
    init.signal?.removeEventListener("abort", abortFromParent);
  }
}

function normalizeMirror(name: string): string {
  const mirror = name.startsWith("http") ? name : `https://${name}`;
  return mirror.replace(/\/+$/, "");
}

function orderMirrors(mirrors: string[]): string[] {
  const preferred = CURRENT_MIRROR || readLastMirror();
  const ordered = preferred ? [preferred, ...mirrors] : mirrors;
  return Array.from(new Set(ordered.map(normalizeMirror)));
}

function setCurrentMirror(mirror: string) {
  CURRENT_MIRROR = normalizeMirror(mirror);
  writeLastMirror(CURRENT_MIRROR);
}

function classifyFailure(error: unknown): MirrorFailureReason {
  const message = error instanceof Error ? error.message : String(error);
  if (/timed out|timeout/i.test(message)) return "timeout";
  if (/dns|enotfound|getaddrinfo|could not resolve|resolve host/i.test(message)) {
    return "dns";
  }
  return "network";
}

function readLastMirror(): string | null {
  try {
    if (typeof window === "undefined") return null;
    const value = window.localStorage.getItem(LAST_MIRROR_KEY);
    return value ? normalizeMirror(value) : null;
  } catch {
    return null;
  }
}

function writeLastMirror(mirror: string) {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LAST_MIRROR_KEY, normalizeMirror(mirror));
    }
  } catch {
    // Storage is best-effort; the network path remains deterministic without it.
  }
}

function betterStation(a: Station, b: Station): Station {
  if ((a.priorityScore ?? 0) !== (b.priorityScore ?? 0)) {
    return (a.priorityScore ?? 0) > (b.priorityScore ?? 0) ? a : b;
  }
  if (a.isSecureStream !== b.isSecureStream) return a.isSecureStream ? a : b;
  if (a.curationScore !== b.curationScore) {
    return a.curationScore > b.curationScore ? a : b;
  }
  return a.votes >= b.votes ? a : b;
}

/**
 * What to ask the directory for. It has no list of Christian stations, and each search only finds
 * its own spelling, so several overlap; christianFilter.ts then decides. Picked on the full
 * directory in December 2026: together they find nine in ten of the stations the filter accepts.
 */
const SEARCHES = [
  ...["christian", "crist", "gospel", "cathol", "católic", "orthodox"].map((tag) => ({ tag })),
  ...[
    "gospel", "crist", "christ", "praise", "radio maria", "católic", "cathol", "evang", "jesus",
    "bible", "worship", "god", "grace", "dios", "bbn", "moody", "word", "ministr", "faith", "zion",
    "k-love", "良友",
  ].map((name) => ({ name })),
  { name: "cbs", countrycode: "KR" },
].map((search) => new URLSearchParams(search as Record<string, string>).toString());

export interface FetchOptions {
  limit?: number;
  signal?: AbortSignal;
  includeLegacyStreams?: boolean;
  timeoutMs?: number;
}

export async function fetchChristianStations(
  opts: FetchOptions = {},
): Promise<Station[] | null> {
  const seen = new Map<string, Station>();
  const failures: MirrorFailure[] = [];
  let successfulQueries = 0;
  let abortedQueries = 0;

  // Asked for by the server, so the answer leaves out what a secure page may not play anyway.
  const secureOnly = opts.includeLegacyStreams ? "" : "&is_https=true";

  await Promise.all(
    SEARCHES.map(async (search) => {
      const q =
        `/json/stations/search?${search}&limit=${opts.limit ?? 3000}${secureOnly}` +
        `&hidebroken=true&order=clickcount&reverse=true`;
      try {
        const res = await tryFetch(q, {
          signal: opts.signal,
          timeoutMs: opts.timeoutMs,
        });
        if (res === null) {
          abortedQueries += 1;
          return;
        }
        successfulQueries += 1;
        const raw = (await res.json()) as RawStation[];
        for (const r of raw) {
          const station = mapStation(r, {
            includeLegacyStreams: opts.includeLegacyStreams,
          });
          if (!station) continue;
          // The directory lists some streams twice under other names: keep one per URL.
          const dedupeKey = station.curatedStationId ?? station.url;
          const existing = seen.get(dedupeKey);
          seen.set(
            dedupeKey,
            existing ? betterStation(existing, station) : station,
          );
        }
      } catch (error) {
        if (isAbortError(error)) {
          abortedQueries += 1;
          return;
        }
        if (error instanceof RadioBrowserError) {
          failures.push(...error.failures);
          return;
        }
        failures.push({
          mirror: "response",
          reason: "parse",
          message: error instanceof Error ? error.message : String(error),
        });
      }
    }),
  );

  if (successfulQueries === 0) {
    if (abortedQueries > 0 && failures.length === 0) return null;
    throw new RadioBrowserError(
      "Could not reach Radio Browser. Please try again in a moment.",
      failures,
    );
  }

  const sorted = Array.from(seen.values()).sort((a, b) => {
    if ((a.priorityScore ?? 0) !== (b.priorityScore ?? 0)) {
      return (b.priorityScore ?? 0) - (a.priorityScore ?? 0);
    }
    if (a.isSecureStream !== b.isSecureStream) {
      return Number(b.isSecureStream) - Number(a.isSecureStream);
    }
    if (a.votes !== b.votes) return b.votes - a.votes;
    return b.curationScore - a.curationScore;
  });
  return spreadStacks(sorted);
}

export async function reportClick(stationId: string): Promise<void> {
  try {
    await tryFetch(`/json/url/${stationId}`);
  } catch {
    // Analytics ping is best-effort.
  }
}

export function __resetRadioBrowserForTests() {
  discoveredMirrors = null;
  CURRENT_MIRROR = DEFAULT_MIRRORS[0];
}
