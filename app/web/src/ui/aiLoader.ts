import { activeEngineLabel } from "../engine/llm";

export interface LoaderStage {
  label: string;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export interface AiTransitionOptions {
  /** Minimum ms spent displaying each visual stage so multi-step progress is clearly readable. */
  minStepMs?: number;
  /** Optional subtitle override below the loader title. */
  subtitle?: string;
}

/**
 * Restrained Zhihu-Blue AI Processing Overlay.
 * Runs smooth visual stages while awaiting an optional lightweight AI API call.
 */
export async function runWithAiTransition<T>(
  title: string,
  stages: string[],
  work: () => Promise<T>,
  opts?: AiTransitionOptions
): Promise<T> {
  const root = document.getElementById("ai-loader-root");
  if (!root) return work();

  const engine = opts?.subtitle || activeEngineLabel();
  const start = performance.now();

  root.innerHTML = `
    <div id="ai-loader-overlay" class="fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-sm p-4 transition-opacity duration-200">
      <div class="surface-card w-full max-w-md rounded-xl p-6 space-y-5 shadow-lg">
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <div class="relative flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
              <span class="absolute inset-0 rounded-lg border-2 border-primary/30 animate-ping" style="animation-duration:1.6s;"></span>
              <svg class="size-4 animate-spin" style="animation-duration:1.2s;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
            </div>
            <div class="min-w-0">
              <div class="text-sm font-semibold text-foreground truncate">${title}</div>
              <div class="text-xs text-muted-foreground mt-0.5">${engine}</div>
            </div>
          </div>
          <span id="ai-loader-pct" class="font-mono text-xs font-medium text-primary tabular-nums">12%</span>
        </div>

        <!-- Smooth Zhihu-Blue Progress Bar -->
        <div class="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div id="ai-loader-bar" class="h-full rounded-full bg-primary transition-all duration-300 ease-out" style="width:12%"></div>
        </div>

        <!-- Live Stage Checklist -->
        <ol id="ai-loader-stages" class="space-y-2.5 text-xs">
          ${stages
            .map(
              (s, i) => `
            <li data-stage-idx="${i}" class="flex items-center gap-2.5 transition-colors ${i === 0 ? "text-foreground font-medium" : "text-muted-foreground/70"}">
              <span class="stage-dot flex size-4 shrink-0 items-center justify-center rounded-full border ${
                i === 0 ? "border-primary bg-secondary text-primary" : "border-border bg-muted/40 text-transparent"
              }">
                <span class="size-1.5 rounded-full ${i === 0 ? "bg-primary animate-pulse" : "bg-transparent"}"></span>
              </span>
              <span>${s}</span>
            </li>`
            )
            .join("")}
        </ol>
      </div>
    </div>
  `;

  const setStage = (activeIdx: number, pct: number) => {
    const bar = document.getElementById("ai-loader-bar");
    const pctEl = document.getElementById("ai-loader-pct");
    if (bar) bar.style.width = `${pct}%`;
    if (pctEl) pctEl.textContent = `${pct}%`;

    root.querySelectorAll<HTMLLIElement>("[data-stage-idx]").forEach((li) => {
      const idx = Number(li.dataset.stageIdx);
      const dot = li.querySelector<HTMLElement>(".stage-dot");
      if (idx < activeIdx) {
        li.className = "flex items-center gap-2.5 text-muted-foreground transition-colors";
        if (dot) {
          dot.className = "stage-dot flex size-4 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground";
          dot.innerHTML = `<svg class="size-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;
        }
      } else if (idx === activeIdx) {
        li.className = "flex items-center gap-2.5 text-foreground font-medium transition-colors";
        if (dot) {
          dot.className = "stage-dot flex size-4 shrink-0 items-center justify-center rounded-full border border-primary bg-secondary text-primary";
          dot.innerHTML = `<span class="size-1.5 rounded-full bg-primary animate-pulse"></span>`;
        }
      }
    });
  };

  // Run actual async work in parallel with refined staged visual pacing; always clear overlay on throw
  const workPromise = work();
  workPromise.catch(() => {});
  const stepMs = Math.max(opts?.minStepMs ?? 260, Math.round(840 / Math.max(stages.length, 1)));

  try {
    for (let i = 0; i < stages.length; i++) {
      setStage(i, Math.min(92, Math.round(((i + 0.65) / stages.length) * 82) + 12));
      await wait(stepMs);
    }

    const result = await workPromise;
    setStage(stages.length, 100);

    // Brief completion beat so user sees 100% checkmarks
    const elapsed = performance.now() - start;
    await wait(opts?.minStepMs ? 360 : elapsed < 700 ? 220 : 140);

    const overlay = document.getElementById("ai-loader-overlay");
    if (overlay) {
      overlay.style.opacity = "0";
      await wait(160);
    }
    return result;
  } finally {
    root.innerHTML = "";
  }
}
