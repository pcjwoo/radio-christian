import { describe, expect, it } from "vitest";
import { isChristianStation } from "./christianFilter";

function accepts(name: string, tags = "", countryCode = ""): boolean {
  return isChristianStation({ name, tags: tags.split(",").filter(Boolean), countryCode });
}

/** Real entries of the directory. */
describe("Christian radio filter", () => {
  it.each([
    ["CBS JOY4U", "ccm,christian,gospel,religious,worship", "KR"],
    ["CBS 표준FM 98.1", "", "KR"],
    ["BBN Radio Korean", "", "US"],
    ["良友电台同行频道", "", "HK"],
    ["Radio Vaticana Italia", "", "VA"],
    ["Ethiopian Orthodox Church Mezmur", "orthodox,religious", "ET"],
    ["Христианское радио", "", "RU"],
    ["Rádio Melodia 97.5 FM", "gospel", "BR"],
    ["Rádio Canção Nova", "", "BR"],
    ["Emisora de Dios", "", "CO"],
    ["Christian Rock Dot Net", "christian,christian rock,rock", "US"],
    ["AIR1", "christian,worship", "US"],
  ])("keeps %s", (name, tags, country) => {
    expect(accepts(name, tags, country)).toBe(true);
  });

  it.each([
    ["CBS News", "current affairs", "UG"],
    ["Awwab Quran Radio Cairo", "adhan,holy quran,islam,religious", "EG"],
    ["Radio Sholawat", "religious,sholawat", "ID"],
    ["Live Gurbani - Sri Darbar Sahib (SGPC)", "gurbani,live,religious,sikhism", "IN"],
    ["Lord Buddha Radio", "", "IN"],
    ["RADIO BOB - Blues", "blues,classic,dance,gospel,jazz,pop rock", "DE"],
    ["Ministry of Soul", "disco,funk,hip hop,soul", "DE"],
    ["1000 Christmas", "christian,christmas,christmas music", "US"],
    ["LOS 40 SANTA FE 97.7", "", "AR"],
    ["Rádio Metrópole FM 101.3 Salvador", "news,sports,talk", "BR"],
    ["Radio San José", "", "CR"],
    ["Exclusively Moody Blues", "art rock", "AE"],
  ])("drops %s", (name, tags, country) => {
    expect(accepts(name, tags, country)).toBe(false);
  });
});
