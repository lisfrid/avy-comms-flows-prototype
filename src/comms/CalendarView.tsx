import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Plus,
  Wrench,
  PartyPopper,
  ClipboardCheck,
} from "lucide-react"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

import { CHANNELS, CHANNEL_ORDER } from "./channels"
import type { ChannelId, EventKind, ScheduledEvent } from "./types"

const KIND_META: Record<
  EventKind,
  { label: string; icon: typeof Wrench; soft: string; softText: string; dot: string }
> = {
  maintenance: {
    label: "Maintenance",
    icon: Wrench,
    soft: "bg-orange-50",
    softText: "text-orange-700",
    dot: "bg-orange-500",
  },
  event: {
    label: "Event",
    icon: PartyPopper,
    soft: "bg-pink-50",
    softText: "text-pink-700",
    dot: "bg-pink-500",
  },
  inspection: {
    label: "Inspection",
    icon: ClipboardCheck,
    soft: "bg-sky-50",
    softText: "text-sky-700",
    dot: "bg-sky-500",
  },
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]

function iso(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
}

export function CalendarView({
  events,
  selectedEventId,
  onSelectEvent,
  selectedId,
  onSelect,
  onAddSendout,
}: {
  events: ScheduledEvent[]
  selectedEventId: string
  onSelectEvent: (id: string) => void
  selectedId: string | null
  onSelect: (id: string) => void
  onAddSendout: (eventId: string, channel: ChannelId) => void
}) {
  // Default the calendar to the month of the first event.
  const first = events[0]
  const [viewYear, setViewYear] = useState(Number(first.date.slice(0, 4)))
  const [viewMonth, setViewMonth] = useState(Number(first.date.slice(5, 7)) - 1)

  const selectedEvent =
    events.find((e) => e.id === selectedEventId) ?? events[0]

  const eventsByDate = new Map<string, ScheduledEvent[]>()
  for (const e of events) {
    const arr = eventsByDate.get(e.date) ?? []
    arr.push(e)
    eventsByDate.set(e.date, arr)
  }

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  // Monday-first offset.
  const firstWeekday = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7
  const cells: (number | null)[] = [
    ...Array<null>(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]
  while (cells.length % 7 !== 0) cells.push(null)

  const step = (dir: number) => {
    let m = viewMonth + dir
    let y = viewYear
    if (m < 0) {
      m = 11
      y--
    } else if (m > 11) {
      m = 0
      y++
    }
    setViewMonth(m)
    setViewYear(y)
  }

  return (
    <div className="flex min-h-0 flex-1">
      <ScrollArea className="flex-1">
        <div className="mx-auto max-w-4xl space-y-6 px-6 py-6 pb-24">
          {/* Calendar */}
          <div className="rounded-xl border bg-card p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-title-md">
                {MONTHS[viewMonth]} {viewYear}
              </h2>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  aria-label="Previous month"
                  onClick={() => step(-1)}
                >
                  <ChevronLeft className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  aria-label="Next month"
                  onClick={() => step(1)}
                >
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1">
              {WEEKDAYS.map((d) => (
                <div
                  key={d}
                  className="text-label-sm pb-1 text-center text-muted-foreground"
                >
                  {d}
                </div>
              ))}
              {cells.map((day, idx) => {
                if (day === null)
                  return <div key={idx} className="min-h-16 rounded-lg" />
                const date = iso(viewYear, viewMonth, day)
                const dayEvents = eventsByDate.get(date) ?? []
                return (
                  <div
                    key={idx}
                    className="min-h-16 rounded-lg border bg-background p-1.5"
                  >
                    <div className="text-label-sm mb-1 text-muted-foreground">
                      {day}
                    </div>
                    <div className="space-y-1">
                      {dayEvents.map((e) => {
                        const km = KIND_META[e.kind]
                        const active = e.id === selectedEvent.id
                        return (
                          <button
                            key={e.id}
                            type="button"
                            onClick={() => onSelectEvent(e.id)}
                            className={cn(
                              "flex w-full items-center gap-1 rounded-md px-1.5 py-1 text-left transition-colors",
                              km.soft,
                              km.softText,
                              active && "ring-2 ring-ring/40"
                            )}
                          >
                            <span className={cn("size-1.5 shrink-0 rounded-full", km.dot)} />
                            <span className="text-label-sm truncate">{e.title}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Selected event communication plan */}
          <EventPlan
            event={selectedEvent}
            selectedId={selectedId}
            onSelect={onSelect}
            onAddSendout={onAddSendout}
          />
        </div>
      </ScrollArea>
    </div>
  )
}

function EventPlan({
  event,
  selectedId,
  onSelect,
  onAddSendout,
}: {
  event: ScheduledEvent
  selectedId: string | null
  onSelect: (id: string) => void
  onAddSendout: (eventId: string, channel: ChannelId) => void
}) {
  const km = KIND_META[event.kind]
  const dateLabel = new Date(event.date).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  })

  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            km.soft,
            km.softText
          )}
        >
          <km.icon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-headline-sm">{event.title}</h3>
            <Badge variant="outline" className="text-label-sm">
              {km.label}
            </Badge>
          </div>
          <div className="text-body-sm mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <CalendarClock className="size-3.5" />
              {dateLabel}
              {event.time ? ` · ${event.time}` : ""}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="size-3.5" />
              {event.location}
            </span>
          </div>
          <p className="text-body-sm mt-2 text-muted-foreground">
            {event.description}
          </p>
        </div>
      </div>

      <div className="mt-5 border-t pt-4">
        <div className="mb-3 flex items-center justify-between">
          <h4 className="text-title-sm">Communication plan</h4>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="text-label-md">
                <Plus className="size-3.5" />
                Add sendout
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {CHANNEL_ORDER.map((id) => {
                const c = CHANNELS[id as ChannelId]
                return (
                  <DropdownMenuItem key={id} onClick={() => onAddSendout(event.id, id)}>
                    <c.icon className="size-4" />
                    {c.label}
                  </DropdownMenuItem>
                )
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <ol className="relative space-y-3 border-l pl-5">
          {event.sendouts.map((s) => (
            <li key={s.id} className="relative">
              <span
                className={cn(
                  "absolute top-2.5 -left-[1.4rem] size-2.5 rounded-full ring-4 ring-card",
                  s.enabled ? CHANNELS[s.channel].dot : "bg-muted-foreground/40"
                )}
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-label-md-prom text-muted-foreground">
                  {s.timing}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelect(s.id)}
                data-selected={s.id === selectedId ? "" : undefined}
                className={cn(
                  "mt-1 flex w-full items-start gap-3 rounded-lg border bg-background p-3 text-left transition-all hover:border-foreground/25 hover:shadow-sm",
                  "data-selected:border-foreground/40 data-selected:ring-2 data-selected:ring-ring/30",
                  !s.enabled && "opacity-60"
                )}
              >
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-md",
                    CHANNELS[s.channel].soft,
                    CHANNELS[s.channel].softText
                  )}
                >
                  <ChannelIconInline channel={s.channel} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="text-title-sm block truncate">{s.title}</span>
                  <span className="text-body-sm block truncate text-muted-foreground">
                    {CHANNELS[s.channel].label} · {s.audience}
                    {s.enabled ? "" : " · paused"}
                  </span>
                </span>
              </button>
            </li>
          ))}
          {event.sendouts.length === 0 && (
            <li className="text-body-sm text-muted-foreground">
              No sendouts yet. Add one to start the communication plan.
            </li>
          )}
        </ol>
      </div>
    </div>
  )
}

function ChannelIconInline({ channel }: { channel: ChannelId }) {
  const Icon = CHANNELS[channel].icon
  return <Icon className="size-3.5" />
}
