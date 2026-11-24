import { Phone } from "lucide-react"
import { cn } from "@/lib/utils"

// The three rules that must sit next to every call to action
export function SafetyNote({ className }: { className?: string }) {
  return (
    <p className={cn("flex items-start gap-3 rounded-2xl bg-card px-4 py-3 text-left text-sm leading-relaxed text-muted-foreground", className)}>
      <Phone aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#34c759]" />
      <span>
        <strong className="font-semibold text-foreground">If a crime is happening, call 999 first.</strong> Never approach a
        stolen vehicle. Rewards are for information only.
      </span>
    </p>
  )
}
