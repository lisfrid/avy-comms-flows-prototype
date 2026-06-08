import type { JourneyStage, ScheduledEvent, Trigger } from "./types"

export const STAGES: {
  id: JourneyStage
  label: string
  caption: string
}[] = [
  { id: "movein", label: "Move-in", caption: "Onboarding the new tenant" },
  { id: "living", label: "During living", caption: "Ongoing residency" },
  { id: "moveout", label: "Move-out", caption: "Offboarding & handover" },
]

export const INITIAL_TRIGGERS: Trigger[] = [
  {
    id: "t-contract",
    stage: "movein",
    name: "Contract signed",
    event: "Lease contract signed",
    description:
      "Fires when a new lease is signed in the admin platform. Welcomes the tenant and sets expectations before key handover.",
    sendouts: [
      {
        id: "s-1",
        channel: "email",
        enabled: true,
        status: "active",
        title: "Welcome to your new home 🏡",
        body: "Hi {{first_name}},\n\nWelcome to {{property_name}}! Your contract is signed and we can't wait to hand over the keys on {{movein_date}}. In this email you'll find everything you need to get started.",
        timing: "Immediately when signed",
        audience: "New tenant",
      },
      {
        id: "s-2",
        channel: "sms",
        enabled: true,
        status: "active",
        title: "Contract confirmation",
        body: "Welcome to {{property_name}}! Your lease is confirmed. Download the Avy app to manage your move-in: {{app_link}}",
        timing: "Immediately when signed",
        audience: "New tenant",
      },
    ],
  },
  {
    id: "t-keys",
    stage: "movein",
    name: "Key handover",
    event: "3 days before move-in date",
    description:
      "Practical move-in information sent a few days before the tenant gets the keys.",
    sendouts: [
      {
        id: "s-3",
        channel: "email",
        enabled: true,
        status: "active",
        title: "Your move-in checklist",
        body: "Hi {{first_name}},\n\nMove-in day is almost here. Here's how key collection works, where to park the moving van, and how to read your electricity meter.",
        timing: "3 days before move-in",
        audience: "New tenant",
      },
      {
        id: "s-4",
        channel: "notice",
        enabled: false,
        status: "draft",
        title: "New neighbour moving in",
        body: "A new neighbour is moving into the building this week. Please keep the elevator free between 09:00–12:00 on {{movein_date}}.",
        timing: "2 days before move-in",
        audience: "Building residents",
      },
    ],
  },
  {
    id: "t-welcome-week",
    stage: "living",
    name: "Welcome week",
    event: "7 days after move-in",
    description:
      "Helps the tenant settle in and discover community features once they've moved.",
    sendouts: [
      {
        id: "s-5",
        channel: "community",
        enabled: true,
        status: "active",
        title: "Say hi to your new neighbours 👋",
        body: "Welcome {{first_name}}! Introduce yourself in the community feed and discover what's happening in {{property_name}}.",
        timing: "7 days after move-in",
        audience: "New tenant",
      },
    ],
  },
  {
    id: "t-rent",
    stage: "living",
    name: "Rent reminder",
    event: "Monthly · 3 days before due date",
    description: "Gentle recurring reminder before rent is due.",
    sendouts: [
      {
        id: "s-6",
        channel: "sms",
        enabled: true,
        status: "active",
        title: "Rent due soon",
        body: "Hi {{first_name}}, a friendly reminder that your rent for {{month}} is due on {{due_date}}.",
        timing: "3 days before due date",
        audience: "All tenants",
      },
    ],
  },
  {
    id: "t-notice",
    stage: "moveout",
    name: "Termination registered",
    event: "Notice of termination received",
    description:
      "Confirms the move-out process and timeline once a tenant gives notice.",
    sendouts: [
      {
        id: "s-7",
        channel: "email",
        enabled: true,
        status: "active",
        title: "We're sorry to see you go",
        body: "Hi {{first_name}},\n\nWe've registered your notice. Your last day is {{moveout_date}}. Here's what happens next, including the inspection booking and final cleaning requirements.",
        timing: "Immediately when registered",
        audience: "Leaving tenant",
      },
    ],
  },
  {
    id: "t-inspection",
    stage: "moveout",
    name: "Final inspection",
    event: "5 days before move-out",
    description: "Reminds the tenant about the apartment inspection and handover.",
    sendouts: [
      {
        id: "s-8",
        channel: "sms",
        enabled: true,
        status: "active",
        title: "Inspection reminder",
        body: "Your apartment inspection is booked for {{inspection_date}}. Please make sure the apartment is accessible.",
        timing: "5 days before move-out",
        audience: "Leaving tenant",
      },
      {
        id: "s-9",
        channel: "email",
        enabled: false,
        status: "draft",
        title: "Cleaning & handover guide",
        body: "Everything you need to leave the apartment in good condition, plus how and where to return your keys.",
        timing: "2 days before move-out",
        audience: "Leaving tenant",
      },
    ],
  },
]

