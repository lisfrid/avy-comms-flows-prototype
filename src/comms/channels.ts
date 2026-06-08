import {
  Mail,
  MessageSquare,
  Megaphone,
  Users,
  type LucideIcon,
} from "lucide-react"

import type { ChannelId } from "./types"

export type ChannelMeta = {
  id: ChannelId
  label: string
  short: string
  description: string
  icon: LucideIcon
  /** Tailwind utility fragments tuned to the Avy neutral + accent palette. */
  dot: string
  soft: string
  softText: string
  ring: string
}

export const CHANNELS: Record<ChannelId, ChannelMeta> = {
  notice: {
    id: "notice",
    label: "Notice board",
    short: "Notice",
    description: "Digital notice board in the tenant app",
    icon: Megaphone,
    dot: "bg-blue-500",
    soft: "bg-blue-50",
    softText: "text-blue-700",
    ring: "ring-blue-200",
  },
  community: {
    id: "community",
    label: "Community post",
    short: "Community",
    description: "Post in the tenant app community feed",
    icon: Users,
    dot: "bg-purple-500",
    soft: "bg-purple-50",
    softText: "text-purple-700",
    ring: "ring-purple-200",
  },
  sms: {
    id: "sms",
    label: "Text message",
    short: "SMS",
    description: "SMS to the tenant's phone",
    icon: MessageSquare,
    dot: "bg-emerald-500",
    soft: "bg-emerald-50",
    softText: "text-emerald-700",
    ring: "ring-emerald-200",
  },
  email: {
    id: "email",
    label: "Email",
    short: "Email",
    description: "Email to the tenant's address",
    icon: Mail,
    dot: "bg-amber-500",
    soft: "bg-amber-50",
    softText: "text-amber-700",
    ring: "ring-amber-200",
  },
}

export const CHANNEL_ORDER: ChannelId[] = [
  "notice",
  "community",
  "sms",
  "email",
]
