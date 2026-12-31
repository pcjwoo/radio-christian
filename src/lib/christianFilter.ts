/**
 * Which stations of the open directory are Christian radio.
 *
 * Names and tags there are typed by hand, in many languages. So this looks for words of faith in
 * them, and drops other religions, Christmas-only streams, and stations that list "gospel" as one
 * genre among many. The word lists were tuned on the full directory (85,710 stations, December 2026).
 */

/** Whole words only, with letters of any script counted as part of a word. */
function words(...list: string[]): string {
  return `(?<![\\p{L}\\p{N}])(?:${list.join("|")})(?![\\p{L}\\p{N}])`;
}

/** Enough on their own, in a name or a tag. Written without accents, as `fold` returns text. */
const FAITH = new RegExp(
  words(
    "christ", "christian(?:ity|s)?", "christus", "christlich\\p{L}*", "chreti\\p{L}+",
    "cristian(?:a|o|as|os|ismo)?", "crist(?:a|ao|aos|o)", "jesucristo", "crestin\\p{L}*",
    "kristen", "kristiani", "kristus", "kristn\\p{L}*", "krestan\\p{L}*", "chrzescijan\\p{L}*",
    "evangel(?!ina|ine)\\p{L}*", "evangil\\p{L}*", "gospel", "worship", "praise", "ccm",
    "cat(?:h|t)?oli\\p{L}*", "kat(?:h)?oli\\p{L}*", "ort(?:h)?odox\\p{L}*",
    "adventis\\p{L}*", "baptist\\p{L}*", "bautista", "lutheran\\p{L}*", "methodist", "metodista",
    "pentecost\\p{L}*", "presbyterian", "apostolic\\p{L}*",
    "jesus", "bible", "biblia", "biblic[ao]", "biblique", "hymns?", "himnos",
    "louvor", "adoraca?o", "adoracion", "alabanzas?",
    "church", "iglesia", "igreja", "kirche", "eglise", "chiesa",
    "radio maria", "vatican\\p{L}*", "santo rosario", "santa misa",
  ) +
    "|기독|찬양|복음|교회|극동방송|правосл|христиан|христос|евангел|церк|福音|基督|聖經|圣经|良友",
  "u",
);

/** Names of Christian networks, and words that churches name stations after. Not looked for in tags. */
const FAITH_NAMES = new RegExp(
  words(
    "moody radio", "moody praise", "bbn", "ucb", "twr", "trans world radio", "erf (?:plus|jess|pop)",
    "rcf", "ewtn", "relevant radio", "way-?fm", "rhema", "hcjb", "nuevo tiempo", "novo tempo",
    "cancao nova", "radio aparecida", "febc", "feba", "dzas", "abiding radio", "bott radio",
    "american family radio", "groot nieuws radio", "mojdeh", "shine ?fm",
    "e?ben-?ezer", "ebnezer", "maranath?a", "em+anuel", "immanuel", "h?ossana", "hosanna",
    "bethel", "betania", "sion", "zion", "adonai", "elohim", "el shaddai", "jehova\\p{L}*", "yahweh\\p{L}*",
    "cielos abiertos", "avivamiento", "avivamento", "uncion", "uncao", "salvacion", "salvacao",
    "sembrador", "la palabra", "palabra de", "parole de (?:vie|verite)", "the word", "living word",
    "ministerios?", "ministry", "ministries", "mezmur", "god", "lord", "dios", "deus", "dumnezeu",
    "holy (?:spirit|ghost)", "hallelujah", "alleluia", "aleluia", "aleluya", "trinitas",
    "voice of hope", "voz da esperanca", "voz de la esperanza", "voix de l.esperance", "vocea sperantei",
    "calvary", "calvario", "inmaculada", "jerusalen", "getsemani", "shalom", "psalms",
    "faith", "(?:la|con|de|y) fe", "glory", "grace", "(?:de|la) gracia", "gracia (?:y|celestial)", "graca",
    "new life", "vida nova", "nueva vida", "vida nueva", "mision", "missao", "lighthouse",
  ),
  "u",
);

/** Christian in one country, something else in another. */
const FAITH_NAMES_BY_COUNTRY: Record<string, RegExp> = {
  // The Christian Broadcasting System; elsewhere CBS is an American news company.
  KR: /^cbs\b/,
  US: /\bk-?love\b|\bair ?1\b/,
};

const UNWANTED =
  /quran|qur.an|koran|\bcoran\b|islam|muslim|s[ou]nn?ah|hadith|sholawat|dakwah|nasheed|adhan|القرآن|sikh|gurbani|kirtan|harmandir|hindu|bhajan|bhakti|krishna|sudha\b|buddh|budis|dharma|vedic|mantra|大愛|大爱|satan|wicca|pagan|conspiracy/;

const CHRISTMAS = /christmas|weihnacht|xmas|x-mas|navidad|holiday/;

const SECULAR_TAG = new RegExp(
  words(
    "blues", "funk", "hip.?hop", "rnb", "r&b", "soul", "dance", "dancehall", "jazz", "reggae", "reggaeton",
    "rock", "pop", "metal", "punk", "rap", "house", "lounge", "techno", "electronic", "edm", "disco", "trance",
    "sertanejo", "brega", "pagode", "samba", "forro", "mpb", "cumbia", "salsa", "vallenato", "bachata",
    "afrobeats?", "amapiano", "country", "folk", "oldies", "schlager", "hits", "top 40", "easy listening",
    "(?:19|20)?\\d0s", "sports?", "deportes", "entretenimiento", "entertainment",
  ),
  "u",
);

/** Lower case without accents. Recomposed at the end, or Korean would stay split into its letters. */
export function foldText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC")
    .toLowerCase();
}

export function isChristianStation(input: {
  name: string;
  tags: string[];
  countryCode?: string;
}): boolean {
  const name = foldText(input.name);
  const tags = input.tags.map(foldText);

  if (input.name.length > 120 && /[,|]/.test(input.name)) return false;
  if ([name, ...tags].some((text) => UNWANTED.test(text))) return false;
  if (FAITH.test(name)) return true;
  if (CHRISTMAS.test(name)) return false;

  const faithTags = tags.filter((tag) => FAITH.test(tag));
  const secular = tags.reduce((total, tag) => {
    if (FAITH.test(tag)) return total;
    return total + (CHRISTMAS.test(tag) ? 2 : SECULAR_TAG.test(tag) ? 1 : 0);
  }, 0);
  // "Gospel" alone can be one genre of a music station, so it has to outweigh the other genres.
  const onlyGospel = faithTags.every((tag) => tag === "gospel" || tag === "gospel music");
  if (onlyGospel ? faithTags.length > secular : faithTags.length * 2 > secular) return true;

  if (FAITH_NAMES_BY_COUNTRY[input.countryCode?.toUpperCase() ?? ""]?.test(name)) return true;
  return FAITH_NAMES.test(name) && secular === 0;
}
