import { cn } from "@/lib/utils"
import { CHANNELS } from "./channels"
import type { ChannelId, Sendout } from "./types"

export function ChannelIcon({
  channel,
  className,
}: {
  channel: ChannelId
  className?: string
}) {
  const Icon = CHANNELS[channel].icon
  return <Icon className={cn("size-4", className)} />
}

/** Small rounded badge used inside trigger / event cards to summarise a sendout. */
export function ChannelChip({
  sendout,
  selected,
  onClick,
}: {
  sendout: Sendout
  selected?: boolean
  onClick?: () => void
}) {
  const meta = CHANNELS[sendout.channel]
  const Icon = meta.icon
  return (
    <button
      type="button"
      onClick={onClick}
      data-selected={selected ? "" : undefined}
      className={cn(
        "group/chip flex items-center gap-2 rounded-full border bg-card py-1 pr-3 pl-1 text-left transition-all hover:border-foreground/25 hover:shadow-sm",
        "data-selected:border-foreground/40 data-selected:ring-2 data-selected:ring-ring/30",
        !sendout.enabled && "opacity-55"
      )}
    >
      <span
        className={cn(
          "flex size-6 items-center justify-center rounded-full",
          meta.soft,
          meta.softText
        )}
      >
        <Icon className="size-3.5" />
      </span>
      <span className="text-label-md-prom">{meta.short}</span>
      <span className="text-label-sm text-muted-foreground">
        · {sendout.timing}
      </span>
      {!sendout.enabled && (
        <span className="text-label-sm text-muted-foreground">· off</span>
      )}
    </button>
  )
}

export function StatusDot({ enabled }: { enabled: boolean }) {
  return (
    <span
      className={cn(
        "size-1.5 rounded-full",
        enabled ? "bg-emerald-500" : "bg-muted-foreground/40"
      )}
    />
  )
}
