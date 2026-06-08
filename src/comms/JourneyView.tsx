import { ArrowRight, CircleDot, Plus, Zap } from "lucide-react"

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
import { STAGES } from "./data"
import { ChannelChip } from "./SendoutBits"
import type { ChannelId, JourneyStage, Trigger } from "./types"

export function JourneyView({
  triggers,
  stage,
  onStageChange,
  selectedId,
  onSelect,
  onAddSendout,
}: {
  triggers: Trigger[]
  stage: JourneyStage
  onStageChange: (s: JourneyStage) => void
  selectedId: string | null
  onSelect: (id: string) => void
  onAddSendout: (triggerId: string, channel: ChannelId) => void
}) {
  const stageTriggers = triggers.filter((t) => t.stage === stage)

  const countFor = (s: JourneyStage) =>
    triggers
      .filter((t) => t.stage === s)
      .reduce((n, t) => n + t.sendouts.filter((x) => x.enabled).length, 0)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <StageStepper stage={stage} onStageChange={onStageChange} countFor={countFor} />

      <ScrollArea className="flex-1">
        <div className="mx-auto max-w-3xl px-6 py-6 pb-24">
          <div className="space-y-4">
            {stageTriggers.map((trigger) => (
              <TriggerCard
                key={trigger.id}
                trigger={trigger}
                selectedId={selectedId}
                onSelect={onSelect}
                onAddSendout={onAddSendout}
              />
            ))}
          </div>

          <Button variant="outline" className="text-label-lg mt-4 w-full border-dashed">
            <Plus className="size-4" />
            Add trigger to this stage
          </Button>
        </div>
      </ScrollArea>
    </div>
  )
}

function StageStepper({
  stage,
  onStageChange,
  countFor,
}: {
  stage: JourneyStage
  onStageChange: (s: JourneyStage) => void
  countFor: (s: JourneyStage) => number
}) {
  return (
    <div className="border-b bg-background px-6 py-4">
      <div className="mx-auto flex max-w-3xl items-center gap-2">
        {STAGES.map((s, i) => {
          const active = s.id === stage
          return (
            <div key={s.id} className="flex flex-1 items-center gap-2">
              <button
                type="button"
                onClick={() => onStageChange(s.id)}
                className={cn(
                  "group flex flex-1 items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors",
                  active
                    ? "border-foreground/30 bg-accent"
                    : "border-transparent hover:bg-muted"
                )}
              >
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full text-label-md-prom",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {i + 1}
                </span>
                <span className="min-w-0">
                  <span className="text-title-sm block truncate">{s.label}</span>
                  <span className="text-label-sm block truncate text-muted-foreground">
                    {countFor(s.id)} active sendouts
                  </span>
                </span>
              </button>
              {i < STAGES.length - 1 && (
                <ArrowRight className="size-4 shrink-0 text-muted-foreground/50" />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function TriggerCard({
  trigger,
  selectedId,
  onSelect,
  onAddSendout,
}: {
  trigger: Trigger
  selectedId: string | null
  onSelect: (id: string) => void
  onAddSendout: (triggerId: string, channel: ChannelId) => void
}) {
  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
          <Zap className="size-4.5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-title-md truncate">{trigger.name}</h3>
            <Badge variant="outline" className="text-label-sm gap-1">
              <CircleDot className="size-3" />
              {trigger.event}
            </Badge>
          </div>
          <p className="text-body-sm mt-1 text-muted-foreground">
            {trigger.description}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 pl-12">
        {trigger.sendouts.map((s) => (
          <ChannelChip
            key={s.id}
            sendout={s}
            selected={s.id === selectedId}
            onClick={() => onSelect(s.id)}
          />
        ))}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="text-label-md-prom flex items-center gap-1 rounded-full border border-dashed px-3 py-1.5 text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            >
              <Plus className="size-3.5" />
              Add sendout
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {CHANNEL_ORDER.map((id) => {
              const c = CHANNELS[id as ChannelId]
              return (
                <DropdownMenuItem
                  key={id}
                  onClick={() => onAddSendout(trigger.id, id)}
                >
                  <c.icon className="size-4" />
                  {c.label}
                </DropdownMenuItem>
              )
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
