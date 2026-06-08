import { Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

import { CHANNELS, CHANNEL_ORDER } from "./channels"
import type { ChannelId, Sendout } from "./types"

export function Inspector({
  sendout,
  timingOptions,
  audienceOptions,
  onChange,
  onDelete,
}: {
  sendout: Sendout | null
  timingOptions: string[]
  audienceOptions: string[]
  onChange: (next: Sendout) => void
  onDelete: () => void
}) {
  if (!sendout) {
    return (
      <aside className="hidden w-[380px] shrink-0 border-l bg-background lg:flex lg:flex-col">
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-10 text-center">
          <p className="text-title-md">No sendout selected</p>
          <p className="text-body-sm text-muted-foreground">
            Pick a sendout from a trigger or event to edit its channel, timing
            and content here.
          </p>
        </div>
      </aside>
    )
  }

  const meta = CHANNELS[sendout.channel]
  const set = (patch: Partial<Sendout>) => onChange({ ...sendout, ...patch })

  // Make sure the current timing is selectable even if it's not in the preset list.
  const timings = timingOptions.includes(sendout.timing)
    ? timingOptions
    : [sendout.timing, ...timingOptions]
  const audiences = audienceOptions.includes(sendout.audience)
    ? audienceOptions
    : [sendout.audience, ...audienceOptions]

  return (
    <aside className="hidden w-[380px] shrink-0 flex-col border-l bg-background lg:flex">
      <header className="flex items-center justify-between gap-2 border-b px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span
            className={cn(
              "flex size-8 items-center justify-center rounded-lg",
              meta.soft,
              meta.softText
            )}
          >
            <meta.icon className="size-4" />
          </span>
          <div>
            <p className="text-title-sm leading-tight">{meta.label}</p>
            <p className="text-label-sm text-muted-foreground">Edit sendout</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Delete sendout"
          className="size-8 text-muted-foreground hover:text-destructive"
          onClick={onDelete}
        >
          <Trash2 className="size-4" />
        </Button>
      </header>

      <ScrollArea className="flex-1">
        <div className="space-y-5 px-5 py-5">
          <div className="flex items-center justify-between rounded-lg border bg-card px-3 py-2.5">
            <div>
              <p className="text-label-lg-prom">Send this out</p>
              <p className="text-label-sm text-muted-foreground">
                {sendout.enabled ? "Active in flow" : "Paused — saved as draft"}
              </p>
            </div>
            <Switch
              checked={sendout.enabled}
              onCheckedChange={(v) =>
                set({ enabled: v, status: v ? "active" : "draft" })
              }
            />
          </div>

          <div className="space-y-2">
            <Label className="text-label-md text-muted-foreground">Channel</Label>
            <div className="grid grid-cols-2 gap-2">
              {CHANNEL_ORDER.map((id) => {
                const c = CHANNELS[id as ChannelId]
                const active = id === sendout.channel
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => set({ channel: id })}
                    className={cn(
                      "flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors hover:bg-accent",
                      active && "border-foreground/40 bg-accent"
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-6 items-center justify-center rounded-md",
                        c.soft,
                        c.softText
                      )}
                    >
                      <c.icon className="size-3.5" />
                    </span>
                    <span className="text-label-md-prom">{c.short}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label className="text-label-md text-muted-foreground">Timing</Label>
            <Select value={sendout.timing} onValueChange={(v) => set({ timing: v })}>
              <SelectTrigger className="text-body-md w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {timings.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-label-md text-muted-foreground">Audience</Label>
            <Select
              value={sendout.audience}
              onValueChange={(v) => set({ audience: v })}
            >
              <SelectTrigger className="text-body-md w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {audiences.map((a) => (
                  <SelectItem key={a} value={a}>
                    {a}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="so-title" className="text-label-md text-muted-foreground">
              {sendout.channel === "email" ? "Subject" : "Title"}
            </Label>
            <Input
              id="so-title"
              className="text-body-md"
              value={sendout.title}
              onChange={(e) => set({ title: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="so-body" className="text-label-md text-muted-foreground">
              Message
            </Label>
            <Textarea
              id="so-body"
              rows={6}
              className="text-body-md"
              value={sendout.body}
              onChange={(e) => set({ body: e.target.value })}
            />
            <p className="text-label-sm text-muted-foreground">
              Use {"{{"}variables{"}}"} like {"{{"}first_name{"}}"} — replaced per
              recipient.
            </p>
          </div>

          <div className="space-y-2">
            <Label className="text-label-md text-muted-foreground">Preview</Label>
            <ChannelPreview sendout={sendout} />
          </div>
        </div>
      </ScrollArea>
    </aside>
  )
}

function ChannelPreview({ sendout }: { sendout: Sendout }) {
  const meta = CHANNELS[sendout.channel]

  if (sendout.channel === "sms") {
    return (
      <div className="rounded-xl border bg-muted/40 p-3">
        <p className="text-label-sm mb-1.5 text-muted-foreground">SMS · Avy</p>
        <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-emerald-500 px-3 py-2 text-white">
          <p className="text-body-sm whitespace-pre-wrap">{sendout.body}</p>
        </div>
      </div>
    )
  }

  if (sendout.channel === "email") {
    return (
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="border-b bg-muted/40 px-3 py-2">
          <p className="text-label-sm text-muted-foreground">To: {sendout.audience}</p>
          <p className="text-title-sm truncate">{sendout.title}</p>
        </div>
        <p className="text-body-sm whitespace-pre-wrap px-3 py-3">{sendout.body}</p>
      </div>
    )
  }

  // notice + community share an app-card look
  return (
    <div className="rounded-xl border bg-card p-3 shadow-sm">
      <div className="mb-1.5 flex items-center gap-1.5">
        <span className={cn("size-2 rounded-full", meta.dot)} />
        <span className="text-label-sm text-muted-foreground">
          {meta.label}
        </span>
      </div>
      <p className="text-title-sm mb-1">{sendout.title}</p>
      <p className="text-body-sm whitespace-pre-wrap text-muted-foreground">
        {sendout.body}
      </p>
    </div>
  )
}
