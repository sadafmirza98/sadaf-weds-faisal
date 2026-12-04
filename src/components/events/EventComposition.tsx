"use client";

import { CalendarHeart, Clock, MapPin } from "lucide-react";
import { wedding } from "@/config/wedding";
import type { WeddingEvent } from "@/types/wedding";
import { Reveal } from "@/components/animations/Reveal";
import { planDay } from "@/lib/calendar";
import { formatLongDate, formatTimeRange, weekdayOf, parseLocal } from "@/lib/time";

/**
 * One day of celebrations as a single editorial spread: the date, the
 * time from start to finish, one venue, and links down to the venue map and the Save the Date calendar.
 * `events` are the guest's events on that day, in time order.
 */
export function EventComposition({ events }: { events: WeddingEvent[] }) {
  const { first, names, timed, end, venue } = planDay(events);

  return (
    <article aria-labelledby="day-title" className="relative grid items-start gap-8 py-12 sm:gap-10 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
      {/* Date block */}
      <div className="relative lg:col-span-5">
        <Reveal className="relative">
          <div className="flex items-center gap-5">
            <span aria-hidden="true" className="h-px w-12 bg-gold/40" />
            <p className="eyebrow">{first.kicker}</p>
          </div>
          <h3 id="day-title" className="mt-6 font-display text-[clamp(2.5rem,5.5vw,4.25rem)] italic leading-[0.95] text-ivory">
            {names}
          </h3>
          <div className="mt-8 flex items-end gap-5">
            <span className="font-display text-[4.5rem] font-light leading-[0.8] text-gold">{String(parseLocal(first.start).day).padStart(2, "0")}</span>
            <span className="pb-1 text-[0.6875rem] uppercase leading-relaxed tracking-[0.3em] text-ivory/75">
              {weekdayOf(first.start)}
              <br />
              {formatLongDate(first.start).replace(/^\d+\s/, "")}
            </span>
          </div>
          <p className="mt-6 flex items-center gap-3 text-sm tracking-wide text-ivory/80">
            <Clock className="size-4 text-gold/80" aria-hidden="true" />
            <span>{timed ? formatTimeRange(first.start, end) : wedding.celebrations.timeToBeAnnounced}</span>
          </p>
        </Reveal>
      </div>

      {/* Timeline, venue and calendar */}
      <Reveal delay={0.15} className="relative lg:col-span-6 lg:col-start-7">
        <p className="font-display text-[1.35rem] italic leading-relaxed text-ivory/85 text-pretty">{first.description}</p>

        <dl className="mt-10 border-y border-gold/12">
          <div className="grid gap-2 py-6 sm:grid-cols-[9rem_1fr] sm:gap-6">
            <dt className="eyebrow flex items-center gap-2 text-gold/80">
              <MapPin className="size-3.5" aria-hidden="true" /> Venue
            </dt>
            <dd>
              {venue ? (
                <>
                  <p className="font-serif text-lg text-ivory">{venue.name}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ivory/60">{venue.address}</p>
                </>
              ) : (
                <p className="font-display text-lg italic text-ivory/70">{wedding.celebrations.venueToBeAnnounced}</p>
              )}
            </dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-2">
          {/* Scrolls to the venue map section, which carries the map and the Google Maps links. */}
          {venue && (
            <a href="#venue" className="link-luxe">
              <MapPin className="size-3.5" aria-hidden="true" />
              Get directions
              <span className="sr-only"> to {venue.name}</span>
            </a>
          )}
          {/* Scrolls to the Save the Date calendar, which carries the calendar buttons. */}
          <a href="#calendar" className="link-luxe">
            <CalendarHeart className="size-3.5" aria-hidden="true" />
            Save the date
            <span className="sr-only"> — add it to your calendar</span>
          </a>
        </div>
      </Reveal>
    </article>
  );
}
