// Riddim & Blues Sundays: the 29 weekly concepts, Feb 21 to Sep 5, 2027, at
// Privilege Restaurant & Bar. It replaced Sing Ova Sundays (archived 2026-12-02).
// Each Sunday has its own flyer: a photo, a title in one of three type styles,
// a tagline and an accent colour (tag/accent/type below, read off the flyers).
// No asset imports, so vite.config.ts can read it too.
//
// The format never changes: play the R&B original, then drop the reggae version
// of the same song. The artist names are playlist starting points, not guests.
// Confirm the DJ has both recordings before any artist or song goes on a flyer.

export const RB_SLUG = "riddim-and-blues";
/** The sos_cities row this page reads and writes through (see supabase/sql/trc_riddim_and_blues_city.sql). */
export const RB_CITY_SLUG = "riddim-and-blues";
export const RB_NAME = "Riddim & Blues Sundays";
export const RB_TAGLINE = "Same song, different riddim.";
export const RB_FIRST = "2027-02-21";
export const RB_LAST = "2027-09-05";
export const RB_DESCRIPTION =
  "Riddim & Blues Sundays at Privilege Restaurant & Bar, Chicago: 29 Sundays, Feb. 21 to Sep. 5, 2027. R&B favorites paired with their reggae versions. Free before 9 PM. Send your pairings and vote for what gets played.";
export const RB_COVER = "Free before 9 PM";
export const RB_FLYER_LINE = "R&B favorites paired with their reggae versions";
export const RB_VENUE = {
  name: "Privilege Restaurant & Bar",
  street: "6947 S South Chicago Ave",
  city: "Chicago",
  region: "IL",
  postalCode: "60637",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Privilege+Restaurant+%26+Bar+6947+S+South+Chicago+Ave+Chicago+IL+60637",
} as const;

/** What a Sunday asks guests to send in, beyond a song pairing. */
export type RbAsk = {
  /** Replaces the note field's label. */
  label: string;
  placeholder: string;
  /** Shown above the form while this Sunday is picked. */
  intro: string;
};

/** The flyer's title style: Playfair serif, heavy sans, or tall condensed. */
export type RbType = "serif" | "sans" | "cond";

export type RbSunday = {
  /** ISO date of the Sunday. */
  date: string;
  /** The flyer's one-line tagline. */
  tag: string;
  /** The flyer's accent colour (title, rule and cover pill). */
  accent: string;
  type: RbType;
  /** Photo width / height when it is not the usual 1080 / 509. */
  ratio?: number;
  /** Page tint (oklch hue chroma) for a flyer that isn't near-black. */
  tint?: { hue: number; chroma: number };
  theme: string;
  blurb: string;
  /** Dress code, shown as a badge. */
  dress?: string;
  /** The crowd votes (hearts) on this one. */
  vote?: boolean;
  ask?: RbAsk;
};