export const INITIAL_EVENTS: ScheduledEvent[] = [
  {
    id: "e-water",
    kind: "maintenance",
    title: "Water shut-off",
    date: "2026-06-11",
    time: "08:00–12:00",
    location: "Building A — all floors",
    description:
      "Planned plumbing maintenance. Water will be unavailable in Building A during the morning.",
    sendouts: [
      {
        id: "es-1",
        channel: "notice",
        enabled: true,
        status: "active",
        title: "Water shut-off this Thursday",
        body: "Water will be turned off in Building A on {{event_date}} between {{event_time}} for planned maintenance.",
        timing: "5 days before",
        audience: "Building A residents",
      },
      {
        id: "es-2",
        channel: "sms",
        enabled: true,
        status: "active",
        title: "Reminder: water off tomorrow",
        body: "Reminder: water will be off in Building A tomorrow {{event_time}}. Please plan accordingly.",
        timing: "1 day before",
        audience: "Building A residents",
      },
      {
        id: "es-3",
        channel: "notice",
        enabled: true,
        status: "active",
        title: "Water is back on",
        body: "Maintenance is complete and the water supply has been restored. Thank you for your patience.",
        timing: "On the day (after)",
        audience: "Building A residents",
      },
    ],
  },
  {
    id: "e-fire",
    kind: "inspection",
    title: "Fire alarm inspection",
    date: "2026-06-17",
    time: "09:00–15:00",
    location: "All apartments",
    description:
      "Annual fire alarm inspection. Technicians need access to every apartment.",
    sendouts: [
      {
        id: "es-4",
        channel: "email",
        enabled: true,
        status: "active",
        title: "Fire alarm inspection — access needed",
        body: "On {{event_date}} technicians will inspect the fire alarm in every apartment between {{event_time}}. Please ensure someone is home or leave a key with the property manager.",
        timing: "7 days before",
        audience: "All tenants",
      },
      {
        id: "es-5",
        channel: "sms",
        enabled: true,
        status: "active",
        title: "Inspection tomorrow",
        body: "Reminder: fire alarm inspection tomorrow {{event_time}}. Access to your apartment is required.",
        timing: "1 day before",
        audience: "All tenants",
      },
    ],
  },
  {
    id: "e-summer",
    kind: "event",
    title: "Courtyard summer party",
    date: "2026-06-21",
    time: "16:00–20:00",
    location: "Inner courtyard",
    description:
      "Community summer gathering for all residents. Food, music and activities for kids.",
    sendouts: [
      {
        id: "es-6",
        channel: "community",
        enabled: true,
        status: "active",
        title: "You're invited: Summer party 🎉",
        body: "Join your neighbours in the courtyard on {{event_date}} from {{event_time}}. RSVP in the app so we know how much food to prepare!",
        timing: "10 days before",
        audience: "All residents",
      },
      {
        id: "es-7",
        channel: "notice",
        enabled: true,
        status: "active",
        title: "Summer party today!",
        body: "The courtyard summer party starts at 16:00 today. See you there!",
        timing: "On the day",
        audience: "All residents",
      },
    ],
  },
  {
    id: "e-elevator",
    kind: "maintenance",
    title: "Elevator service",
    date: "2026-06-25",
    time: "07:00–10:00",
    location: "Building B",
    description: "Routine elevator servicing. The elevator will be out of order.",
    sendouts: [
      {
        id: "es-8",
        channel: "notice",
        enabled: true,
        status: "active",
        title: "Elevator out of service",
        body: "The elevator in Building B will be out of service on {{event_date}} {{event_time}} for routine maintenance.",
        timing: "3 days before",
        audience: "Building B residents",
      },
    ],
  },
]
