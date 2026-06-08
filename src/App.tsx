import { useMemo, useState } from "react"
import {
  Bell,
  Building2,
  CalendarClock,
  Home,
  LayoutGrid,
  type LucideIcon,
  MessageSquare,
  Route,
  Send,
  Settings,
  Users,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

import { CalendarView } from "./comms/CalendarView"
import { Inspector } from "./comms/Inspector"
import { JourneyView } from "./comms/JourneyView"
import { INITIAL_EVENTS, INITIAL_TRIGGERS } from "./comms/data"
import { CHANNELS } from "./comms/channels"
import type {
  ChannelId,
  JourneyStage,
  ScheduledEvent,
  Sendout,
  Trigger,
} from "./comms/types"

type UseCase = "journey" | "calendar"

const railItems: { icon: LucideIcon; label: string; active?: boolean }[] = [
  { icon: Home, label: "Home" },
  { icon: LayoutGrid, label: "Properties" },
  { icon: Users, label: "Tenants" },
  { icon: Send, label: "Communication", active: true },
  { icon: MessageSquare, label: "Messages" },
  { icon: Bell, label: "Notifications" },
  { icon: Settings, label: "Settings" },
]

const JOURNEY_TIMINGS = [
  "Immediately when triggered",
  "1 day after",
  "3 days before",
  "2 days before",
  "7 days after move-in",
  "3 days before due date",
  "5 days before move-out",
  "2 days before move-out",
]

const EVENT_TIMINGS = [
  "10 days before",
  "7 days before",
  "5 days before",
  "3 days before",
  "1 day before",
  "On the day",
  "On the day (after)",
  "1 day after",
]

const AUDIENCES = [
  "All tenants",
  "New tenant",
  "Leaving tenant",
  "All residents",
  "Building residents",
  "Building A residents",
  "Building B residents",
]

let idSeq = 0
const newId = () => `new-${Date.now()}-${idSeq++}`

function NavRail() {
  return (
    <nav className="flex h-full w-14 shrink-0 flex-col items-center gap-1 border-r bg-sidebar py-3">
      <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <Building2 className="size-5" />
      </div>
      {railItems.map(({ icon: Icon, label, active }) => (
        <Tooltip key={label}>
          <TooltipTrigger asChild>
            <button
              aria-label={label}
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
                active && "bg-accent text-foreground"
              )}
            >
              <Icon className="size-5" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right">{label}</TooltipContent>
        </Tooltip>
      ))}
    </nav>
  )
}

function UseCaseTab({
  active,
  icon: Icon,
  title,
  subtitle,
  onClick,
}: {
  active: boolean
  icon: LucideIcon
  title: string
  subtitle: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-colors",
        active
          ? "border-foreground/30 bg-accent"
          : "border-transparent hover:bg-muted"
      )}
    >
      <span
        className={cn(
          "flex size-8 items-center justify-center rounded-md",
          active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
        )}
      >
        <Icon className="size-4" />
      </span>
      <span>
        <span className="text-title-sm block leading-tight">{title}</span>
        <span className="text-label-sm block text-muted-foreground">{subtitle}</span>
      </span>
    </button>
  )
}