type Base = Omit<RbSunday, "tag" | "accent" | "type" | "ratio" | "tint">;
const BASE: readonly Base[] = [
  {
    date: "2027-02-21",
    theme: "Same Song, Different Riddim",
    blurb:
      "The opening night introduces the format across generations. Let the room sing the original chorus, then drop the reggae version and hear them catch it all over again.",
  },
  {
    date: "2027-02-28",
    theme: "All White, All Soul",
    dress: "All-white dress code",
    blurb:
      "A DJ tribute night in all-white attire, with candlelit tables, grown-folk slow jams, and lovers rock.",
  },
  {
    date: "2027-03-07",
    theme: "Women Who Sang It First",
    blurb:
      "An all-female R&B edition anchored by voices like Aretha Franklin, Whitney Houston, Mary J. Blige, and Alicia Keys, with women vocalists at the center of the reggae selections, too.",
  },
  {
    date: "2027-03-14",
    theme: "Marvin, Teddy & the Men of Soul",
    blurb:
      "Marvin Gaye, Teddy Pendergrass, Barry White, and the era when a slow jam could take its time. The first dedicated slow-dance Sunday.",
  },
  {
    date: "2027-03-21",
    theme: "The Girl Group Takeover",
    blurb:
      "From the Supremes and the Emotions to En Vogue, TLC, and Destiny's Child. Every table gets a chance to sing the lead or take the harmonies.",
  },
  {
    date: "2027-03-28",
    theme: "From the Choir to the Club",
    blurb:
      "Easter Sunday spotlights gospel-rooted R&B voices, big choir harmonies, and uplifting reggae. Think Sunday dinner with a soundtrack.",
  },
  {
    date: "2027-04-04",
    theme: "Four Mics, One Harmony",
    blurb:
      "A night for male vocal groups, from the Temptations and the Four Tops to New Edition, Boyz II Men, and Jodeci.",
  },
  {
    date: "2027-04-11",
    theme: "Silk After Dark",
    blurb:
      "A Quiet Storm edition inspired by late-night radio. Sade, Anita Baker, and Luther Vandross set the mood, then it moves into lovers rock.",
  },
  {
    date: "2027-04-18",
    theme: "Motown to Kingston",
    blurb:
      "Detroit soul meets Jamaican interpretation. The evening opens with the recognizable hooks and harmonies of the Motown era.",
  },
  {
    date: "2027-04-25",
    theme: "Philly Soul, Kingston Bass",
    blurb:
      "The strings and orchestration of the Philly sound meet deep Jamaican bass, built around the O'Jays, the Stylistics, and the Delfonics.",
  },
  {
    date: "2027-05-02",
    theme: "The New Jack Swingback",
    blurb:
      "Drum machines, sharp snare hits, and a little '90s swagger. The night is built around Guy, Bell Biv DeVoe, Keith Sweat, and the New Jack Swing sound.",
  },
  {
    date: "2027-05-09",
    theme: "Mama's Favorite Record",
    blurb:
      "A Mother's Day dedication night. Send in your mother's favorite R&B song and a short dedication for the DJ to read on the mic.",
    ask: {
      label: "Your dedication to Mama",
      placeholder: "A few words about your mother, for the DJ to read on the mic...",
      intro:
        "Mother's Day: put your mother's favorite R&B song in the first box, a reggae version in the second, and your dedication below.",
    },
  },
  {
    date: "2027-05-16",
    theme: "Neo-Soul & Natural Roots",
    blurb:
      "Erykah Badu, Jill Scott, Lauryn Hill, and D'Angelo set the tone, with the Afro-and-locs artwork as the centerpiece for this edition.",
  },
  {
    date: "2027-05-23",
    theme: "The Slow Jam Battle",
    vote: true,
    blurb:
      "Two DJs take turns presenting the original and its reggae counterpart. After each round, the crowd votes for the version they'd play again.",
  },
  {
    date: "2027-05-30",
    theme: "The Cookout Record Crate",
    blurb:
      "Memorial Day weekend brings the songs that get passed from the grill to the dance floor. It starts with family-reunion favorites and turns up the reggae as the night builds.",
  },
  {
    date: "2027-06-06",
    theme: "Duets Across the Room",
    blurb:
      "R&B duets and reggae answers. The room divides into two sides, and each side gets a vocal part on the biggest choruses.",
  },
  {
    date: "2027-06-13",
    theme: "Heartbreak Hotel",
    blurb:
      "One night told in three chapters: falling in love, breaking up, and getting your groove back. It starts with slow songs and ends with a packed dance floor.",
  },
  {
    date: "2027-06-20",
    theme: "Dad's Record Collection",
    blurb:
      "A Father's Day edition built from the songs dads, uncles, and grandfathers played in the car or around the house. Send in a song and the memory attached to it.",
    ask: {
      label: "The memory attached to it",
      placeholder: "Who played it, and where were you?",
      intro:
        "Father's Day: send the song a dad, uncle, or grandfather played, a reggae version if you have one, and the memory below.",
    },
  },
  {
    date: "2027-06-27",
    theme: "The First Ten Seconds",
    blurb:
      "A music-trivia edition. The DJ teases the reggae intro and sees who can name the R&B original before the first lyric.",
  },
  {
    date: "2027-07-04",
    theme: "American Soul, Jamaican Sound",
    blurb:
      "On July Fourth, the music tells the story of how songs travel. For a few standout pairs, we name the American R&B recording and the Jamaican artist who reimagined it.",
  },
  {
    date: "2027-07-11",
    theme: "The '80s on Both Sides",
    blurb:
      "The decade of big synths, big ballads, and big voices. Whitney Houston, Alexander O'Neal, and Atlantic Starr join the conversation, with Jamaican versions of the era's hits.",
  },
  {
    date: "2027-07-18",
    theme: "TRL to the Sound System",
    blurb:
      "Late-'90s and early-2000s video-era R&B: Aaliyah, Brandy, Usher, and Ashanti, with the music-video fashion of that era as the visual direction.",
  },
  {
    date: "2027-07-25",
    theme: "The Deep-Cut Sunday",
    blurb:
      "An edition for people who know the album tracks. A lesser-played R&B favorite sits next to a reggae cover guests may be hearing for the first time.",
  },
  {
    date: "2027-08-01",
    theme: "Lovers Rock Leads",
    blurb:
      "Reggae goes first. The lovers rock version plays, the regulars sing along, then the R&B original behind it is revealed.",
  },
  {
    date: "2027-08-08",
    theme: "The Whole Table Sings",
    blurb:
      "Dinner turns into a room-wide singalong. The crowd is seated, the food comes out, then come choruses that get neighboring tables singing to each other.",
  },
  {
    date: "2027-08-15",
    theme: "Chicago Soul, Jamaican Echo",
    blurb:
      "Chicago's own soul lineage in the foreground, with Curtis Mayfield and the Impressions, the Chi-Lites, and Minnie Riperton as starting points for crate digging.",
  },
  {
    date: "2027-08-22",
    theme: "From House Party to Dancehall",
    blurb:
      "A dance-floor edition with upbeat R&B, reggae, and dancehall reworks. It starts with records people know from house parties and builds toward a sound-system finish.",
  },
  {
    date: "2027-08-29",
    theme: "Three Generations, One Chorus",
    blurb:
      "The classics, the '90s and 2000s, and modern R&B each get their own set. Each generation picks a song for the next generation to hear.",
  },
  {
    date: "2027-09-05",
    theme: "The People's Top 10",
    vote: true,
    blurb:
      "The 29-Sunday run closes with a Labor Day weekend countdown. Guests vote for their favorite original-and-reggae pairings from the series, then the winners play in order.",
  },
];

