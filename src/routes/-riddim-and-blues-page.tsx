// Shared by src/routes/riddim-and-blues.tsx. The "-" prefix excludes this file
// from route generation (src/routes/README.md).
//
// Riddim & Blues Sundays: 29 Sundays at Privilege Restaurant & Bar, Feb 21 to
// Sep 5, 2027. Each Sunday's page takes its flyer's photo, title style and accent. It
// replaced Sing Ova Sundays (archived). The concepts live in
// src/lib/riddim-and-blues.ts.
//
// Guests sign in with the emailed 6-digit code (no password, no link), send in
// song pairings, and heart the ones they want played. This reuses Sing Ova's
// backend unchanged: request-sos-code / verify-sos-code for the login and the
// sos_feed / sos_submit_pairing / sos_toggle_heart functions for the rest. The
// page is one row in sos_cities (slug "riddim-and-blues"), see
// supabase/sql/trc_riddim_and_blues_city.sql. Until that row exists the page
// still shows the schedule and says submissions are opening soon.
//
// Nothing a visitor typed is lost by leaving: the login is remembered for 30
// days (same session as Sing Ova), and the sign-in boxes, the pairing draft and
// the pairings waiting for approval are kept in this browser's localStorage.
// An expired login asks for a new code and keeps the draft.
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Globe,
  Heart,
  Loader2,
  LogOut,
  MapPin,
  Pause,
  Play,
  Phone,
  Shirt,
  Ticket,
} from "lucide-react";

import { NavVibe } from "@/components/site/NavVibe";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { upcomingNight } from "@/lib/drink-specials";
import songUrl from "@/assets/riddim-and-blues/sundays-at-privilege.m4a";
import vinylMp4 from "@/assets/riddim-and-blues/vinyl-720.mp4";
import vinylPoster from "@/assets/riddim-and-blues/vinyl-poster.webp";
import privilegeLogo from "@/assets/riddim-and-blues/logo-privilege.webp";
import {
  RB_CITY_SLUG,
  RB_COVER,
  RB_FLYER_LINE,
  RB_VENUE,
  RB_DESCRIPTION,
  RB_FIRST,
  RB_FLYER_FOUR,
  RB_LAST,
  RB_NAME,
  RB_SLUG,
  RB_SUNDAYS,
  RB_TAGLINE,
  FULL_FLYERS,
  findRbSunday,
  nextRbSunday,
  rbWeek,
  type RbSunday,
  type RbType,
} from "@/lib/riddim-and-blues";
import { clearSession, loadSession, saveSession } from "@/lib/sing-ova-session";
import type {
  FunctionInvokeErrorLike,
  SosCity,
  SosFeedPairing,
  SosFeedRow,
  SosSession,
  StatusMessage,
  VerifyCodeResult,
} from "@/lib/sing-ova-types";
import { SOCIAL_LINKS } from "@/lib/social";
import { supabase } from "@/lib/supabase";
import { longDate } from "@/lib/thursday/schedule";

const SITE_URL = "https://trcevent.com";
const PAGE_URL = `${SITE_URL}/${RB_SLUG}/`;
const VENUE = RB_VENUE;
const VENUE_LINE = `${VENUE.street}, ${VENUE.city}, ${VENUE.region} ${VENUE.postalCode}`;

// Flyer photos (cropped from each Sunday's flyer) and the logo.
const ASSETS = import.meta.glob("/src/assets/riddim-and-blues/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;
const asset = (name: string) => ASSETS[`/src/assets/riddim-and-blues/${name}.webp`];
const LOGO = asset("logo-640");
const photo = (date: string) => ({
  ratio: findRbSunday(date)?.ratio ?? 1080 / 509,
  src: asset(`${date}-1080`),
  srcSet: `${asset(`${date}-540`)} 540w, ${asset(`${date}-1080`)} 1080w`,
});

// The flyers: near-black, white type, and one accent colour per Sunday. Setting
// --gold to that accent recolours everything on the page that uses the gold
// token (labels, buttons, hearts, borders) to match the Sunday being shown.
const INK = "oklch(0.13 0.012 285)";
const theme = (accent: string, tint?: { hue: number; chroma: number }) => {
  const t = (l: number, k = 1) => `oklch(${l} ${(tint?.chroma ?? 0.014) * k} ${tint?.hue ?? 285})`;
  return {
    "--background": tint ? t(0.17) : INK,
    "--foreground": "oklch(0.98 0 0)",
    "--card": t(tint ? 0.23 : 0.19),
    "--card-foreground": "oklch(0.98 0 0)",
    "--popover": t(tint ? 0.23 : 0.19),
    "--popover-foreground": "oklch(0.98 0 0)",
    "--border": t(tint ? 0.38 : 0.32),
    "--input": t(tint ? 0.44 : 0.38),
    "--muted": t(tint ? 0.28 : 0.24),
    "--muted-foreground": tint ? t(0.82, 0.5) : "oklch(0.76 0.012 285)",
    "--secondary": t(tint ? 0.3 : 0.26),
    "--secondary-foreground": "oklch(0.98 0 0)",
    "--accent": t(tint ? 0.3 : 0.26),
    "--accent-foreground": "oklch(0.98 0 0)",
    "--gold": accent,
    "--gold-foreground": tint ? t(0.17) : INK,
  } as React.CSSProperties;
};

/** The hero vinyl: 35% of its old 26rem width (a 65% cut). For a 75% cut use size-20 sm:size-[6.5rem]. */
const VINYL_SIZE = "aspect-square size-24 shrink-0 sm:size-[9.25rem]";

const VINYL_MASK =
  "linear-gradient(to right, transparent, #000 6%, #000 94%, transparent), linear-gradient(to bottom, transparent, #000 6%, #000 94%, transparent)";

/** Hue (degrees, OKLCH) of a #rrggbb colour: tints the page to match a flyer's accent. */
function hueOf(hex: string): number {
  const c = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * c[0] + 0.5363325363 * c[1] + 0.0514459929 * c[2]);
  const m = Math.cbrt(0.2119034982 * c[0] + 0.6806995451 * c[1] + 0.1073969566 * c[2]);
  const sc = Math.cbrt(0.0883024619 * c[0] + 0.2817188376 * c[1] + 0.6299787005 * c[2]);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * sc;
  const b = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * sc;
  return Math.round(((Math.atan2(b, a) * 180) / Math.PI + 360) % 360);
}
const tintOf = (s: RbSunday) => s.tint ?? { hue: hueOf(s.accent), chroma: 0.045 };

