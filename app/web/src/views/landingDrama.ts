import "./landingDrama.css";
import film from "../drama/remake/films.json";
import { GATE, position } from "../drama/remake/project";
import { filmPath } from "../drama/remake/story";
import { escapeHtml } from "./home";

// Use the actual dialogue and still from the same cue in both cuts.
const index = 26;
const { cn, us } = film.lines[index - 1];
const featured = {
  zh: cn.zh,
  literal: "If you want to join the Lin family, cut ties with her!",
  localized: us.en,
  scene: `${filmPath}landing-us-${index}.webp`,
};
const filmLink = `hx-get="/hx/workbench/${GATE}/films" hx-target="#main-view" data-gate-line="${index}"`;

export function installDramaShowcase(): void {
  // HTMX swaps synchronously. Set the cue before the film player mounts.
  document.addEventListener("click", event => {
    const cue = (event.target as Element).closest<HTMLElement>("[data-gate-line]")?.dataset.gateLine;
    if (cue) position(GATE, Number(cue));
  }, true);
}

export function renderDramaPhone(): string {
  return `
  <div class="zb-duo-phone">
    <button type="button" class="zb-duo-screen zb-films-open" ${filmLink} aria-label="播放中美成片第 26 句，父亲逼女儿做选择">
      <span class="zb-duo-device">
        <img src="${featured.scene}" alt="" width="540" height="960" loading="eager" decoding="async" />
        <span class="zb-duo-island" aria-hidden="true"></span>
        <span class="zb-duo-subs">
          <span class="zh">${escapeHtml(featured.zh)}</span>
          <s class="lit" lang="en">${escapeHtml(featured.literal).replace(", ", ",<br>")}</s>
          <span class="loc" lang="en">${escapeHtml(featured.localized).replace(" or ", "<br>or ")}</span>
        </span>
      </span>
      <span class="zb-duo-play"><svg viewBox="0 0 16 16" width="13" aria-hidden="true"><path d="M2 1.5v13l12-6.5Z" fill="currentColor"/></svg>看中美成片 <time datetime="PT1M59S">01:59</time></span>
    </button>
  </div>`;
}
