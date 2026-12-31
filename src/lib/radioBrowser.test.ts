import { afterEach, describe, expect, it, vi } from "vitest";
import type { RawStation } from "./types";
import {
  __resetRadioBrowserForTests,
  fetchChristianStations,
  mapStation,
  RadioBrowserError,
} from "./radioBrowser";

const baseStation: RawStation = {
  changeuuid: "change-1",
  stationuuid: "station-1",
  name: "K-LOVE",
  url: "https://example.com/stream.mp3",
  url_resolved: "https://example.com/stream.mp3",
  homepage: "",
  favicon: "",
  tags: "christian",
  country: "United States",
  countrycode: "US",
  state: "California",
  language: "english",
  votes: 1200,
  codec: "MP3",
  bitrate: 128,
  hls: 0,
  lastcheckok: 1,
  clickcount: 10,
  clicktrend: 0,
  geo_lat: 40.735,
  geo_long: -74.172,
};

afterEach(() => {
  vi.unstubAllGlobals();
  __resetRadioBrowserForTests();
});

describe("a station from the directory", () => {
  it("gets its known name and place", () => {
    expect(mapStation(baseStation)).toMatchObject({
      name: "K-LOVE",
      isSecureStream: true,
      verified: true,
      curatedStationId: "k-love",
    });
  });

  it("keeps a side channel of a network apart from the network", () => {
    const side = mapStation({ ...baseStation, name: "K-Love 90's" });
    expect(side).toMatchObject({ name: "K-Love 90's" });
    expect(side?.curatedStationId).toBeUndefined();
  });

  it("is dropped when it is not Christian radio", () => {
    expect(mapStation({ ...baseStation, name: "Jazz 24", tags: "jazz" })).toBeNull();
  });

  it("hides plain HTTP unless asked", () => {
    const url = "http://example.com/stream.mp3";
    const legacy = { ...baseStation, url, url_resolved: url };
    expect(mapStation(legacy)).toBeNull();
    expect(mapStation(legacy, { includeLegacyStreams: true })).toMatchObject({
      isSecureStream: false,
    });
  });

  it("without a place of its own is drawn in its state, or in its country", () => {
    const nowhere = { ...baseStation, name: "Gospel Station", geo_lat: null, geo_long: null };
    const inIllinois = mapStation({ ...nowhere, state: "Illinois" });
    expect(inIllinois?.lat).toBeCloseTo(40, -1);
    expect(Math.abs((inIllinois?.lng ?? 0) + 89.2)).toBeLessThan(1.5);

    const inGhana = mapStation({ ...nowhere, state: "", countrycode: "GH" });
    expect(inGhana?.country).toBe("Ghana");
    expect(Math.abs((inGhana?.lat ?? 0) - 7.7)).toBeLessThan(1.5);
    expect(mapStation({ ...nowhere, state: "", countrycode: "" })).toBeNull();
  });
});

describe("Radio Browser loading", () => {
  it("falls back through failed mirrors and dedupes stations", async () => {
    const calls: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        calls.push(url);
        if (url.includes("all.api.radio-browser.info")) {
          return jsonResponse([
            { name: "bad.api.radio-browser.info" },
            { name: "good.api.radio-browser.info" },
          ]);
        }
        if (
          url.startsWith("https://de1.api.radio-browser.info") ||
          url.startsWith("https://bad.api.radio-browser.info")
        ) {
          throw new TypeError("getaddrinfo ENOTFOUND");
        }
        if (url.startsWith("https://good.api.radio-browser.info")) {
          return jsonResponse([
            baseStation,
            { ...baseStation, votes: 1800, bitrate: 256 },
          ]);
        }
        throw new Error(`Unexpected URL: ${url}`);
      }),
    );

    const stations = await fetchChristianStations({ limit: 1, timeoutMs: 1000 });

    expect(stations).toHaveLength(1);
    expect(stations?.[0].votes).toBe(1800);
    expect(calls.some((url) => url.startsWith("https://good"))).toBe(true);
  });

  it("keeps one entry of a known station, the one with the most votes", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.includes("all.api.radio-browser.info")) {
          return jsonResponse([{ name: "good.api.radio-browser.info" }]);
        }
        return jsonResponse([
          baseStation,
          {
            ...baseStation,
            stationuuid: "station-2",
            name: "Klove",
            votes: 2400,
          },
        ]);
      }),
    );

    const stations = await fetchChristianStations({ limit: 2, timeoutMs: 1000 });

    expect(stations).toHaveLength(1);
    expect(stations?.[0]).toMatchObject({
      name: "K-LOVE",
      votes: 2400,
      curatedStationId: "k-love",
    });
  });

  it("moves stations at the very same point apart", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.includes("all.api.radio-browser.info")) {
          return jsonResponse([{ name: "good.api.radio-browser.info" }]);
        }
        return jsonResponse(
          [1, 2, 3].map((n) => ({
            ...baseStation,
            stationuuid: `gospel-${n}`,
            name: `Gospel ${n}`,
            url_resolved: `https://example.com/${n}.mp3`,
          })),
        );
      }),
    );

    const stations = await fetchChristianStations({ timeoutMs: 1000 });
    expect(new Set(stations?.map((s) => `${s.lat},${s.lng}`)).size).toBe(3);
  });

  it("returns a real empty result separately from a network failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.includes("all.api.radio-browser.info")) {
          return jsonResponse([{ name: "good.api.radio-browser.info" }]);
        }
        return jsonResponse([]);
      }),
    );

    await expect(fetchChristianStations({ timeoutMs: 1000 })).resolves.toEqual([]);
  });

  it("throws a structured error when every mirror fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.includes("all.api.radio-browser.info")) {
          return jsonResponse([{ name: "bad.api.radio-browser.info" }]);
        }
        throw new TypeError("Could not resolve host");
      }),
    );

    await expect(
      fetchChristianStations({ limit: 1, timeoutMs: 1000 }),
    ).rejects.toBeInstanceOf(RadioBrowserError);
  });

  it("treats AbortController cancellation as lifecycle, not failure", async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(
      fetchChristianStations({ signal: controller.signal }),
    ).resolves.toBeNull();
  });
});

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    headers: { "content-type": "application/json" },
    status: 200,
  });
}