/** A tone of the Sunday's tint, as a literal colour (the navbar sits outside the page wrapper). */
const navTone = (s: RbSunday, l: number) => {
  const t = tintOf(s);
  return `oklch(${l} ${t.chroma} ${t.hue})`;
};

const TITLE_FONT: Record<RbType, React.CSSProperties> = {
  serif: { fontFamily: "var(--font-display)", fontWeight: 700 },
  sans: { fontFamily: 'Verdana, "DejaVu Sans", ui-sans-serif, sans-serif', fontWeight: 800 },
  cond: {
    fontFamily: '"Arial Narrow", "Liberation Sans Narrow", "Roboto Condensed", sans-serif',
    fontStretch: "condensed",
    fontWeight: 700,
  },
};

const LABEL = "text-xs font-semibold uppercase tracking-widest text-gold";
const flyerDate = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", timeZone: "UTC" })
    .format(new Date(`${iso}T00:00:00Z`))
    .toUpperCase()
    .replace(" ", " / ");

const DIRECTIONS = [
  { value: "rnb_to_reggae", label: "R&B original → Reggae" },
  { value: "reggae_to_rnb", label: "Reggae leads → R&B" },
] as const;

export function riddimAndBluesHead() {
  const title = `${RB_NAME} at Privilege Restaurant & Bar | TRC Events`;
  return {
    meta: [
      { title },
      { name: "description", content: RB_DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "TRC Events" },
      { property: "og:title", content: `${RB_NAME}: ${RB_TAGLINE}` },
      { property: "og:description", content: RB_DESCRIPTION },
      { property: "og:url", content: PAGE_URL },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: `${RB_NAME}: ${RB_TAGLINE}` },
      { name: "twitter:description", content: RB_DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: PAGE_URL }],
  };
}

// --- remembered inputs ------------------------------------------------------

const DRAFT_KEY = "rb_draft";
const SIGNIN_KEY = "rb_signin";
const PENDING_KEY = "rb_pending";
const CODE_VALID_MS = 15 * 60_000;
const PENDING_KEEP_MS = 21 * 86_400_000;

type Draft = {
  originalArtist: string;
  originalTitle: string;
  reggaeArtist: string;
  reggaeTitle: string;
  direction: string;
  note: string;
  sunday: string;
};
const EMPTY_DRAFT: Draft = {
  originalArtist: "",
  originalTitle: "",
  reggaeArtist: "",
  reggaeTitle: "",
  direction: "rnb_to_reggae",
  note: "",
  sunday: "any",
};

