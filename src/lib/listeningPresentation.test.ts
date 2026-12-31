import { describe, expect, it } from "vitest";
import { getListeningPresentation } from "./listeningPresentation";
import type { Station } from "./types";

describe("listening presentation", () => {
  it("keeps the empty state intentional and calm", () => {
    expect(getListeningPresentation(null, "idle")).toMatchObject({
      stateLabel: "Nothing playing",
      title: "Choose a station",
      subtitle: "Tap a square on the map.",
    });
  });

  it("uses curated station atmosphere before technical details", () => {
    expect(
      getListeningPresentation(stationFixture(), "playing", "France"),
    ).toMatchObject({
      stateLabel: "On air",
      title: "RCF",
      subtitle: "French Christian radio · Verified",
      detail: "Morning prayer.",
    });
  });

  it("names paused and blocked streams without sounding broken", () => {
    expect(getListeningPresentation(stationFixture(), "error")).toMatchObject({
      stateLabel: "Off air",
      detail:
        "The stream did not answer. Try another station; this one is checked again in six hours.",
    });

    expect(
      getListeningPresentation(
        { ...stationFixture(), isSecureStream: false },
        "error",
      ),
    ).toMatchObject({
      stateLabel: "Legacy stream blocked",
      detail: "This station streams over plain HTTP, which a secure page may not play.",
    });
  });
});

function stationFixture(): Station {
  return {
    id: "rcf",
    name: "RCF",
    url: "https://example.com/stream.mp3",
    homepage: "",
    favicon: "",
    country: "France",
    countryCode: "FR",
    state: "",
    language: "french",
    tags: ["catholic radio"],
    codec: "AAC",
    bitrate: 192,
    votes: 1200,
    clickCount: 20,
    lat: 48.85,
    lng: 2.35,
    isSecureStream: true,
    hls: false,
    curationScore: 12,
    verified: true,
    editorialDescription: "French Christian radio",
    listeningMood: "Morning prayer.",
    regionDescription: "Made in Lyon.",
  };
}
