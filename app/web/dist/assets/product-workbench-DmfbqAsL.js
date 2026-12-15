import{$t as e,An as t,Bt as n,Cn as r,Ct as i,Dn as a,Dt as o,Er as s,Et as c,Fn as l,Ft as u,Gt as d,Ht as f,In as p,It as m,Jt as h,Kt as g,Ln as _,Lt as v,Mn as y,Mt as b,Nn as x,Nt as ee,Or as S,Ot as te,Pn as C,Rn as ne,Rt as w,Sn as re,St as T,Tn as ie,Tt as ae,Ut as oe,Wt as se,X as ce,Yn as le,Yt as E,Z as ue,Zt as de,_n as fe,an as D,at as pe,bn as me,cn as O,cr as k,en as he,fn as ge,ft as _e,gt as ve,ht as A,in as j,jn as ye,kn as be,ln as xe,mn as Se,mt as Ce,nn as we,on as Te,pn as Ee,pt as M,qt as De,rn as Oe,sn as ke,tn as Ae,un as N,ut as je,vn as Me,vt as P,wt as F,xn as Ne,xt as I,yn as Pe,zn as Fe,zt as Ie}from"./drama-adaptation-CKiQBY91.js";import{c as Le,d as L,f as R,l as Re}from"./drama-core-BcI9w7UU.js";var z={configured:!1,loggedIn:!1,user:null};function ze(){return z.loggedIn?z.user:null}var Be=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`);function B(e=`sidebar`){if(!z.configured)return`<span data-zhihu-auth="${e}" hidden></span>`;let t=`zb-zauth zb-zauth-${e}`;return z.loggedIn&&z.user?`<span data-zhihu-auth="${e}" class="${t}">${/^https:\/\//.test(z.user.avatar)?`<img src="${Be(z.user.avatar)}" alt="" class="zb-zauth-avatar" referrerpolicy="no-referrer" />`:`<span class="zb-zauth-avatar zb-zauth-fallback">知</span>`}<span class="zb-zauth-name">${Be(z.user.name)}</span>
      <button type="button" class="zb-zauth-out" onclick="window.zbZhihuLogout()">退出</button></span>`:`<button type="button" data-zhihu-auth="${e}" class="${t} zb-zauth-login" onclick="window.zbZhihuLogin()">
    <span class="zb-zauth-avatar zb-zauth-fallback">知</span>使用知乎账号登录</button>`}function V(){document.querySelectorAll(`[data-zhihu-auth]`).forEach(e=>{e.outerHTML=B(e.dataset.zhihuAuth||`sidebar`)})}async function Ve(){try{let e=await fetch(`/api/auth/me`,{credentials:`same-origin`});e.ok&&(z=await e.json())}catch{}V();let e=new URLSearchParams(location.hash.split(`?`)[1]??``).get(`zhihu_login`);if(e){let t={ok:z.user?`已用知乎账号「${z.user.name}」登录`:`知乎登录成功`,expired:`登录已过期，请重新点一次「使用知乎账号登录」`};window.zbToast?.(t[e]??`知乎登录没有完成，请稍后再试`),history.replaceState(null,``,location.hash.split(`?`)[0]||`#/landing`)}}function He(){window.zbZhihuLogin=()=>{location.href=`/api/auth/zhihu/login?next=${encodeURIComponent(`/`+(location.hash||`#/landing`))}`},window.zbZhihuLogout=async()=>{await fetch(`/api/auth/logout`,{method:`POST`,credentials:`same-origin`}).catch(()=>{}),z={...z,loggedIn:!1,user:null},V(),window.zbToast?.(`已退出知乎账号`)},document.addEventListener(`htmx:afterSettle`,V),Ve()}var Ue=[`drama`,`product`],We=`zb-nav-item flex min-h-9 items-center gap-2 rounded-lg px-2.5 text-[13px] transition-colors`;function Ge(e){return e.facts.some(t=>e.scenario===`product`?ne(t):t.status===`pending`)||!P.isStepUnlocked(e,`insights`)?`materials`:P.isStepUnlocked(e,`review`)?P.isStepUnlocked(e,`content`)?`content`:`review`:`insights`}function Ke(e,t,n){let r=A[e].label;return`
    <section class="space-y-1" aria-label="${r}">
      <h2 data-sidebar-label class="zb-sidebar-group px-2.5 pb-1">${r}</h2>
      ${t.map(e=>{let t=e.id===n,r=`workbench/${e.id}/${k(e,Ge(e))}`,i=P.openCount(e),a=S(e.name),o=e.id===`heir-gate`?`认亲`:S(e.name.replace(/^[《「『]/,``).slice(0,2)),s=`${a} · ${e.market}${i?` · 待处理 ${i}`:``}`;return`
          <a href="#/${r}" hx-get="/hx/${r}" hx-target="#main-view"
            title="${s}" aria-label="${s}" ${t?`aria-current="page"`:``}
            class="${We}">
            <span data-sidebar-abbr aria-hidden="true" class="shrink-0 text-xs font-semibold">${o}</span>
            <span data-sidebar-label class="min-w-0 flex-1 truncate">${a}</span>
            <span data-sidebar-label title="${M[e.market].label}" class="shrink-0 rounded-md bg-white/8 px-1.5 font-mono text-[10px] leading-5 text-[#a9c4ea]">${e.market}</span>
            ${i?`<span data-sidebar-label class="shrink-0 rounded-md bg-[#d97706]/25 px-1.5 font-mono text-[10px] leading-5 tabular-nums text-[#fcd34d]">${i}</span>`:``}
          </a>`}).join(``)||`<p data-sidebar-label class="px-2.5 py-1 text-xs text-[#9db5d8]">暂无项目</p>`}
    </section>`}function qe(e){let t=e.activeNav===`projects`,n=t?`projects`:`workbench/${e.activeProjectId}/${e.step}`,r=P.visible().sort((e,t)=>Number(e.isDemo??!1)-Number(t.isDemo??!1)||Number(t.id===`heir-gate`)-Number(e.id===`heir-gate`));return`
    <div data-workspace-shell data-view-route="${n}" class="flex h-screen supports-[height:100dvh]:h-dvh w-full overflow-hidden bg-background">
      <div data-workspace-drawer-close class="workspace-backdrop fixed inset-0 z-30 bg-[#030a18]/55 backdrop-blur-[2px]" aria-hidden="true"></div>
      <aside id="workspace-sidebar" class="workspace-sidebar flex h-full w-60 shrink-0 flex-col" aria-label="工作台侧边栏">
        <div class="workspace-sidebar-heading flex min-h-16 shrink-0 items-center justify-between gap-1 px-3">
          <a href="#/projects" hx-get="/hx/projects" hx-target="#main-view" title="ZHIHU BRIDGE · 项目总览" aria-label="ZHIHU BRIDGE · 项目总览"
            class="flex min-w-0 items-center gap-2.5 rounded-lg text-white">
            <img src="/assets/zhihu-bridge-mark.png" alt="" width="32" height="32" class="zb-brand-mark size-8" />
            <span data-sidebar-label class="min-w-0 leading-tight">
              <span class="block whitespace-nowrap text-[13px] font-extrabold tracking-tight">ZHIHU BRIDGE</span>
              <span class="zb-sidebar-group block whitespace-nowrap normal-case tracking-[0.06em]">出海认知转译舱</span>
            </span>
          </a>
          <button type="button" data-workspace-collapse class="btn hidden text-[#9db5d8] lg:inline-flex" data-variant="ghost" data-size="icon-sm"
            aria-expanded="true" aria-controls="workspace-sidebar" aria-label="折叠侧边栏" title="折叠侧边栏">${u(`panelLeft`)}</button>
          <button type="button" data-workspace-drawer-close class="btn text-[#9db5d8] lg:hidden" data-variant="ghost" data-size="icon-sm"
            aria-label="关闭项目菜单">${u(`x`)}</button>
        </div>

        <div class="space-y-1.5 px-3 pb-3">
          <button type="button" hx-get="/hx/modal/new-project" hx-target="#modal-root" class="btn zb-btn-glow w-full justify-center" data-size="sm"
            title="新建出海项目" aria-label="新建出海项目">${u(`plus`)}<span data-sidebar-label>新建出海项目</span></button>
          <a href="#/projects" hx-get="/hx/projects" hx-target="#main-view" title="项目总览" aria-label="项目总览" ${t?`aria-current="page"`:``}
            class="${We} w-full justify-center">
            ${u(`layers`)}<span data-sidebar-label>项目总览</span>
          </a>
        </div>

        <nav id="workspace-projects" class="min-h-0 flex-1 space-y-5 overflow-y-auto border-t border-white/10 px-3 py-4" aria-label="项目库">
          ${Ue.map(t=>Ke(t,r.filter(e=>e.scenario===t),e.activeProjectId)).join(``)}
        </nav>

        <div class="flex shrink-0 flex-col gap-1 border-t border-white/10 p-3">
          ${B(`sidebar`)}
          <button type="button" data-theme-toggle class="btn justify-start text-[#c4d7f2]" data-variant="ghost" data-size="sm"
            aria-label="切换深浅色模式" title="切换深浅色模式">${m()}<span data-sidebar-label>深浅色切换</span></button>
          <a href="#/landing" hx-get="/hx/landing" hx-target="#main-view" class="btn justify-start text-[#c4d7f2]" data-variant="ghost" data-size="sm"
            aria-label="返回产品主页" title="返回产品主页">${u(`arrowLeft`)}<span data-sidebar-label>返回产品主页</span></a>
        </div>
      </aside>

      <div data-workspace-main class="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <header data-workspace-header class="zb-header relative z-10 shrink-0">
          ${e.header}
        </header>
        <div class="flex min-h-0 flex-1 overflow-hidden">
          <div id="workspace-scroll" role="region" aria-label="工作台内容" tabindex="0" class="zb-canvas min-w-0 flex-1 overflow-y-auto overscroll-contain${e.footer?` flex flex-col`:``}">
            ${e.body}${e.footer??``}
          </div>
          ${e.rightPanel?`
            <div data-right-panel-backdrop class="workspace-right-backdrop fixed inset-0 z-30 bg-[#030a18]/55 backdrop-blur-[2px]" aria-hidden="true"></div>
            <aside id="workspace-right-panel" aria-label="${S(e.rightPanelLabel??`海报实时预览`)}" class="workspace-right-panel zb-stage min-h-0 w-[430px] shrink-0 flex-col border-l border-border">
              ${e.rightPanel}
            </aside>`:``}
        </div>
      </div>
    </div>`}function Je(){return`<button type="button" data-workspace-drawer-open class="btn lg:hidden" data-variant="ghost" data-size="icon-sm"
    aria-controls="workspace-sidebar" aria-expanded="false" aria-label="打开项目菜单">${u(`menu`)}</button>`}var Ye=[[`materials`,`01 资料`],[`insights`,`02 转译`],[`review`,`03 排查`],[`content`,`04 成品`]];function Xe(e){return`
    <div class="flex flex-wrap items-center gap-1">
      ${Ye.map(([t,n])=>{let r=P.isStepUnlocked(e,t);if(e.id===`heir-gate`&&r){let r=t===`review`?P.openCount(e)===0:t!==`content`;return`<button type="button" class="zb-chip zb-chip-mono cursor-pointer hover:underline ${r?`zb-tone-ok`:`zb-tone-info`}" hx-get="/hx/workbench/${e.id}/${k(e,t)}" hx-target="#main-view">${r?u(`check`,`size-2.5`):``}${t===`content`?`04 场景改编`:n}</button>`}return`<span class="zb-chip zb-chip-mono ${r?`zb-tone-ok`:`zb-tone-neutral`}">${u(r?`check`:`lock`,`size-2.5`)}<span>${n}</span></span>`}).join(``)}
    </div>
  `}function Ze(e){let t=``;try{let n=e.productCopy??w(e,{preserveUserEdits:!0});t=E(n,`thumb-`+e.id,e)}catch{t=``}return`
    <div class="zb-thumb relative h-44 overflow-hidden">
      <div class="absolute inset-x-0 top-4 mx-auto w-[56%] max-w-[13rem]">
        <div class="zb-pedestal-frame zb-thumb-poster rotate-[-1.5deg] transition-transform duration-300 group-hover:rotate-0 group-hover:-translate-y-1">${t}</div>
      </div>
      <span class="zb-kicker absolute left-3 top-3 rounded-md bg-white/12 px-1.5 py-0.5 text-[10px] text-[#d6e6ff] backdrop-blur-sm">海报 · ${S(e.productCopy?.posterRatio===`square`?`1:1`:e.productCopy?.posterRatio===`landscape`?`16:9`:`4:5`)}</span>
      <div class="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#071a38] to-transparent"></div>
    </div>`}function Qe(e){let t=Re(e),n=_e[P.getTargetLang(e)],r=Ce[e.platform??`tiktok`],i=(e.dramaCues??[]).length;return e.id===`heir-gate`&&t.src===e.dramaCover&&t.src?.includes(`/remake/`)?`<div class="zb-thumb gate-art"><img src="/assets/drama/remake/films/cn.webp" alt=""><img src="/assets/drama/remake/films/us.webp" alt=""><span>中式版 · 普通话</span><span>美式版 · English</span></div>`:t.kind===`custom`&&t.src?`
      <div class="zb-thumb relative h-44 overflow-hidden bg-[#071a38]">
        <img src="${S(t.src)}" alt="${S(e.name)} 封面" class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
        <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071a38]/80 via-transparent to-[#071a38]/30"></div>
        <span class="zb-kicker absolute left-3 top-3 rounded-md bg-black/45 px-1.5 py-0.5 text-[10px] text-[#e0edff] backdrop-blur-sm">${S(t.badge)} · ${S(n.short)}</span>
        <span class="zb-kicker absolute right-3 top-3 rounded-md bg-black/45 px-1.5 py-0.5 text-[10px] text-[#d6e6ff] backdrop-blur-sm">${S(r.short)} · ${i} 条</span>
      </div>`:`
    <div class="zb-thumb relative h-44 overflow-hidden">
      <div class="absolute inset-x-0 top-3.5 mx-auto w-[52%] max-w-[12rem]">
        <div class="zb-pedestal-frame zb-thumb-poster rotate-[-1.5deg] transition-transform duration-300 group-hover:rotate-0 group-hover:-translate-y-1">${t.svg??``}</div>
      </div>
      <span class="zb-kicker absolute left-3 top-3 rounded-md bg-white/12 px-1.5 py-0.5 text-[10px] text-[#d6e6ff] backdrop-blur-sm">${S(t.badge)} · ${S(n.short)}</span>
      <span class="zb-kicker absolute right-3 top-3 rounded-md bg-white/12 px-1.5 py-0.5 text-[10px] text-[#d6e6ff] backdrop-blur-sm">${S(r.short)} · ${i} 条</span>
      <div class="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#071a38] to-transparent"></div>
    </div>`}function $e(e,t=!1){let n=P.progressPct(e),r=P.openCount(e),i=t&&P.isStepUnlocked(e,`content`),a=i?`films`:k(e,Ge(e)),o=`hx-get="/hx/workbench/${e.id}/${a}" hx-target="#main-view" hx-swap="innerHTML"`;return`
    <article class="${t?`zb-featured-drama `:``}surface-card zb-lift group flex min-w-0 flex-col overflow-hidden rounded-2xl">
      <div ${o} aria-hidden="true" class="cursor-pointer">${e.scenario===`product`?Ze(e):Qe(e)}</div>
      <div class="flex flex-1 flex-col gap-3 p-4">
        <div class="flex items-start justify-between gap-2">
          <button type="button" ${o}
            class="min-w-0 cursor-pointer text-left text-[15px] font-bold leading-snug tracking-tight text-foreground transition-colors hover:text-primary">${S(e.name)}</button>
          <span class="zb-chip ${r===0?`zb-tone-ok`:`zb-tone-warn`} shrink-0">${r===0?`可导出`:`待处理 ${r}`}</span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span class="zb-chip zb-tone-info">${A[e.scenario].short}</span>
          <span class="zb-chip zb-tone-neutral zb-chip-mono">${M[e.market].short}</span>
          <span class="ml-auto">${S(e.updatedAt)}</span>
        </div>
        ${t?`<div class="gate-intro">试删第 23 句的「后门」，看看第 38 句的反击还成不成立。</div>`:``}
        ${Xe(e)}
        <div class="mt-auto flex items-center gap-3 pt-1">
          ${t?`<span class="text-xs text-muted-foreground">资料与排查</span>`:``}
          <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
            <div class="h-full rounded-full bg-gradient-to-r from-[#0f6ae6] to-[#4c9aff] transition-all" style="width:${n}%"></div>
          </div>
          <span class="zb-num w-9 text-right text-xs text-foreground">${n}%</span>
        </div>
        <div class="flex items-center justify-between gap-2 border-t border-border pt-3">
          <div class="flex items-center gap-1.5">
            ${i?`<button type="button" class="btn" data-variant="primary" data-size="sm" hx-get="/hx/workbench/${e.id}/films" hx-target="#main-view">中美成片 ${u(`arrowRight`,`size-3.5`)}</button><button type="button" class="btn" data-variant="outline" data-size="sm" hx-get="/hx/workbench/${e.id}/remake" hx-target="#main-view">翻拍拆解</button>`:`<button type="button" ${o} class="btn" data-variant="outline" data-size="sm">
              <span>进入工作台</span>
              ${u(`arrowRight`,`size-3.5`)}
            </button>`}
            ${e.scenario===`drama`?`<button
                    type="button"
                    hx-get="/hx/modal/drama-cover/${e.id}"
                    hx-target="#modal-root"
                    hx-swap="innerHTML"
                    class="btn text-muted-foreground hover:text-primary"
                    data-variant="ghost"
                    data-size="xs"
                    title="切换默认皮肤或上传自定义封面"
                  >${u(`upload`,`size-3`)}<span>换封面</span></button>`:``}
          </div>
          <button
            type="button"
            hx-post="/hx/projects/${e.id}/delete"
            hx-confirm="确认永久删除项目「${S(e.name)}」吗？删除后该项目的所有设定、修改记录与字幕/海报草稿将被清除。"
            hx-target="#main-view"
            hx-swap="innerHTML"
            class="btn text-muted-foreground hover:text-destructive"
            data-variant="ghost"
            data-size="icon-sm"
            title="删除项目"
            aria-label="删除项目"
          >${u(`trash`,`size-3.5`)}</button>
        </div>
      </div>
    </article>`}function et(e=`all`){let t=P.visible(e).sort((e,t)=>{let n=e=>e.isDemo?e.id===`heir-gate`?1:e.scenario===`drama`?2:3:0;return n(e)-n(t)}),n=P.visible(),r=n.filter(e=>P.openCount(e)===0).length;return qe({activeNav:`projects`,header:`
    <div class="mx-auto flex min-h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
      ${Je()}
      <h1 class="text-lg font-extrabold tracking-[-0.02em]">工作台 · 项目总览</h1>
      <div class="ml-auto hidden items-center gap-2 sm:flex">
        <span class="zb-chip zb-tone-info"><span class="zb-num">${n.length}</span> 个项目</span>
        <span class="zb-chip zb-tone-ok"><span class="zb-num">${r}</span> 可导出</span>
        <span class="zb-chip zb-tone-warn"><span class="zb-num">${n.length-r}</span> 进行中</span>
      </div>
    </div>`,body:`
    <div id="project-board" class="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-7">
      <section class="grid gap-4 md:grid-cols-[1.8fr_1fr]" aria-label="快速启动">
        <button type="button" hx-get="/hx/modal/new-project?scenario=drama" hx-target="#modal-root"
          aria-labelledby="quick-start-drama" aria-describedby="quick-start-drama-description"
          class="zb-banner group flex min-w-0 cursor-pointer flex-col gap-4 p-5 text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#9cc6ff] sm:p-6">
          <span class="flex items-center justify-between gap-3">
            <span class="zb-kicker text-[#9cc6ff]">短剧出海</span>
            <span class="flex size-9 items-center justify-center rounded-xl bg-white text-[#0450b0] shadow-lg transition-transform group-hover:rotate-90">${u(`plus`)}</span>
          </span>
          <span class="min-w-0">
            <span id="quick-start-drama" class="block text-xl font-extrabold tracking-[-0.02em]">新建 AI短剧</span>
            <span id="quick-start-drama-description" class="zb-banner-muted mt-1.5 block text-[13px] leading-relaxed">上传剧本或字幕。保留原片做译制，或打开海外翻拍，改写冲突并复核关联场次。</span>
          </span>
          <span class="flex flex-wrap gap-1.5" aria-hidden="true">
            ${[`剧本核对`,`知乎语境`,`发行检查`,`审片交付`].map((e,t)=>`<span class="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#e3eeff]"><span class="font-mono text-[#9cc6ff]">0${t+1}</span> ${e}</span>`).join(``)}
          </span>
        </button>
        <button type="button" hx-get="/hx/modal/new-project?scenario=product" hx-target="#modal-root"
          aria-labelledby="quick-start-product" aria-describedby="quick-start-product-description"
          class="surface-card zb-lift group flex min-w-0 cursor-pointer flex-col gap-4 rounded-[1.1rem] p-5 text-left focus-visible:outline-2 focus-visible:outline-ring sm:p-6">
          <span class="flex items-center justify-between gap-3">
            <span class="zb-kicker text-secondary-foreground">延伸应用</span>
            <span class="flex size-9 items-center justify-center rounded-xl bg-[var(--navy)] text-white shadow-md transition-transform group-hover:rotate-90 dark:bg-secondary dark:text-secondary-foreground">${u(`plus`)}</span>
          </span>
          <span class="min-w-0">
            <span id="quick-start-product" class="block text-lg font-bold">新建产品广告海报</span>
            <span id="quick-start-product-description" class="mt-1.5 block text-[13px] leading-relaxed text-muted-foreground">同样先核对事实，再改写表达。用产品规格校对英文广告，导出海报。</span>
          </span>
        </button>
      </section>

      <section class="flex flex-wrap items-center justify-between gap-3">
        <div class="inline-flex items-center rounded-xl border border-border bg-card p-1 shadow-xs">
          ${[[`all`,`全部`],[`drama`,`AI短剧`],[`product`,`产品广告与海报`]].map(([t,n])=>`
            <button
              type="button"
              hx-get="/hx/projects?filter=${t}"
              hx-target="#main-view"
              hx-swap="innerHTML"
              aria-pressed="${e===t}"
              class="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${e===t?`bg-[var(--navy)] text-white shadow-sm dark:bg-secondary dark:text-secondary-foreground`:`text-muted-foreground hover:text-foreground`}"
            >${n}</button>`).join(``)}
        </div>

        <div class="flex items-center gap-3 text-xs text-muted-foreground">
          <span>共 <span class="zb-num text-foreground">${t.length}</span> 个项目</span>
          <span class="h-3 w-px bg-border"></span>
          <button
            type="button"
            hx-post="/hx/projects/reset"
            hx-confirm="确认重置示例数据吗？将清空当前已新建的离线案例与本地修改，恢复到仅含 2 个内置案例的初始状态。"
            hx-target="#main-view"
            hx-swap="innerHTML"
            class="cursor-pointer transition-colors hover:text-primary"
          >重置示例数据</button>
        </div>
      </section>

      ${t.length===0?`<div class="surface-card space-y-3 rounded-2xl px-6 py-20 text-center">
              <p class="text-sm text-muted-foreground">当前分类下暂无项目</p>
              <button
                type="button"
                hx-get="/hx/modal/new-project?scenario=${e===`product`?`product`:`drama`}"
                hx-target="#modal-root"
                hx-swap="innerHTML"
                class="btn"
                data-variant="outline"
                data-size="sm"
              >${u(`plus`,`size-3.5`)}<span>新建项目</span></button>
            </div>`:`<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">${t.map(e=>$e(e,e.isDemo&&e.id===`heir-gate`)).join(``)}</div>`}
    </div>
  `})}function H(e,t,n,r=`max-w-lg`){return`
    <div data-modal-backdrop class="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true">
      <div class="w-full ${r} max-h-[90vh] flex flex-col rounded-xl border border-border bg-card shadow-lg overflow-hidden">
        <div class="flex shrink-0 items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div class="min-w-0">
            <h2 class="text-base font-semibold text-foreground truncate">${S(e)}</h2>
            <p class="text-xs text-muted-foreground mt-0.5">${S(t)}</p>
          </div>
          <button
            type="button"
            hx-get="/hx/modal/close"
            hx-target="#modal-root"
            hx-swap="innerHTML"
            class="btn shrink-0"
            data-variant="ghost"
            data-size="icon-sm"
            aria-label="关闭弹窗"
          >${u(`x`,`size-4`)}</button>
        </div>
        <div class="p-5 overflow-y-auto">${n}</div>
      </div>
    </div>
  `}function tt(e=`drama`){let t=[`US`,`GCC`,`JP`,`EU`],n=e===`product`;return H(`新建出海项目`,`选择项目类型，上传文件或直接粘贴内容。`,`
      <form
        onsubmit="window.zbCreateProject?.(event, this); return false;"
        class="space-y-4"
      >
        <input id="proj-mock-preset" type="hidden" name="mockPreset" value="" />
        <div class="space-y-1.5">
          <label for="proj-name" class="text-xs font-medium text-foreground">项目名称</label>
          <input id="proj-name" name="name" type="text" required placeholder="${e===`drama`?`例如：《豪门认亲：别动我保洁养母》`:`例如：钉钉 DingTalk A1 · AI 录音卡首次出海北美`}" class="input w-full" />
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div class="space-y-1.5">
            <label for="proj-scenario" class="text-xs font-medium text-foreground">项目类型</label>
            <select
              id="proj-scenario"
              name="scenario"
              class="select w-full"
              onchange="var t=document.getElementById('proj-text'),d=document.getElementById('proj-draft-section'),p=document.getElementById('proj-evidence-picks'),df=document.getElementById('proj-drama-featured'),pf=document.getElementById('proj-product-samples'),mp=document.getElementById('proj-mock-preset'); if(mp) mp.value=''; if(t) t.placeholder = this.value==='drama' ? '可直接粘贴标准 SRT 时间轴，或按行输入：\\n管家：三年之期已到，恭迎大小姐回府！\\n继母：还不快跪下磕头认错！' : '可补充粘贴原始产品参数、研发说明或知乎评测长文（留空亦可仅靠上方上传的文件）'; if(d) d.classList.toggle('hidden', this.value==='drama'); if(p) p.classList.toggle('hidden', this.value==='drama'); if(df) df.classList.toggle('hidden', this.value!=='drama'); if(pf) pf.classList.toggle('hidden', this.value==='drama'); window.zbChangeUploadScenario?.(this);"
            >
              <option value="drama" ${n?``:`selected`}>${A.drama.label}</option>
              <option value="product" ${n?`selected`:``}>${A.product.label}</option>
            </select>
          </div>
          <div class="space-y-1.5">
            <label for="proj-market" class="text-xs font-medium text-foreground">目标市场（法规与风俗基准）</label>
            <select id="proj-market" name="market" class="select w-full">
              ${t.map(e=>`<option value="${e}">${M[e].label}</option>`).join(``)}
            </select>
          </div>
        </div>


        <fieldset id="proj-drama-settings" class="grid gap-3 sm:grid-cols-3 ${n?`hidden`:``}" ${n?`disabled`:``}>
          <label class="space-y-1 text-xs font-medium text-foreground">
            <span>目标语种</span>
            <select id="proj-lang" name="targetLang" class="select w-full">
              <option value="">按地区推荐</option>
              ${Object.entries(_e).map(([e,t])=>`<option value="${e}">${t.label}</option>`).join(``)}
            </select>
          </label>
          <label class="space-y-1 text-xs font-medium text-foreground">
            <span>发布平台</span>
            <select id="proj-platform" name="platform" class="select w-full">
              ${Object.entries(Ce).map(([e,t])=>`<option value="${e}" ${e===`tiktok`?`selected`:``}>${t.label}</option>`).join(``)}
            </select>
          </label>
          <label class="space-y-1 text-xs font-medium text-foreground">
            <span>语气</span>
            <select id="proj-tone" name="tone" class="select w-full">
              ${ve.map(e=>`<option value="${e}" ${e===`自然生活化`?`selected`:``}>${e}</option>`).join(``)}
            </select>
          </label>
          <div class="sm:col-span-3 grid gap-2 text-xs leading-relaxed text-muted-foreground">
            <label>制作阶段<select id="proj-stage" name="productionStage" class="select w-full">${s()}</select></label>
            <label class="flex items-start gap-2"><input class="mt-0.5" name="dramaSync" type="checkbox" value="yes">
              <span>同步到当前工作台后端。默认仅存此浏览器，清理浏览器数据会丢失本地项目。</span></label>
            ${r()?`<label class="flex items-start gap-2"><input class="mt-0.5" name="automaticDrama" type="checkbox" value="yes">
              <span>本次允许自动分析。剧本、设置会发送到已配置的模型，并可按关键词检索知乎。刷新后关闭。</span></label>`:``}
          </div>
        </fieldset>

        <!-- Featured Offline Creation Case: Drama (《豪门认亲：别动我保洁养母》) -->
        <div id="proj-drama-featured" class="${n?`hidden`:``} rounded-xl border border-primary/35 bg-[var(--info-soft)]/55 p-3 space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">${u(`sparkles`,`size-3.5 text-primary`)}<span>离线可用案例 · 创建后体验完整四步流程</span></span>
            <span class="zb-chip zb-tone-info text-[10px]">北美 US · 46 句 + 双片成片</span>
          </div>
          <button
            type="button"
            data-featured-preset="gate"
            onclick="window.zbApplyGateDramaPreset?.()"
            class="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-primary/30 bg-card px-3 py-2.5 text-left transition-all hover:border-primary hover:bg-secondary/35"
          >
            <div class="min-w-0 space-y-0.5">
              <div class="text-xs font-bold text-foreground">《豪门认亲：别动我保洁养母》EP08 · 正门揭牌</div>
              <div class="text-[11px] text-muted-foreground leading-snug">一键载入 46 句原片字幕、跨集大纲与本地成片视频轨（01:59），离线状态亦可逐步演示审核与中美成片交付。</div>
            </div>
            <span data-preset-cta class="btn shrink-0" data-variant="primary" data-size="xs">一键载入</span>
          </button>
        </div>

        <!-- Featured Offline Creation Case: Product (钉钉 DingTalk A1) -->
        <div id="proj-product-samples" class="${n?``:`hidden`} rounded-xl border border-primary/35 bg-[var(--info-soft)]/55 p-3 space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">${u(`sparkles`,`size-3.5 text-primary`)}<span>离线可用案例 · 创建后体验完整四步流程</span></span>
            <span class="zb-chip zb-tone-info text-[10px]">北美 US · 3 份原始文件</span>
          </div>
          <button
            type="button"
            data-featured-preset="dingtalk-a1"
            onclick="window.zbApplyDingtalkPreset?.()"
            class="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-primary/30 bg-card px-3 py-2.5 text-left transition-all hover:border-primary hover:bg-secondary/35"
          >
            <div class="min-w-0 space-y-0.5">
              <div class="text-xs font-bold text-foreground">钉钉 DingTalk A1 · AI 录音卡首次出海北美</div>
              <div class="text-[11px] text-muted-foreground leading-snug">一键载入官方硬件参数表、快速了解与待审北美推广初稿，离线状态亦可逐步演示事实对账、知乎转译与海报交付。</div>
            </div>
            <span data-preset-cta class="btn shrink-0" data-variant="primary" data-size="xs">一键载入</span>
          </button>
        </div>

        <!-- Built-in Extra SRT Sample Packs temporarily hidden for focused demo -->
        <details id="proj-drama-samples" class="hidden space-y-2 rounded-xl border border-primary/25 bg-secondary/25 p-3">
          <summary class="cursor-pointer text-sm font-medium">更多剧本样例：从 ${Le.length} 组 SRT 示例中选择</summary>
          <div class="grid gap-1.5 sm:grid-cols-2">
            ${Le.map(e=>`
              <button
                type="button"
                data-drama-sample="${e.id}"
                onclick="window.zbApplyDramaSample?.('${e.id}')"
                class="flex flex-col items-start gap-1 rounded-lg border border-border bg-card px-2.5 py-2 text-left transition-all cursor-pointer hover:border-primary/50 hover:bg-secondary/30"
              >
                <div class="flex w-full items-center justify-between gap-1.5">
                  <span class="text-xs font-semibold text-foreground truncate">${S(e.title)}</span>
                  <span class="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">${S(e.badge)}</span>
                </div>
                <span class="text-[10.5px] text-muted-foreground leading-snug line-clamp-1">${S(e.highlight)}</span>
              </button>`).join(``)}
          </div>
        </details>

        <div class="space-y-2 rounded-xl border border-border bg-muted/20 p-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span id="proj-source-heading" class="text-xs font-semibold text-foreground">${n?`① 原始产品素材`:`上传剧本或字幕（可多选或追加）`}</span>
            <span class="zb-chip zb-tone-info text-[10px]">作为核验依据</span>
          </div>
          <div id="proj-evidence-picks" class="flex ${n?``:`hidden`} flex-wrap gap-1.5">
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('evidence','','产品说明书/白皮书')">📄 说明书 / 白皮书</button>
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('evidence','','硬件规格表')">📊 硬件规格 / 参数表</button>
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('evidence','','研发说明/文档')">📝 研发说明 / 工程文档</button>
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('evidence','','认证/检测报告')">🛡️ 合规认证 / 检测报告</button>
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('evidence','','原始产品素材')">📁 其他 / 批量上传</button>
          </div>
          <label
            for="proj-file-input"
            class="flex flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border bg-card/80 px-4 py-3 text-center cursor-pointer hover:border-primary/50 hover:bg-secondary/30 transition-colors"
          >
            <span class="text-primary">${u(`upload`,`size-4`)}</span>
            <span id="proj-file-label" class="text-xs font-medium text-foreground">点击选择一份或多份 ${n?`原始素材文件（不限类别对应格式）`:`.srt / .md / .txt / .csv`}</span>
            <span id="proj-format-note" class="text-[11px] text-muted-foreground">${n?`支持 .pdf / .docx / .md / .txt / .csv`:`支持中文或双语字幕，已有译文会保留`}</span>
            <input
              id="proj-file-input"
              type="file"
              multiple
              accept="${n?`.srt,.md,.txt,.csv,.docx,.pdf`:`.srt,.md,.txt,.csv`}"
              class="sr-only"
              onchange="window.zbReadUploadFiles?.(this)"
            />
            <input id="proj-files-json" type="hidden" name="filesJson" value="[]" />
          </label>
          <div id="proj-file-list" class="flex flex-wrap gap-1.5 empty:hidden pt-0.5"></div>
          <div class="space-y-1 pt-1">
            <label for="proj-text" class="text-[11px] font-medium text-muted-foreground">${n?`或直接粘贴原始产品资料（可选）`:`短剧字幕 / 剧本内容`}</label>
            <textarea
              id="proj-text"
              name="rawText"
              rows="2"
              placeholder="${n?`可补充粘贴产品规格参数、工程笔记或知乎评测长文（已上传文件时可留空）`:`可直接粘贴标准 SRT 时间轴，或按行输入：
管家：三年之期已到，恭迎大小姐回府！
继母：还不快跪下磕头认错！`}"
              class="textarea w-full text-xs"
            ></textarea>
          </div>
        </div>

        <div id="proj-draft-section" class="${n?`space-y-2`:`hidden space-y-2`} rounded-xl border border-dashed border-[color-mix(in_srgb,var(--primary)_35%,transparent)] bg-[var(--info-soft)]/45 p-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-semibold text-foreground">② 宣传推广文案（可选 · 分开上传或粘贴）</span>
            <span id="proj-mode-badge" class="zb-chip zb-tone-ok text-[10px]">留空 = 根据原始素材生成文案</span>
          </div>
          <p class="text-[11px] leading-relaxed text-muted-foreground">
            <strong>有推广文案</strong>：系统将对照上方原始素材审核并合规修改；<strong>留空不传</strong>：系统将直接根据上方原始素材为您生成海外推广文案。
          </p>
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('draft','','广告/详情页文案')">📣 广告 / 详情页文案</button>
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('draft','','社媒推广文案')">🎬 社媒 / 短视频推广稿</button>
            <button type="button" class="btn h-7 text-[11px]" data-variant="outline" data-size="xs" onclick="window.zbPickModalFiles?.('draft','','待审宣传文案')">📄 其他待审文案</button>
            <span class="text-[10px] text-muted-foreground">（均支持 .pdf/.docx/.md/.txt/.csv）</span>
            <input
              id="proj-draft-file-input"
              type="file"
              multiple
              accept=".srt,.md,.txt,.csv,.docx,.pdf"
              class="sr-only"
              onchange="window.zbReadDraftFiles?.(this)"
            />
            <input id="proj-draft-files-json" type="hidden" name="draftFilesJson" value="[]" />
          </div>
          <div id="proj-draft-file-list" class="flex flex-wrap gap-1.5 empty:hidden"></div>
          <textarea
            id="proj-draft-text"
            name="draftText"
            rows="2"
            oninput="window.zbSyncModalModeBadge?.()"
            placeholder="如有现成宣传推广文案，可粘贴在此（系统将逐条审核修改）；留空则自动根据原始素材从零生成推广文案"
            class="textarea w-full bg-card text-xs"
          ></textarea>
        </div>

        <p class="text-xs leading-relaxed text-muted-foreground">请使用有权处理的素材。手动调用 AI 或检索时会发送所需内容。产品广告项目会尝试同步到工作台后端。</p>
        <div class="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            hx-get="/hx/modal/close"
            hx-target="#modal-root"
            hx-swap="innerHTML"
            class="btn"
            data-variant="outline"
            data-size="sm"
          >取消</button>
          <button type="submit" class="btn" data-variant="primary" data-size="sm">创建并进入工作台</button>
        </div>
      </form>
    `,`max-w-2xl`)}function nt(e,t=`primary`){let n=P.get(e),r=n.scenario===`drama`&&t===`primary`,i=r?pe(n).filter(e=>e.severity===`stop`):[],a=P.buildPrimaryExport(n),o=n.insights.filter(e=>e.enabled).map(e=>`${e.term}  →  ${e.localized}\n依据：${e.reason}`).join(`

`),s=t===`compliance`?P.buildComplianceReport(n):t===`glossary`?o||`暂无启用中的术语策略。`:a.content,c=t===`primary`?a.ext:t===`compliance`?`md`:`txt`,l=`${n.id}-${t}.${c}`,d=[[`primary`,a.label],[`compliance`,`合规与礼节排查单`],[`glossary`,`知乎语境术语表`]];return H(`导出交付包 · ${n.name}`,`${A[n.scenario].label} · ${M[n.market].label}`,`
      <div class="space-y-4">
        <div class="inline-flex items-center rounded-md bg-muted p-0.5">
          ${d.map(([e,r])=>`
            <button
              type="button"
              hx-get="/hx/modal/export/${n.id}?tab=${e}"
              hx-target="#modal-root"
              hx-swap="innerHTML"
              class="px-3 py-1 text-xs font-medium rounded-sm transition-colors cursor-pointer ${t===e?`bg-card text-foreground shadow-xs`:`text-muted-foreground hover:text-foreground`}"
            >${r}</button>`).join(``)}
        </div>

        ${i.length?`<div role="alert" class="zb-ad-alert"><b>暂停正式交付 · ${i.length} 项冲突</b><br>${i.slice(0,3).map(e=>le(e.index)+` `+S(e.message)).join(`<br>`)}</div>
        <button type="button" class="btn" data-variant="outline" onclick="window.zbDownloadReview?.('${n.id}')">下载审阅稿 .srt</button>`:``}
        ${r?`<p class="text-xs text-muted-foreground">双语 SRT 保留原始中文，仅供内部校对。投放时请下载纯目标语，并核对画面中的文字。</p>`:``}
        <pre id="export-preview" class="max-h-64 overflow-auto rounded-lg border border-border bg-muted/50 p-3.5 text-xs font-mono text-foreground whitespace-pre-wrap">${S(s)}</pre>

        <div class="flex flex-wrap items-center justify-end gap-2">
          ${r&&!i.length?`<button class="btn" data-size="sm" data-variant="outline" type="button" onclick="window.zbExportDrama?.('${n.id}','srt-en')">纯目标语 SRT</button>`:``}
          <button
            type="button"
            ${i.length?`disabled`:``}
            onclick="${r?`window.zbExportDrama?.('${n.id}','srt-bi',true)`:`window.zbDownloadText?.('${l}', document.getElementById('export-preview')?.textContent || '');`}"
            class="btn"
            data-variant="outline"
            data-size="sm"
          >
            ${u(`download`,`size-3.5`)}
            <span>${i.length?`请先修正冲突`:`下载 .`+c}</span>
          </button>
          <button
            type="button"
            onclick="window.zbCopyPreview(${!!i.length})"
            class="btn"
            data-variant="primary"
            data-size="sm"
          >
            ${u(`copy`,`size-3.5`)}
            <span>${i.length?`复制审阅稿`:`复制内容`}</span>
          </button>
        </div>
      </div>
    `,`max-w-xl`)}function rt(){return H(`Zhihu Bridge 产品架构`,`以短剧出海为主的跨文化改编工作台。`,`
      <div class="space-y-3">
        ${[[`短剧改编与交付`,`连看上下句，在保真译制、文化适配和本土翻拍之间做选择。确认后导出字幕和分镜。`],[`延伸到产品广告`,`短剧片尾按发行简报核对免费范围，产品海报按规格表核对卖点。两个场景都保留原始依据，由人确认最终表达。`],[`真实文件解析与本地持久化`,`支持上传真实 .srt / .md / .txt / .csv 文件自动拆句，新建短剧默认保存在浏览器，可选择同步到工作台后端。试读记录仅保存在本机。`],[`双引擎法规与礼节排查`,`结合目标市场和平台标记待核对的表达。编辑可以选用、保留或手改，发行前仍需人工复核。`],[`可选接入实时大模型 API`,`由工作台后端提供模型和检索能力。模型离线时可使用内置示例、规则检查和手动编辑。`]].map(([e,t])=>`
          <div class="rounded-lg border border-border bg-muted/30 p-3.5">
            <div class="text-sm font-medium text-primary">${e}</div>
            <p class="text-xs text-muted-foreground mt-1 leading-relaxed">${t}</p>
          </div>`).join(``)}
        <div class="flex justify-end pt-2">
          <button
            type="button"
            hx-get="/hx/modal/close"
            hx-target="#modal-root"
            hx-swap="innerHTML"
            class="btn"
            data-variant="primary"
            data-size="sm"
          >知道了</button>
        </div>
      </div>
    `)}var it=[[`primary`,`英文广告与落地页文案`],[`posters`,`多尺寸高清海报`],[`compliance`,`合规与礼节体检报告`],[`knowledge`,`中英口径与知乎草稿`]],at=`https://zhuanlan.zhihu.com/write`,ot=`发帖前请自行确认企业敏感信息脱敏与授权`,U=`export-preview`,st=`product-zhihu-draft`,ct=`product-full-delivery`,lt={live:`知乎实检`,cache:`知乎缓存`,seed:`知乎站内检索`,ai_inferred:`AI 语境推断`,custom:`自定义规则`};function ut(e,t){return(t&&/^https:\/\/(?:[\w-]+\.)*zhihu\.com\/[^\s<>"\\]*$/i.test(t)?t:_(e+` 出海 英文`)).replaceAll(`|`,`%7C`)}function dt(e){let t=e.sourceMode===`live`||e.sourceMode===`cache`||e.sourceMode===`custom`&&e.zhihuUrl&&!/^https:\/\/www\.zhihu\.com\/search\?/i.test(e.zhihuUrl),n=ut(e.term,e.zhihuUrl).replaceAll(`(`,`%28`).replaceAll(`)`,`%29`);return`[`+(t?`查看来源`:`站内检索`)+`](`+n+`)`}function ft(e,t){let n=e.productCopy,r=y(e),a=e=>e?.trim()?i(e):`—`;return[`# `+i(e.name),``,`- **Market** · `+i(M[e.market].label),`- **Channel** · `+i(e.channel),`- **Tone** · `+i(e.tone),...c(e,t.blockers),``,`**Brand** · `+a(n?.brand),``,`**Eyebrow** · `+a(n?.eyebrow),``,`## Headline`,a(n?.headline),``,`## Subheadline`,a(n?.subheadline),``,`## Key selling points`,...[0,1,2].flatMap(e=>{let t=n?.bullets[e],r=n?.bulletTraces?.[e],o=n?.userEditedFields?.includes(`bullet:`+e);return[e+1+`. `+a(t),!o&&r?.factSource?`   - 事实来源 · `+i([r.factLabel,r.factSource,r.factQuote].filter(Boolean).join(` · `)):`   - 事实来源 · `+(o?`此条已手改，请复核事实出处`:`暂无对应的事实来源记录`),!o&&r?.insightTerm?`   - 知乎转译 · `+i(r.insightTerm)+` → `+i(r.insightLocalized||t||``)+` · [知乎](<`+ut(r.insightTerm,r.zhihuUrl)+`>)`:`   - 知乎转译 · 暂无对应记录`]}),``,`## Technical specifications`,`| 规格 | 核验结果 | 事实来源 |`,`| --- | --- | --- |`,...[...r,...t.pendingFacts].map(e=>F(e.label,T(e),e.source)),...!r.length&&!t.pendingFacts.length?[F(`暂无规格记录`,`—`,`—`)]:[],``,`## CTA`,a(n?.cta),``,`## Disclaimer`,a(n?.disclaimer)].join(`
`)}function pt(e,t,n){let r=e.facts.filter(e=>e.kind===`conflict`&&e.selectedOption),a=e.productCopy,o=(a?.bulletTraces??[]).slice(0,3).flatMap((e,t)=>a?.bullets[t]&&!a.userEditedFields?.includes(`bullet:`+t)?[{trace:e,value:a.bullets[t]}]:[]),s=n.map(e=>{let t=o.find(({trace:t})=>t.insightTerm===e.term&&t.insightLocalized===e.localized);return`- 「`+i(e.term)+`」的直译是 “`+i(e.literal)+`”。本次启用的口径为 “`+i(e.localized)+`”。`+(e.reason?i(e.reason)+`。`:``)+(t?`当前成稿采用 “`+i(t.value)+`”。`:``)+` `+dt(e)}),c=[...[...t.adLaw,...t.cultural].filter(I),...t.blockers].slice(0,6),l=a?(a.userEditedFields??[]).map(e=>{let t=d(a,e);return`- `+i(e)+(t?` 调整为 “`+i(t)+`”。`:` 已清空。`)}):[];return[`# 从中文初稿到海外广告 · `+i(e.name)+` 的改稿记录`,``,`这次面向 `+i(M[e.market].label)+` 整理广告稿，投放渠道是 `+i(e.channel)+`。`,``,`## 先拍板事实，再写卖点`,...r.length?r.map(e=>`- `+i(e.label)+` · 本次拍板为「`+i(T(e))+`」，依据为「`+i(e.source)+`」。`):[`当前项目暂无冲突拍板记录。`],...t.pendingFacts.length?[`还有 `+t.pendingFacts.length+` 项事实待确认，交付文档保留了待确认标记。`]:[],``,`## 把工程术语转成读者能理解的英文`,...s.length?s:[`当前项目暂无启用的转译口径。`],``,`## 记录被拦下的说法与处理方式`,...c.length?c.map(e=>{let t=I(e);return`- 「`+i(e.title)+`」命中 “`+i(e.copyMatch||e.excerpt)+`”。`+i(e.reason)+`。`+(t?`本次选择「`+i(t.label)+`」`+(t.preview?`，改写建议为 “`+i(t.preview)+`”。`:`。`):`这项风险仍未解除。`)}):[`当前项目暂无已选改写或未解除的阻断项。`],...e.productGuardHistory?.length?[``,`### 成稿守门记录`,...e.productGuardHistory.slice(-5).map(e=>`- `+i(e.field)+` 命中 “`+i(e.excerpt)+`”。`+(e.replacement===void 0?`润色候选已被拦下。`:e.replacement?`已换成 “`+i(e.replacement)+`”。`:`已清空命中字段。`))]:[],...l.length?[``,`### 当前人工改稿`,...l]:[],...t.warnings.length?[``,`当前成稿终检仍有 `+t.warnings.length+` 条告警，原文和原因见体检报告。`]:[],``,ot+`。`].join(`
`)}function mt(e,t){let n=N(e.insights).filter(e=>e.enabled),r=e.zhihuFeedback?.draft?.trim()||pt(e,t,n);return{full:[`# 中英术语口径表 · `+i(e.name),``,`| 中文原词 | 常见踩坑直译 | 推荐英文表达 | 来源标注 | 知乎链接 |`,`| --- | --- | --- | --- | --- |`,...n.map(e=>F(e.term,e.literal,e.localized,lt[e.sourceMode??`seed`],dt(e))),...n.length?[]:[F(`暂无启用规则`,`—`,`—`,`—`,`—`)],``,`---`,``,`## 知乎出海避坑草稿`,``,r].join(`
`),draft:r}}function ht(e,t){let n=[[t.pendingFacts.length,`待确认`,`materials`,!1],[t.blockers.length,`未解除阻断`,`review`,!0],[t.warnings.length,`终检告警`,`content`,!0]];if(e.productCopy&&n.every(([e])=>!e))return`<p class="rounded-lg bg-secondary px-3 py-2 text-sm font-medium text-secondary-foreground">可安全交付 · 当前规则检查通过</p>`;let r=t=>[t,...t===`content`?[`review`]:[],`insights`,`materials`].find(t=>P.isStepUnlocked(e,t))??`materials`;return`<aside class="space-y-1 rounded-lg bg-muted px-3 py-2 text-sm">
    <p class="font-medium">可继续下载与复制，请在投放前复核</p>
    ${e.productCopy?``:`<p class="text-muted-foreground">文案尚未生成</p>`}
    ${n.filter(([e])=>e).map(([t,n,i,a])=>`
      <div class="flex flex-wrap items-center gap-x-2">
        <span class="${a?`text-destructive`:`text-muted-foreground`}">${t} 项${n}</span>
        <a class="font-medium text-primary hover:underline" data-export-fix href="#/workbench/${S(e.id)}/${r(i)}"
          aria-label="去处理${n}">去处理</a>
      </div>`).join(``)}
  </aside>`}function gt(e,t){let n=O.find(([t])=>t===e.posterTheme)?.[1]??O[0][1],r=j.find(([t])=>t===e.posterLayout)?.[1]??j[0][1],i=D.find(([t])=>t===e.posterRatio)?.[1]??`4:5 竖版`;return`
    <div class="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <figure class="min-w-0 rounded-lg border border-border bg-muted/50 p-3">
        <div id="export-poster-svg" data-poster-zoom title="点击放大查看" class="flex justify-center [&>svg]:h-auto [&>svg]:max-h-60 [&>svg]:max-w-full [&>svg]:w-auto">
          ${E(e,`export-poster`,t)}
        </div>
        <figcaption class="mt-2 text-center text-xs text-muted-foreground">${i} · ${n} · ${r} · 点击放大</figcaption>
      </figure>
      <div class="min-w-0 space-y-2">
        ${D.map(([e,t])=>{let[n,r]=Te(e);return`<div class="space-y-1 rounded-lg border border-border p-2.5">
            <p class="text-sm font-medium">${t} <span class="text-xs text-muted-foreground">${n}×${r}</span></p>
            <div class="flex flex-wrap gap-2">
              ${W(`png`,`2× 高清 PNG`,{ratio:e,aria:t+` 2× 高清 PNG`})}
              ${W(`svg`,`矢量 SVG`,{ratio:e,aria:t+` 矢量 SVG`})}
              ${W(`pdf`,`高清 PDF`,{ratio:e,aria:t+` 高清 PDF`})}
            </div>
          </div>`}).join(``)}
        <div class="space-y-1 rounded-lg border border-border p-2.5">
          <p class="text-sm font-medium">9:16 竖屏 Story/Reels <span class="text-xs text-muted-foreground">1080×1920</span></p>
          <div class="flex flex-wrap gap-2">
            ${W(`png`,`2× 高清 PNG`,{ratio:`story`,aria:`9:16 竖屏 Story 2× 高清 PNG`})}
            ${W(`svg`,`矢量 SVG`,{ratio:`story`,aria:`9:16 竖屏 Story 矢量 SVG`})}
            ${W(`pdf`,`高清 PDF`,{ratio:`story`,aria:`9:16 竖屏 Story 高清 PDF`})}
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          ${W(`all-png`,`一键下载全部 3 种画幅 PNG`,{primary:!0})}
          ${W(`zip-kit`,u(`download`,`size-3.5`)+` 导出全平台 ZIP 投放包`)}
        </div>
      </div>
    </div>`}function W(e,t,n={}){return`<button type="button" class="btn max-w-full whitespace-normal" data-variant="${n.primary?`primary`:`outline`}" data-size="sm"
    data-product-export-action="${e}"
    ${n.source?`data-source="${n.source}"`:``}
    ${n.file?`data-file="${n.file}"`:``}
    ${n.ratio?`data-ratio="${n.ratio}"`:``}
    ${n.aria?`aria-label="${n.aria}"`:``}>${t}</button>`}function _t(e){return`<pre id="${U}" tabindex="0" class="max-h-64 min-w-0 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-muted/50 p-3 text-xs">${S(e).replaceAll(`🔴 **`+te+`**`,`<span class="font-semibold text-destructive">🔴 **`+te+`**</span>`)}</pre>`}function vt(e,t=`primary`){let n=P.get(e),r=it.find(([e])=>e===t)?.[0]??`primary`,i=o(n),a=ft(n,i),s=ae(n,i),c=mt(n,i),l=r===`primary`?a:r===`compliance`?s:c.full,d=r===`posters`?n.productCopy?gt(n.productCopy,n):`<p class="rounded-lg bg-muted p-3 text-sm text-muted-foreground">进入文案与海报后可预览并下载海报。</p>`:`${r===`primary`?ht(n,i):``}
      ${r===`knowledge`?`
        <div class="space-y-2 rounded-lg border border-primary/25 bg-secondary/30 p-3 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-semibold text-secondary-foreground">回流知乎社区 · 匹配相关问题并生成实战复盘</span>
            <button type="button" id="zhihu-feedback-gen-btn" class="btn h-8 whitespace-nowrap" data-variant="secondary" data-size="sm"
              onclick="window.zbGenerateZhihuFeedback?.('${S(n.id)}')">${u(`sparkles`,`size-3.5`)} 匹配知乎问题 & AI 撰写复盘</button>
          </div>
          ${n.zhihuFeedback?.questions?.length?`
            <ul class="space-y-1 pt-1">
              ${n.zhihuFeedback.questions.map(e=>`<li><a href="${S(e.url)}" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline font-medium">${S(e.title)} ↗</a></li>`).join(``)}
            </ul>`:`<p class="text-muted-foreground">点击上方按钮，自动发现知乎最匹配的出海讨论问题，并基于本次拍板、避坑与海外压力测试记录生成可直接发布的复盘回答。</p>`}
        </div>`:``}
      ${_t(l)}
      <div class="flex flex-wrap gap-2">
        ${W(`copy`,r===`knowledge`?`复制全部`:`复制内容`,{source:U})}
        ${W(`text`,`下载 .md`,{source:U,file:r})}
        ${r===`knowledge`?`
          ${W(`copy`,`复制知乎草稿`,{source:st})}
          <a href="${at}" target="_blank" rel="noopener noreferrer" class="btn" data-variant="outline" data-size="sm">打开知乎创作页 ↗</a>
        `:``}
      </div>
      ${r===`knowledge`?`<p class="text-xs text-muted-foreground">${ot}</p>`:``}`;return H(`导出交付包 · `+n.name,`产品广告与海报 · `+M[n.market].label,`
    <div data-product-export="${S(n.id)}" class="min-w-0 space-y-3">
      <nav aria-label="交付内容" class="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1 sm:grid-cols-4">
        ${it.map(([e,t])=>`<button type="button" id="product-export-tab-${e}"
          aria-pressed="${r===e}" hx-get="/hx/modal/export/${S(n.id)}?tab=${e}" hx-target="#modal-root" hx-swap="innerHTML"
          class="min-h-9 cursor-pointer rounded-md px-2 py-1 text-xs font-medium transition-colors
          ${r===e?`bg-secondary text-secondary-foreground`:`text-muted-foreground hover:bg-card hover:text-foreground`}">${t}</button>`).join(``)}
      </nav>
      <div class="min-w-0 space-y-3">${d}</div>
      <div class="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
        ${n.productCopy?W(`zip-kit`,u(`download`,`size-3.5`)+` 一键打包全平台素材 (.zip)`):``}
        ${W(`text`,u(`download`,`size-3.5`)+` 下载完整交付文档 (.md)`,{source:ct,file:`delivery`})}
      </div>
      <pre id="${ct}" hidden>${S([a,s,c.full].join(`

---

`))}</pre>
      ${r===`knowledge`?`<pre id="${st}" hidden>${S(c.draft)}</pre>`:``}
    </div>`,`max-w-2xl`)}function yt(e){return`zhihu-`+(e.replace(/[^a-z0-9_-]/gi,`-`).slice(0,80)||`product`)}async function bt(e,t){let n=e.target.closest(`[data-product-export-action]`),r=n?.closest(`[data-product-export]`),i=r&&P.get(r.dataset.productExport??``);if(!n||!i||i.scenario!==`product`||i.id!==r?.dataset.productExport||n.disabled)return;let a=n.dataset.productExportAction,s=yt(i.id),c=n.dataset.source?document.getElementById(n.dataset.source)?.textContent??``:``;if(a===`copy`){try{await navigator.clipboard.writeText(c),t(`已复制`)}catch{t(`无法写入剪贴板，可选中预览文字或下载文档`)}return}if(a===`text`){let e=n.dataset.file?.replace(/[^a-z-]/g,``)||`delivery`;ce(s+`-`+e+`.md`,new Blob([c],{type:`text/markdown;charset=utf-8`})),t(`已发起文档下载`);return}let l=i.productCopy;if(a===`zip-kit`){if(!l)return;n.disabled=!0,n.setAttribute(`aria-busy`,`true`);try{let e=new TextEncoder,n=o(i),r=mt(i,n),a=[{name:`01-ad-copy.md`,data:e.encode(ft(i,n))},{name:`02-compliance-report.md`,data:e.encode(ae(i,n))},{name:`03-zhihu-feedback-draft.md`,data:e.encode(r.full)}];for(let t of[`portrait`,`square`,`landscape`,`story`]){let n=E({...l,posterRatio:t},`export-poster`,i);t===l.posterRatio&&a.push({name:`posters/poster-${t}.svg`,data:e.encode(await he(n))});let r=await we(n);a.push({name:`posters/poster-${t}-2x.png`,data:new Uint8Array(await r.arrayBuffer())})}let c=ue(a);ce(`${s}-campaign-kit.zip`,c),t(`已打包下载全平台 ZIP 投放包（4 画幅 2× PNG + SVG + 3 份文档）`)}catch{t(`ZIP 打包失败，请稍后重试`)}finally{n.disabled=!1,n.removeAttribute(`aria-busy`)}return}let u=n.dataset.ratio===`story`?[`story`,`9:16 竖屏 Story`]:void 0,d=D.find(([e])=>e===n.dataset.ratio)??u,f=a===`all-png`?D:d?[d]:[];if(!l||!f.length)return;let p=[...r.querySelectorAll(`[data-product-export-action="png"], [data-product-export-action="svg"], [data-product-export-action="pdf"], [data-product-export-action="all-png"], [data-product-export-action="zip-kit"]`)];p.forEach(e=>{e.disabled=!0}),n.setAttribute(`aria-busy`,`true`);let m=0;try{for(let[e]of f){let t=E({...l,posterRatio:e},`export-poster`,i),n=a===`svg`||a===`pdf`?a:`png`,r=n===`svg`?new Blob([await he(t)],{type:`image/svg+xml;charset=utf-8`}):n===`pdf`?await Ae(t,e):await we(t);ce(s+`-poster-`+e+`.`+n,r),m++}t(m>1?`已发起 3 张海报下载，请查看浏览器下载列表`:`已发起海报下载`)}catch{t(m?`已发起 `+m+` 张下载，其余可逐张重试`:`海报导出失败，请重试`)}finally{p.forEach(e=>{e.disabled=!1}),n.removeAttribute(`aria-busy`)}}var G=`class="btn h-8 whitespace-nowrap" data-variant="outline" data-size="sm"`,K=`hx-target="#main-view" hx-swap="innerHTML"`,xt=(e,t=!1)=>`<span ${t?`data-trace-badge`:``} class="zb-chip zb-chip-mono zb-tone-ok shrink-0" title="${S(e)}"><span>${S(e)}</span></span>`;function St(e,t=!1){let n=e.zhihuUrl&&/^https:\/\/(?:[a-z-]+\.)*zhihu\.com\//i.test(e.zhihuUrl)?e.zhihuUrl:``;return`<dl class="mt-2.5 grid gap-2 break-words @xl:grid-cols-3">
    <div class="zb-tone-neutral rounded-lg border border-border bg-card px-2.5 py-2"><dt class="zb-kicker text-[10px] text-muted-foreground">事实出处</dt><dd class="mt-1 text-foreground">${S([e.factLabel,e.factSource,e.factQuote].filter(Boolean).join(` · `)||`未关联 Step 1 已确认事实`)}</dd></div>
    <div class="rounded-lg border border-[color-mix(in_srgb,var(--primary)_28%,transparent)] bg-[var(--info-soft)] px-2.5 py-2"><dt class="zb-kicker text-[10px] text-[var(--info-ink)]">知乎转译</dt><dd class="mt-1 text-foreground">${e.insightTerm?`
      ${S(e.insightTerm)} · 直译「${S(e.insightLiteral??``)}」 → 本地化「${S(e.insightLocalized??``)}」
      ${n?`<a href="${S(n)}" target="_blank" rel="noopener noreferrer" class="font-semibold text-primary underline">查看知乎来源</a>`:``}
      `:`常规英文表达`}</dd></div>
    <div class="rounded-lg border border-[color-mix(in_srgb,var(--ok)_28%,transparent)] bg-[var(--ok-soft)] px-2.5 py-2"><dt class="zb-kicker text-[10px] text-[var(--ok-ink)]">合规守门状态</dt><dd class="mt-1 text-foreground" data-trace-status>${S(t?`卖点已手改，请查阅实时守门结果`:e.complianceTag??`实时核验词语与 Step 1 数值`)}</dd></div>
  </dl>`}function Ct(e){let t=g(e);return t.length?`<div class="zb-tone-danger space-y-2 rounded-xl border border-[color-mix(in_srgb,var(--danger)_40%,transparent)] bg-[var(--danger-soft)] px-3 py-2.5 text-xs" data-product-guard-alert>
    <p class="flex items-center gap-1.5 font-bold text-[var(--danger-ink)]">${u(`alert`,`size-3.5`)}实时风控守门 · ${t.length} 项告警</p>
    <ul class="space-y-2">${t.map(t=>`<li class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-card px-2.5 py-2">
        <div class="min-w-0 break-words"><p class="font-semibold text-[var(--danger-ink)]">${f(t.fieldKey)} · <mark class="zb-hit">${S(t.excerpt)}</mark></p><p class="mt-0.5 text-muted-foreground">${S(t.reason)}</p></div>
        <button type="button" ${G} hx-post="/hx/workbench/${e.id}/product/guard/fix?id=${encodeURIComponent(t.id)}" ${K}>一键换回安全表达</button></li>`).join(``)}</ul>
    <button type="button" ${G} hx-get="/hx/workbench/${e.id}/review" ${K}>返回 03 复查</button>
  </div>`:`<div class="zb-guide zb-tone-ok font-semibold">${u(`shield`,`mt-0.5 size-4`)}<span>✓ 实时风控守门：0 违禁词 · 参数与 Step 1 事实一致</span></div>`}function wt(e){let t=g(e).length,n=N(e.insights).filter(e=>e.enabled).filter(e=>e.sourceMode!==`custom`&&e.sourceMode!==`ai_inferred`).length,r=e.redteamReport?.overallScore,i=r===void 0?`#9db5d8`:r>=80?`#4ade80`:r>=60?`#fbbf24`:`#f87171`,a=(e,t)=>`<div class="min-w-0 rounded-xl bg-white/[0.07] px-3 py-2.5 ring-1 ring-white/10">
    <div class="zb-kicker zb-banner-muted text-[10px]">${e}</div>
    <div class="mt-1 flex min-w-0 items-baseline gap-1.5 text-white">${t}</div>
  </div>`;return`<div class="zb-banner px-4 py-3.5 sm:px-5" aria-label="生态遥测">
    <div class="grid grid-cols-1 gap-2 @lg:grid-cols-3">
      ${a(`守门状态`,`<span data-telemetry="ok" class="flex min-w-0 items-baseline gap-1.5"><span class="zb-live-dot self-center" style="--dot:#4ade80" aria-hidden="true"></span><span class="zb-num text-xl">0</span><span class="truncate text-[11px] font-semibold text-[#cfe1ff]">违禁词 · 参数一致</span></span>
        <span data-telemetry="alert" class="flex min-w-0 items-baseline gap-1.5"><span class="zb-live-dot self-center" style="--dot:#f87171" aria-hidden="true"></span><span class="zb-num text-xl text-[#fca5a5]">${t||`!`}</span><span class="truncate text-[11px] font-semibold text-[#cfe1ff]">处告警 · 见下方一键换回</span></span>`)}
      ${a(`Red-Team 评分`,r===void 0?`<span class="zb-num text-xl text-[#9db5d8]">—</span><span class="truncate text-[11px] font-semibold text-[#cfe1ff]">尚未压力测试</span>`:`<span class="zb-num text-xl" style="color:${i}">${r}</span><span class="text-[11px] font-semibold text-[#cfe1ff]">/100 可信度</span>`)}
      ${a(`知乎共识`,`<span class="zb-num text-xl">${n}</span><span class="truncate text-[11px] font-semibold text-[#cfe1ff]">条转译已注入文案</span>`)}
    </div>
  </div>`}function Tt(e,t){let n=t.overallScore,r=n>=80?`zb-tone-ok`:n>=60?`zb-tone-warn`:`zb-tone-danger`;return`
    <section id="product-redteam-panel" class="surface-card space-y-4 rounded-2xl p-4 sm:p-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex min-w-0 flex-1 basis-72 items-center gap-3.5">
          <div class="${r} grid size-14 shrink-0 place-items-center rounded-2xl bg-[var(--tone-soft)] ring-1 ring-[color-mix(in_srgb,var(--tone)_30%,transparent)]">
            <span class="zb-num text-[1.4rem] text-[var(--tone-ink)]">${n}</span>
          </div>
          <div class="min-w-0">
            <h3 class="text-sm font-bold text-foreground">海外受众 Red-Team 压力测试 · 可信度 ${n}/100</h3>
            <p class="mt-0.5 break-words text-xs text-muted-foreground">${S(t.summary)}</p>
          </div>
        </div>
        <span class="zb-chip ${t.mode===`heuristic`?`zb-tone-neutral`:`zb-tone-info`}">${u(`sparkles`,`size-3`)}${t.mode===`heuristic`?`规则预检`:`DeepSeek 三角色模拟`}</span>
      </div>
      <div class="zb-meter ${r}" aria-hidden="true"><span style="width:${Math.max(0,Math.min(100,n))}%;background:var(--tone)"></span></div>
      <div class="grid gap-3 @3xl:grid-cols-3">
        ${t.reviews.map(t=>{let n=t.riskLevel===`high`?`zb-tone-danger`:t.riskLevel===`medium`?`zb-tone-warn`:`zb-tone-ok`,r=t.riskLevel===`high`?`高风险`:t.riskLevel===`medium`?`待打磨`:`低风险`;return`<article class="${n} relative flex min-w-0 flex-col gap-2.5 overflow-hidden rounded-xl border border-border bg-card p-3.5 text-xs shadow-xs">
            <span aria-hidden="true" class="absolute inset-x-0 top-0 h-1 bg-[var(--tone)]"></span>
            <div class="flex items-start justify-between gap-2 pt-0.5">
              <div class="flex min-w-0 items-center gap-2">
                <span aria-hidden="true" class="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--navy)] text-[11px] font-bold text-white dark:bg-secondary dark:text-secondary-foreground">${S(t.persona.slice(0,1))}</span>
                <div class="min-w-0">
                  <p class="truncate text-[13px] font-bold text-foreground" title="${S(t.persona)}">${S(t.persona)}</p>
                  <p class="truncate text-[11px] text-muted-foreground">${S(t.roleTag)}</p>
                </div>
              </div>
              <span class="zb-chip shrink-0">${r}</span>
            </div>
            <span class="zb-chip zb-chip-mono zb-tone-info w-fit">${S(f(t.targetField))}</span>
            <p class="flex-1 break-words leading-relaxed text-muted-foreground"><span class="font-semibold text-foreground">挑刺：</span>${S(t.misreading)}</p>
            ${t.suggestedFix?`<div class="zb-diff-add break-words px-2.5 py-2 font-mono text-[11px] text-foreground">建议改写：${S(t.suggestedFix)}</div>`:``}
            <div class="flex flex-wrap items-center gap-2 pt-0.5">
              ${t.applied?`<span class="zb-chip zb-tone-ok">${u(`check`,`size-3`)}已采纳并刷新海报</span>`:`<button type="button" ${G} onclick="window.zbApplyRedTeamFix?.('${e.id}', '${S(t.id)}')">一键采纳改写</button>`}
              ${t.zhihuTopic?`<button type="button" class="btn h-8 whitespace-nowrap" data-variant="ghost" data-size="sm"
                onclick="window.zbQueueZhihuTopic?.('${e.id}', '${S(t.id)}')">带回知乎提问</button>`:``}
            </div>
          </article>`}).join(``)}
      </div>
    </section>`}function Et(e){let t=e.productCopy;if(!t)return`<p class="text-muted-foreground">请先生成英文广告文案</p>`;let n=`/hx/workbench/`+e.id+`/product`,r=t.syncedFingerprint!==Ie(e),i=new Set(t.userEditedFields),a=e.adLawFindings.find(n=>n.market===e.market&&n.injectDisclaimer&&n.selectedOption===`rewrite`&&t.disclaimer?.includes(n.injectDisclaimer)),o=`<button type="button" ${G} hx-post="${n}/sync?regenerate=1" hx-confirm="按最新规则重生成会覆盖已手改的字段。继续？" ${K}>同步上游并重生成</button>`,s=(e,n=oe[e],r=``)=>{let i=`name="${e}" data-product-field="${e}"`,a=S(t[e]??``);return`<label class="block min-w-0 space-y-1.5 text-sm font-semibold">
      <span class="flex flex-wrap items-center justify-between gap-1">${n}${r?xt(r):``}</span>
      ${e===`subheadline`?`<textarea class="textarea w-full resize-y text-sm" ${i} rows="3" maxlength="4800">${a}</textarea>`:`<input class="input h-9 w-full text-sm ${e===`headline`?`font-semibold`:``}" ${i} value="${a}" maxlength="${e===`disclaimer`?1500:400}">`}</label>`},c=C(e),l=c===`audit`?x(e):``,d=c===`audit`?`<div class="rounded-xl border border-[color-mix(in_srgb,var(--primary)_30%,transparent)] bg-[var(--info-soft)]/50 p-3 text-xs space-y-2" data-studio-mode="audit">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 font-semibold text-foreground">
            ${u(`shield`,`size-3.5 text-primary`)}
            <span>文案审核与修改模式</span>
            <span class="zb-chip zb-tone-info">已上传宣传推广文案</span>
          </div>
          <button type="button" class="btn h-7 whitespace-nowrap" data-variant="primary" data-size="xs"
            onclick="window.zbAiGenerateOrAuditProduct?.('${e.id}')">${u(`sparkles`,`size-3`)}AI 审核并修改原推广文案</button>
        </div>
        <details class="rounded-lg border border-border bg-card/90 px-2.5 py-1.5 text-muted-foreground">
          <summary class="cursor-pointer font-medium text-foreground">展开对照：您上传的原始宣传推广文案</summary>
          <pre class="mt-2 max-h-40 overflow-y-auto whitespace-pre-wrap break-words font-sans text-[11px] leading-relaxed">${S(l.slice(0,2500))}</pre>
        </details>
      </div>`:`<div class="rounded-xl border border-[color-mix(in_srgb,var(--ok)_35%,transparent)] bg-[var(--ok-soft)]/60 p-3 text-xs flex flex-wrap items-center justify-between gap-2" data-studio-mode="generate">
        <div class="min-w-0 flex-1">
          <p class="flex items-center gap-1.5 font-semibold text-foreground">${u(`sparkles`,`size-3.5 text-[var(--ok)]`)}<span>从零生成模式 · 未上传推广文案</span></p>
          <p class="mt-0.5 text-muted-foreground">系统将完全基于已核验的原始产品素材与知乎转译策略，为您从零撰写合规的海外宣传推广文案。</p>
        </div>
        <button type="button" class="btn h-7 whitespace-nowrap" data-variant="primary" data-size="xs"
          onclick="window.zbAiGenerateOrAuditProduct?.('${e.id}')">${u(`sparkles`,`size-3`)}AI 根据原始素材生成推广文案</button>
      </div>`;return`
    <section data-product-studio="${e.id}" class="min-w-0 space-y-4">
      ${wt(e)}
      <div class="surface-card min-w-0 space-y-4 rounded-2xl p-4 sm:p-5">
        <header class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-lg font-bold tracking-[-0.01em]">英文广告与海报文案</h2>
          <div class="flex flex-wrap gap-2">
            <button type="button" ${G} data-right-panel-toggle data-right-panel-open-only aria-controls="workspace-right-panel"
              aria-expanded="false">展开实时海报预览</button>
            <button type="button" id="product-redteam-btn" ${G}
              onclick="window.zbRunProductRedTeam?.('${e.id}')">${u(`shield`,`size-3.5`)}海外受众压力测试</button>
            <button type="button" class="btn zb-btn-glow h-8 whitespace-nowrap" data-variant="primary" data-size="sm"
              onclick="window.zbAiRewriteProduct?.('${e.id}')">${u(`sparkles`,`size-3.5`)}AI 一键润色</button>
          </div>
        </header>
        ${d}
        ${r?`<div class="zb-guide zb-tone-warn flex-wrap items-center justify-between">
          <span class="flex items-center gap-1.5 font-semibold">${u(`refresh`,`size-3.5`)}上游事实/转译/排查已更新</span>
          <div class="flex flex-wrap gap-2">
            <button type="button" ${G} hx-post="${n}/sync" ${K}>同步最新规则</button>
            ${i.size?o:``}
          </div></div>`:i.size?`<div class="flex justify-end">${o}</div>`:``}
        <form hx-post="${n}/save" ${K} class="space-y-4">
          <div class="grid gap-3 sm:grid-cols-2">${s(`brand`)}${s(`eyebrow`)}</div>
          ${s(`headline`)}${s(`subheadline`)}
          ${t.supplementalTraces?.length?`<details class="rounded-xl border border-border bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
            <summary class="cursor-pointer font-semibold text-foreground">副标题溯源</summary>
            ${t.supplementalTraces.map(e=>St(e,i.has(`subheadline`))).join(``)}</details>`:``}
          <fieldset class="space-y-3">
            <legend class="mb-2 flex items-center gap-2 text-sm font-semibold">卖点（Selling Points）<span class="zb-chip zb-tone-info">事实 → 知乎 → 合规 全链溯源</span></legend>
            ${Array.from({length:3},(e,n)=>{let r=t.bulletTraces?.[n]??{},a=i.has(`bullet:`+n),o=r.unitTag||r.conflictDecision;return`<div data-trace-group class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2.5 gap-y-1.5 text-xs">
                <span aria-hidden="true" class="mt-1 grid size-7 place-items-center rounded-lg bg-primary font-mono text-[12px] font-bold text-primary-foreground shadow-[0_4px_10px_rgba(5,109,232,0.28)]">${String(n+1).padStart(2,`0`)}</span>
                <div class="flex min-w-0 items-center gap-1.5">
                  <input class="input h-9 min-w-0 flex-1 text-sm" aria-label="卖点 ${n+1}" name="bullet${n}" data-product-field="bullet:${n}" value="${S(t.bullets[n]??``)}" maxlength="600">
                  ${o&&!a?xt(o.length>22?o.slice(0,21)+`…`:o,!0):``}
                </div>
                <details class="col-start-2 rounded-xl border border-border bg-muted/50 px-2.5 py-2 text-muted-foreground">
                  <summary class="flex cursor-pointer flex-wrap items-center gap-1.5 font-medium text-foreground">
                    <span class="zb-chip zb-tone-neutral max-w-full"><span>事实：${S(r.factLabel||`待补充`)}</span></span>
                    <span aria-hidden="true" class="text-muted-foreground">→</span>
                    <span class="zb-chip ${r.insightTerm?`zb-tone-info`:`zb-tone-neutral`} max-w-full"><span>知乎：${S(r.insightTerm||`常规表达`)}</span></span>
                    <span aria-hidden="true" class="text-muted-foreground">→</span>
                    <span class="zb-chip zb-tone-ok">合规：实时核验</span>
                  </summary>
                  ${St(r,a)}
                </details>
              </div>`}).join(``)}
          </fieldset>
          <div class="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            ${s(`disclaimer`,`免责脚注（Disclaimer）`,a?`FDA 排雷注入`:``)}
            ${s(`cta`,`行动按钮（CTA）`)}
          </div>
          <div class="flex flex-wrap items-start justify-end gap-2">
            <div class="min-w-0 flex-1 basis-52" data-product-guard aria-live="polite">${Ct(e)}</div>
            <button type="submit" class="btn h-9 self-end" data-variant="outline" data-size="sm">保存并重绘海报</button>
          </div>
        </form>
      </div>
      ${e.redteamReport?Tt(e,e.redteamReport):``}
    </section>`}var q=`hx-target="#main-view" hx-swap="innerHTML"`,Dt=`class="btn h-8 whitespace-nowrap" data-variant="outline" data-size="sm"`,Ot={live:`知乎实检`,cache:`本地缓存`,seed:`知乎站内检索`,ai_inferred:`AI 语境推断`,custom:`自定义术语`};function kt(){return`<button type="button" ${Dt} data-right-panel-toggle aria-controls="workspace-right-panel" aria-expanded="false">
    <span data-right-panel-label>展开预览</span>
  </button>`}function At(e,t,n,r,i){let a=t===`theme`,o=r.map(([n,r,o,s])=>`<button type="button" id="live-poster-${t}-${n}"
      class="btn h-8 bg-card aria-pressed:border-primary aria-pressed:bg-[var(--info-soft)] aria-pressed:font-semibold aria-pressed:text-[var(--info-ink)] aria-pressed:shadow-[0_0_0_2px_color-mix(in_srgb,var(--primary)_18%,transparent)] ${a?`min-w-0 gap-1 px-1 text-[11px]`:`px-2 text-xs`}"
      data-variant="outline" data-size="sm" aria-pressed="${i===n}" hx-post="${e}&${t}=${n}" ${q}>${o&&s?`<span aria-hidden="true" class="size-3 shrink-0 rounded-full border border-foreground/15" style="background:linear-gradient(135deg,${o} 50%,${s} 50%)"></span>`:``}${r}</button>`).join(``);return`<div class="${a?`space-y-1.5`:`flex flex-wrap items-center gap-1.5`}" role="group" aria-label="${n}">
    <span class="zb-kicker mr-1 block w-14 text-[10px] text-muted-foreground">${n}</span>
    ${a?`<div class="grid grid-cols-2 gap-1.5 min-[375px]:grid-cols-4">${o}</div>`:o}
  </div>`}function J(e,t,n){return`<section class="surface-card overflow-hidden rounded-xl">
    <h3 class="flex items-center gap-2 border-b border-border bg-[color-mix(in_srgb,var(--muted)_60%,var(--card))] px-3 py-2.5 text-sm font-bold"><span aria-hidden="true" class="h-3.5 w-1 rounded-full bg-primary"></span>${e}</h3>
    ${t.length?`<ul class="divide-y divide-border px-3">${t.map(e=>`<li class="space-y-1 py-2.5">${e}</li>`).join(``)}</ul>`:`<p class="px-3 py-2.5 text-muted-foreground">${n}</p>`}
  </section>`}function jt(e,t){let n=g({...e,productCopy:t});return J(`04 成稿守门与手改记录`,[`<p class="font-medium ${n.length?`text-destructive`:`text-secondary-foreground`}">实时守门 · ${n.length} 告警</p>`,...n.map(e=>`<p class="font-medium text-destructive">${f(e.fieldKey)} · ${S(e.excerpt)}</p>
      <p class="text-muted-foreground">${S(e.reason)}</p>`),...(e.productGuardHistory??[]).map(e=>`<p class="font-medium">${f(e.field)} · ${S(e.excerpt)}</p>
      <p class="text-muted-foreground">${e.replacement===void 0?`已拦截润色候选`:e.replacement?`已换为 ${S(e.replacement)}`:`已清空命中字段`}</p>`),...(t.userEditedFields??[]).map(e=>`<p class="font-medium">手改 · ${f(e)}</p>
      <p class="text-muted-foreground">${S(d(t,e)||`已清空`)}</p>`)],``)}function Mt(e,t,n){let r=(t,n,r)=>P.isStepUnlocked(e,t)?`<a data-right-panel-jump class="font-medium text-primary underline-offset-4 hover:underline"
      href="#/workbench/${S(e.id)}/${t}" hx-get="/hx/workbench/${S(e.id)}/${t}${r?`?tab=`+r:``}" ${q}>${n}</a>`:`<span class="text-muted-foreground">完成前序步骤后可处理</span>`,i=e.facts.filter(e=>e.kind===`conflict`&&e.selectedOption),a=N(e.insights).filter(e=>e.enabled),o=[...n.adLaw,...n.cultural];return`
    ${J(`01 事实拍板`,[...i.map(e=>`<p class="font-medium">${S(e.label)} · ${S(T(e))}</p>
        <p class="text-muted-foreground">${S(e.source)}</p>`),...n.pendingFacts.map(e=>`<p class="font-medium">${S(e.label)} · 待拍板</p>
        <p class="text-muted-foreground">${S(e.source)}</p>${r(`materials`,`去拍板`)}`)],`暂无待拍板事实或冲突记录`)}
    ${J(`02 知乎语境改写`,a.map(e=>{let t=e.zhihuUrl&&/^https:\/\/(?:[\w-]+\.)*zhihu\.com\//i.test(e.zhihuUrl)?e.zhihuUrl:_(e.term+` 出海 英文`),n=e.sourceMode??`seed`;return`<p class="font-medium">${S(e.term)}</p>
        <p>${S(e.literal)} → ${S(e.localized)}</p>
        <p class="text-muted-foreground">${S(e.reason)}</p>
        <span class="zb-chip zb-tone-info">${Ot[n]}</span>
        <a href="${S(t)}" target="_blank" rel="noopener noreferrer" class="ml-1 font-semibold text-primary hover:underline">${n===`live`||n===`cache`?`查看知乎依据`:`知乎相关检索`} ↗</a>`}),`暂无启用的知乎转译`)}
    ${J(`03 法规与礼节拦截`,[...o.flatMap(e=>{let t=I(e);return t?[`<p class="font-medium">${S(e.title)} · ${S(t.label)}</p>
          ${t.preview?`<p>${S(t.preview)}</p>`:``}
          <p class="text-muted-foreground">${S(e.location)} · ${S(e.reason)}</p>`]:[]}),...n.blockers.map(e=>`<p class="font-medium text-destructive">${S(e.title)} · 阻断未解除</p>
        <p class="text-muted-foreground">${S(e.location)} · ${S(e.reason)}</p>
        ${r(`review`,`去处理`,`dimension`in e?`customs`:`adlaw`)}`)],`暂无已选改写或未解除阻断项`)}
    <div data-live-guard-record>${jt(e,t)}</div>`}function Nt(e,t,n,r,i){let a=re(),o=a.arkPosterConfigured,s=t.aiPosterTemplate??`spotlight`,c=h.find(([e])=>e===s)?.[2]??``,l=t.aiPosterText??de(t),d=t.aiPosters?.[t.posterRatio],f=d?.template===s,p=D.find(([e])=>e===t.posterRatio)?.[1]??`当前画幅`,m=S(e.id),g=(e,t,n,r=``)=>`<label class="grid gap-0.5">
      <span class="text-[11px] text-muted-foreground">${t}</span>
      <input name="${e}" value="${S(n)}" placeholder="${S(r)}" maxlength="120" class="input h-8 w-full text-xs"
        onchange="window.zbSaveAiPosterText?.('${m}')">
    </label>`;return`<div id="ai-poster-panel" class="space-y-2.5">
    ${o?``:`<p class="zb-chip zb-tone-warn w-full justify-center">${a.checked?`后端未配置火山引擎 Key（ARK_API_KEY），暂不能生成`:`正在连接后端服务…`}</p>`}
    ${Ft(e,t,r,i)}
    <p class="text-[11px] font-semibold text-foreground">风格模板</p>
    <div class="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="海报风格模板">
      ${h.map(([e,t,r])=>`<button type="button" role="radio" aria-checked="${e===s}" title="${S(r)}"
        hx-post="${n}&template=${e}" ${q}
        class="min-h-8 cursor-pointer rounded-lg border border-border bg-card px-1.5 text-xs font-medium text-muted-foreground hover:text-foreground aria-checked:border-primary aria-checked:bg-[var(--info-soft)] aria-checked:font-semibold aria-checked:text-[var(--info-ink)]">${t}</button>`).join(``)}
    </div>
    <p class="text-[11px] text-muted-foreground">${S(c)}</p>
    <details class="rounded-lg border border-border px-2.5 py-2">
      <summary class="cursor-pointer font-semibold text-foreground">海报文字<span class="font-normal text-muted-foreground"> · 已按核验文案预填，模型会逐字绘制</span></summary>
      <div class="mt-2 grid gap-1.5">
        ${g(`ai-name`,`产品名`,l.name)}
        ${g(`ai-headline`,`主标题`,l.headline)}
        ${[0,1,2].map(e=>g(`ai-badge-${e}`,`参数 ${e+1}`,l.badges[e]??``,`数字 · 说明，如 20 m · Water-resistant`)).join(``)}
        ${g(`ai-cta`,`按钮文字`,l.cta)}
      </div>
    </details>
    <button type="button" id="ai-poster-run" class="btn zb-btn-glow h-9 w-full" data-variant="primary" ${o?``:`disabled`}
      onclick="window.zbGenerateAiPoster?.('${m}', '${r}', '${i}')">${u(`sparkles`,`size-4`)}${f?`重新生成`:`生成商业海报`}</button>
    <p class="text-center text-[11px] text-muted-foreground">${S(p)} · 约 20–40 秒 · Seedream 2048 px 级高清 · 文字由模型绘制</p>
    ${d&&d.texts.length?`<details class="rounded-lg bg-[color-mix(in_srgb,var(--muted)_55%,var(--card))] px-2.5 py-2" open>
      <summary class="cursor-pointer font-semibold text-foreground">${u(`check`,`mr-1 inline size-3.5 align-[-2px] text-primary`)}文字核对 · 模型按以下 ${d.texts.length} 段文字绘制</summary>
      <p class="mt-1 text-muted-foreground">放大海报逐条对照；有拼写错误或多出的文字、参数时，点「重新生成」或换个模板。</p>
      <ol class="mt-1.5 space-y-1">${d.texts.map((e,t)=>`<li class="flex gap-2"><span class="zb-num w-4 shrink-0 text-muted-foreground">${t+1}</span><span class="min-w-0 break-words font-medium text-foreground">${S(e)}</span></li>`).join(``)}</ol>
    </details>`:``}
  </div>`}function Pt(e,t,n,r,i,a){let o=S(e.id),s=!!t.productImageDataUrl,c=!s&&!!ke(t,e),l=s?`已上传`:c?`官方产品图`:`未设置`,u=`class="btn h-7 whitespace-nowrap px-2 text-xs" data-variant="outline" data-size="sm"`;return`<div class="flex flex-wrap items-center gap-1.5">
    <span class="text-xs font-semibold text-foreground">产品图</span>
    <span class="zb-chip ${s||c?`zb-tone-ok`:`zb-tone-warn`} mr-auto">${l}</span>
    <input id="product-image-file" type="file" accept="image/png,image/jpeg,image/webp" class="sr-only" tabindex="-1" aria-label="上传产品图文件"
      data-refresh-url="/hx/workbench/${o}/${i}?tab=${a}" onchange="window.zbUploadProductImage?.('${o}', this)">
    <button type="button" id="product-image-pick" ${u} onclick="document.getElementById('product-image-file')?.click()">${s?`更换产品图`:`上传产品图`}</button>
    ${s?`<button type="button" id="product-image-cutout" ${u} onclick="window.zbCutoutProductImage?.('${o}', '${i}', '${a}')">智能去背</button>`:``}
    ${s?`<button type="button" ${u} hx-post="${n}/image/clear${r}" hx-confirm="确认移除当前已上传的产品图吗？移除后海报将恢复为默认产品图或图标。" ${q}>移除产品图</button>`:``}
  </div>`}function Ft(e,t,n,r){let i=S(e.id),a=ke(t,e),o=t.productImageDataUrl?`已上传`:a?`官方产品图`:`未设置`;return`<div class="space-y-2 rounded-lg border border-border p-2.5">
    <div class="flex items-center gap-2.5">
      <span class="grid size-12 shrink-0 place-items-center overflow-hidden rounded-md bg-[color-mix(in_srgb,var(--muted)_70%,var(--card))] ring-1 ring-border">${a?`<img src="${S(a)}" alt="参考产品图" class="max-h-full max-w-full object-contain">`:u(`file`,`size-4 text-muted-foreground`)}</span>
      <div class="min-w-0 flex-1">
        <p class="font-semibold text-foreground">参考产品图 · ${o}</p>
        <p class="text-[11px] text-muted-foreground">${a?`模型会按这张图还原产品外观`:`没有产品图时外观由模型自由发挥，建议先上传或 AI 生成`}</p>
      </div>
      <button type="button" id="product-image-ai-gen" class="btn h-7 shrink-0 whitespace-nowrap px-2 text-xs" data-variant="outline" data-size="sm"
        aria-controls="hero-gen-panel" onclick="document.getElementById('hero-gen-panel')?.classList.toggle('hidden')">✦ AI 生成产品图</button>
    </div>
    <div id="hero-gen-panel" class="hidden space-y-2 border-t border-border pt-2">
      <p class="text-[11px] text-muted-foreground">按已核验规格棚拍生成产品图并自动去背，生成后会替换当前参考图。</p>
      <input id="hero-gen-prompt" type="text" class="input h-8 w-full text-xs" placeholder="可选：描述材质/颜色/角度（留空自动依据产品规格生成）" />
      <div class="flex flex-wrap items-center gap-1.5">
        <select id="hero-gen-model" class="select h-8 min-w-0 flex-1 text-xs" aria-label="选择生图模型">
          ${re().supportedImageModels.map(e=>`<option value="${S(e.id)}" ${ie().imageModel===e.id?`selected`:``}>${S(e.label)}</option>`).join(``)}
        </select>
        <button type="button" id="hero-gen-run" class="btn zb-btn-glow h-8 whitespace-nowrap" data-variant="primary" data-size="sm"
          onclick="window.zbGenerateHeroImage?.('${i}', '${n}', '${r}')">生成产品图</button>
      </div>
    </div>
  </div>`}function It(e,t,n){let r=t!==`content`||!e.productCopy,i=r?w(e,{preserveUserEdits:!0}):e.productCopy,a=o(e),s=S(e.id),c=`/hx/workbench/${s}/product`,l=`?step=${t}&tab=${n}`,d=c+`/poster`+l,f=D.find(([e])=>e===i.posterRatio)?.[1]??`4:5 竖版`,p=O.find(([e])=>e===i.posterTheme)?.[1]??``,m=j.find(([e])=>e===(i.posterLayout??`editorial`))?.[1]??``,g=i.aiPosters?.[i.posterRatio],_=De(i),v=i.posterSource??(g?`ai`:`vector`),y=e=>h.find(([t])=>t===e)?.[1]??e,b=i.aiPosterTemplate??`spotlight`,x=v===`ai`?_?_.template===b?``:`「${y(b)}」还没有生成 · 当前画面是「${y(_.template)}」· 点下方「生成商业海报」`:`${f}还没有 AI 海报 · 在下方选模板后生成`:``,ee=_?`AI · ${y(_.template)} · ${f}`:v===`ai`?`AI 海报待生成 · 当前为矢量预览 · ${f}`:`${m} · ${p} · ${f}`;return`
    <div class="zb-header flex shrink-0 items-center gap-2 px-3 py-2.5 sm:px-4">
      <div role="tablist" aria-label="实时预览" class="zb-seg-group grid min-w-0 flex-1 grid-cols-2">
        ${[[`poster`,`实时海报`],[`changes`,`改动留痕`]].map(([e,t])=>`<button type="button"
          id="live-tab-${e}" data-live-tab="${e}" role="tab" aria-controls="live-panel-${e}"
          aria-selected="${e===`poster`}" tabindex="${e===`poster`?0:-1}"
          class="zb-seg-tab min-h-8 w-full px-2 text-xs sm:text-sm">${t}</button>`).join(``)}
      </div>
      <button type="button" id="workspace-right-dismiss" data-right-panel-close
        class="btn xl:hidden" data-variant="ghost" data-size="icon-sm" aria-label="关闭实时预览">${u(`x`)}</button>
    </div>
    <div id="workspace-right-scroll" role="region" aria-label="海报与改动记录" tabindex="0" class="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <div id="live-panel-poster" role="tabpanel" aria-labelledby="live-tab-poster" class="space-y-3 p-3 sm:p-4">
        <div class="flex flex-wrap items-center gap-1.5 text-xs" aria-live="polite">
          <span class="zb-chip ${r?`zb-tone-info`:`zb-tone-ok`}"><span class="zb-live-dot" style="--dot:var(--tone)" aria-hidden="true"></span>${r?`草稿预览 · 随步骤实时更新`:`成稿模式`}</span>
          ${a.pendingFacts.length?`<span class="zb-chip zb-tone-warn">含 ${a.pendingFacts.length} 项待拍板</span>`:``}
          ${a.blockers.length?`<span class="zb-chip zb-tone-danger">含 ${a.blockers.length} 项阻断红线</span>`:``}
        </div>
        ${Pt(e,i,c,l,t,n)}
        <figure class="zb-pedestal">
          <div class="mb-2 flex items-center justify-between gap-2 px-0.5">
            <span class="zb-kicker min-w-0 truncate text-[10px] text-[#9cc6ff]">${S(ee)}</span>
            <button type="button" data-poster-zoom-open="live-poster-canvas" aria-label="放大查看海报" title="放大查看"
              class="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-white/12 px-2 text-[11px] font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/22 focus-visible:outline-2 focus-visible:outline-[#9cc6ff]">${u(`expand`,`size-3.5`)}放大</button>
          </div>
          <div class="zb-pedestal-frame relative">
            <div id="live-poster-canvas" data-poster-zoom class="grid w-full place-items-center [&>svg]:block [&>svg]:h-auto [&>svg]:w-full">
              ${E(i,`live-poster`,e)}
            </div>
            ${x?`<div class="pointer-events-none absolute inset-0 grid place-items-center bg-[#04102a]/45 p-4 backdrop-blur-[1px]" data-poster-notice>
              <span class="rounded-full bg-[#04102a]/80 px-3 py-1.5 text-center text-[11px] font-semibold text-white ring-1 ring-white/20">${S(x)}</span>
            </div>`:``}
          </div>
          <figcaption class="mt-2 text-center text-[11px] text-[#bcd3f5]">${_?`点击画面放大查看 · 图中文字由模型绘制，请在下方逐条核对`:`点击画面放大查看 · 点击标题、卖点或脚注可反查左侧出处`}</figcaption>
        </figure>
        <section class="surface-card space-y-3 rounded-xl p-3 text-xs" aria-label="海报设置">
          ${At(d,`ratio`,`画幅`,D,i.posterRatio)}
          <div class="zb-seg-group grid w-full grid-cols-2" role="group" aria-label="海报来源">
            ${[[`vector`,`矢量版式`],[`ai`,`AI 商业海报`]].map(([e,t])=>`<button type="button" aria-pressed="${v===e}"
              hx-post="${d}&source=${e}" ${q}
              class="zb-seg-tab min-h-8 w-full px-2 text-xs">${t}</button>`).join(``)}
          </div>
          ${v===`ai`?Nt(e,i,d,t,n):`${At(d,`theme`,`配色`,O,i.posterTheme)}
               ${At(d,`layout`,`版式`,j,i.posterLayout??`editorial`)}
               <p class="text-[11px] text-muted-foreground">矢量版式即点即改，文字与左侧核验文案实时同步，可点海报反查出处。</p>`}
        </section>
        <div class="grid grid-cols-3 gap-1.5">
          <button type="button" class="btn h-8 px-1.5" data-size="sm" onclick="window.zbDownloadPosterPng?.('${s}-poster.png', document.getElementById('live-poster-canvas')?.innerHTML || '')">${u(`download`,`size-3.5`)} 下载 PNG</button>
          <button type="button" class="btn h-8 bg-card px-1.5" data-variant="outline" data-size="sm" onclick="window.zbDownloadPosterSvg?.('${s}-poster.svg', document.getElementById('live-poster-canvas')?.innerHTML || '')">下载 SVG</button>
          <button type="button" class="btn h-8 bg-card px-1.5" data-variant="outline" data-size="sm" onclick="window.zbDownloadPosterPdf?.('${s}-poster.pdf', document.getElementById('live-poster-canvas')?.innerHTML || '', '${i.posterRatio}')">下载 PDF</button>
        </div>
      </div>
      <div id="live-panel-changes" role="tabpanel" aria-labelledby="live-tab-changes" hidden
        class="space-y-3 p-3 text-xs [overflow-wrap:anywhere] sm:p-4">
        ${Mt(e,i,a)}
      </div>
    </div>`}var Y=`.srt,.md,.txt,.csv,.docx,.pdf`,Lt=20971520,Rt=2e5;function zt(e){return{name:e.name,size:e.size>=1024?(e.size/1024).toFixed(1)+` KB`:e.size+` B`,type:e.name.includes(`.`)?e.name.split(`.`).at(-1).toUpperCase():`文件`,content:``,bytes:e.size}}function Bt(e){let t=e.type===`PDF`?`扫描件或离线模式无法直接读取 PDF，请粘贴文字补录`:`文档解析服务暂不可用，请粘贴 Word 正文补录`;return{...e,status:`unsupported`,note:t}}async function Vt(e,t){try{let n=new TextDecoder(`utf-8`,{fatal:!0}).decode(await e.arrayBuffer());if(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffd]/.test(n))throw Error(`binary`);if(!n.trim())return{...t,status:`unsupported`,note:`文件里没有读到文字，请粘贴补录`};let r=n.length>Rt?`已读取前 20 万字符，可补录剩余内容`:void 0;return{...t,content:n.slice(0,Rt),status:`parsed`,note:r}}catch{return{...t,status:`failed`,note:`文件无法以 UTF-8 读取，请另存为 UTF-8 或粘贴补录`}}}function Ht(e){return new Promise((t,n)=>{let r=new FileReader;r.onload=()=>t(String(r.result).split(`,`,2)[1]??``),r.onerror=()=>n(r.error),r.readAsDataURL(e)})}async function Ut(e,t=[]){let n=e.reduce((e,t)=>e+t.size,0)+t.reduce((e,t)=>e+(t.bytes??0),0);if(e.length+t.length>10||n>Lt)throw Error(`一次最多上传 10 份文件，总大小不能超过 20 MiB`);let r=e.map(zt),i=[];if(await Promise.all(e.map(async(e,t)=>{let n=r[t];if([`MD`,`TXT`,`CSV`,`SRT`].includes(n.type))r[t]=await Vt(e,n);else if([`PDF`,`DOCX`].includes(n.type))try{i.push({index:t,name:e.name,content_b64:await Ht(e)})}catch{r[t]={...n,status:`failed`,note:`无法读取文件，请重新选择或粘贴补录`}}else r[t]={...n,status:`unsupported`,note:`暂不支持此文件格式，请粘贴补录`}})),!i.length)return r;try{let e=await fetch(`/api/product/parse-files`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({files:i.map(({name:e,content_b64:t})=>({name:e,content_b64:t}))}),signal:AbortSignal.timeout(18e3)});if(!e.ok)throw Error(`parse service unavailable`);let t=await e.json();if(!t.ok||t.files?.length!==i.length)throw Error(`invalid parse response`);i.forEach(({index:e},n)=>{let i=t.files[n];r[e]={...r[e],status:i.status,note:i.note,content:i.status===`parsed`?i.content.slice(0,Rt):``}})}catch{for(let{index:e}of i)r[e]=Bt(r[e])}return r}var X=`hx-target="#main-view" hx-swap="innerHTML"`,Z=`class="btn" data-variant="outline" data-size="xs"`,Wt=/^\s*[-+]?\d/;function Gt(e,t,n,r){return`<div class="zb-stat ${e} min-w-0">
    <div class="truncate text-[11px] font-semibold leading-tight text-muted-foreground sm:text-xs">${t}</div>
    <div class="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
      <span class="zb-num text-[1.6rem] sm:text-[1.85rem]">${n}</span>
      <span class="whitespace-nowrap text-[11px] font-medium text-[var(--tone-ink)]">${r}</span>
    </div>
  </div>`}function Kt(e,t,n,r){let i=e.facts.filter(e=>Fe(e)&&e.status!==`confirmed`).length,a=e.sources.length-n,o=C(e),s=e.sources.filter(p).length,c=e.sources.length-s,l=[Gt(n?`zb-tone-warn`:`zb-tone-info`,`已解析资料`,`${a}/${e.sources.length}`,n?`${n} 份待补录`:`${c} 原始 · ${s} 文案`),Gt(t?`zb-tone-warn`:`zb-tone-ok`,`待拍板冲突`,String(t),t?`推荐项已标出`:`已全部拍板`),Gt(r?`zb-tone-danger`:`zb-tone-ok`,`已隔离未证实宣称`,String(r),r?`03 步拦截`:`未发现`)],d=o===`audit`?`<div class="zb-guide zb-tone-info" data-workflow-mode="audit">${u(`shield`,`mt-0.5 size-4`)}<span><strong>当前模式：文案审核与修改模式</strong>（已上传 ${s} 份宣传推广文案）· 系统将对照原始产品素材逐条审核冲突与违规词，并为您改写为合规海外文案。</span></div>`:`<div class="zb-guide zb-tone-ok" data-workflow-mode="generate">${u(`sparkles`,`mt-0.5 size-4`)}<span><strong>当前模式：无文案 · 从原始素材生成推广文案模式</strong> · 未检测到宣传推广文案，系统将完全依据已核验的原始产品素材，在后续步骤从零生成合规海外推广文案（也可随时补传推广文案切换为审核模式）。</span></div>`,f=`<span class="zb-guide zb-tone-ok">${u(`check`,`mt-0.5 size-4`)}<span><strong>资料已核验</strong>：点击底部「下一步」，进入知乎语境转译。</span></span>`;return t?f=`<span class="zb-guide zb-tone-warn">${u(`arrowRight`,`mt-0.5 size-4`)}<span><strong>先拍板 ${t} 处冲突</strong>：系统已按资料可信度标出「推荐」项，点选后右侧海报立即更新。</span></span>`:n?f=`<span class="zb-guide zb-tone-warn">${u(`arrowRight`,`mt-0.5 size-4`)}<span><strong>${n} 份资料读不出文字</strong>：展开「粘贴补录」贴入正文，系统会自动提取事实。</span></span>`:i&&(f=`<span class="zb-guide zb-tone-info">${u(`arrowRight`,`mt-0.5 size-4`)}<span><strong>还有 ${i} 条规格未核对</strong>：可逐条确认，也可在规格矩阵里一次确认全部。</span></span>`),`<div class="space-y-2.5">
    <div class="grid grid-cols-3 gap-2.5 sm:gap-3">${l.join(``)}</div>
    ${d}
    ${f}
  </div>`}function qt(e,t,n){let r=!!(t.status&&t.status!==`parsed`),i=`${e}/sources/${encodeURIComponent(t.id)}`;return`
    <div ${r?`data-source-unreadable="1"`:``} class="min-w-0 rounded-xl border ${r?`border-[color-mix(in_srgb,var(--warn)_45%,transparent)] bg-[var(--warn-soft)]`:n?`border-[color-mix(in_srgb,var(--primary)_35%,transparent)] bg-[var(--info-soft)]/35`:`border-border bg-card`} p-3">
      <div class="flex items-center gap-3">
        <span class="flex size-10 shrink-0 items-center justify-center rounded-lg font-mono text-[10px] font-bold ${r?`bg-[var(--warn)] text-white dark:text-[#2a1800]`:n?`bg-primary text-primary-foreground`:`bg-[var(--navy)] text-white dark:bg-secondary dark:text-secondary-foreground`}">${S(t.type)}</span>
        <div class="min-w-0 flex-1">
          <div class="break-words text-[13px] font-semibold leading-snug" title="${S(t.name)}">${S(t.name)}</div>
          <div class="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground"><span class="font-mono">${S(t.size)}</span>
            <span class="zb-chip ${r?`zb-tone-warn`:`zb-tone-ok`}">${r?`无法读出文字`:`已解析`}</span>
            ${t.category?`<span class="zb-chip zb-tone-neutral text-[10px]">${S(t.category)}</span>`:``}
            <span class="ml-auto flex items-center gap-0.5">
              <button type="button" hx-post="${i}/role" ${X}
                class="btn h-6 px-1.5 text-[11px] text-muted-foreground hover:text-foreground" data-variant="ghost" data-size="xs"
                title="${n?`移入原始产品素材区作为事实依据`:`移入宣传推广文案区作为待审初稿`}">
                ${n?`移至原始素材`:`移至推广文案`}
              </button>
              <button type="button" hx-post="${i}/delete" hx-confirm="确认移除素材文件「${S(t.name)}」吗？移除后相关提取事实与对账项会重新计算。" ${X}
                class="btn h-6 px-1.5 text-[11px] text-muted-foreground hover:text-destructive" data-variant="ghost" data-size="xs"
                aria-label="删除 ${S(t.name)}">
                ${u(`trash`,`size-3`)}移除
              </button>
            </span>
          </div>
        </div>
      </div>
      ${t.note&&!r?`<p class="mt-2 text-xs text-muted-foreground">${S(t.note)}</p>`:``}
      ${r?`
        <details class="mt-2 text-xs">
          <summary class="w-fit cursor-pointer rounded-lg border border-[color-mix(in_srgb,var(--warn)_45%,transparent)] bg-card px-2.5 py-1 font-semibold text-[var(--warn-ink)]">粘贴补录</summary>
          ${t.note?`<p class="mt-1.5 text-muted-foreground">${S(t.note)}</p>`:``}
          <form hx-post="${i}/paste" ${X} class="mt-2 space-y-2">
            <textarea class="textarea w-full bg-card" name="text" rows="4" maxlength="200000" required aria-label="补录 ${S(t.name)} 正文" placeholder="粘贴文件正文"></textarea>
            <button type="submit" ${Z}>保存补录</button>
          </form>
        </details>`:``}
    </div>`}function Jt(e,t){let n=encodeURIComponent(e);return t===`evidence`?`
      <details class="relative">
        <summary class="btn cursor-pointer list-none text-primary" data-variant="outline" data-size="xs">
          ${u(`upload`,`size-3.5`)} 上传原始素材 ▾
        </summary>
        <div class="absolute right-0 z-20 mt-1.5 w-56 rounded-xl border border-border bg-popover p-1.5 text-xs shadow-lg">
          <p class="px-2 py-1 text-[10px] font-semibold text-muted-foreground">选择素材用途（不限格式）</p>
          ${[[`📄`,`产品说明书 / 白皮书`,`产品说明书/白皮书`],[`📊`,`硬件规格 / 参数表`,`硬件规格表`],[`📝`,`研发说明 / 工程文档`,`研发说明/文档`],[`🛡️`,`合规认证 / 检测报告`,`认证/检测报告`]].map(([e,t,r])=>`
            <button type="button" class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-muted"
              onclick="this.closest('details')?.removeAttribute('open'); window.zbTriggerWorkbenchUpload?.('${n}','evidence','${Y}','${r}')">
              <span>${e}</span><span class="truncate">${t}</span>
            </button>`).join(``)}
          <div class="my-1 border-t border-border"></div>
          <button type="button" class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left font-semibold text-primary hover:bg-muted"
            onclick="this.closest('details')?.removeAttribute('open'); window.zbTriggerWorkbenchUpload?.('${n}','evidence','${Y}','原始产品素材')">
            <span>📁</span><span>其他 / 批量上传原始素材</span>
          </button>
          <p class="px-2 pt-1 text-[10px] text-muted-foreground">均支持 .pdf .docx .md .txt .csv</p>
        </div>
      </details>`:`
    <details class="relative">
      <summary class="btn cursor-pointer list-none text-primary" data-variant="outline" data-size="xs">
        ${u(`upload`,`size-3.5`)} 上传推广文案 ▾
      </summary>
      <div class="absolute right-0 z-20 mt-1.5 w-56 rounded-xl border border-border bg-popover p-1.5 text-xs shadow-lg">
        <p class="px-2 py-1 text-[10px] font-semibold text-muted-foreground">选择推广文案类型（不限格式）</p>
        ${[[`📣`,`主推广告 / 详情页文案`,`广告/详情页文案`],[`🎬`,`社媒 / 短视频推广稿`,`社媒推广文案`],[`📄`,`其他待审推广文案`,`待审宣传文案`]].map(([e,t,r])=>`
          <button type="button" class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-muted"
            onclick="this.closest('details')?.removeAttribute('open'); window.zbTriggerWorkbenchUpload?.('${n}','draft','${Y}','${r}')">
            <span>${e}</span><span class="truncate">${t}</span>
          </button>`).join(``)}
        <p class="px-2 pt-1 text-[10px] text-muted-foreground">均支持 .pdf .docx .md .txt .csv</p>
      </div>
    </details>`}function Yt(e,t,n=``){let r=`${e}/facts/${encodeURIComponent(t.id)}/decide`,i=!!t.selectedOption,a=t.options??[];return`
    <div ${i?``:`data-conflict-pending="1"`} class="surface-card rounded-2xl p-4 ${i?`zb-tone-ok`:`zb-tone-warn`}">
      <div class="mb-3 flex flex-wrap items-center gap-2">
        <span class="zb-chip">${u(i?`check`:`alert`,`size-3`)}<span>${i?`已拍板`:`待拍板`}</span></span>
        <h4 class="min-w-0 break-words text-sm font-bold">${S(t.label)}</h4>
        ${n&&i?`<form hx-post="${r}" ${X} class="ml-auto"><input type="hidden" name="optionId" value="restore-original">
          <button type="submit" ${Z}>撤回到待定</button></form>`:``}
      </div>
      ${n}
      <div class="flex flex-col items-stretch @lg:flex-row">
        ${a.map((e,n)=>{let i=t.selectedOption===e.id,a=Wt.test(e.label);return`${n?`<span class="zb-vs-disc relative z-10 self-center @lg:-mx-3 @max-lg:-my-3" aria-hidden="true">VS</span>`:``}<form hx-post="${r}" ${X} class="min-w-0 flex-1">
            <input type="hidden" name="optionId" value="${S(e.id)}">
            <button type="submit" aria-pressed="${i}" title="${S(e.value||e.label)}" class="zb-option h-full ${a?`@lg:px-4 @lg:py-3.5`:``}">
              <span aria-hidden="true" class="zb-radio"></span>
              <span class="min-w-0 flex-1 break-words">
                <span class="block ${a?`zb-num text-[1.35rem] text-foreground`:`text-sm font-semibold`}">${S(e.label)}</span>
                ${e.value&&e.value!==e.label&&e.label===`照实写计划中`?`<span class="mt-1 block text-xs">${S(e.value)}</span>`:``}
                <span class="mt-2 flex flex-wrap items-center gap-1.5">
                  ${e.recommended?`<span class="zb-chip zb-tone-ok">${u(`sparkles`,`size-3`)}推荐</span>`:``}
                  ${e.source&&e.value?`<span class="zb-chip zb-tone-neutral max-w-full">${u(`file`,`size-3`)}<span>${S(e.source)}</span></span>`:``}
                </span>
              </span>
            </button>
          </form>`}).join(``)}
      </div>
      <details class="mt-2.5 rounded-xl border border-dashed p-2.5 text-xs ${t.selectedOption===`custom`?`border-primary bg-[var(--info-soft)]`:`border-border`}">
        <summary class="cursor-pointer font-semibold text-muted-foreground">${t.selectedOption===`custom`?`已自填`:`自填`}<span class="font-normal"> · 以上都不准确时，写入你核实过的值</span></summary>
        ${t.selectedOption===`custom`&&t.customValue?`<p class="mt-1.5 break-words font-mono text-sm font-semibold text-foreground">${S(t.customValue)}</p>`:``}
        <form hx-post="${r}" ${X} class="mt-2 flex flex-wrap gap-2">
          <input type="hidden" name="optionId" value="custom">
          <input type="text" class="input h-8 min-w-0 max-w-56 flex-1" aria-label="自填 ${S(t.label)}" name="customValue" required maxlength="300" value="${S(t.customValue??``)}">
          <button type="submit" ${Z}>保存</button>
        </form>
      </details>
    </div>`}function Xt(e){let t=[...new Set(e)],n=e=>e.replace(/\.[a-z0-9]{2,5}$/i,``),r=t.map(e=>n(e).split(/(?<=[_\s-])/)),i=0;if(t.length>1)for(;r.every(e=>e.length>i+1&&e[i]===r[0][i]);)i++;return new Map(t.map((e,t)=>[e,r[t].slice(i).join(``).replace(/官方中文|官方/g,``).replace(/[_]+/g,` `).replace(/\s{2,}/g,` `).trim()||n(e)]))}var Zt=e=>e.value.length<=32&&!/[。！？；]/.test(e.value)&&e.label!==`素材要点`;function Qt(e,t,n){return`<button type="button" hx-post="${e}/toggle" ${X}
    class="mt-px flex size-[18px] shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors ${n?`border-[var(--ok)] bg-[var(--ok)] text-white dark:text-[#06210f]`:`border-[color-mix(in_srgb,var(--primary)_55%,transparent)] bg-card text-transparent hover:bg-[var(--info-soft)] hover:text-primary`}"
    title="${n?`已确认，点击撤销`:`确认这条事实`}" aria-pressed="${n}"
    aria-label="${n?`撤销确认`:`确认`} ${S(t.label)}">${u(`check`,`size-3`)}</button>`}function $t(e,t){return`<button type="button" hx-post="${e}/delete" hx-confirm="确认删除规格事实「${S(t.label)}」吗？删除后将不再进入后续文案与海报核验。" ${X}
    class="btn shrink-0 text-muted-foreground transition-opacity hover:text-destructive focus-visible:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:group-focus-within:opacity-100"
    data-variant="ghost" data-size="icon-xs" title="删除" aria-label="删除 ${S(t.label)}">${u(`trash`,`size-3.5`)}</button>`}function en(e,t){let n=(e.quote??``).replace(/^(?:[-*+•·⚫]|#{1,6})\s*/,``).trim(),r=e=>e.replace(/[\s:：*]+/g,``),i=!!n&&![r(e.value),r(e.label+e.value)].includes(r(n)),a=`${u(`file`,`size-3 shrink-0`)}<span class="truncate">${S(t)}</span>`;return i?`<details class="text-[11px] text-muted-foreground">
    <summary class="inline-flex max-w-full cursor-pointer list-none items-center gap-1 hover:text-foreground" title="查看原文 · ${S(e.source)}">${a}<span class="shrink-0 opacity-70">· 原文</span></summary>
    <p class="mt-1 whitespace-pre-wrap rounded-lg bg-muted/60 px-2.5 py-1.5 leading-relaxed">${S(n)}</p>
  </details>`:`<span class="inline-flex max-w-full items-center gap-1 text-[11px] text-muted-foreground" title="${S(e.source)}">${a}</span>`}function tn(e,t){let n=t.filter(e=>e.status===`confirmed`).length,r=Xt(t.map(e=>e.source)),i=r.size>1,a=t=>`${e}/facts/${encodeURIComponent(t.id)}`,o=t.filter(Zt),s=new Map;for(let e of t.filter(e=>!Zt(e))){let t=e.label===`素材要点`?`其他要点`:e.label;s.set(t,[...s.get(t)??[],e])}let c=s.get(`其他要点`);c&&(s.delete(`其他要点`),s.set(`其他要点`,c));let l=o.map(e=>{let t=e.status===`confirmed`;return`<li class="group grid grid-cols-[auto_minmax(5.5rem,34%)_minmax(0,1fr)_auto] items-start gap-x-2.5 px-1 py-2">
      ${Qt(a(e),e,t)}
      <span class="break-words pt-px text-xs text-muted-foreground">${S(e.label)}</span>
      <span class="min-w-0 break-words">
        <span class="block text-[13px] font-semibold leading-snug ${t?`text-foreground/80`:`text-foreground`}">${S(e.value)}</span>
        ${i?`<span class="mt-0.5 block">${en(e,r.get(e.source)??e.source)}</span>`:``}
      </span>
      ${$t(a(e),e)}
    </li>`}).join(``),d=[...s].map(([e,t])=>`
    <section class="break-inside-avoid pb-3">
      <h4 class="mb-0.5 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">${S(e)}${t.length>1?`<span class="zb-num text-[10px] opacity-70">${t.length}</span>`:``}</h4>
      <ul class="divide-y divide-border/60">
        ${t.map(e=>{let t=e.status===`confirmed`;return`<li class="group flex items-start gap-2.5 px-1 py-2">
            ${Qt(a(e),e,t)}
            <div class="min-w-0 flex-1 break-words">
              <p class="text-[13px] leading-relaxed ${t?`text-foreground/80`:`text-foreground`}">${S(e.value)}</p>
              ${i||e.quote?`<div class="mt-0.5">${en(e,r.get(e.source)??e.source)}</div>`:``}
            </div>
            ${$t(a(e),e)}
          </li>`}).join(``)}
      </ul>
    </section>`).join(``);return`
    <div class="surface-card rounded-2xl p-4">
      <div class="flex flex-wrap items-center justify-between gap-2 pb-1">
        <div class="flex flex-wrap items-center gap-2">
          <h3 class="text-sm font-bold">明确规格事实</h3>
          <span class="zb-chip ${n===t.length?`zb-tone-ok`:`zb-tone-info`}">已确认 <span class="zb-num">${n}/${t.length}</span></span>
        </div>
        <button type="button" hx-post="${e}/facts/confirm-all" ${X} ${Z} ${n===t.length?`disabled`:``}>一键全部确认</button>
      </div>
      <p class="pb-3 text-[11px] text-muted-foreground">${t.length?`点左侧圆圈逐条确认${i?`，点来源可查看原文`:``} · 已自动去重并过滤页眉、版本号、操作步骤${i?``:` · 来源：<span title="${S(t[0].source)}">${S([...r.values()][0])}</span>`}`:`上传原始产品素材或手动新增事实。`}</p>
      ${o.length?`<section class="pb-3">
        <h4 class="mb-0.5 text-xs font-semibold text-muted-foreground">关键参数</h4>
        <ul class="divide-y divide-border/60 rounded-xl bg-[color-mix(in_srgb,var(--muted)_45%,var(--card))] px-2 @xl:grid @xl:grid-cols-2 @xl:gap-x-6 @xl:divide-y-0 @xl:[&>li]:border-b @xl:[&>li]:border-border/60 @xl:[&>li:nth-last-child(-n+2)]:border-b-0">${l}</ul>
      </section>`:``}
      ${d?`<div class="gap-6 @2xl:columns-2">${d}</div>`:``}
      <form hx-post="${e}/facts/add" ${X} class="mt-3 grid gap-2 border-t border-border pt-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]">
        <input name="label" type="text" required placeholder="事实名称" aria-label="事实名称" class="input w-full text-sm">
        <input name="value" type="text" required placeholder="可核验的规格或说明" aria-label="规格或说明" class="input w-full text-sm">
        <button type="submit" class="btn" data-variant="outline" data-size="sm">${u(`plus`,`size-3.5`)}新增事实</button>
      </form>
    </div>`}function nn(e){let t=`/hx/workbench/`+encodeURIComponent(e.id),n=e.facts.filter(e=>e.kind===`conflict`),r=e.facts.filter(e=>e.kind===`unverified_claim`),i=n.filter(e=>!e.selectedOption).length,a=e.sources.filter(e=>e.status&&e.status!==`parsed`).length,o=e.sources.filter(e=>!p(e)),s=e.sources.filter(p),c=e.isDemo&&e.id===`dingtalk-a1`?n.find(e=>e.id===`a1-f-runtime`):void 0,l=s.find(e=>e.id===`a1-s3`),d=o.find(e=>e.id===`a1-s1`),f=l?.content?.match(/连续录音\s*(\d+)\s*小时/)?.[1],m=d?.content?.match(/录音时长[：:]\s*(\d+)\s*小时连续录音/)?.[1],h=c&&f&&m&&f!==m&&c.options?.some(e=>e.value?.includes(m+` hours of continuous recording`))?c:void 0,g=n.filter(e=>e!==h),_=h?`<div data-runtime-check class="grid grid-cols-2 gap-3 mb-3">
    <div class="rounded-xl border border-border p-3"><span class="text-xs text-muted-foreground">模拟推广初稿</span>
      <p class="font-semibold">连续录音 <strong class="text-xl text-destructive">${f}</strong> 小时</p>
      <p class="mt-1 break-all text-xs text-muted-foreground">${S(l.name)}</p></div>
    <div class="rounded-xl border border-border bg-muted/50 p-3"><span class="text-xs text-muted-foreground">硬件参数表</span>
      <p class="font-semibold">连续录音 <strong class="text-xl text-primary">${m}</strong> 小时</p>
      <p class="mt-1 break-all text-xs text-muted-foreground">${S(d.name)}</p></div>
    <p class="col-span-2 text-sm leading-relaxed">${h.selectedOption?S(h.value):`待机和连续录音是两项指标。选择下方口径，在矢量海报中核对英文。`}</p>
    <button type="button" class="btn col-span-2" data-variant="outline" data-release="product">试算录音时长与短剧免费集数 · 看投放海报</button>
  </div>`:``;return`
    ${h?`<section data-runtime-focus class="mb-4 min-w-0">${Yt(t,h,_)}</section>`:``}
    ${Kt(e,i,a,r.length)}
    <div class="mt-5 space-y-5">
      <div class="grid items-stretch gap-4 @2xl:grid-cols-2">
        <input
          id="wb-upload-input"
          type="file"
          class="sr-only"
          multiple
          accept="${Y}"
          data-upload-role="evidence"
          data-upload-category=""
          onchange="window.zbAppendProjectFiles?.('${encodeURIComponent(e.id)}', this)"
        />

        <!-- 区块 A：原始产品素材（事实底座） -->
        <div class="surface-card flex min-w-0 flex-col gap-2.5 rounded-2xl p-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-sm font-bold">原始素材 · <span class="zb-num">${o.length}</span> 份</h2>
            ${Jt(e.id,`evidence`)}
          </div>
          <p class="text-[11px] leading-relaxed text-muted-foreground">官方说明书、规格表、认证报告等（作为事实核验底座）</p>
          <div class="grid flex-1 content-start gap-2">
            ${o.length?o.map(e=>qt(t,e,!1)).join(``):`<p class="surface-card rounded-xl p-4 text-xs text-muted-foreground">点击右上角「上传原始素材」选择您本地的 PDF 说明书、CSV 规格表或工程文档。</p>`}
          </div>
          <details class="rounded-xl border border-dashed border-border bg-card/60 px-3 py-2 text-xs">
            <summary class="cursor-pointer font-medium text-muted-foreground hover:text-foreground">+ 直接粘贴原始产品资料</summary>
            <form hx-post="${t}/sources/paste-new" ${X} class="mt-2 space-y-2">
              <input type="hidden" name="role" value="evidence">
              <input type="text" name="title" placeholder="资料名称（如：产品参数表.md）" class="input h-8 w-full text-xs">
              <textarea name="text" rows="3" required placeholder="粘贴官方参数、研发笔记或检测数据…" class="textarea w-full text-xs"></textarea>
              <button type="submit" ${Z}>保存为原始素材</button>
            </form>
          </details>
        </div>

        <!-- 区块 B：宣传推广文案（可选 · 审核修改 vs 从零生成） -->
        <div class="flex min-w-0 flex-col gap-2.5 rounded-2xl border border-dashed border-[color-mix(in_srgb,var(--primary)_35%,transparent)] bg-[var(--info-soft)]/35 p-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-1.5">
              <h2 class="text-sm font-bold">宣传推广文案（可选）· <span class="zb-num">${s.length}</span> 份</h2>
            </div>
            ${Jt(e.id,`draft`)}
          </div>
          <p class="text-[11px] leading-relaxed text-muted-foreground">
            ${s.length?`已进入 <strong>审核修改模式</strong>：系统将对照原始素材审核以下推广文案并生成合规改写版；移除全部文案可切回「从零生成模式」。`:`当前处于 <strong>从零生成模式</strong>：未上传推广文案时，系统将根据原始素材为您从零生成海外推广文案；如已有初稿，可点击上传或直接粘贴。`}
          </p>
          ${s.length?`<div class="grid flex-1 content-start gap-2">${s.map(e=>qt(t,e,!0)).join(``)}</div>`:`<div class="flex-1 rounded-xl border border-border/70 bg-card/80 px-3 py-2.5 text-xs text-muted-foreground">
                <span class="zb-chip zb-tone-ok mb-1">${u(`sparkles`,`size-3`)}无需上传也可继续</span>
                <p class="leading-relaxed">留空时将由系统直接基于原始产品素材生成推广文案与海报。</p>
              </div>`}
          <details class="rounded-xl border border-dashed border-border bg-card/80 px-3 py-2 text-xs">
            <summary class="cursor-pointer font-medium text-primary">+ 直接粘贴待审宣传推广文案</summary>
            <form hx-post="${t}/sources/paste-new" ${X} class="mt-2 space-y-2">
              <input type="hidden" name="role" value="draft">
              <input type="text" name="title" placeholder="文案名称（如：北美投放推广初稿.txt）" class="input h-8 w-full text-xs">
              <textarea name="text" rows="3" required placeholder="粘贴待审核修改的宣传推广文案（支持中文或英文）…" class="textarea w-full text-xs"></textarea>
              <button type="submit" class="btn" data-variant="primary" data-size="xs">保存并进入审核修改模式</button>
            </form>
          </details>
        </div>
      </div>

      <section class="min-w-0 space-y-3">
        ${s.length?ee(e):``}
        <h2 class="text-base font-bold">核心事实与设定核验</h2>
        ${g.length?`<div class="space-y-3">
          <h3 class="flex items-center gap-2 text-xs font-semibold text-muted-foreground">冲突与计划项 <span class="zb-chip ${g.some(e=>!e.selectedOption)?`zb-tone-warn`:`zb-tone-ok`}">${g.filter(e=>!e.selectedOption).length} 项待定</span></h3>
          ${g.map(e=>Yt(t,e)).join(``)}
        </div>`:``}
        ${tn(t,e.facts.filter(Fe))}
        ${r.length?`<details class="zb-tone-danger rounded-2xl border border-[color-mix(in_srgb,var(--danger)_28%,transparent)] bg-[var(--danger-soft)] px-4 py-3 text-xs">
          <summary class="cursor-pointer break-words font-semibold text-[var(--danger-ink)]">${u(`shield`,`mr-1 inline size-3.5 align-[-2px]`)}已隔离的无依据营销宣称（${r.length} 项，将在 03 排查拦截）<span class="font-normal opacity-80"> · ${r.slice(0,2).map(e=>S(e.label.slice(0,48))).join(` · `)}</span></summary>
          <ul class="mt-2.5 grid gap-2 @xl:grid-cols-2">
            ${r.map(e=>`<li class="min-w-0 space-y-1 break-words rounded-xl bg-card px-3 py-2">
              <p class="font-semibold text-[var(--danger-ink)] line-through decoration-[color-mix(in_srgb,var(--danger)_50%,transparent)]">${S(e.label)}</p>
              <p class="text-muted-foreground">${S(e.source)} · ${S(e.why??``)}</p>
              ${e.quote&&e.quote!==e.label?`<p class="text-muted-foreground">${S(e.quote)}</p>`:``}
            </li>`).join(``)}
          </ul>
        </details>`:``}
      </section>
    </div>`}var rn=`hx-target="#main-view" hx-swap="innerHTML"`,an={live:`知乎实检`,cache:`本地缓存`,seed:`知乎检索`,ai_inferred:`AI 语境推断`,custom:`自定义术语`},on={live:`zb-tone-ok`,cache:`zb-tone-info`,seed:`zb-tone-info`,ai_inferred:`zb-tone-warn`,custom:`zb-tone-neutral`},sn=/\p{Script=Han}/u;function cn(e,t){if(!e.enabled)return{label:`已停用 · 不进入海报`,field:``,tone:`zb-tone-neutral`};if(xe(e))return{label:`措辞指引 · 不单独成卖点`,field:``,tone:`zb-tone-info`};let n=(t.bulletTraces??[]).findIndex(t=>t.insightTerm===e.term);return n>=0?{label:`海报卖点 ${n+1}`,field:`bullet:${n}`,tone:`zb-tone-ok`}:(t.supplementalTraces??[]).some(t=>t.insightTerm===e.term)?{label:`海报副标题`,field:`subheadline`,tone:`zb-tone-ok`}:sn.test(e.localized)||!/[a-z]/i.test(e.localized)?{label:`待补英文表达`,field:``,tone:`zb-tone-warn`}:{label:`排在前 3 条卖点之后`,field:``,tone:`zb-tone-neutral`}}function ln(e,t){if(t.sourceQuote)return{quote:t.sourceQuote,file:t.sourceFile??``};let n=Se(t.term)?.pattern,r=[t.term,t.factRef].filter(e=>!!(e&&e.length>=2));for(let t of[...e.sources.filter(p),...e.sources.filter(e=>!p(e))]){let e=(t.content??``).split(/\r?\n/).map(e=>e.trim()).find(e=>e&&(n?.test(e)||r.some(t=>e.toLowerCase().includes(t.toLowerCase()))));if(e)return{quote:e.replace(/^[#>*+\-•·\s\d.、)]+/,``).slice(0,140),file:t.name}}}function un(e,t){let n=e.sources.find(e=>e.name===t&&p(e)),r=t.replace(/\.[a-z0-9]{2,5}$/i,``).replace(/^【[^】]*】/,``).replace(/_/g,` `);return`${n?`<span class="zb-chip zb-tone-warn mr-1 text-[10px]">待审推广文案</span>`:``}<span title="${S(t)}">${S(r.length>30?r.slice(0,29)+`…`:r)}</span>`}function dn(e,t){let n=Se(t.term)?.pattern,r=(n?e.match(n)?.[0]:void 0)??(e.includes(t.term)?t.term:``);if(!r)return S(e);let i=e.indexOf(r);return S(e.slice(0,i))+`<mark class="zb-term-mark">${S(r)}</mark>`+S(e.slice(i+r.length))}function fn(e,t){let n=t.filter(e=>e.sourceMode!==`custom`),r=t.filter(e=>e.sourceMode===`live`||e.sourceMode===`cache`).length;return`<ol class="mt-4 grid grid-cols-2 gap-2 @2xl:grid-cols-[repeat(4,minmax(0,1fr))]" aria-label="知乎转译工作量">
    ${[[String(e.sentences),`句中文资料`,`已扫描`],[String(Math.max(e.riskTerms,n.length)),`处直译风险`,`识别`],[String(n.length),`个术语`,r?`知乎检索 · 命中 ${r} 条讨论`:`知乎检索 · 待实检`],[String(t.length),`条转译规则`,`保留`]].map(([e,t,n],r)=>`<li class="relative rounded-xl bg-white/10 px-3 py-2 ring-1 ring-white/12">
      <span class="block text-[10.5px] font-semibold text-[#9cc6ff]">${r+1} · ${n}</span>
      <span class="mt-0.5 flex items-baseline gap-1 text-white"><span class="zb-num text-xl">${e}</span><span class="text-xs font-semibold">${t}</span></span>
      ${r<3?`<span aria-hidden="true" class="absolute -right-2 top-1/2 z-10 hidden -translate-y-1/2 text-[#9cc6ff] @2xl:block">${u(`arrowRight`,`size-3.5`)}</span>`:``}
    </li>`).join(``)}
  </ol>
  ${e.directSpecs?`<p class="mt-2.5 text-[11.5px] text-[#cfe1ff]">${u(`check`,`mr-1 inline size-3.5 align-[-2px] text-[#86efac]`)}另有 <span class="zb-num">${e.directSpecs}</span> 条规格参数（型号、电压、温度等）可直接翻译，无需改写</p>`:``}`}function pn(e,t,n){let r=e.zhihuConsensusSummary;return`<div class="zb-banner px-5 py-5 sm:px-6">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0 flex-1 basis-72 space-y-2">
        <span class="zb-kicker zb-banner-muted inline-flex items-center gap-1.5"><span class="zb-live-dot" style="--dot:#4ade80" aria-hidden="true"></span>Zhihu Consensus · 02</span>
        <p class="text-lg font-extrabold tracking-[-0.02em] text-white sm:text-xl">知乎社区跨文化共识</p>
        <p class="zb-banner-muted max-w-2xl break-words text-[13px] leading-relaxed">${r?S(r):`把中文卖点里的「黑话」交给知乎出海实操回答校准：先看直译会踩什么坑，再换成海外用户真正买账的表达。`}</p>
      </div>
      <button type="button" id="zhihu-consensus-btn" class="zb-banner-btn shrink-0"
        onclick="window.zbRunZhihuConsensus?.('${S(e.id)}')">
        ${u(`sparkles`,`size-4`)} 知乎实时深析
      </button>
    </div>
    ${fn(t,n)}
  </div>`}function mn(e,t){let n=e.sourceMode??`seed`,r=n===`live`||n===`cache`,i=e.zhihuTitle||(r?e.zhihuCite:``);return e.zhihuExcerpt?`<div class="zb-ev-step is-evidence">
      <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>依据 · 知乎原帖</span></div>
      <blockquote class="text-[13px] leading-relaxed text-foreground">「${S(e.zhihuExcerpt)}」</blockquote>
      <a class="zb-ev-cite-row mt-1.5" href="${S(t)}" target="_blank" rel="noopener noreferrer">
        <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
        <span class="min-w-0 flex-1 truncate">${S(i||`查看知乎讨论`)}</span>
        ${u(`external`,`size-3.5 shrink-0 opacity-75`)}
      </a>
    </div>`:r&&i?`<div class="zb-ev-step is-evidence">
      <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>依据 · 知乎原帖</span></div>
      <a class="zb-ev-cite-row" href="${S(t)}" target="_blank" rel="noopener noreferrer">
        <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
        <span class="min-w-0 flex-1 truncate">${S(i)}</span>
        ${u(`external`,`size-3.5 shrink-0 opacity-75`)}
      </a>
    </div>`:`<div class="zb-ev-step is-evidence">
    <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>依据 · 知乎检索${n===`ai_inferred`?`（AI 语境推断）`:``}</span></div>
    <a class="zb-ev-cite-row" href="${S(t)}" target="_blank" rel="noopener noreferrer">
      <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
      <span class="min-w-0 flex-1 truncate">在知乎搜「${S(e.term)}」查看同行出海经验</span>
      ${u(`external`,`size-3.5 shrink-0 opacity-75`)}
    </a>
  </div>`}function hn(e,t,n,r){let i=t+`/`+encodeURIComponent(n.id),a=n.zhihuUrl&&/^https:\/\/(?:[\w-]+\.)*zhihu\.com\//i.test(n.zhihuUrl)?n.zhihuUrl:_(n.term+` 出海 英文`),o=n.sourceMode??`seed`,s=xe(n),c=n.misread??Se(n.term)?.misread,l=ln(e,n),d=cn(n,r);return`<article class="zb-ev-card zb-lift ${n.enabled?`zb-tone-info`:`zb-tone-neutral opacity-65`}" data-source-mode="${o}"
      data-rule-id="${S(n.id)}" data-poster-target="${d.field}">
    <div class="zb-ev-card-head">
      <div class="flex min-w-0 flex-wrap items-center gap-2">
        <h3 class="break-words text-base font-bold">${S(n.term)}</h3>
        <span class="zb-chip ${n.enabled?`zb-tone-ok`:`zb-tone-neutral`}">${n.enabled?u(`check`,`size-3`):``}${n.enabled?`已启用`:`已停用`}</span>
        ${s?`<span class="zb-chip zb-tone-warn">营销黑话</span>`:``}
        <span class="zb-chip ${on[o]}">${an[o]}</span>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <span class="zb-chip ${d.tone}" title="${d.field?`鼠标停在这张卡片上，右侧海报会高亮对应位置`:``}">${u(`arrowRight`,`size-3`)}<span>${d.label}</span></span>
        <button type="button" hx-post="${i}/toggle" ${rn} class="btn whitespace-nowrap" data-variant="outline" data-size="xs" data-rule-toggle>${n.enabled?`停用`:`启用`}</button>
        <button type="button" hx-post="${i}/delete" hx-confirm="确认删除知乎转译规则「${S(n.term)}」吗？删除后将不再注入广告文案与海报。" ${rn} class="btn text-muted-foreground hover:text-destructive" data-variant="ghost" data-size="icon-xs"
          aria-label="删除 ${S(n.term)}">${u(`trash`,`size-4`)}</button>
      </div>
    </div>
    <div class="zb-ev-flow">
      ${l?`<div class="zb-ev-step is-source">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">1</span><span>原句 · 中文原句</span></span>
          ${l.file?`<span class="inline-flex min-w-0 items-center gap-1 text-[11px] text-muted-foreground">${u(`file`,`size-3 shrink-0`)}${un(e,l.file)}</span>`:``}
        </div>
        <blockquote class="break-words text-[13.5px] font-medium leading-relaxed text-foreground">${dn(l.quote,n)}</blockquote>
      </div>`:``}

      <div class="zb-ev-step is-issue">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">2</span><span>问题 / 误读 · 踩坑直译</span></div>
        <p class="zb-ev-literal-strike">${S(n.literal||`—`)}</p>
        ${c?`<p class="mt-1.5 text-xs font-semibold leading-relaxed text-[var(--warn-ink)]">海外读者会读成：${S(c)}</p>`:``}
      </div>

      ${mn(n,a)}

      <div class="zb-ev-step is-fix">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">4</span><span>改法 · ${s?`推荐措辞`:`海外高转化表达`}</span></div>
        <p class="break-words text-[15px] font-bold leading-snug text-foreground">${S(n.localized)}</p>
        <p class="mt-1 text-xs leading-relaxed text-muted-foreground" title="${S(n.reason)}">${S(n.reason)}${!s&&n.factRef&&e.facts.some(e=>e.label===n.factRef)?` · 依据：`+S(n.factRef):``}</p>
      </div>
    </div>
  </article>`}function gn(e){let t=`/hx/workbench/`+S(e.id)+`/insights`,n=N(e.insights),r=n.filter(e=>e.enabled).length,i=ge(e),a=w(e,{preserveUserEdits:!0});return`
    <section class="space-y-4">
      ${pn(e,i,n)}
      <header class="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="text-base font-bold tracking-[-0.01em] whitespace-nowrap">知乎语境转译规则</h2>
          <span class="zb-chip ${r===n.length?`zb-tone-ok`:`zb-tone-info`}">已启用 <span class="zb-num">${r}/${n.length}</span></span>
        </div>
        <p class="text-xs text-muted-foreground">统一四段证据：原句 → 问题/误读 → 知乎依据 → 海外表达 · 悬停卡片可在右侧海报定位</p>
      </header>
      <div class="grid gap-3.5">
        ${n.map(n=>hn(e,t,n,a)).join(``)||`<p class="surface-card rounded-2xl p-5 text-sm text-muted-foreground">补充产品资料后可提取术语，也可以手动添加规则。</p>`}
      </div>
      <form class="surface-card space-y-3 rounded-2xl border-dashed p-4" hx-post="${t}/add" ${rn}>
        <h3 class="flex items-center gap-2 text-sm font-bold">${u(`plus`,`size-4 text-primary`)}新增自定义转译规则</h3>
        <div class="grid items-end gap-3 sm:grid-cols-[1fr_1.1fr_1.35fr_auto]">
          <label class="min-w-0 space-y-1 text-xs font-semibold">中文术语
            <input name="term" required maxlength="100" class="input h-8 w-full" placeholder="例如：高刷屏" />
          </label>
          <label class="min-w-0 space-y-1 text-xs font-semibold text-[var(--danger-ink)]">常见直译
            <input name="literal" maxlength="300" class="input h-8 w-full" placeholder="例如：High refresh rate screen" />
          </label>
          <label class="min-w-0 space-y-1 text-xs font-semibold text-[var(--ok-ink)]">本地化表达
            <input name="localized" required maxlength="400" class="input h-8 w-full" placeholder="例如：High-refresh display" />
          </label>
          <button class="btn zb-btn-glow whitespace-nowrap" data-variant="primary" data-size="sm" type="submit">添加规则</button>
        </div>
      </form>
    </section>`}var Q=`hx-target="#main-view" hx-swap="innerHTML"`;function _n(e){let t=b(e)?.base;if(!t?.findings.length)return``;let n=Object.keys(v).map(e=>[v[e],t.findings.filter(t=>t.kind===e).length]).filter(([,e])=>e).map(([e,t])=>`${e} ${t}`).join(` · `);return`<p class="zb-guide zb-tone-warn" data-reconcile-carry>${u(`layers`,`mt-0.5 size-4`)}<span>
    <strong>第 1 步已拦下初稿中 ${t.findings.length} 处问题</strong>（${S(n)}）。最终英文文案只采用官方核实过的事实，不会沿用这些说法；这里继续排查成稿的措辞与当地礼节。
    <a class="font-semibold underline underline-offset-2" hx-get="/hx/workbench/${S(e.id)}/materials" ${Q} href="#/workbench/${S(e.id)}/materials">回看对账明细</a>
  </span></p>`}function vn(e,n,r){let i=`/hx/workbench/`+S(e.id)+`/review/`+r+`/`+encodeURIComponent(n.id),a=`category`in n&&n.category===`numeric_guard`,o=n.severity===`blocker`&&!n.selectedOption,s=!!n.selectedOption,c=`clause`in n?n.clause:n.dimension,l=o?`zb-tone-danger`:s?`zb-tone-ok`:`zb-tone-warn`,d=a?`数值守门 · `+(s?`已应用`:`待处理`):o?`阻断发布`:s?`已应用`:`待处理`,f=t(e,n),p=n.zhihuCite?.trim()||(r===`adlaw`?`查看知乎合规检索`:`查看知乎礼节检索`),m=!!(n.zhihuUrl&&/zhihu\.com\/(question|p\/|answer|zvideo)|zhuanlan\.zhihu\.com/.test(n.zhihuUrl)&&!/\/search\?/.test(n.zhihuUrl));return`<article ${o?`data-finding-blocker="1"`:``} class="zb-ev-card ${l}">
    <div class="zb-ev-card-head">
      <div class="flex min-w-0 flex-wrap items-center gap-2">
        <span class="zb-chip"${o?` style="background:var(--danger);color:#fff"`:``}>${u(o?`alert`:s?`check`:`shield`,`size-3`)}<span>${d}</span></span>
        <span class="zb-chip zb-chip-mono zb-tone-neutral max-w-full" title="${S(c)}"><span>${S(c)}</span></span>
        <span class="min-w-0 truncate text-xs text-muted-foreground">${S(n.location)}</span>
      </div>
    </div>

    <div class="zb-ev-flow">
      <div class="zb-ev-step is-source">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">1</span><span>原句 · 命中原文</span></div>
        <p class="break-words text-[13.5px] leading-relaxed text-foreground"><mark class="zb-hit ${s?`zb-tone-ok`:l}">${S(n.excerpt)}</mark></p>
      </div>

      <div class="zb-ev-step is-issue ${o?``:`is-warn`}">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">2</span><span>问题 / 误读</span></div>
        <h3 class="break-words text-sm font-bold text-foreground">${S(n.title)}</h3>
        <p class="mt-1 break-words text-xs leading-relaxed text-muted-foreground">${S(n.reason)}</p>
      </div>

      <div class="zb-ev-step is-evidence">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>依据 · ${m?`知乎原帖`:`知乎检索`}</span></div>
        <a class="zb-ev-cite-row" href="${S(f)}" target="_blank" rel="noopener noreferrer" title="${S(p)}">
          <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
          <span class="min-w-0 flex-1 truncate">${S(p)}</span>
          ${u(`external`,`size-3.5 shrink-0 opacity-75`)}
        </a>
      </div>

      <div class="zb-ev-step is-fix">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">4</span><span>改法 · 选择合规处理方案（支持随时切换，海报实时更新）</span></div>
        <div class="mt-1.5 grid gap-2.5 @lg:grid-cols-2" role="group" aria-label="处理方案">
          ${n.options.map(e=>`<button type="button" aria-pressed="${n.selectedOption===e.id}" hx-post="${i}?option=${encodeURIComponent(e.id)}" ${Q}
              class="zb-option">
              <span aria-hidden="true" class="zb-radio"></span>
              <span class="min-w-0 break-words">
                <span class="block text-sm font-semibold text-foreground">${S(e.label)}</span>
                ${e.preview?`<span class="mt-1 block text-xs leading-relaxed text-muted-foreground">`+S(e.preview)+`</span>`:``}
              </span>
            </button>`).join(``)}
        </div>
      </div>
    </div>
  </article>`}function yn(e,t,n,r,i,a){let o=e.length+t.length,s=e=>e.filter(e=>!e.selectedOption).length,c=e=>o?(e/o*100).toFixed(2)+`%`:`0%`,l=[[`zb-tone-danger`,`未解除阻断项`,String(n),n?`必须先处理`:`红线已清零`],[`zb-tone-warn`,`广告法与数值待处理`,s(e)+`/`+e.length,`条款与数值`],[`zb-tone-warn`,`礼节风俗待处理`,s(t)+`/`+t.length,`五维礼节`],[`zb-tone-ok`,`已通过`,i+`/`+o,`已选定方案`]],d=`<p class="zb-guide zb-tone-ok">${u(`check`,`mt-0.5 size-4 shrink-0`)}<span><strong>红线已全部排除</strong>：点击底部「下一步」，生成英文文案与海报。</span></p>`;return n?d=`<p class="zb-guide zb-tone-danger">${u(`alert`,`mt-0.5 size-4 shrink-0`)}<span><strong>先解除 ${n} 项阻断</strong>：在红色卡片里点选一个处理方案，右侧海报会立刻换成安全表达。</span></p>`:r&&(d=`<p class="zb-guide zb-tone-warn">${u(`arrowRight`,`mt-0.5 size-4 shrink-0`)}<span><strong>还有 ${r} 项建议处理</strong>：不阻断发布，但处理后海外投放更稳；${a===`adlaw`?`也别忘了切到「当地礼节习俗排查」`:`可切回「当地广告法排查」复核`}。</span></p>`),`<div class="space-y-3">
    <div class="grid grid-cols-2 gap-2.5 @2xl:grid-cols-4">
      ${l.map(([e,t,n,r])=>`<div class="zb-stat ${e} min-w-0">
        <div class="truncate text-[11px] font-semibold leading-tight text-muted-foreground sm:text-xs">${t}</div>
        <div class="mt-1.5 flex flex-wrap items-baseline gap-x-1.5"><span class="zb-num text-[1.6rem]">${n}</span><span class="whitespace-nowrap text-[11px] font-medium text-[var(--tone-ink)]">${r}</span></div>
      </div>`).join(``)}
    </div>
    <div class="zb-meter" role="img" aria-label="风险雷达：阻断 ${n}，待处理 ${r}，已通过 ${i}">
      <span style="width:${c(n)};background:var(--danger)"></span>
      <span style="width:${c(r)};background:var(--warn)"></span>
      <span style="width:${c(i)};background:var(--ok)"></span>
    </div>
    ${d}
  </div>`}function bn(e,t){let{adLaw:n,cultural:r}=ye(e),i=e=>e.filter(e=>!e.selectedOption).length,a=[...n,...r],o=a.filter(e=>e.severity===`blocker`&&!e.selectedOption).length,s=i(a)-o,c=a.length-i(a),l=`/hx/workbench/`+S(e.id)+`/review`,d=t===`adlaw`?n:r,f=[[`adlaw`,`当地广告法排查`,n],[`customs`,`当地礼节习俗排查`,r]],p=e.market===`US`&&e.productCopy?[e.productCopy.subheadline,...e.productCopy.bullets].join(` `).match(/(?:\d+(?:\.\d+)?)\s*ft\b/i)?.[0]:void 0,m=C(e);return`
    <section class="space-y-4">
      ${m===`audit`?`<p class="zb-guide zb-tone-info">${u(`shield`,`mt-0.5 size-4`)}<span><strong>文案审核修改模式</strong>：正在审核您上传的宣传推广文案（对照原始产品素材与 ${S(be[e.market])}），点选方案即可直接改写违规项。</span></p>`:`<p class="zb-guide zb-tone-ok">${u(`sparkles`,`mt-0.5 size-4`)}<span><strong>从零生成模式 · 预检</strong>：当前未上传待审推广文案，系统正在对基于原始素材生成的海外文案执行合规与礼节预检。</span></p>`}
      ${m===`audit`?_n(e):``}
      ${yn(n,r,o,s,c,t)}
      <div class="flex flex-wrap items-center justify-between gap-2.5">
        <div role="group" aria-label="排查类别" class="zb-seg-group">
          ${f.map(([e,n,r])=>{let a=i(r);return`
            <button type="button" hx-get="${l}?tab=${e}" ${Q} aria-pressed="${t===e}"
              class="zb-seg-tab focus-visible:outline-2 focus-visible:outline-primary">
              ${n} (${r.length})${a?`<span aria-hidden="true" class="size-1.5 rounded-full bg-[var(--warn)]"></span>`:``}
            </button>`}).join(``)}
        </div>
        <div class="flex flex-wrap items-center gap-2.5">
          <span class="zb-chip zb-chip-mono zb-tone-neutral max-w-full" title="${S(be[e.market])}"><span>适用 · ${S(be[e.market])}</span></span>
          <button type="button" hx-post="${l}/rescan?tab=${t}" ${Q}
            class="btn whitespace-nowrap" data-variant="outline" data-size="sm">${u(`refresh`,`size-3.5`)}重新扫描当前内容</button>
        </div>
      </div>

      <div class="space-y-3">
        ${d.map(n=>vn(e,n,t)).join(``)||`<p class="surface-card flex items-center gap-2 rounded-2xl p-5 text-sm text-muted-foreground">${u(`check`,`size-4 text-[var(--ok)]`)}当前内容未命中此类排查规则。</p>`}
      </div>

      <ul aria-label="五维礼节状态" class="zb-header bottom-3 z-10 grid grid-cols-2 gap-1.5 rounded-2xl border border-border p-1.5 text-xs @2xl:grid-cols-5 lg:sticky">
        ${je.map(e=>{let t=r.filter(t=>t.dimension===e),n=i(t),a=e===`度量衡习惯`&&p?` · 美区已补 `+S(p):``;return`<li class="${n?`zb-tone-warn`:t.length||a?`zb-tone-ok`:`zb-tone-neutral`} flex min-w-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--tone-soft)] px-2 py-1.5 text-center font-medium text-foreground"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-[var(--tone)]"></span><span class="min-w-0 break-words">${e}<span class="text-[var(--tone-ink)]">${n?` · `+n+` 待处理`:t.length&&!a?` · 已处理`:``}${a}</span></span></li>`}).join(``)}
      </ul>
    </section>`}function xn(e){document.querySelector(`[data-product-studio]`)?.getAttribute(`data-product-studio`)===e&&R.ajax(`get`,`/hx/workbench/${e}/content`,{target:`#main-view`,swap:`innerHTML`})}function Sn(e){let t=e.target;if(!(t instanceof HTMLInputElement||t instanceof HTMLTextAreaElement))return;let r=se.find(e=>e===t.dataset.productField),i=t.closest(`[data-product-studio]`);if(!r||!i?.dataset.productStudio)return;let a=P.get(i.dataset.productStudio);if(a.scenario!==`product`||!a.productCopy)return;let o=n(a.productCopy,{[r]:t.value});P.updateProductCopy(a.id,o);let s=document.getElementById(`live-poster-canvas`);s&&(s.innerHTML=E(o,`live-poster`,a));let c=document.querySelector(`[data-live-guard-record]`);c&&(c.innerHTML=jt(a,o));let l=i.querySelector(`[data-product-guard]`);if(l){let e=Ct(a);l.dataset.rendered!==e&&(l.dataset.rendered=e,l.innerHTML=e,R.process(l))}let u=t.closest(`[data-trace-group]`);if(o.userEditedFields?.includes(r)){u?.querySelector(`[data-trace-badge]`)?.remove();let e=u?.querySelector(`[data-trace-status]`);e&&(e.textContent=`卖点已手改，请查阅实时守门结果`)}}var Cn=[`headline`,`subheadline`,`cta`],$=new WeakMap;async function wn(t,n,r){let i=P.get(t),a=n.files?.[0];if(i.id!==t||i.scenario!==`product`||!i.productCopy||!a)return;let o=i.productCopy.productImageDataUrl,s=Symbol();$.set(i,s),n.value=``;try{let c=await e(a);if($.get(i)!==s||!n.isConnected||i.productCopy.productImageDataUrl!==o)return;if(!P.setProductImage(t,c)){r(`浏览器存储空间不足，产品图未保存`);return}let l=n.dataset.refreshUrl;l&&R.ajax(`get`,l,{target:`#main-view`,swap:`innerHTML`}),r(`已保存产品图并重绘海报`)}catch(e){$.get(i)===s&&n.isConnected&&r(e instanceof Error&&/[\p{Script=Han}]/u.test(e.message)?e.message:`无法读取产品图，请检查文件格式`)}}async function Tn(e,t){let n=P.get(e);if(n.id!==e||n.scenario!==`product`||!n.productCopy)return;let i=n.productCopy,a=`已检查文案。连接实时 AI 引擎后可润色英文表达`;await L(`正在润色英文广告与海报文案…`,[`读取已核验产品事实`,`优化英文表达`,`重新执行实时风控守门`],async()=>{if(r())try{let t=n.market,r=await fe(`Polish only the headline, subheadline and CTA for ${M[t].label}. Tone: ${n.tone}. Preserve every verified fact, qualification and planned-vs-current distinction. Do not add claims or facts. Return JSON with keys headline, subheadline, cta.`,JSON.stringify({headline:i.headline,subheadline:i.subheadline,cta:i.cta}),400),o=JSON.parse(r?.match(/\{[\s\S]*\}/)?.[0]??`{}`);if(n.market!==t||n.productCopy!==i){a=`文案已更新，请重新发起润色`;return}let s=n.culturalFindings.filter(e=>e.market===t&&e.selectedOption),c={...i},l=[];for(let e of Cn){let t=o?.[e];if(typeof t!=`string`||!t.trim()||/\p{Script=Han}/u.test(t)||i.userEditedFields?.includes(e)||e===`subheadline`&&i.supplementalTraces?.length||e===`headline`&&s.some(e=>e.dimension===`符号数字色彩`)||e===`cta`&&s.some(e=>e.dimension===`幽默与语境`))continue;let r={...c,[e]:t.trim()},u=g({...n,productCopy:r}).find(t=>t.fieldKey===e);u?(l.push({field:e,excerpt:u.excerpt}),a=`守门器拦截了含高风险宣称或不一致参数的润色`):c[e]=r[e]}Cn.some(e=>c[e]!==i[e])&&(P.updateProductCopy(e,c),a.startsWith(`守门器`)||(a=`实时 AI 润色完成并已刷新海报`)),P.recordProductGuard(n,l)}catch{a=`AI 润色未完成，已重新检查文案`}}),xn(e),t(a)}async function En(e,t){let n=P.get(e);if(n.id!==e||n.scenario!==`product`)return;let i=C(n),a=x(n),o=n.market,s=y(n).filter(e=>!l(n,e)).map(e=>`- ${e.label}: ${e.value}（来源：${e.source}）`).slice(0,12).join(`
`),c=n.insights.filter(e=>e.enabled).map(e=>`- ${e.term} → ${e.localized}（${e.reason}）`).slice(0,8).join(`
`),u=i===`audit`?`已按原始素材与合规规则完成推广文案审核改写`:`已根据原始素材与知乎转译从零生成海外推广文案`;await L(i===`audit`?`正在对照原始素材审核并修改您的宣传推广文案…`:`正在根据原始产品素材从零生成海外宣传推广文案…`,i===`audit`?[`读取已核验原始素材事实`,`逐句比对用户上传的宣传推广文案与法规红线`,`输出合规改写版英文海报文案并执行风控守门`]:[`读取已核验原始素材事实与知乎语境策略`,`从零撰写高转化海外英文推广文案`,`执行实时风控守门并刷新实时海报`],async()=>{let t=w(n,{preserveUserEdits:!1});if(!r())P.updateProductCopy(e,t);else try{let r=i===`audit`?`You are a senior cross-border product copy compliance auditor for ${M[o].label} (${M[o].lawFramework}).
Review the user's promotional draft strictly against the Verified Ground-Truth Facts.
1. Remove or rewrite every exaggerated, unverified, or legally risky claim (e.g., false waterproof claims, superlatives like "#1/best", unverified medical diagnosis claims).
2. Preserve the core marketing intent of the draft while keeping EVERY number and boundary 100% faithful to the Verified Facts.
3. Tone: ${n.tone}. Output natural, idiomatic English (no Chinese characters) in strict JSON:
{"headline":"...","subheadline":"...","bullets":["...","...","..."],"cta":"...","disclaimer":"..."}`:`You are a senior cross-border hardware marketing copywriter for ${M[o].label} (${M[o].lawFramework}).
No promotional draft was provided. Generate a compelling, compliant overseas ad & poster copy FROM SCRATCH using ONLY the Verified Ground-Truth Facts and Zhihu Localization Insights below.
1. Never invent specs, numbers, certifications, or superlatives not in Verified Facts.
2. Include appropriate units for ${M[o].label} (e.g. ft/oz for US when relevant) and an accurate short disclaimer if boundaries exist.
3. Tone: ${n.tone}. Output natural, idiomatic English (no Chinese characters) in strict JSON:
{"headline":"...","subheadline":"...","bullets":["...","...","..."],"cta":"...","disclaimer":"..."}`,l=[`Product: ${n.name}`,`Verified Ground-Truth Facts:\n${s||`(No confirmed facts yet; keep copy conservative)`}`,c?`Zhihu Localization Rules:\n${c}`:``,i===`audit`?`User's Promotional Draft to Audit & Revise:\n${a.slice(0,3500)}`:``].filter(Boolean).join(`

`),d=await fe(r,l,700),f=JSON.parse(d?.match(/\{[\s\S]*\}/)?.[0]??`{}`),p={...t,bullets:[...t.bullets],userEditedFields:[]},m=[],h=e=>typeof e==`string`&&e.trim()&&!/\p{Script=Han}/u.test(e)?e.trim():``;for(let e of[`headline`,`subheadline`,`cta`,`disclaimer`]){let t=h(f[e]);if(!t)continue;let r={...p,[e]:t},i=g({...n,productCopy:r}).find(t=>t.fieldKey===e);i?m.push({field:e,excerpt:i.excerpt}):p[e]=t}Array.isArray(f.bullets)&&f.bullets.slice(0,3).forEach((e,t)=>{let r=h(e);if(!r)return;let i=[...p.bullets];i[t]=r;let a={...p,bullets:i},o=g({...n,productCopy:a}).find(e=>e.fieldKey===`bullet:${t}`);o?m.push({field:`bullet:${t}`,excerpt:o.excerpt}):p.bullets[t]=r}),P.updateProductCopy(e,p),m.length?(P.recordProductGuard(n,m),u=i===`audit`?`AI 审核修改完成（风控守门器额外拦截了高风险词）`:`AI 已按原始素材生成文案（风控守门器额外拦截了高风险词）`):u=i===`audit`?`AI 已对照原始素材完成推广文案审核与合规改写`:`AI 已基于原始素材从零生成海外推广文案并刷新海报`}catch{P.updateProductCopy(e,t),u=i===`audit`?`已由确定性规则引擎完成推广文案合规改写`:`已由确定性规则引擎依据原始素材生成推广文案`}}),xn(e),t(u)}async function Dn(e,t,n,r){let i=P.get(e);if(i.id!==e||i.scenario!==`product`)return;let a=document.getElementById(`hero-gen-prompt`),o=document.getElementById(`hero-gen-model`),s=a?.value.trim()||``,c=o?.value.trim()||``,l=i.facts.filter(e=>e.kind!==`unverified_claim`&&e.value).map(e=>`${e.label}: ${e.value}`).slice(0,8),u=`产品主视觉生成失败，请确认后端已配置模型 Key`,d=!1;await L(`正在生成产品透明主视觉…`,[`读取已核验材质与规格`,`调用文生图模型棚拍渲染`,`自动去除棚拍背景并合成产品海报`],async()=>{let t=await me({projectId:i.id,productName:i.name,facts:l,customPrompt:s,imageModel:c});t.ok&&t.dataUrl?P.setProductImage(e,t.dataUrl)?(d=!0,u=t.mode===`cache`?`已命中缓存并合成透明主视觉`:`AI 透明主视觉已生成并合成海报`):u=`生成成功，但浏览器本地空间不足（已保留在后端资产目录）`:u=t.detail||u}),d&&R.ajax(`get`,`/hx/workbench/${e}/${t}?tab=${n}`,{target:`#main-view`,swap:`innerHTML`}),r(u)}async function On(e,t,n,r){let i=P.get(e),a=i.productCopy?.productImageDataUrl;if(i.id!==e||i.scenario!==`product`||!a)return;let o=`智能去背失败，请确认图片为清晰白底/纯色背景`,s=!1;await L(`正在执行棚拍产品图智能去背…`,[`分析边缘背景色`,`剥离纯色背景并抗锯齿羽化`,`重绘实时海报`],async()=>{let t=await Me(a);t.ok&&t.dataUrl?(s=P.setProductImage(e,t.dataUrl),o=s?`已完成自动去背并刷新海报`:`去背成功，但浏览器存储空间不足`):t.detail&&(o=t.detail)}),s&&R.ajax(`get`,`/hx/workbench/${e}/${t}?tab=${n}`,{target:`#main-view`,swap:`innerHTML`}),r(o)}async function kn(e,t){let n=P.get(e);if(n.id!==e||n.scenario!==`product`)return;let r=N(n.insights);if(!r.length){t(`请先在 01 资料与设定中提取或添加术语`);return}let i=`知乎社区共识深析失败，已保留当前规则`;await L(`正在结合知乎讨论提炼跨文化共识…`,[`检索知乎相关工程与出海讨论`,`提炼目标市场语境共识`,`校准每条术语的本地化表达`],async()=>{let t=await Pe({projectId:n.id,productName:n.name,market:n.market,terms:r.map(e=>({id:e.id,term:e.term,literal:e.literal,localized:e.localized,reason:e.reason}))});if(t.ok&&Array.isArray(t.items)){n.zhihuConsensusSummary=t.consensusSummary||n.zhihuConsensusSummary;let a=new Map(t.items.map(e=>[e.id,e]));n.insights=r.map(e=>{let t=a.get(e.id);return t?{...e,localized:t.localized||e.localized,reason:t.reason||e.reason,zhihuCite:t.zhihuCite||e.zhihuCite,zhihuUrl:t.zhihuUrl||e.zhihuUrl,sourceMode:t.sourceMode||e.sourceMode,zhihuTitle:Ee(t.zhihuTitle)||e.zhihuTitle,zhihuExcerpt:Ee(t.zhihuExcerpt)||e.zhihuExcerpt}:e}),P.save(e),i=t.mode===`live`?`已完成知乎语境深析并更新转译口径`:t.mode===`cache`?`已命中知乎语境共识缓存并更新口径`:`已刷新知乎社区检索线索`}else t.detail&&(i=t.detail)}),R.ajax(`get`,`/hx/workbench/${e}/insights`,{target:`#main-view`,swap:`innerHTML`}),t(i)}async function An(e,t){let n=P.get(e);if(n.id!==e||n.scenario!==`product`||!n.productCopy)return;let r=n.facts.filter(e=>e.kind!==`unverified_claim`&&e.value).map(e=>`${e.label}: ${T(e)}`),i=`海外受众压力测试未完成`;await L(`正在启动海外受众 Red-Team 压力测试…`,[`召集 Kickstarter 极客 / 当地广告法审核员 / 原生消费者`,`比对已核验工程事实与英文成稿`,`定位隐性误解并生成合规改写建议`],async()=>{let t=await a({projectId:n.id,productName:n.name,market:n.market,tone:n.tone,copy:n.productCopy,facts:r});t.ok&&Array.isArray(t.reviews)&&t.reviews.length?(n.redteamReport={mode:t.mode||`live`,overallScore:t.overallScore??84,summary:t.summary||`已完成三角色海外受众挑刺评审。`,reviews:t.reviews},P.save(e),i=t.mode===`heuristic`?`已完成规则预检（后端配置模型 Key 后启用三角色深度挑刺）`:`海外受众压力测试完成 · 综合可信度 ${n.redteamReport.overallScore}/100`):t.detail&&(i=t.detail)}),R.ajax(`get`,`/hx/workbench/${e}/content`,{target:`#main-view`,swap:`innerHTML`}),t(i)}function jn(e,t,r){let i=P.get(e);if(i.id!==e||!i.productCopy||!i.redteamReport)return;let a=i.redteamReport.reviews.find(e=>e.id===t);if(!a||!a.suggestedFix.trim())return;let o=n(i.productCopy,{[a.targetField]:a.suggestedFix.trim()}),s=g({...i,productCopy:o}).find(e=>e.fieldKey===a.targetField);s?(P.recordProductGuard(i,[{field:a.targetField,excerpt:s.excerpt}]),r(`实时守门拦截了该候选建议（含高风险词或参数不一致）`),R.ajax(`get`,`/hx/workbench/${e}/content`,{target:`#main-view`,swap:`innerHTML`})):(P.updateProductCopy(e,o),a.applied=!0,P.save(e),R.ajax(`get`,`/hx/workbench/${e}/content`,{target:`#main-view`,swap:`innerHTML`}),r(`已采纳「${a.persona}」的改写建议并实时刷新海报`))}function Mn(e,t,n){let r=P.get(e);if(r.id!==e||!r.redteamReport)return;let i=r.redteamReport.reviews.find(e=>e.id===t);if(!i?.zhihuTopic)return;let a=new Set(r.zhihuFeedbackTopics??[]);a.add(`${i.persona} 指出：${i.misreading}（话题：${i.zhihuTopic}）`),r.zhihuFeedbackTopics=Array.from(a),P.save(e),n(`已将该海外误解点加入「回流知乎复盘素材」`)}async function Nn(e,t){let n=P.get(e);if(n.id!==e||n.scenario!==`product`)return;let r=o(n),i=n.facts.filter(e=>e.kind===`conflict`&&e.selectedOption).map(e=>`${e.label}：拍板为「${T(e)}」（来源：${e.source}）`),a=N(n.insights).filter(e=>e.enabled).map(e=>`「${e.term}」直译 "${e.literal}" → 改写 "${e.localized}"（${e.reason}）`),s=[...r.adLaw,...r.cultural].flatMap(e=>{let t=I(e);return t?[`${e.title}：采用「${t.label}」${t.preview?`（${t.preview}）`:``}`]:[]}).slice(0,8),c=[...n.zhihuFeedbackTopics??[],...(n.redteamReport?.reviews??[]).map(e=>`${e.persona}：${e.misreading}`)].slice(0,6),l=`生成知乎复盘失败`;await L(`正在匹配知乎相关热议问题并生成实战复盘…`,[`检索知乎最匹配出海讨论问题`,`汇总本次事实拍板与海外受众挑刺记录`,`生成可直接发布的知乎高赞体复盘草稿`],async()=>{let t=await Ne({projectId:n.id,productName:n.name,market:n.market,decisions:i,insights:a,complianceFixes:s,redteamFindings:c});t.ok&&t.draft?(n.zhihuFeedback={mode:t.mode||`live`,questions:t.questions||[],draft:t.draft},P.save(e),l=t.mode===`live`?`已匹配知乎相关问题并生成 AI 深度复盘草稿`:`已生成知乎实战复盘草稿并匹配知乎讨论入口`):t.detail&&(l=t.detail)}),R.ajax(`get`,`/hx/modal/export/${e}?tab=knowledge`,{target:`#modal-root`,swap:`innerHTML`}),t(l)}var Pn={portrait:`4:5 竖版`,square:`1:1 方图`,landscape:`16:9 横版`,story:`9:16 竖屏`};function Fn(e){let t=document.getElementById(`ai-poster-panel`),n=P.get(e);if(!t||n.scenario!==`product`||!n.productCopy)return;let r=e=>t.querySelector(`[name="${e}"]`)?.value.trim()??``,i={name:r(`ai-name`),headline:r(`ai-headline`),badges:[r(`ai-badge-0`),r(`ai-badge-1`),r(`ai-badge-2`)].filter(Boolean),cta:r(`ai-cta`)};P.updateProductCopy(e,{aiPosterText:i})}async function In(e,t,n,r){let i=P.get(e);if(i.scenario!==`product`)return;document.getElementById(`ai-poster-panel`)&&Fn(e);let a=i.productCopy??w(i,{preserveUserEdits:!0}),o=a.aiPosterText??de(a);if(!o.name.trim()){r(`请先填写海报上的产品名`);return}let s=a.aiPosterTemplate??`spotlight`,c=h.find(([e])=>e===s)?.[1]??s,l=a.posterRatio,u=ke(a,i),d=a.aiPosters?.[l]?.template===s,f=`AI 海报生成失败，请稍后重试`,p=!1;await L(`正在生成「${c}」商业海报…`,[u?`读取产品参考图与已核验文案`:`读取已核验文案（未找到产品图，将按描述生成）`,`调用火山引擎 Seedream 渲染主视觉与排版`,`保存高清海报并更新预览`],async()=>{try{let t=await fetch(`/api/product/ai-poster`,{method:`POST`,headers:{"Content-Type":`application/json`},signal:AbortSignal.timeout(3e5),body:JSON.stringify({projectId:i.id,template:s,ratio:l,subject:Oe(a,i),productName:o.name,headline:o.headline,badges:o.badges.slice(0,3),cta:o.cta,disclaimer:a.disclaimer??``,referenceImages:u?[u]:[],regenerate:d})}),n=await t.json().catch(()=>({}));if(!t.ok||!n.ok||!n.assetUrl){let e=n.detail;f=typeof e==`string`?e:Array.isArray(e)?`海报文字有误（${String(e[0]?.loc?.at?.(-1)??`字段`)}），请修改后重试`:t.status===404?`后端未启动或版本过旧：请用 start.py 启动服务后重试`:f;return}let r=P.get(e);r.productCopy||=a,P.updateProductCopy(e,{aiPosters:{...r.productCopy.aiPosters,[l]:{assetUrl:n.assetUrl,template:n.template??s,model:n.model??``,size:n.size??``,texts:n.texts??[],createdAt:new Date().toISOString()}},posterSource:`ai`}),p=!0,f=n.mode===`cache`?`已复用上次生成的「${c}」${Pn[l]}海报`:`「${c}」${Pn[l]}海报已生成，请核对图中文字`}catch(e){f=e instanceof DOMException&&e.name===`TimeoutError`?`生成超时，请稍后重试`:`无法连接后端服务，请确认已用 start.py 启动`}}),p&&R.ajax(`get`,`/hx/workbench/${e}/${t}?tab=${n}`,{target:`#main-view`,swap:`innerHTML`}),r(f)}export{Je as A,vt as C,H as D,tt as E,He as M,B as N,et as O,bt as S,nt as T,Y as _,Mn as a,It as b,On as c,Sn as d,Tn as f,nn as g,gn as h,Nn as i,ze as j,qe as k,Dn as l,bn as m,Fn as n,An as o,wn as p,jn as r,kn as s,In as t,En as u,Ut as v,rt as w,Et as x,kt as y};