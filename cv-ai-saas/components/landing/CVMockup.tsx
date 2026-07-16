export default function CVMockup() {
  return (
    <div className="relative w-full max-w-md mx-auto">
      <div className="relative rounded-sm bg-paper text-ink shadow-2xl overflow-hidden" style={{ aspectRatio: "3/4" }}>
        {/* scan sweep */}
        <div className="absolute inset-x-0 h-24 bg-scan-line animate-scan pointer-events-none" />

        <div className="p-6 space-y-4">
          <div>
            <div className="h-3 w-32 bg-ink/80 rounded-sm mb-2" />
            <div className="h-2 w-24 bg-ink/30 rounded-sm" />
          </div>

          <div className="space-y-1.5 pt-2">
            <div className="h-2 w-full bg-ink/15 rounded-sm" />
            <div className="h-2 w-5/6 bg-ink/15 rounded-sm" />
            <div className="h-2 w-4/6 bg-ink/15 rounded-sm" />
          </div>

          <div className="pt-3 space-y-1.5">
            <div className="h-2.5 w-20 bg-ink/50 rounded-sm mb-1" />
            <div className="h-2 w-full bg-ink/15 rounded-sm" />
            <div className="h-2 w-3/4 bg-ink/15 rounded-sm relative">
              {/* red pen strike-through annotation */}
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-px bg-signal animate-markin" style={{ animationDelay: "1.1s", opacity: 0 }} />
            </div>
            <div className="h-2 w-5/6 bg-ink/15 rounded-sm" />
          </div>

          <div className="pt-3 space-y-1.5">
            <div className="h-2.5 w-28 bg-ink/50 rounded-sm mb-1" />
            <div className="h-2 w-full bg-ink/15 rounded-sm" />
            <div className="h-2 w-2/3 bg-ink/15 rounded-sm" />
          </div>

          {/* margin annotation, like a red pen comment */}
          <div
            className="absolute right-3 top-[38%] flex items-center gap-1.5 text-signal animate-markin"
            style={{ animationDelay: "1.4s", opacity: 0 }}
          >
            <span className="text-[10px] font-mono border border-signal rounded-full w-4 h-4 flex items-center justify-center">!</span>
            <span className="text-[10px] font-mono italic">verbe faible</span>
          </div>
        </div>
      </div>

      {/* floating score chip */}
      <div className="absolute -bottom-5 -right-5 bg-surface border border-line rounded-lg px-4 py-3 shadow-xl">
        <div className="text-[10px] uppercase tracking-wide text-muted font-mono">Score ATS</div>
        <div className="text-2xl font-display text-confirm">87<span className="text-sm text-muted">/100</span></div>
      </div>
    </div>
  );
}