type SignIn = { email: string; displayName: string; codeSentAt: number | null };
type PendingEcho = SosFeedPairing & { email: string };

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked (private mode): the page works, it just forgets.
  }
}
function removeKey(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

// supabase.functions.invoke() puts a non-2xx reply in `error`, not `data`, even
// when the body has a readable `.error`. Pull the real reason out.
async function functionErrorMessage(
  error: FunctionInvokeErrorLike | null | undefined,
): Promise<string | null> {
  if (!error || typeof error !== "object") return null;
  const context = error.context;
  if (context && typeof context.json === "function") {
    try {
      const body = await context.json();
      if (body && typeof body.error === "string") return body.error;
    } catch {
      // not JSON
    }
  }
  return typeof error.message === "string" ? error.message : null;
}

const monthOf = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
const shortDate = (iso: string) => longDate(iso).replace(/^Sunday, /, "").replace(/, \d{4}$/, "");

// --- page -------------------------------------------------------------------

export function RiddimAndBluesPage() {
  const [today, setToday] = useState<string>();
  useEffect(() => setToday(upcomingNight(0)), []);
  // First Sunday on or after today; once the run is over there is none.
  const next = today ? nextRbSunday(today) : undefined;
  const ended = !!today && !next && today > RB_LAST;

  // The Sunday on show: the next one until a tile is picked (or ?date= says so).
  const vinylRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    // Respect "reduce motion": show the still poster instead of the spinning record.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) vinylRef.current?.pause();
  }, []);
  // The theme song: tries to start on its own; browsers that block sound until a tap
  // simply show "Play". Visitors can pause or resume it any time.
  const songRef = useRef<HTMLAudioElement>(null);
  const [songOn, setSongOn] = useState(false);
  useEffect(() => {
    songRef.current?.play().then(
      () => setSongOn(true),
      () => setSongOn(false),
    );
  }, []);
  const toggleSong = () => {
    const a = songRef.current;
    if (!a) return;
    if (a.paused) void a.play().then(() => setSongOn(true), () => setSongOn(false));
    else {
      a.pause();
      setSongOn(false);
    }
  };
  const [sel, setSel] = useState<string>();
  useEffect(() => {
    const d = new URLSearchParams(window.location.search).get("date");
    if (findRbSunday(d ?? undefined)) setSel(d!);
  }, []);
  const cur = findRbSunday(sel) ?? next ?? RB_SUNDAYS[0];
  function choose(date: string) {
    setSel(date);
    window.history.replaceState(null, "", `?date=${date}`);
    document.getElementById("flyer")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Account
  const [session, setSession] = useState<SosSession | null>(null);
  const [emailInput, setEmailInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [codeSentAt, setCodeSentAt] = useState<number | null>(null);
  const [code, setCode] = useState("");
  const [sendingCode, setSendingCode] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState<StatusMessage | null>(null);

  // Pairing form
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState<StatusMessage | null>(null);

  // Pairings
  const [city, setCity] = useState<SosCity | null>(null);
  const [cityLoading, setCityLoading] = useState(true);
  const [feed, setFeed] = useState<SosFeedRow[]>([]);
  const [feedLoading, setFeedLoading] = useState(true);
  const [feedError, setFeedError] = useState(false);
  const [echoes, setEchoes] = useState<PendingEcho[]>([]);
  const [heartBusy, setHeartBusy] = useState<string | null>(null);
  const [heartMsg, setHeartMsg] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");

  // Remembered things are read after mount so the first render matches the built HTML.
  const loaded = useRef(false);
  useEffect(() => {
    const s = loadSession();
    setSession(s);
    const signin = readJson<SignIn>(SIGNIN_KEY);
    setEmailInput(signin?.email ?? s?.email ?? "");
    setNameInput(signin?.displayName ?? s?.displayName ?? "");
    if (signin?.codeSentAt && Date.now() - signin.codeSentAt < CODE_VALID_MS) {
      setCodeSentAt(signin.codeSentAt);
    }
    const saved = readJson<Partial<Draft>>(DRAFT_KEY);
    if (saved) setDraft({ ...EMPTY_DRAFT, ...saved });
    const pending = (readJson<PendingEcho[]>(PENDING_KEY) ?? []).filter(
      (p) => Date.now() - Date.parse(p.created_at) < PENDING_KEEP_MS,
    );
    setEchoes(pending);
    loaded.current = true;
  }, []);

  // Save as they type. Not before the saved values have been read back.
  useEffect(() => {
    if (!loaded.current) return;
    const blank = JSON.stringify(draft) === JSON.stringify(EMPTY_DRAFT);
    if (blank) removeKey(DRAFT_KEY);
    else writeJson(DRAFT_KEY, draft);
  }, [draft]);
  useEffect(() => {
    if (!loaded.current) return;
    if (!emailInput && !nameInput) removeKey(SIGNIN_KEY);
    else writeJson(SIGNIN_KEY, { email: emailInput, displayName: nameInput, codeSentAt });
  }, [emailInput, nameInput, codeSentAt]);
  useEffect(() => {
    if (!loaded.current) return;
    if (echoes.length === 0) removeKey(PENDING_KEY);
    else writeJson(PENDING_KEY, echoes);
  }, [echoes]);

  // The page's own "city" row.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("sos_cities")
        .select("*")
        .eq("slug", RB_CITY_SLUG)
        .maybeSingle();
      if (cancelled) return;
      setCity(data ?? null);
      setCityLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function loadFeed() {
    if (!city) return;
    const { data, error } = await supabase.rpc("sos_feed", {
      p_token: session?.token ?? null,
      p_city_id: city.id,
      p_limit: 200,
    });
    setFeedError(!!error);
    if (!error) setFeed((data as SosFeedRow[] | null) ?? []);
    setFeedLoading(false);
  }
  useEffect(() => {
    if (cityLoading) return;
    if (!city) {
      setFeedLoading(false);
      return;
    }
    loadFeed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city?.id, cityLoading, session?.token]);

  // A pairing that has been approved now shows for real; drop its local echo.
  useEffect(() => {
    if (feed.length === 0) return;
    setEchoes((prev) => {
      const kept = prev.filter(
        (e) =>
          !feed.some(
            (r) =>
              r.display_name === e.display_name &&
              r.original_artist === e.original_artist &&
              r.original_title === e.original_title &&
              r.reggae_artist === e.reggae_artist &&
              r.reggae_title === e.reggae_title,
          ),
      );
      return kept.length === prev.length ? prev : kept;
    });
  }, [feed]);

  const patch = (p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p }));

  // --- account ---

  function sessionEnded(message = "Your login ran out. Send a new code to keep going; what you typed is saved.") {
    clearSession();
    setSession(null);
    setCode("");
    setCodeSentAt(null);
    setVerifyMsg({ text: message, ok: false });
    document.getElementById("login")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function sendCode(e?: FormEvent) {
    e?.preventDefault();
    const email = emailInput.trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setVerifyMsg({ text: "Enter a valid email first.", ok: false });
      return;
    }
    if (!nameInput.trim()) {
      setVerifyMsg({ text: "Enter a display name. It shows next to your pairings.", ok: false });
      return;
    }
    setSendingCode(true);
    setVerifyMsg(null);
    try {
      const { data, error } = await supabase.functions.invoke("request-sos-code", {
        body: { email },
      });
      if (error || data?.error) {
        const why = data?.error ?? (await functionErrorMessage(error)) ?? "try again";
        setVerifyMsg({ text: `Couldn't send a code: ${why}`, ok: false });
        return;
      }
      setCodeSentAt(Date.now());
      setVerifyMsg({ text: "Code sent. Check your email (and spam).", ok: true });
    } catch {
      setVerifyMsg({ text: "Something went wrong sending the code. Try again.", ok: false });
    } finally {
      setSendingCode(false);
    }
  }

  async function callVerify(email: string, c: string, name: string): Promise<VerifyCodeResult> {
    const { data, error } = await supabase.functions.invoke("verify-sos-code", {
      body: { email, code: c, displayName: name },
    });
    if (data?.valid) return { valid: true, token: data.token };
    const message = data?.error ?? (error ? await functionErrorMessage(error) : null);
    return { valid: false, message };
  }

  async function confirmCode(e?: FormEvent) {
    e?.preventDefault();
    const email = emailInput.trim();
    const name = nameInput.trim();
    if (code.trim().length < 6) {
      setVerifyMsg({ text: "Enter the 6-digit code from your email.", ok: false });
      return;
    }
    setVerifying(true);
    try {
      let result = await callVerify(email, code.trim(), name);
      // No reason given usually means a hiccup, not a wrong code: try once more.
      if (!result.valid && !result.message) result = await callVerify(email, code.trim(), name);
      if (result.valid && result.token) {
        const s: SosSession = { email: email.toLowerCase(), displayName: name, token: result.token };
        saveSession(s);
        setSession(s);
        setCode("");
        setCodeSentAt(null);
        setVerifyMsg(null);
        return;
      }
      setVerifyMsg({ text: result.message || "That code didn't work. Try again.", ok: false });
    } catch {
      setVerifyMsg({ text: "Something went wrong checking that code. Try again.", ok: false });
    } finally {
      setVerifying(false);
    }
  }

  // Logging out forgets the login only. The draft and the sign-in boxes stay
  // so a mistaken tap loses nothing; "Not you?" wipes the boxes too.
  function logOut() {
    clearSession();
    setSession(null);
    setVerifyMsg(null);
  }
  function switchPerson() {
    logOut();
    setEmailInput("");
    setNameInput("");
    setCode("");
    setCodeSentAt(null);
  }

  // --- pairings ---

  async function submitPairing(e: FormEvent) {
    e.preventDefault();
    if (!session || !city) return;
    const oa = draft.originalArtist.trim();
    const ot = draft.originalTitle.trim();
    const ra = draft.reggaeArtist.trim();
    const rt = draft.reggaeTitle.trim();
    const note = draft.note.trim();
    if (!oa || !ot || !ra || !rt) {
      setSubmitMsg({ text: "Fill in both songs before sending.", ok: false });
      return;
    }
    const theme = draft.sunday === "any" ? null : draft.sunday;
    setSubmitting(true);
    setSubmitMsg(null);
    try {
      const { error } = await supabase.rpc("sos_submit_pairing", {
        p_token: session.token,
        p_city_id: city.id,
        p_display_name: session.displayName,
        p_original_artist: oa,
        p_original_title: ot,
        p_reggae_artist: ra,
        p_reggae_title: rt,
        p_direction: draft.direction,
        p_note: note || null,
        p_week_theme: theme,
      });
      if (error) {
        if (error.message.includes("sos_session_expired")) {
          sessionEnded();
          return;
        }
        setSubmitMsg({
          text: "Couldn't send your pairing. Check your connection and try again; what you typed is still here.",
          ok: false,
        });
        return;
      }
      setEchoes((prev) => [
        {
          id: `local-${crypto.randomUUID()}`,
          email: session.email,
          display_name: session.displayName,
          original_artist: oa,
          original_title: ot,
          reggae_artist: ra,
          reggae_title: rt,
          direction: draft.direction,
          note: note || null,
          week_theme: theme,
          status: "pending",
          created_at: new Date().toISOString(),
          _localOnly: true,
        },
        ...prev,
      ]);
      // Keep the Sunday and direction picked: people often send several in a row.
      patch({ originalArtist: "", originalTitle: "", reggaeArtist: "", reggaeTitle: "", note: "" });
      setSubmitMsg({
        text: "Sent! It shows as Pending below until a DJ approves it. Send another if you like.",
        ok: true,
      });
    } catch {
      setSubmitMsg({
        text: "Couldn't reach the server. Try again; what you typed is still here.",
        ok: false,
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleHeart(id: string) {
    setHeartMsg(null);
    if (!session) {
      setHeartMsg("Log in to vote for the pairings you want played.");
      document.getElementById("login")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setHeartBusy(id);
    try {
      const { error } = await supabase.rpc("sos_toggle_heart", {
        p_token: session.token,
        p_pairing_id: id,
      });
      if (error?.message.includes("sos_session_expired")) {
        sessionEnded("Your login ran out. Send a new code, then tap the heart again.");
        return;
      }
      if (error) {
        setHeartMsg("Couldn't save that vote. Try again.");
        return;
      }
      await loadFeed();
    } finally {
      setHeartBusy(null);
    }
  }

  function pickSunday(s: RbSunday) {
    patch({ sunday: s.theme });
    document.getElementById("submit")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const visibleEchoes = echoes.filter((e) => !session || e.email === session.email);
  const everything: SosFeedPairing[] = [...visibleEchoes, ...feed];
  const rows = filter === "all" ? everything : everything.filter((p) => p.week_theme === filter);
  const hearted = new Set(feed.filter((r) => r.mine).map((r) => r.id));
  const counts = new Map(feed.map((r) => [r.id, r.heart_count]));

  const picked = findRbSunday(RB_SUNDAYS.find((s) => s.theme === draft.sunday)?.date);
  const nextWeek = next ? rbWeek(next.date) : 0;

  const eventSchema = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: RB_NAME,
    description: RB_DESCRIPTION,
    startDate: `${RB_FIRST}`,
    endDate: `${RB_LAST}`,
    eventSchedule: {
      "@type": "Schedule",
      repeatFrequency: "P1W",
      byDay: "https://schema.org/Sunday",
      startDate: RB_FIRST,
      endDate: RB_LAST,
      scheduleTimezone: "America/Chicago",
    },
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: VENUE.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: VENUE.street,
        addressLocality: VENUE.city,
        addressRegion: VENUE.region,
        postalCode: VENUE.postalCode,
        addressCountry: "US",
      },
    },
    organizer: { "@type": "Organization", name: "TRC Events", url: SITE_URL },
    offers: {
      "@type": "Offer",
      url: PAGE_URL,
      availability: "https://schema.org/InStock",
      description: RB_COVER,
    },
  };

  const codeSent = codeSentAt !== null;

  const curPhoto = photo(cur.date);
  const idx = RB_SUNDAYS.findIndex((x) => x.date === cur.date);
  const prev = RB_SUNDAYS[idx - 1];
  const after = RB_SUNDAYS[idx + 1];
  const titleStyle = TITLE_FONT[cur.type];

  return (
    <div className="bg-background text-foreground" style={theme(cur.accent, tintOf(cur))}>
      <NavVibe
        bg={navTone(cur, 0.17)}
        text="oklch(0.88 0.01 285)"
        accent={cur.accent}
        line={navTone(cur, 0.38)}
      />
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventSchema).replace(/</g, "\\u003c") }}
      />

      {/* Hero: the vinyl beside the night's name, in the flyer's colours */}
      <section
        className="relative isolate overflow-hidden border-b border-border"
        style={{ background: "var(--background)" }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(55% 90% at 22% 50%, color-mix(in oklch, var(--gold) 26%, transparent), transparent 72%), radial-gradient(40% 70% at 100% 100%, color-mix(in oklch, var(--gold) 14%, transparent), transparent 70%)",
          }}
        />
        <div className="mx-auto max-w-4xl px-5 py-8 sm:px-8 md:py-10">
          {/* The spinning vinyl and the night's name on one line */}
          <div className="flex items-center justify-center gap-4 text-left sm:gap-7 md:justify-start">
            <div className="flex shrink-0 flex-col items-center gap-2">
            <video
              ref={vinylRef}
              className={VINYL_SIZE}
              style={{
                // "lighten" turns the video's black into the page colour, so no box shows.
                mixBlendMode: "lighten",
                WebkitMaskImage: VINYL_MASK,
                maskImage: VINYL_MASK,
                WebkitMaskComposite: "source-in",
                maskComposite: "intersect",
              }}
              src={vinylMp4}
              poster={vinylPoster}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-label="A spinning vinyl record: Privilege Restaurant and Bar, Riddim and Blues Sundays"
            />
            <audio ref={songRef} src={songUrl} loop preload="auto" onPlay={() => setSongOn(true)} onPause={() => setSongOn(false)} />
            <button
              type="button"
              onClick={toggleSong}
              aria-pressed={songOn}
              aria-label={songOn ? "Pause the song" : "Play the song"}
              className="inline-flex items-center gap-1.5 rounded-full border border-gold/60 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-gold transition-colors hover:bg-gold hover:text-gold-foreground"
            >
              {songOn ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
              {songOn ? "Pause" : "Play"}
            </button>
            </div>
            <div className="min-w-0">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.22em] text-gold sm:text-xs sm:tracking-[0.28em]">
                Riddim &amp; Blues Sundays · {flyerDate(cur.date).replace(" / ", " ")}, 2027
              </p>
              <h1
                key={cur.date}
                className="mt-1.5 text-[clamp(1.35rem,3.4vw,2.6rem)] uppercase leading-[1.02] text-gold"
                style={titleStyle}
              >
                {cur.theme}
              </h1>
              <a
                href={VENUE.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 flex items-center gap-3 text-xs font-semibold uppercase leading-snug tracking-wide text-muted-foreground hover:text-gold"
              >
                <img src={privilegeLogo} alt="Privilege Restaurant & Bar" width={44} height={44} className="size-11 shrink-0 object-contain" />
                <span>
                  {VENUE.street}
                  <br />
                  {VENUE.city}, {VENUE.region} {VENUE.postalCode}
                </span>
              </a>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <Button asChild variant="gold">
                  <a href="#flyer">See the flyer</a>
                </Button>
                <Button asChild variant="goldOutline">
                  <a href="#schedule">All 29 Sundays</a>
                </Button>
                <Button asChild variant="goldOutline">
                  <a href="#submit">Send your pairing</a>
                </Button>
              </div>
              <p className="mt-3 text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                Another Prestige Promotion
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* The Sunday's flyer, as a page */}
      <section id="flyer" className="scroll-mt-16">
        <div className="mx-auto max-w-[1080px]">
          <img
            key={cur.date}
            src={curPhoto.src}
            srcSet={curPhoto.srcSet}
            sizes="(min-width: 1080px) 1080px, 100vw"
            alt={`${cur.theme}`}
            width={1080}
            height={Math.round(1080 / curPhoto.ratio)}
            style={{ aspectRatio: curPhoto.ratio, ...(curPhoto.ratio < 1.6 ? { maxWidth: FULL_FLYERS.has(cur.date) ? 760 : 560, margin: "0 auto", borderRadius: 16, border: "1px solid color-mix(in oklch, var(--color-gold) 40%, transparent)", boxShadow: "0 0 60px -15px var(--color-gold)" } : {}) }}
            className="w-full object-cover"
          />
          {!FULL_FLYERS.has(cur.date) && <div className="mx-5 border-t-2 border-gold sm:mx-8" />}
          {!FULL_FLYERS.has(cur.date) && (
          <div className="px-5 pb-10 pt-4 text-center sm:px-8">
            <h2
              className="mx-auto max-w-4xl text-[clamp(2.1rem,7.4vw,4.6rem)] uppercase leading-[1.02] text-gold"
              style={titleStyle}
            >
              {cur.theme}
            </h2>
            <p className="mx-auto mt-6 max-w-3xl text-[clamp(1.05rem,2.6vw,1.65rem)] font-extrabold leading-snug">
              {cur.tag}
            </p>
            <p className="mt-3 text-[clamp(.7rem,1.8vw,1rem)] font-bold uppercase tracking-wide text-muted-foreground">
              {RB_FLYER_LINE}
            </p>
            <p className="mx-auto mt-6 max-w-[72%] rounded-md bg-gold px-4 py-3 text-[clamp(1.3rem,4.6vw,2.4rem)] font-black uppercase leading-none text-gold-foreground">
              {RB_COVER}
            </p>
            <div className="mx-auto mt-8 flex max-w-[1008px] items-center gap-4 border-t border-border pt-6 text-left sm:gap-6">
              <img src={privilegeLogo} alt="Privilege Restaurant & Bar" width={96} height={96} className="size-16 shrink-0 object-contain sm:size-24" />
              <a
                href={VENUE.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[clamp(.95rem,2.4vw,1.5rem)] font-extrabold leading-snug hover:text-gold"
              >
                {VENUE.street}
                <br />
                {VENUE.city}, {VENUE.region} {VENUE.postalCode}
              </a>
            </div>
          </div>
          )}
        </div>
      </section>

      {/* Details for the Sunday on show */}
      <div className="border-y border-border bg-card">
        <div className="mx-auto max-w-4xl px-5 py-8 sm:px-8" aria-live="polite">
          <p className={LABEL}>
            Week {rbWeek(cur.date)} of {RB_SUNDAYS.length}
            {next?.date === cur.date ? " · Next Sunday" : ""}
            {ended ? " · The run is over" : ""}
          </p>
          <p className="mt-3 max-w-3xl text-base leading-relaxed">{cur.blurb}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold uppercase tracking-wide">
            {cur.dress && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-gold-foreground">
                <Shirt className="size-3.5" /> {cur.dress}
              </span>
            )}
            {cur.vote && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-gold-foreground">
                <Heart className="size-3.5" /> The crowd votes
              </span>
            )}
            {cur.ask && (
              <button
                type="button"
                onClick={() => pickSunday(cur)}
                className="rounded-full bg-gold px-3 py-1 text-gold-foreground hover:brightness-110"
              >
                Send in a dedication →
              </button>
            )}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm font-semibold">
            <button
              type="button"
              disabled={!prev}
              onClick={() => prev && choose(prev.date)}
              className="rounded-md border border-border px-4 py-2 hover:border-gold hover:text-gold disabled:opacity-30"
            >
              ← {prev ? shortDate(prev.date) : "Start"}
            </button>
            <Button asChild variant="gold" size="lg">
              <a href="#submit">Send your pairing</a>
            </Button>
            <button
              type="button"
              disabled={!after}
              onClick={() => after && choose(after.date)}
              className="rounded-md border border-border px-4 py-2 hover:border-gold hover:text-gold disabled:opacity-30"
            >
              {after ? shortDate(after.date) : "End"} →
            </button>
          </div>
          <p className="mt-5 max-w-3xl text-xs italic text-muted-foreground">
            Artists named in a concept are playlist starting points. They are featured music, not
            live guests, and final selections depend on what the DJ has in both versions.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-20 px-4 py-16 sm:px-6">
        {/* All 29 flyers */}
        <section id="schedule" className="scroll-mt-20">
          <h2 className="text-center text-2xl font-extrabold uppercase tracking-wide sm:text-4xl">
            29 Sundays · Feb. 21 to Sep. 5
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-muted-foreground">
            {RB_FLYER_LINE}. Tap a Sunday to see its flyer.
          </p>
          <ol className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
            {RB_SUNDAYS.map((s) => {
              const ph = photo(s.date);
              const isNext = next?.date === s.date;
              const on = cur.date === s.date;
              return (
                <li key={s.date} id={s.date} className="scroll-mt-24">
                  <button
                    type="button"
                    onClick={() => choose(s.date)}
                    aria-current={on ? "true" : undefined}
                    className="group block w-full overflow-hidden rounded-lg border bg-card text-left transition-colors hover:border-white/60"
                    style={{ borderColor: on ? s.accent : undefined, borderWidth: on ? 2 : 1 }}
                  >
                    <img
                      src={ph.src}
                      srcSet={ph.srcSet}
                      sizes="(min-width: 1024px) 380px, 50vw"
                      alt=""
                      loading="lazy"
                      width={540}
                      height={Math.round(540 / ph.ratio)}
                      style={{
                        aspectRatio: 1080 / 509,
                        objectPosition: FULL_FLYERS.has(s.date) ? "50% 30%" : ph.ratio < 2 ? "50% 35%" : undefined,
                        objectFit: !FULL_FLYERS.has(s.date) && (ph.ratio > 2.2 || ph.ratio < 1.5) ? "contain" : "cover",
                        background: !FULL_FLYERS.has(s.date) && (ph.ratio > 2.2 || ph.ratio < 1.5) ? "var(--background)" : undefined,
                      }}
                      className="w-full object-cover"
                    />
                    <span className="block h-0.5" style={{ background: s.accent }} />
                    <span className="block p-3 sm:p-4">
                      <span className="flex flex-wrap items-center gap-x-2 text-[0.7rem] font-bold uppercase tracking-widest sm:text-xs">
                        <span style={{ color: s.accent }}>{flyerDate(s.date)}</span>
                        {isNext && (
                          <span className="rounded px-1.5 py-0.5 text-[0.65rem]" style={{ background: s.accent, color: "#12121a" }}>
                            Next
                          </span>
                        )}
                      </span>
                      <span
                        className="mt-1 block text-base uppercase leading-tight sm:text-xl"
                        style={{ ...TITLE_FONT[s.type], color: s.accent }}
                      >
                        {s.theme}
                      </span>
                      <span className="mt-1 hidden text-sm font-semibold leading-snug sm:block">
                        {s.tag}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Sign in + submit */}
        <section id="submit" className="scroll-mt-20">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">Send Your Pairing</h2>
          <p className="mt-3 max-w-3xl text-sm text-muted-foreground">
            Know a song that works both ways? Log in, send the R&amp;B original and the reggae
            version, and the DJ pulls from the approved list on Sunday. Heart the ones you want
            played.
          </p>

          {!cityLoading && !city ? (
            <div className="mt-6 rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
              Song submissions open soon. The schedule above is final; check back here.
            </div>
          ) : (
            <div id="login" className="mt-6 scroll-mt-24 rounded-xl border border-border bg-card p-6">
              {!session && (
                <div className="space-y-4">
                  <form onSubmit={sendCode} className="space-y-4" noValidate>
                    <div className="space-y-2">
                      <Label htmlFor="rb-name">Display name</Label>
                      <Input
                        id="rb-name"
                        autoComplete="nickname"
                        placeholder="What should we call you in the list?"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="rb-email">Email address</Label>
                      <Input
                        id="rb-email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">
                        We email you a 6-digit code. No password, no link to click. You stay logged
                        in on this device for 30 days.
                      </p>
                    </div>
                    <Button type="submit" variant="goldOutline" size="sm" disabled={sendingCode}>
                      {sendingCode && <Loader2 className="size-4 animate-spin" />}
                      {codeSent ? "Resend code" : "Send login code"}
                    </Button>
                  </form>

                  {codeSent && (
                    <form onSubmit={confirmCode} className="flex gap-2" noValidate>
                      <Input
                        aria-label="6-digit code"
                        placeholder="6-digit code"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        value={code}
                        onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        className="flex-1"
                      />
                      <Button type="submit" variant="gold" size="sm" disabled={verifying}>
                        {verifying && <Loader2 className="size-4 animate-spin" />}
                        Log in
                      </Button>
                    </form>
                  )}
                  {verifyMsg && (
                    <p
                      role="status"
                      className={`text-sm ${verifyMsg.ok ? "text-gold" : "text-destructive"}`}
                    >
                      {verifyMsg.text}
                    </p>
                  )}
                </div>
              )}

              {session && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-1.5 text-sm text-gold">
                      <CheckCircle2 className="size-4" /> Logged in as {session.displayName}
                    </p>
                    <span className="flex gap-4 text-xs text-muted-foreground">
                      <button type="button" onClick={switchPerson} className="hover:text-gold">
                        Not you?
                      </button>
                      <button
                        type="button"
                        onClick={logOut}
                        className="flex items-center gap-1 hover:text-gold"
                      >
                        <LogOut className="size-3.5" /> Log out
                      </button>
                    </span>
                  </div>

                  <form onSubmit={submitPairing} className="mt-6 space-y-5">
                    <div className="space-y-2">
                      <Label htmlFor="rb-sunday">Which Sunday is it for?</Label>
                      <Select value={draft.sunday} onValueChange={(v) => patch({ sunday: v })}>
                        <SelectTrigger id="rb-sunday" className="w-full">
                          <SelectValue placeholder="Any Sunday" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="any">Any Sunday</SelectItem>
                          {RB_SUNDAYS.map((s) => (
                            <SelectItem key={s.date} value={s.theme}>
                              {shortDate(s.date)} · {s.theme}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {picked?.ask && (
                        <p className="rounded-lg border border-gold/50 bg-gold/10 p-3 text-sm">
                          {picked.ask.intro}
                        </p>
                      )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="rb-oa">R&amp;B artist *</Label>
                        <Input
                          id="rb-oa"
                          value={draft.originalArtist}
                          onChange={(e) => patch({ originalArtist: e.target.value })}
                          maxLength={200}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="rb-ot">R&amp;B song *</Label>
                        <Input
                          id="rb-ot"
                          value={draft.originalTitle}
                          onChange={(e) => patch({ originalTitle: e.target.value })}
                          maxLength={200}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="rb-ra">Reggae artist *</Label>
                        <Input
                          id="rb-ra"
                          value={draft.reggaeArtist}
                          onChange={(e) => patch({ reggaeArtist: e.target.value })}
                          maxLength={200}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="rb-rt">Reggae version *</Label>
                        <Input
                          id="rb-rt"
                          value={draft.reggaeTitle}
                          onChange={(e) => patch({ reggaeTitle: e.target.value })}
                          maxLength={200}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Which one plays first?</Label>
                      <ToggleGroup
                        type="single"
                        variant="outline"
                        className="grid grid-cols-1 sm:grid-cols-2"
                        value={draft.direction}
                        onValueChange={(v) => v && patch({ direction: v })}
                      >
                        {DIRECTIONS.map((d) => (
                          <ToggleGroupItem
                            key={d.value}
                            value={d.value}
                            className="data-[state=on]:bg-gold data-[state=on]:text-gold-foreground"
                          >
                            {d.label}
                          </ToggleGroupItem>
                        ))}
                      </ToggleGroup>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="rb-note">
                        {picked?.ask ? picked.ask.label : "Why this pairing? (optional)"}
                      </Label>
                      <Textarea
                        id="rb-note"
                        rows={3}
                        maxLength={1000}
                        value={draft.note}
                        onChange={(e) => patch({ note: e.target.value })}
                        placeholder={picked?.ask?.placeholder ?? "Tell the room what makes it work..."}
                      />
                    </div>

                    {submitMsg && (
                      <p
                        role="status"
                        className={`text-sm ${submitMsg.ok ? "text-gold" : "text-destructive"}`}
                      >
                        {submitMsg.text}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3">
                      <Button type="submit" variant="gold" size="xl" disabled={submitting}>
                        {submitting && <Loader2 className="size-4 animate-spin" />}
                        Send pairing
                      </Button>
                      {JSON.stringify(draft) !== JSON.stringify(EMPTY_DRAFT) && (
                        <button
                          type="button"
                          onClick={() => {
                            setDraft(EMPTY_DRAFT);
                            setSubmitMsg(null);
                          }}
                          className="text-xs text-muted-foreground hover:text-gold"
                        >
                          Clear the form
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Your draft is saved on this device while you work on it.
                    </p>
                  </form>
                </>
              )}
            </div>
          )}
        </section>

        {/* Pairings */}
        {(cityLoading || city) && (
          <section id="pairings" className="scroll-mt-20">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">The Pairings</h2>
            <p className="mt-3 max-w-3xl text-sm text-muted-foreground">
              What the room is sending in. Heart the pairings you want to hear. On the two voting
              Sundays (May 23 and Sep. 5), the hearts decide what plays again.
            </p>

            <div className="mt-5 max-w-sm">
              <Label htmlFor="rb-filter" className="sr-only">
                Show pairings for
              </Label>
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger id="rb-filter" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sundays</SelectItem>
                  {RB_SUNDAYS.map((s) => (
                    <SelectItem key={s.date} value={s.theme}>
                      {shortDate(s.date)} · {s.theme}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {heartMsg && (
              <p role="status" className="mt-4 text-sm text-destructive">
                {heartMsg}
              </p>
            )}

            {(cityLoading || feedLoading) && (
              <div className="mt-8 flex justify-center">
                <Loader2 className="size-6 animate-spin text-gold" />
              </div>
            )}
            {!feedLoading && feedError && (
              <p className="mt-8 text-sm text-destructive">
                Couldn't load the pairings.{" "}
                <button type="button" className="underline" onClick={() => loadFeed()}>
                  Try again
                </button>
              </p>
            )}
            {!cityLoading && !feedLoading && !feedError && rows.length === 0 && (
              <p className="mt-8 text-sm text-muted-foreground">
                {filter === "all"
                  ? "No approved pairings yet. Be the first to send one."
                  : "No pairings for that Sunday yet."}
              </p>
            )}

            <div className="mt-6 space-y-4">
              {rows.map((p) => {
                const local = !!p._localOnly;
                const mine = hearted.has(p.id);
                const dir = DIRECTIONS.find((d) => d.value === p.direction)?.label ?? "";
                return (
                  <div
                    key={p.id}
                    className={`rounded-xl border p-5 ${
                      local ? "border-dashed border-gold/60 bg-gold/5" : "border-border bg-card"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">
                          {dir}
                          {p.week_theme ? ` · ${p.week_theme}` : ""}
                          {p.status === "played" ? " · Played" : ""}
                          {local ? " · Pending approval, only you can see this" : ""}
                        </p>
                        <p className="mt-1 font-display text-lg font-semibold">
                          {p.original_artist} — “{p.original_title}”
                          <span className="mx-2 text-gold">→</span>
                          {p.reggae_artist} — “{p.reggae_title}”
                        </p>
                        {p.note && (
                          <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">
                            {p.note}
                          </p>
                        )}
                        <p className="mt-2 text-xs text-muted-foreground">— {p.display_name}</p>
                      </div>
                      {local ? (
                        <span className="flex shrink-0 items-center gap-1.5 rounded-lg border border-dashed border-gold/60 px-3 py-2 text-sm text-gold">
                          <Clock className="size-4" /> Pending
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => toggleHeart(p.id)}
                          disabled={heartBusy === p.id}
                          aria-pressed={mine}
                          aria-label={`${mine ? "Remove your heart from" : "Heart"} this pairing (${counts.get(p.id) ?? 0} hearts)`}
                          className={`flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-2 text-sm transition-colors ${
                            mine
                              ? "border-gold bg-gold/10 text-gold"
                              : "border-border text-muted-foreground hover:border-gold hover:text-gold"
                          }`}
                        >
                          {heartBusy === p.id ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <Heart className={`size-4 ${mine ? "fill-gold" : ""}`} />
                          )}
                          {counts.get(p.id) ?? 0}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Venue */}
        <section id="venue" className="scroll-mt-20">
          <h2 className="text-2xl font-extrabold uppercase tracking-wide sm:text-3xl">Where &amp; when</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {[
              { icon: MapPin, label: "Where", value: `${VENUE.name}, ${VENUE_LINE}` },
              { icon: CalendarDays, label: "When", value: "Every Sunday, Feb. 21 to Sep. 5, 2027" },
              { icon: Ticket, label: "Admission", value: RB_COVER },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-xl border border-border bg-card p-5">
                <Icon className="size-6 text-gold" />
                <p className={`${LABEL} mt-3`}>{label}</p>
                <p className="mt-1 text-sm font-semibold">{value}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs text-muted-foreground">
            Schedule and admission are subject to venue confirmation. Presented by Prestige
            Promotions.
          </p>
        </section>
      </div>

      <section className="border-t border-border bg-card py-10">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
          <img src={LOGO} alt="" width={96} height={96} className="mx-auto size-24 object-contain" />
          <p className="mt-4 text-xl font-extrabold uppercase tracking-wide">
            Same song. <span className="text-gold">Different riddim.</span>
          </p>
          <div className="mx-auto mt-5 flex max-w-xs justify-center gap-4 text-sm">
            <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noreferrer" className="hover:text-gold">
              Instagram
            </a>
            <a href={SOCIAL_LINKS.facebook} target="_blank" rel="noreferrer" className="hover:text-gold">
              Facebook
            </a>
            <a href={SOCIAL_LINKS.tiktok} target="_blank" rel="noreferrer" className="hover:text-gold">
              TikTok
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
