// One line per night: edition and date, the cover, then the drink specials.
// It never wraps; narrow screens scroll it sideways. Colours come from
// --deals-label on a parent (src/styles.css); text is inherited.
import { useEffect, useState, type ReactNode } from "react";
import {
  BEER_PRICE,
  MARGARITA_PRICE,
  RUM_PRICE,
  SPECIAL_HOURS,
  nightSpecial,
  upcomingNight,
  type NightKey,
} from "@/lib/drink-specials";
import { longDate } from "@/lib/thursday/schedule";

type Props = {
  night: NightKey;
  /** Edition and date. */
  lead: ReactNode;
  /** Replaces the night's usual cover, for a holiday or themed night. */
  admission?: ReactNode;
  trailing?: ReactNode;
  /** A holiday party: no drink specials, just this extra (or nothing). */
  holiday?: { perk?: string };
};

export function DealsLine({ night, lead, admission, trailing, holiday }: Props) {
  const n = nightSpecial(night);
  return (
    <div className="deals" role="group" aria-label={`${n.day} cover and drink specials`}>
      <p>
        <span className="deals-lead">{lead}</span>
        <strong>{admission ?? n.admission}</strong>
        {holiday ? (
          holiday.perk && <strong>{holiday.perk}</strong>
        ) : (
          <>
            <span>
              ${RUM_PRICE} {n.rum}
            </span>
            <span>
              ${MARGARITA_PRICE} {n.margarita}
            </span>
            {n.beer && <span>${BEER_PRICE} Beers</span>}
            <span>Drink specials {SPECIAL_HOURS}</span>
            <a href={`/drinks#${n.key}`}>Drink list →</a>
          </>
        )}
        {trailing}
      </p>
    </div>
  );
}

/** The line for a night without its own date schedule: the coming date, worked out in the browser. */
export function NightDeals({ night, notBefore }: { night: NightKey; notBefore?: string | null }) {
  const n = nightSpecial(night);
  const [date, setDate] = useState<string>();
  useEffect(() => setDate(upcomingNight(n.weekday, notBefore ?? undefined)), [n.weekday, notBefore]);
  return (
    <DealsLine night={night} lead={`${n.name} · ${date ? longDate(date) : `Every ${n.day}`}`} />
  );
}
