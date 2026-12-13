import { parseTimecodeRange } from "../../engine/parser";
import type { ProjectData } from "../../mock/store";
import { resolveDramaScenesForProject } from "../scenePacks";

export function userTime(seconds:number) {
  return new Date(Math.round(Math.max(0,seconds)*1000)).toISOString().slice(11,23);
}

// Match the theater's still transitions. A shot may span more than one subtitle,
// and a subtitle may continue across a cut. Hold the final still only to the last cue.
export function cutSheet(p:ProjectData) {
  const rows = (p.dramaCues ?? []).flatMap(c=>{
    const t = parseTimecodeRange(c.timecode);
    return t && t.endSec>t.startSec ? [{...t,index:c.index,speaker:c.speaker}] : [];
  });
  const totalSec = rows.reduce((end,t)=>Math.max(end,t.endSec),0);
  const scenes = resolveDramaScenesForProject(p, Math.max(totalSec,12));
  const demo = p.isDemo && (p.id === "heir-ep01" || p.id === "heir-gate");
  return scenes.flatMap((scene,i)=>{
    const startSec = i ? scene.startSec : 0;
    const endSec = Math.min(scenes[i+1]?.startSec ?? totalSec,totalSec);
    if (!Number.isFinite(startSec) || !Number.isFinite(endSec) || startSec>=endSec) return [];
    const overlap = rows.filter(r=>r.endSec>startSec && r.startSec<endSec);
    // Only bundle known first-party demo stills. Never export object URLs, a user's MP4,
    // matching stock pictures for unrelated scripts, auth parameters or third-party links.
    const image = demo && (p.id==="heir-gate" ? /^\/assets\/drama\/remake\/films\/cn-[0-9]\.webp$/.test(scene.src) : /^\/assets\/drama\/heir-ep01\/(?:scene-0[1-9]|cover)\.webp$/.test(scene.src))
      ? "stills/"+scene.src.split("/").at(-1) : undefined;
    const stock = !demo && scene.src.startsWith("/assets/drama/");
    return [{
      order:i+1, label:stock ? "素材库示意 "+(i+1) : scene.label, image,
      startSec, endSec, durationSec:+(endSec-startSec).toFixed(3),
      cueNumbers:overlap.map(r=>r.index), speakers:[...new Set(overlap.map(r=>r.speaker))],
      continuesFromPrevious:overlap.filter(r=>r.startSec<startSec).map(r=>r.index),
    }];
  });
}
