import { foldText } from "./christianFilter";
import type { Station } from "./types";

export interface CuratedStation {
  id: string;
  /** The whole name, for a network whose side channels have the name in theirs. */
  matchNames?: string[];
  matchNameIncludes?: string[];
  countryCode?: string;
  preferredLabel: string;
  logoUrl?: string;
  editorialDescription?: string;
  regionDescription?: string;
  listeningMood?: string;
  atmosphereHint?: string;
  metadataCleanup?: {
    removePrefixes?: string[];
  };
  priorityScore: number;
  metadataUrl?: string;
  metadataFormat?: "json" | "text";
  location?: {
    lat: number;
    lng: number;
  };
}

export const CURATED_STATIONS: CuratedStation[] = [
  {
    id: "cbs-joy4u",
    matchNameIncludes: ["cbs joy4u"],
    countryCode: "KR",
    preferredLabel: "CBS JOY4U",
    editorialDescription: "Contemporary Christian music from Korea’s Christian Broadcasting System",
    priorityScore: 9,
    location: { lat: 37.528, lng: 126.875 },
  },
  {
    id: "cbs-standard-fm",
    matchNameIncludes: ["cbs 표준fm"],
    countryCode: "KR",
    preferredLabel: "CBS 표준FM",
    editorialDescription: "Talk, news and worship from Korea’s Christian Broadcasting System",
    priorityScore: 8,
    location: { lat: 37.534, lng: 126.883 },
  },
  {
    id: "cbs-music-fm",
    matchNameIncludes: ["cbs 음악"],
    countryCode: "KR",
    preferredLabel: "CBS 음악FM",
    editorialDescription: "The music channel of Korea’s Christian Broadcasting System",
    priorityScore: 8,
    location: { lat: 37.522, lng: 126.868 },
  },
  {
    id: "bbn-korean",
    matchNameIncludes: ["bbn korean", "bbn radio korean"],
    countryCode: "US",
    preferredLabel: "BBN Korean",
    editorialDescription: "Bible teaching and hymns in Korean, from the Bible Broadcasting Network",
    priorityScore: 8,
    location: { lat: 35.12, lng: -80.95 },
  },
  {
    id: "k-love",
    matchNames: ["klove", "k-love", "90.7 k-love"],
    countryCode: "US",
    preferredLabel: "K-LOVE",
    editorialDescription: "Contemporary Christian music across the United States",
    priorityScore: 9,
    location: { lat: 35.93, lng: -86.87 },
  },
  {
    id: "air1",
    matchNames: ["air1", "air1 radio usa"],
    countryCode: "US",
    preferredLabel: "Air1",
    editorialDescription: "Worship music across the United States",
    priorityScore: 8,
    location: { lat: 35.87, lng: -86.95 },
  },
  {
    id: "moody-radio",
    matchNameIncludes: ["moody radio wmbi"],
    countryCode: "US",
    preferredLabel: "Moody Radio WMBI",
    editorialDescription: "Bible teaching and music from Moody Bible Institute in Chicago",
    priorityScore: 8,
    location: { lat: 41.897, lng: -87.634 },
  },
  {
    id: "premier-christian-radio",
    matchNames: ["premier christian radio"],
    countryCode: "GB",
    preferredLabel: "Premier Christian Radio",
    editorialDescription: "Christian talk, teaching and news from London",
    priorityScore: 8,
    location: { lat: 51.495, lng: -0.14 },
  },
  {
    id: "ucb-1",
    matchNames: ["ucb 1"],
    countryCode: "GB",
    preferredLabel: "UCB 1",
    editorialDescription: "Contemporary Christian music for the United Kingdom",
    priorityScore: 7,
    location: { lat: 53.0, lng: -2.18 },
  },
  {
    id: "vatican-radio-english",
    matchNameIncludes: ["radio vaticana english"],
    countryCode: "VA",
    preferredLabel: "Vatican Radio English",
    editorialDescription: "News and prayer from Rome",
    priorityScore: 8,
    location: { lat: 41.903, lng: 12.453 },
  },
  {
    id: "rcf",
    matchNames: ["rcf"],
    countryCode: "FR",
    preferredLabel: "RCF",
    editorialDescription: "French Christian radio, made in Lyon and across the country",
    priorityScore: 8,
    location: { lat: 45.76, lng: 4.82 },
  },
  {
    id: "erf-plus",
    matchNames: ["erf plus"],
    countryCode: "DE",
    preferredLabel: "ERF Plus",
    editorialDescription: "German Protestant talk, teaching and music",
    priorityScore: 7,
    location: { lat: 50.55, lng: 8.5 },
  },
  {
    id: "groot-nieuws-radio",
    matchNames: ["groot nieuws radio"],
    countryCode: "NL",
    preferredLabel: "Groot Nieuws Radio",
    editorialDescription: "Dutch Christian radio",
    priorityScore: 7,
    location: { lat: 52.22, lng: 5.17 },
  },
  {
    id: "radio-maria-espana",
    matchNameIncludes: ["radio maria espana"],
    countryCode: "ES",
    preferredLabel: "Radio María España",
    editorialDescription: "Catholic prayer and teaching from Madrid",
    priorityScore: 7,
    location: { lat: 40.42, lng: -3.7 },
  },
  {
    id: "radio-doxologia",
    matchNameIncludes: ["radio doxologia"],
    countryCode: "RO",
    preferredLabel: "Radio Doxologia",
    editorialDescription: "Romanian Orthodox chant and teaching from Iași",
    priorityScore: 7,
    location: { lat: 47.16, lng: 27.58 },
  },
  {
    id: "radio-melodia",
    matchNameIncludes: ["radio melodia 97.5"],
    countryCode: "BR",
    preferredLabel: "Rádio Melodia 97.5",
    editorialDescription: "Brazilian gospel music from Rio de Janeiro",
    priorityScore: 8,
    location: { lat: -22.91, lng: -43.2 },
  },
  {
    id: "hcjb",
    matchNameIncludes: ["hcjb la voz de los andes"],
    countryCode: "EC",
    preferredLabel: "HCJB La Voz de los Andes",
    editorialDescription: "Christian radio from Quito, on the air since 1931",
    priorityScore: 8,
    location: { lat: -0.18, lng: -78.48 },
  },
  {
    id: "rhema-nz",
    matchNames: ["rhema - mp3", "rhema"],
    countryCode: "NZ",
    preferredLabel: "Rhema",
    editorialDescription: "Christian radio from Auckland",
    priorityScore: 7,
    location: { lat: -36.86, lng: 174.76 },
  },
  {
    id: "vision-christian-radio",
    matchNameIncludes: ["vision christian radio"],
    countryCode: "AU",
    preferredLabel: "Vision Christian Radio",
    editorialDescription: "Christian music and teaching from Queensland",
    priorityScore: 7,
    location: { lat: -27.6, lng: 152.97 },
  },
];

