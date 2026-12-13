import { store, type DramaCue, type ProjectData } from "../../mock/store";
import { openForm } from "./forms";

const rowSelector = "form[data-cue-index]";
const fields = ["speaker","timecode","zh","en"] as const;
type Field = typeof fields[number];
type Input = HTMLInputElement | HTMLTextAreaElement;

function changed(row:HTMLFormElement) {
  const patch:Partial<Pick<DramaCue,Field>> = {};
  for (const field of fields) {
    const input = row.elements.namedItem(field) as Input | null;
    if (input && input.value !== input.defaultValue) patch[field] = input.value;
  }
  return patch;
}

export function hasUnsavedCues() {
  return !!document.querySelector(rowSelector+"[data-unsaved]");
}

// A normal HTMX form submit replaces the entire workspace. Save edited rows together,
// and keep navigation, downloads and background refreshes from discarding the rest.
export function mountCueEdits(workspace:HTMLElement,p:ProjectData,refresh:()=>void) {
  const rows = [...workspace.querySelectorAll<HTMLFormElement>(rowSelector)];
  if (!rows.length) return;
  const view = workspace.closest<HTMLElement>("[data-view-route]")!;
  const bar = document.createElement("div");
  bar.className = "ad-changes";
  bar.hidden = true;
  bar.innerHTML = `<button type="button" data-find-change aria-live="polite"></button>
    <button type="button" data-reset-changes>还原</button>
    <button type="button" data-save-changes>全部保存</button>`;
  view.append(bar);
  const find = bar.querySelector<HTMLButtonElement>("[data-find-change]")!;
  const changedRows = new Set<HTMLFormElement>();
  const controller = new AbortController();
  const {signal} = controller;
  const lang = store.getTargetLang(p);
  const tell = () => window.zbToast("逐句编辑有未保存内容，请先全部保存或还原。");
  const unload = (event:BeforeUnloadEvent) => {
    if (!changedRows.size || !view.isConnected) return;
    event.preventDefault();
    event.returnValue = true;
  };
  const sync = () => {
    bar.hidden = !changedRows.size;
    find.textContent = changedRows.size+" 句未保存";
    view.toggleAttribute("data-editing-cues",!!changedRows.size);
    const tag = workspace.querySelector("#zb-ad-stage-mode");
    if (tag && !tag.textContent?.includes("直译")) tag.textContent = changedRows.size ? "手改预览 · 未保存" : "当前交付稿";
    if (changedRows.size) window.addEventListener("beforeunload",unload,{signal});
    else window.removeEventListener("beforeunload",unload);
    for (const row of rows) {
      const button = row.querySelector("button[type=submit]")!;
      const label = changedRows.size > 1 ? "保存全部 "+changedRows.size+" 句" : "保存";
      if (button.textContent !== label) button.textContent = label;
    }
  };
  const track = (event:Event) => {
    const row = (event.target as Element).closest<HTMLFormElement>(rowSelector);
    if (!row) return;
    const dirty = Object.keys(changed(row)).length > 0;
    row.toggleAttribute("data-unsaved",dirty);
    if (dirty) changedRows.add(row);
    else changedRows.delete(row);
    sync();
  };
  workspace.addEventListener("input",track);
  workspace.addEventListener("change",track);
  const commit = () => {
    if (!changedRows.size) { window.zbToast("没有新的修改。"); return; }
    const current = store.get(p.id);
    const changes = [];
    for (const row of changedRows) {
      const index = Number(row.dataset.cueIndex);
      const target = current.dramaCues?.[index];
      const patch = changed(row);
      // A slow initial hydration or an async translation must never silently replace an edit.
      if (current.id !== p.id || store.getTargetLang(current) !== lang || !target || target.id !== p.dramaCues?.[index]?.id ||
        fields.some(key => {
          const input = row.elements.namedItem(key) as Input;
          return target[key] !== input.defaultValue && target[key] !== input.value;
        })) {
        window.zbToast("该句已有新版本。请复制手改内容，再还原并核对新稿。");
        row.scrollIntoView({block:"center"}); return;
      }
      changes.push({id:target.id,patch});
    }
    if (!store.updateDramaCues(p.id,changes)) {
      window.zbToast("本机存储空间不足，编辑内容仍在，请先复制备份。");
      return;
    }
    for (const row of changedRows) row.removeAttribute("data-unsaved");
    changedRows.clear();
    sync();
    window.zbToast("已保存 "+changes.length+" 句，已重算语速。");
    refresh();
  };
  workspace.addEventListener("submit",event=>{
    if (!(event.target as Element).matches(rowSelector)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    commit();
  },true);
  bar.querySelector("[data-save-changes]")!.addEventListener("click",commit);
  find.onclick = () => {
    const first = rows.find(row => changedRows.has(row));
    if (!first) return;
    first.scrollIntoView({block:"center"});
    const field = Object.keys(changed(first))[0];
    (first.elements.namedItem(field) as Input)?.focus({preventScroll:true});
  };
  bar.querySelector("[data-reset-changes]")!.addEventListener("click",()=>{
    openForm(view,"还原手改内容","<p>放弃这 "+changedRows.size+" 句未保存的修改，恢复到上次保存的版本。</p>","确认还原",()=>{
      for (const row of changedRows) { row.reset(); row.removeAttribute("data-unsaved"); }
      changedRows.clear();
      sync();
      refresh();
    });
  });
  // Keep the active strategy and the actual draft language aligned if the user switches early.
  document.addEventListener("htmx:beforeRequest",event=>{
    if (!changedRows.size || !view.isConnected) return;
    const target = (event as CustomEvent).detail?.target;
    if (target?.id !== "main-view" && target?.id !== "modal-root") return;
    event.preventDefault();
    view.querySelector<HTMLFormElement>("#zb-current-strategy")?.reset();
    if (view.dataset.viewRoute && location.hash !== "#/"+view.dataset.viewRoute) history.replaceState(null,"","#/"+view.dataset.viewRoute);
    tell();
  },{signal});
  document.addEventListener("htmx:beforeCleanupElement",event=>{
    if (event.target === view || !view.isConnected) controller.abort();
  },{signal});
}
