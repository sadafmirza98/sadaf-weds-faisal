"use client";

import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Check, Hand, MapPin, Navigation } from "lucide-react";
import { useRef, useState } from "react";
import { wedding } from "@/config/wedding";
import { useInvite } from "@/components/layout/InviteProvider";
import { Reveal } from "@/components/animations/Reveal";
import { Comet } from "@/components/art/Comet";
import { Illustration } from "@/components/art/Illustration";
import { SectionHeading } from "@/components/art/Ornament";
import { RedThread } from "@/components/art/RedThread";
import { directionsUrl, inviteVenues, mapsEmbedUrl, mapsUrl } from "@/lib/maps";
import { cn } from "@/lib/utils";
import type { Venue } from "@/types/wedding";
import { SideSakura } from "@/components/art/GrowingSakura";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Two red threads, one from each side of the arch, wind across the map and
 * meet at the venue pin (the centre of the embed). Coordinates are in a
 * 100 × 125 box that matches the arch's 4:5 window.
 */
/**
 * Where the threads meet they carry on into the two halves of a heart (the
 * meeting point is its top dip), which glows, beats once and then gathers
 * into the knot on the pin.
 */
const HEART_HALVES = [
  "M50 62.5 C 47 56.5, 40.5 56.5, 40.5 62 C 40.5 67, 46 70.5, 50 74",
  "M50 62.5 C 53 56.5, 59.5 56.5, 59.5 62 C 59.5 67, 54 70.5, 50 74",
];
const HEART = "M50 62.5 C 47 56.5, 40.5 56.5, 40.5 62 C 40.5 67, 46 70.5, 50 74 C 54 70.5, 59.5 67, 59.5 62 C 59.5 56.5, 53 56.5, 50 62.5 Z";
/** Seconds: threads arrive ~2.75; heart drawn by ~3.5; beats; gathers into the knot. */
const HEART_AT = 2.75;
const KNOT_AT = 4.7;
/** Pixels of map hidden above the window, enough to hide Google’s place card. */
const MAP_OVERSCAN = 220;

const THREADS = [
  "M -4 121 C 14 118, 26 108, 21 98 C 16 88, 30 79, 41 84 C 53 89, 59 77, 50 62.5",
  "M 104 4 C 86 9, 79 21, 84 32 C 89 43, 72 49, 62 44 C 52 39, 45 50, 50 62.5",
];

/** SECTION — the venue at twilight: a map in an arched window, with the way to us. */
export function VenueMap() {
  const { venueMap } = wedding;
  const { events } = useInvite();
  const venues = inviteVenues(events);
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  // The comet travels with the scroll: forward (down and to the left, along
  // its tail) as you scroll down, back again as you scroll up. It sits where it
  // was placed when the heading is in view (progress ≈ 0.38).
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const cometX = useTransform(scrollYProgress, [0, 0.38, 1], ["125%", "0%", "-320%"]);
  const cometY = useTransform(scrollYProgress, [0, 0.38, 1], ["-117%", "0%", "300%"]);
  if (!venues.length) return null;

  return (
    <section ref={sectionRef} id="venue" aria-labelledby="venue-title" className="section-y relative isolate overflow-hidden">
      {/* desktop: a sakura sprig grows in from the margin as this scrolls into view */}
      <SideSakura side="right" variant={1} className="bottom-[6%]" />
      {/* Twilight: night above, a violet hour, then the last burgundy light */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,transparent_0%,rgba(30,24,62,0.55)_30%,rgba(64,13,32,0.5)_72%,transparent_100%)]"
      />
      <div aria-hidden="true" className="starfield absolute inset-0 -z-20 animate-twinkle opacity-60" />
      <motion.div
        aria-hidden="true"
        style={reduce ? undefined : { x: cometX, y: cometY }}
        className="pointer-events-none absolute -right-[20%] top-[3%] -z-10 w-[70vw] opacity-90 sm:-right-[6%] sm:top-[5%] sm:w-[min(46vw,560px)]"
      >
        <Comet className="w-full" />
      </motion.div>
      <Illustration name="floral-spray" className="pointer-events-none absolute -left-24 bottom-24 hidden w-56 -scale-x-100 opacity-30 lg:block" />

      <div className="shell relative">
        <Reveal>
          <SectionHeading id="venue-title" eyebrow={venueMap.eyebrow} title={venueMap.title} intro={venueMap.intro} />
        </Reveal>

        <div className="mt-14 space-y-24 sm:mt-20">
          {venues.map(({ venue, events: names }) => (
            <VenueCard key={`${venue.name}|${venue.address}`} venue={venue} eventNames={names} />
          ))}
        </div>
      </div>
    </section>
  );
}