export default function App() {
  const [useCase, setUseCase] = useState<UseCase>("journey")
  const [stage, setStage] = useState<JourneyStage>("movein")

  const [triggers, setTriggers] = useState<Trigger[]>(INITIAL_TRIGGERS)
  const [events, setEvents] = useState<ScheduledEvent[]>(INITIAL_EVENTS)

  const [selectedEventId, setSelectedEventId] = useState(INITIAL_EVENTS[0].id)
  const [selectedJourneySendout, setSelectedJourneySendout] = useState<string | null>(
    INITIAL_TRIGGERS[0].sendouts[0]?.id ?? null
  )
  const [selectedEventSendout, setSelectedEventSendout] = useState<string | null>(
    INITIAL_EVENTS[0].sendouts[0]?.id ?? null
  )

  const selectedId =
    useCase === "journey" ? selectedJourneySendout : selectedEventSendout

  // Resolve the currently selected sendout object across both data sources.
  const selectedSendout = useMemo<Sendout | null>(() => {
    if (useCase === "journey") {
      for (const t of triggers) {
        const found = t.sendouts.find((s) => s.id === selectedId)
        if (found) return found
      }
    } else {
      for (const e of events) {
        const found = e.sendouts.find((s) => s.id === selectedId)
        if (found) return found
      }
    }
    return null
  }, [useCase, triggers, events, selectedId])

  const updateSendout = (next: Sendout) => {
    if (useCase === "journey") {
      setTriggers((all) =>
        all.map((t) => ({
          ...t,
          sendouts: t.sendouts.map((s) => (s.id === next.id ? next : s)),
        }))
      )
    } else {
      setEvents((all) =>
        all.map((e) => ({
          ...e,
          sendouts: e.sendouts.map((s) => (s.id === next.id ? next : s)),
        }))
      )
    }
  }

  const deleteSelected = () => {
    if (!selectedId) return
    if (useCase === "journey") {
      setTriggers((all) =>
        all.map((t) => ({
          ...t,
          sendouts: t.sendouts.filter((s) => s.id !== selectedId),
        }))
      )
      setSelectedJourneySendout(null)
    } else {
      setEvents((all) =>
        all.map((e) => ({
          ...e,
          sendouts: e.sendouts.filter((s) => s.id !== selectedId),
        }))
      )
      setSelectedEventSendout(null)
    }
  }

  const addJourneySendout = (triggerId: string, channel: ChannelId) => {
    const id = newId()
    setTriggers((all) =>
      all.map((t) =>
        t.id === triggerId
          ? {
              ...t,
              sendouts: [
                ...t.sendouts,
                blankSendout(id, channel, "Immediately when triggered"),
              ],
            }
          : t
      )
    )
    setSelectedJourneySendout(id)
  }

  const addEventSendout = (eventId: string, channel: ChannelId) => {
    const id = newId()
    setEvents((all) =>
      all.map((e) =>
        e.id === eventId
          ? { ...e, sendouts: [...e.sendouts, blankSendout(id, channel, "3 days before")] }
          : e
      )
    )
    setSelectedEventId(eventId)
    setSelectedEventSendout(id)
  }

  const totalActive =
    useCase === "journey"
      ? triggers.reduce((n, t) => n + t.sendouts.filter((s) => s.enabled).length, 0)
      : events.reduce((n, e) => n + e.sendouts.filter((s) => s.enabled).length, 0)

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
        <NavRail />

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Header */}
          <header className="flex items-center justify-between gap-4 border-b bg-background px-6 py-3">
            <div className="flex min-w-0 items-center gap-2">
              <span className="text-label-lg text-muted-foreground">Communication</span>
              <span className="text-label-lg text-muted-foreground">/</span>
              <span className="text-title-md truncate">Flows</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-label-md hidden items-center gap-1.5 text-muted-foreground sm:flex">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                {totalActive} active sendouts
              </span>
              <Button variant="ghost">Discard</Button>
              <Button>Save flow</Button>
            </div>
          </header>

          {/* Use-case switcher */}
          <div className="flex items-center gap-2 border-b bg-background px-6 py-3">
            <UseCaseTab
              active={useCase === "journey"}
              icon={Route}
              title="Tenant journey"
              subtitle="Triggered by lifecycle events"
              onClick={() => setUseCase("journey")}
            />
            <UseCaseTab
              active={useCase === "calendar"}
              icon={CalendarClock}
              title="Scheduled"
              subtitle="Calendar events & maintenance"
              onClick={() => setUseCase("calendar")}
            />
          </div>

          <div className="flex min-h-0 flex-1">
            {useCase === "journey" ? (
              <JourneyView
                triggers={triggers}
                stage={stage}
                onStageChange={setStage}
                selectedId={selectedJourneySendout}
                onSelect={setSelectedJourneySendout}
                onAddSendout={addJourneySendout}
              />
            ) : (
              <CalendarView
                events={events}
                selectedEventId={selectedEventId}
                onSelectEvent={setSelectedEventId}
                selectedId={selectedEventSendout}
                onSelect={setSelectedEventSendout}
                onAddSendout={addEventSendout}
              />
            )}

            <Inspector
              sendout={selectedSendout}
              timingOptions={useCase === "journey" ? JOURNEY_TIMINGS : EVENT_TIMINGS}
              audienceOptions={AUDIENCES}
              onChange={updateSendout}
              onDelete={deleteSelected}
            />
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}

function blankSendout(id: string, channel: ChannelId, timing: string): Sendout {
  return {
    id,
    channel,
    enabled: true,
    status: "active",
    title: `New ${CHANNELS[channel].short} sendout`,
    body: "",
    timing,
    audience: "All tenants",
  }
}