/** date: [tagline, accent, title style], as printed on each flyer. */
const FLYER: Record<string, [string, string, RbType]> = {
  "2027-02-21": ["R&B originals and their reggae versions", "#f6c043", "serif"],
  "2027-02-28": ["DJ tribute · All-white attire", "#f6e7cc", "sans"],
  "2027-03-07": ["DJ tribute · All-female vocal edition", "#f9b4b8", "serif"],
  "2027-03-14": ["DJ tribute · Classic soul & slow dancing", "#f9d28a", "serif"],
  "2027-03-21": ["DJ tribute · Girl-group harmonies", "#d9a8f5", "sans"],
  "2027-03-28": ["Easter Sunday · Gospel-rooted soul", "#f3cf81", "cond"],
  "2027-04-04": ["DJ tribute · Male vocal groups", "#e8b84a", "serif"],
  "2027-04-11": ["Quiet Storm meets lovers rock", "#c1a5dc", "sans"],
  "2027-04-18": ["Detroit soul, reimagined in Jamaica", "#f6a99e", "cond"],
  "2027-04-25": ["Philly strings meet Jamaican bass", "#8cddd3", "serif"],
  "2027-05-02": ["New Jack Swing and reggae versions", "#ffaf6b", "sans"],
  "2027-05-09": ["Mother's Day song dedications", "#f5abbe", "cond"],
  "2027-05-16": ["Neo-soul meets roots reggae", "#b9e797", "serif"],
  "2027-05-23": ["Two versions. The crowd picks.", "#ff8ca9", "sans"],
  "2027-05-30": ["Memorial Day weekend · Family-reunion favorites", "#efcb69", "cond"],
  "2027-06-06": ["Sing both sides of the chorus", "#9edbff", "serif"],
  "2027-06-13": ["Fall in love. Break up. Get your groove back.", "#ff8e97", "sans"],
  "2027-06-20": ["Father's Day · The songs Dad put you on to", "#e3ba86", "cond"],
  "2027-06-27": ["Name the original from the reggae intro", "#74eece", "serif"],
  "2027-07-04": ["July Fourth · One song across two shores", "#9ae6ac", "sans"],
  "2027-07-11": ["Big voices and big '80s ballads", "#ecaaff", "cond"],
  "2027-07-18": ["Late '90s and early '00s video-era R&B", "#aab9ff", "serif"],
  "2027-07-25": ["Album favorites and rare reggae takes", "#fac795", "sans"],
  "2027-08-01": ["Hear the reggae version first", "#b8df91", "cond"],
  "2027-08-08": ["Dinner and a room-wide singalong", "#ffb995", "serif"],
  "2027-08-15": ["Chicago soul with a Jamaican answer", "#93bff8", "sans"],
  "2027-08-22": ["Upbeat R&B and dancehall reworks", "#ff9d75", "cond"],
  "2027-08-29": ["Three eras. One dance floor.", "#f8bdc8", "serif"],
  "2027-09-05": ["Labor Day weekend · Vote for your favorite pairing", "#f6da7c", "sans"],
};