/** The station the app tunes to the first time it opens, before any station has been heard (App.tsx). */
export const START_STATION_ID = "cbs-joy4u";

export function applyCuratedStationLayer(station: Station): Station {
  const curated = findCuratedStation(station);
  if (!curated) return station;

  return {
    ...station,
    name: curated.preferredLabel,
    lat: curated.location?.lat ?? station.lat,
    lng: curated.location?.lng ?? station.lng,
    logoUrl: curated.logoUrl ?? station.logoUrl,
    editorialDescription: curated.editorialDescription ?? station.editorialDescription,
    regionDescription: curated.regionDescription ?? station.regionDescription,
    listeningMood: curated.listeningMood ?? station.listeningMood,
    atmosphereHint: curated.atmosphereHint ?? station.atmosphereHint,
    metadataCleanupPrefixes:
      curated.metadataCleanup?.removePrefixes ?? station.metadataCleanupPrefixes,
    verified: true,
    curatedStationId: curated.id,
    priorityScore: curated.priorityScore,
    metadataUrl: curated.metadataUrl,
    metadataFormat: curated.metadataFormat,
    curationScore: station.curationScore + curated.priorityScore,
  };
}

export function findCuratedStation(station: Pick<Station, "name" | "countryCode">) {
  const name = foldText(station.name).trim();
  const countryCode = station.countryCode?.toUpperCase();

  return CURATED_STATIONS.find((candidate) => {
    if (candidate.countryCode && candidate.countryCode !== countryCode) {
      return false;
    }
    return (
      candidate.matchNames?.some((whole) => name === foldText(whole)) ||
      candidate.matchNameIncludes?.some((part) => name.includes(foldText(part)))
    );
  });
}
