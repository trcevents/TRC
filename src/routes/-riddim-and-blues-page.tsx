// Shared by src/routes/riddim-and-blues.tsx. The "-" prefix excludes this file
// from route generation (src/routes/README.md).
//
// Riddim & Blues Sundays: 29 Sundays at Irie Jerk, Feb 21 to Sep 5, 2027. It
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
import { useEffect, useMemo, useRef, useState } from "react";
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
import { SUNDAY_COVER, SUNDAY_HOURS, upcomingNight } from "@/lib/drink-specials";
import {
  RB_CITY_SLUG,
  RB_DESCRIPTION,
  RB_FIRST,
  RB_FLYER_FOUR,
  RB_LAST,
  RB_NAME,
  RB_SLUG,
  RB_SUNDAYS,
  RB_TAGLINE,
  findRbSunday,
  nextRbSunday,
  rbWeek,
  type RbSunday,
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
import { IRIE_JERK_JUGGLING } from "@/lib/thursday/irie-jerk-juggling-event";

const SITE_URL = "https://trcevent.com";
const PAGE_URL = `${SITE_URL}/${RB_SLUG}/`;
const VENUE = IRIE_JERK_JUGGLING.venue;
const VENUE_LINE = `${VENUE.street}, ${VENUE.city}, ${VENUE.region} ${VENUE.postalCode}`;

// Midnight blue and gold. Overrides the design tokens on this page's wrapper
// only, so every shadcn primitive inside picks them up. Gold stays the site's.
const THEME = {
  "--background": "oklch(0.17 0.045 265)",
  "--foreground": "oklch(0.95 0.015 85)",
  "--card": "oklch(0.22 0.05 265)",
  "--card-foreground": "oklch(0.95 0.015 85)",
  "--popover": "oklch(0.22 0.05 265)",
  "--popover-foreground": "oklch(0.95 0.015 85)",
  "--border": "oklch(0.38 0.06 265)",
  "--input": "oklch(0.42 0.06 265)",
  "--muted": "oklch(0.27 0.05 265)",
  "--muted-foreground": "oklch(0.8 0.03 265)",
  "--secondary": "oklch(0.3 0.07 265)",
  "--secondary-foreground": "oklch(0.95 0.015 85)",
  "--accent": "oklch(0.3 0.07 265)",
  "--accent-foreground": "oklch(0.95 0.015 85)",
} as React.CSSProperties;

const LABEL = "text-xs font-semibold uppercase tracking-widest text-gold";

const DIRECTIONS = [
  { value: "rnb_to_reggae", label: "R&B original → Reggae" },
  { value: "reggae_to_rnb", label: "Reggae leads → R&B" },
] as const;

export function riddimAndBluesHead() {
  const title = `${RB_NAME} at Irie Jerk | TRC Events`;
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
    startDate: `${RB_FIRST}T16:00:00-06:00`,
    endDate: `${RB_LAST}T23:00:00-05:00`,
    eventSchedule: {
      "@type": "Schedule",
      repeatFrequency: "P1W",
      byDay: "https://schema.org/Sunday",
      startDate: RB_FIRST,
      endDate: RB_LAST,
      startTime: "16:00:00",
      endTime: "23:00:00",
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
      description: SUNDAY_COVER,
    },
  };

  const months = useMemo(() => {
    const groups: { month: string; items: RbSunday[] }[] = [];
    for (const s of RB_SUNDAYS) {
      const m = monthOf(s.date);
      const last = groups[groups.length - 1];
      if (last?.month === m) last.items.push(s);
      else groups.push({ month: m, items: [s] });
    }
    return groups;
  }, []);

  const codeSent = codeSentAt !== null;

  return (
    <div className="bg-background text-foreground" style={THEME}>
      <NavVibe
        bg="oklch(0.17 0.045 265)"
        text="oklch(0.85 0.02 265)"
        accent="var(--gold)"
        line="oklch(0.38 0.06 265)"
      />
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventSchema).replace(/</g, "\\u003c") }}
      />

      <div className="border-b border-border">
        <p className="px-4 py-2 text-center text-xs font-semibold uppercase tracking-wide text-gold sm:text-sm">
          Riddim &amp; Blues Sundays · {SUNDAY_COVER} · {SUNDAY_HOURS}
        </p>
      </div>

      {/* Hero */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-20">
          <p className={LABEL}>Irie Jerk Bar and Grill · Every Sunday · Feb. 21 to Sep. 5, 2027</p>
          <h1 className="mt-4 font-display text-5xl font-extrabold tracking-tight sm:text-7xl">
            Riddim <span className="text-gold">&amp;</span> Blues
            <span className="mt-1 block text-2xl font-semibold tracking-wide text-gold sm:text-3xl">
              Sundays
            </span>
          </h1>
          <p className="mt-5 font-display text-xl italic sm:text-2xl">{RB_TAGLINE}</p>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">
            Every Sunday has its own concept, and every Sunday keeps the same signature: we play the
            R&amp;B original, then drop the reggae version of that same song. Sing the chorus, then
            hear the room catch it all over again.
          </p>
          <div className="mx-auto mt-8 grid max-w-xl grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="font-display text-2xl text-gold">1</p>
              <p className="mt-1 font-semibold">The R&amp;B original</p>
              <p className="text-muted-foreground">The room sings the chorus.</p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="font-display text-2xl text-gold">2</p>
              <p className="mt-1 font-semibold">The reggae version</p>
              <p className="text-muted-foreground">Same song, different riddim.</p>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild variant="gold" size="xl">
              <a href="#schedule">See the 29 Sundays</a>
            </Button>
            <Button asChild variant="goldOutline" size="xl">
              <a href="#submit">Send Your Pairing</a>
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-20 px-4 py-16 sm:px-6">
        {/* This Sunday */}
        <section aria-live="polite">
          {ended ? (
            <div className="rounded-xl border-2 border-gold bg-card p-6 text-center">
              <p className={LABEL}>The run is over</p>
              <p className="mt-2 font-display text-2xl font-semibold">
                Thank you for 29 Sundays of Riddim &amp; Blues.
              </p>
            </div>
          ) : (
            <div className="rounded-xl border-2 border-gold bg-card p-6 sm:p-8">
              <p className={LABEL}>
                {next ? (next.date === RB_FIRST ? "Opening night" : "Next Sunday") : "Opening night"}
                {next && ` · Week ${nextWeek} of ${RB_SUNDAYS.length}`}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
                {(next ?? RB_SUNDAYS[0]).theme}
              </h2>
              <p className="mt-1 font-semibold">{longDate((next ?? RB_SUNDAYS[0]).date)}</p>
              <p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">
                {(next ?? RB_SUNDAYS[0]).blurb}
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-wide">
                {(next ?? RB_SUNDAYS[0]).dress && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-gold-foreground">
                    <Shirt className="size-3.5" /> {(next ?? RB_SUNDAYS[0]).dress}
                  </span>
                )}
                {(next ?? RB_SUNDAYS[0]).vote && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-gold-foreground">
                    <Heart className="size-3.5" /> The crowd votes
                  </span>
                )}
                {(next ?? RB_SUNDAYS[0]).ask && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-gold-foreground">
                    Send in a dedication
                  </span>
                )}
                <span className="rounded-full border border-border px-3 py-1">{SUNDAY_HOURS}</span>
                <span className="rounded-full border border-border px-3 py-1">{SUNDAY_COVER}</span>
              </div>
            </div>
          )}
        </section>

        {/* Schedule */}
        <section id="schedule" className="scroll-mt-20">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">29 Sundays, 29 Concepts</h2>
          <p className="mt-3 max-w-3xl text-sm text-muted-foreground">
            The first four to put on a flyer are <strong>Same Song, Different Riddim</strong>,{" "}
            <strong>All White, All Soul</strong>, <strong>Women Who Sang It First</strong>, and{" "}
            <strong>Marvin, Teddy &amp; the Men of Soul</strong>: four different reasons to come
            back, from the music concept to a dress-up night, a women-led edition, and a
            classic-soul night.
          </p>
          <p className="mt-3 max-w-3xl text-xs italic text-muted-foreground">
            Artists named here are playlist starting points only. They are featured music, not live
            guests, and the final selections depend on what the DJ has in both versions.
          </p>

          <div className="mt-8 space-y-10">
            {months.map(({ month, items }) => (
              <div key={month}>
                <h3 className="font-display text-xl font-semibold text-gold">{month}</h3>
                <ol className="mt-4 grid gap-4 sm:grid-cols-2">
                  {items.map((s) => {
                    const isNext = next?.date === s.date;
                    const lead = (RB_FLYER_FOUR as readonly string[]).includes(s.date);
                    return (
                      <li
                        key={s.date}
                        id={s.date}
                        className={`scroll-mt-24 rounded-xl border p-5 ${
                          isNext ? "border-2 border-gold bg-gold/10" : "border-border bg-card"
                        }`}
                      >
                        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          <span className="text-gold">{shortDate(s.date)}</span>
                          <span>Week {rbWeek(s.date)}</span>
                          {isNext && <span className="rounded bg-gold px-1.5 py-0.5 text-gold-foreground">Next</span>}
                          {lead && !isNext && <span className="rounded border border-gold/60 px-1.5 py-0.5 text-gold">Flyer night</span>}
                        </p>
                        <h4 className="mt-1.5 font-display text-lg font-semibold leading-snug">
                          {s.theme}
                        </h4>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.blurb}</p>
                        {(s.dress || s.vote || s.ask) && (
                          <p className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                            {s.dress && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-gold/60 px-2.5 py-1 text-gold">
                                <Shirt className="size-3" /> {s.dress}
                              </span>
                            )}
                            {s.vote && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-gold/60 px-2.5 py-1 text-gold">
                                <Heart className="size-3" /> Crowd votes
                              </span>
                            )}
                            {s.ask && (
                              <button
                                type="button"
                                onClick={() => pickSunday(s)}
                                className="rounded-full border border-gold bg-gold px-2.5 py-1 font-semibold text-gold-foreground hover:brightness-110"
                              >
                                Send yours →
                              </button>
                            )}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </div>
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
          <h2 className="font-display text-2xl font-bold sm:text-3xl">Venue &amp; Details</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 text-center sm:grid-cols-3">
            {[
              { icon: MapPin, label: "Where", value: VENUE.name },
              { icon: Clock, label: "Time", value: SUNDAY_HOURS },
              { icon: Ticket, label: "Admission", value: SUNDAY_COVER },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label}>
                <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-secondary">
                  <Icon className="size-6 text-gold" />
                </div>
                <p className={`${LABEL} mt-2`}>{label}</p>
                <p className="text-sm">{value}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 space-y-4 rounded-xl border border-border bg-card p-6">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-5 shrink-0 text-gold" />
              <div>
                <p className="font-semibold">{VENUE.name}</p>
                <a
                  href={VENUE.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-muted-foreground underline decoration-dotted hover:text-gold"
                >
                  {VENUE_LINE}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CalendarDays className="mt-0.5 size-5 shrink-0 text-gold" />
              <p className="text-sm">Every Sunday from {shortDate(RB_FIRST)}, 2027 through {shortDate(RB_LAST)}, 2027</p>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 size-5 shrink-0 text-gold" />
              <a
                href={`tel:${VENUE.phone.tel}`}
                className="text-sm text-muted-foreground underline decoration-dotted hover:text-gold"
              >
                {VENUE.phone.display}
              </a>
            </div>
            <p className="text-xs text-muted-foreground">
              Schedule and admission are subject to venue confirmation. Presented by Prestige
              Promotions.
            </p>
          </div>
        </section>
      </div>

      <section className="border-t border-border bg-card py-10">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
          <p className="font-display text-xl font-semibold sm:text-2xl">
            Same song. <span className="text-gold">Different riddim.</span>
          </p>
          <div className="mx-auto mt-6 flex max-w-md flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm">
            <a href={`tel:${VENUE.phone.tel}`} className="inline-flex items-center gap-1.5 hover:text-gold">
              <Phone className="size-4 text-gold" /> {VENUE.phone.display}
            </a>
            <a href={SITE_URL} className="inline-flex items-center gap-1.5 hover:text-gold">
              <Globe className="size-4 text-gold" /> trcevent.com
            </a>
          </div>
          <div className="mx-auto mt-4 flex max-w-xs justify-center gap-4 text-sm">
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
