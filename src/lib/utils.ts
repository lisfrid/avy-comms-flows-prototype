import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

const textStyles = [
  "display-lg",
  "display-md",
  "display-sm",
  "headline-lg",
  "headline-md",
  "headline-sm",
  "title-lg",
  "title-md",
  "title-sm",
  "label-lg",
  "label-lg-prom",
  "label-md",
  "label-md-prom",
  "label-sm",
  "overline",
  "body-lg",
  "body-md",
  "body-sm",
]

const twMerge = extendTailwindMerge({
  override: {
    classGroups: {
      "font-size": [{ text: textStyles }],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