function VenueCard({ venue, eventNames }: { venue: Venue; eventNames: string[] }) {
  const [exploring, setExploring] = useState(false);
  const windowRef = useRef<HTMLDivElement>(null);
  const inView = useInView(windowRef, { once: true, amount: 0.45 });
  const reduce = useReducedMotion();
  const drawn = reduce || inView;

  return (
    <div className="mx-auto grid max-w-5xl items-center gap-12 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-20">
      {/* ── The arched map window ─────────────────────────────────────── */}
      <Reveal className="relative mx-auto w-full max-w-[26rem]">
        {/* Outer gold arch, echoing the invitation cover */}
        <div aria-hidden="true" className="absolute -inset-3 rounded-t-full border border-gold/25" />
        <div
          ref={windowRef}
          className="relative aspect-[4/5] overflow-hidden rounded-t-full border border-gold/45 bg-night shadow-[0_40px_90px_-30px_rgba(184,69,90,0.55)]"
        >
          {/* The frame runs MAP_OVERSCAN px above the window, so Google's place card
              (top-left) stays out of sight; the map is centred lower to keep the pin in the window's middle. */}
          <iframe
            src={mapsEmbedUrl(venue, { pinDownPx: MAP_OVERSCAN / 2 })}
            style={{ top: -MAP_OVERSCAN, height: `calc(100% + ${MAP_OVERSCAN}px)` }}
            title={`Map showing ${venue.name}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            tabIndex={exploring ? 0 : -1}
            // A night-time map: inverted, then hue-turned back so the pin stays red.
            className={cn(
              "absolute inset-x-0 w-full border-0 [filter:invert(0.9)_hue-rotate(185deg)_saturate(0.6)_brightness(0.95)_contrast(0.9)]",
              !exploring && "pointer-events-none",
            )}
          />

          {/* Twilight wash + vignette (lighter while exploring) */}
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(43,35,110,0.55)_0%,rgba(92,16,41,0.25)_55%,rgba(232,140,120,0.3)_100%)] mix-blend-soft-light transition-opacity duration-700",
              exploring ? "opacity-40" : "opacity-100",
            )}
          />
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 shadow-[inset_0_0_70px_18px_rgba(9,7,8,0.85)] transition-opacity duration-700",
              exploring ? "opacity-40" : "opacity-100",
            )}
          />

          {/* The threads and the knot at the venue */}
          <AnimatePresence>
            {!exploring && (
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: EASE }}
              >
                <div className="starfield absolute inset-x-0 top-0 h-1/3 animate-twinkle opacity-70 [mask-image:linear-gradient(180deg,black,transparent)]" />
                {/* The box matches the 4:5 window exactly, so the default scaling never distorts it. */}
                <svg viewBox="0 0 100 125" className="absolute inset-0 size-full overflow-visible" fill="none">
                  {THREADS.map((d, i) => (
                    <motion.path
                      key={i}
                      d={d}
                      stroke={i ? "#D64560" : "#C8344E"}
                      strokeWidth={0.6}
                      strokeLinecap="round"
                      style={{ filter: "drop-shadow(0 0 1px rgb(214 69 96 / 0.9))" }}
                      initial={{ pathLength: reduce ? 1 : 0 }}
                      animate={{ pathLength: drawn ? 1 : 0 }}
                      transition={{ duration: 2.2, delay: 0.2 + i * 0.35, ease: [0.65, 0, 0.35, 1] }}
                    />
                  ))}
                  {/* the heart they make as they meet, which then gathers into the knot */}
                  {!reduce && (
                    <motion.g
                      style={{ transformOrigin: "50px 65px", transformBox: "view-box" }}
                      initial={{ scale: 1, opacity: 1 }}
                      animate={drawn ? { scale: [1, 1, 1.18, 1, 1, 0.12], opacity: [1, 1, 1, 1, 1, 0] } : { scale: 1, opacity: 1 }}
                      transition={{ duration: KNOT_AT - HEART_AT + 0.4, delay: HEART_AT, times: [0, 0.38, 0.5, 0.62, 0.78, 1], ease: "easeInOut" }}
                    >
                      <motion.path
                        d={HEART}
                        fill="#D64560"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: drawn ? [0, 0, 0.45, 0.3] : 0 }}
                        transition={{ duration: 1.4, delay: HEART_AT, times: [0, 0.45, 0.7, 1] }}
                        style={{ filter: "drop-shadow(0 0 3px rgb(214 69 96 / 0.9))" }}
                      />
                      {HEART_HALVES.map((d, i) => (
                        <motion.path
                          key={i}
                          d={d}
                          stroke={i ? "#D64560" : "#C8344E"}
                          strokeWidth={0.7}
                          strokeLinecap="round"
                          style={{ filter: "drop-shadow(0 0 1.2px rgb(214 69 96 / 0.95))" }}
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: drawn ? 1 : 0 }}
                          transition={{ duration: 0.75, delay: HEART_AT, ease: [0.45, 0, 0.35, 1] }}
                        />
                      ))}
                    </motion.g>
                  )}
                </svg>
                {/* Where the threads meet */}
                <motion.span
                  className="absolute left-1/2 top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D64560] shadow-[0_0_14px_4px_rgba(214,69,96,0.7)]"
                  initial={{ scale: reduce ? 1 : 0 }}
                  animate={{ scale: drawn ? 1 : 0 }}
                  transition={{ duration: 0.6, delay: reduce ? 0 : KNOT_AT, ease: EASE }}
                />
                {!reduce && drawn && (
                  <motion.span
                    className="absolute left-1/2 top-1/2 size-16 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#F0A7B4]/70"
                    initial={{ scale: 0.3, opacity: 0 }}
                    // starts invisible, so nothing shows while it waits for the knot
                    animate={{ scale: [0.3, 0.3, 1.6], opacity: [0, 0.8, 0] }}
                    transition={{ duration: 2.4, delay: KNOT_AT + 0.3, times: [0, 0.02, 1], repeat: Infinity, repeatDelay: 0.8, ease: "easeOut" }}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Explore toggle: the map stays still (and page scrolling smooth) until asked */}
          <button
            type="button"
            onClick={() => setExploring((e) => !e)}
            aria-pressed={exploring}
            className="absolute bottom-4 left-1/2 z-10 inline-flex min-h-10 -translate-x-1/2 items-center gap-2 whitespace-nowrap border border-gold/45 bg-obsidian/80 px-4 text-[0.6rem] font-medium uppercase tracking-[0.28em] text-ivory backdrop-blur-sm transition-colors duration-500 hover:border-gold hover:text-gold"
          >
            {exploring ? <Check className="size-3.5" aria-hidden="true" /> : <Hand className="size-3.5" aria-hidden="true" />}
            {exploring ? "Done exploring" : "Explore the map"}
          </button>
        </div>
      </Reveal>

      {/* ── The way to us ─────────────────────────────────────────────── */}
      <Reveal delay={0.15} className="flex flex-col items-center text-center lg:items-start lg:text-left">
        {eventNames.length > 0 && <p className="eyebrow">{eventNames.join(" · ")}</p>}
        <h3 className="display-title mt-5 text-[clamp(2.3rem,5.5vw,3.6rem)] italic text-balance">{venue.name}</h3>
        <address className="body-copy mt-5 max-w-md not-italic text-pretty">{venue.address}</address>

        <RedThread className="mt-8 w-40" />

        <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row lg:items-center">
          <a href={mapsUrl(venue)} target="_blank" rel="noopener noreferrer" className="btn-luxe">
            <MapPin className="size-3.5" aria-hidden="true" />
            Open in Google Maps
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a href={directionsUrl(venue)} target="_blank" rel="noopener noreferrer" className="link-luxe">
            <Navigation className="size-3.5" aria-hidden="true" />
            Directions from here
            <span className="sr-only"> to {venue.name} (opens Google Maps in a new tab)</span>
          </a>
        </div>
      </Reveal>
    </div>
  );
}
