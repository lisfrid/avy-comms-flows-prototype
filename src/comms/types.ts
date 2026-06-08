export type ChannelId = "notice" | "community" | "sms" | "email"

export type SendoutStatus = "active" | "draft"

export type Sendout = {
  id: string
  channel: ChannelId
  enabled: boolean
  status: SendoutStatus
  /** Subject / headline shown to the tenant. */
  title: string
  /** Body / message content. */
  body: string
  /** Human-readable timing relative to the trigger or event. */
  timing: string
  /** Who receives it. */
  audience: string
}

/* ---- Use case 1: tenant journey ---- */

export type JourneyStage = "movein" | "living" | "moveout"

export type Trigger = {
  id: string
  stage: JourneyStage
  name: string
  /** The event that fires this trigger, e.g. "Contract signed". */
  event: string
  description: string
  sendouts: Sendout[]
}

/* ---- Use case 2: scheduled / calendar ---- */

export type EventKind = "maintenance" | "event" | "inspection"

export type ScheduledEvent = {
  id: string
  kind: EventKind
  title: string
  /** ISO date (YYYY-MM-DD) of the event itself. */
  date: string
  /** Optional time label, e.g. "08:00–12:00". */
  time?: string
  location: string
  description: string
  /** Sendouts scheduled at offsets relative to the event date. */
  sendouts: Sendout[]
}