/** Flyers that differ from the usual near-black, 1080 / 509 photo. */
/** Sundays whose updated flyer is shown whole (its logo and date are part of the art). */
export const FULL_FLYERS = new Set(["2027-05-16", "2027-05-02", "2027-08-01", "2027-04-18", "2027-04-25", "2027-08-22", "2027-07-11", "2027-06-06", "2027-07-18"]);

const EXTRA: Record<string, Pick<RbSunday, "ratio" | "tint">> = {
  "2027-07-18": { ratio: 1080 / 1350 },
  "2027-06-06": { ratio: 1080 / 1350 },
  "2027-07-11": { ratio: 1080 / 1350 },
  "2027-08-22": { ratio: 1080 / 1350 },
  "2027-04-25": { ratio: 1080 / 1350 },
  "2027-04-18": { ratio: 1080 / 1350 },
  "2027-08-01": { ratio: 1080 / 1350 },
  "2027-05-02": { ratio: 1080 / 1350 },
  "2027-05-16": { ratio: 1080 / 1350 },
  "2027-03-21": { ratio: 1080 / 1010, tint: { hue: 320, chroma: 0.085 } },
  "2027-04-04": { ratio: 1080 / 566, tint: { hue: 262, chroma: 0.07 } },
  "2027-03-14": { ratio: 1080 / 386, tint: { hue: 50, chroma: 0.06 } },
  "2027-03-07": { ratio: 1080 / 308, tint: { hue: 18, chroma: 0.09 } },
  "2027-02-21": { ratio: 1080 / 529, tint: { hue: 345, chroma: 0.07 } },
  "2027-02-28": { ratio: 1080 / 712, tint: { hue: 355, chroma: 0.075 } },
};

export const RB_SUNDAYS: readonly RbSunday[] = BASE.map((b) => {
  const [tag, accent, type] = FLYER[b.date];
  const extra = EXTRA[b.date] ?? {};
  return { ...b, tag, accent, type, ...extra };
});

/** The four nights that lead the flyers, in order. */
export const RB_FLYER_FOUR = [
  "2027-02-21",
  "2027-02-28",
  "2027-03-07",
  "2027-03-14",
] as const;

/** The Sunday on `date`, if it is one of the 29. */
export const findRbSunday = (date: string | undefined) =>
  RB_SUNDAYS.find((s) => s.date === date);

/** The first Sunday on or after `date` (ISO), or undefined once the run is over. */
export const nextRbSunday = (date: string) => RB_SUNDAYS.find((s) => s.date >= date);

/** Week number in the run, 1 to 29. */
export const rbWeek = (date: string) => RB_SUNDAYS.findIndex((s) => s.date === date) + 1;
