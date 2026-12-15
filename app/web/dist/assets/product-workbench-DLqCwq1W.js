import{At as e,Bt as t,Cn as n,Ct as r,Dt as i,En as a,Et as o,Ft as s,Gt as c,In as l,Jt as u,Kt as d,Mt as f,Nt as p,Ot as m,Pt as h,Qt as g,Sn as _,St as v,Tn as y,Tt as b,Wt as x,X as S,Xt as ee,Yn as C,Yt as te,Z as ne,_n as w,an as re,at as ie,bn as ae,cn as oe,dn as T,en as se,fn as ce,ft as le,gn as ue,gt as de,hr as E,ht as D,in as fe,jt as pe,kt as O,ln as me,mn as he,mt as ge,nn as k,pn as _e,pr as ve,pt as A,qt as ye,rn as be,sn as j,un as M,ut as xe,vn as N,vt as P,wn as F,xn as I,yn as L,zt as Se}from"./drama-adaptation-DQIdpj_M.js";import{c as Ce,d as R,f as z,l as we}from"./drama-core-BUCm6uti.js";import{_ as Te,a as Ee,c as De,d as Oe,f as ke,g as Ae,h as je,l as Me,m as Ne,n as Pe,p as B,r as V,s as Fe,t as Ie,u as Le}from"./product-poster-CcKDhza9.js";var Re=/\p{Script=Han}/u,H=e=>!Re.test(e)&&/[a-z]/i.test(e)?e.trim():``,ze=e=>e&&/[.!?]$/.test(e)?e:e?e+`.`:``,Be=e=>[...e.adLawFindings,...e.culturalFindings].flatMap(t=>{let n=t.market===e.market&&t.options.find(e=>e.id===t.selectedOption);return n?[{finding:t,option:n}]:[]});function Ve(e){let t=new Set(L(e)),n=JSON.stringify([e.market,e.tone,e.name,e.facts.filter(e=>t.has(e)||e.kind===`conflict`&&e.selectedOption).map(({id:e,label:t,value:n,source:r,quote:i,selectedOption:a})=>[e,t,n,r,i,a]),e.insights.filter(e=>e.enabled).map(({id:e,term:t,literal:n,localized:r,factRef:i,zhihuUrl:a})=>[e,t,n,r,i,a]),Be(e).map(({finding:e,option:t})=>[e.id,e.copyKey,e.copyMatch,t.id,t.preview,`injectDisclaimer`in e?e.injectDisclaimer:void 0]).sort((e,t)=>String(e[0]).localeCompare(String(t[0])))]),r=2166136261;for(let e of n)r=Math.imul(r^e.codePointAt(0),16777619);return`m3-`+(r>>>0).toString(36)}function He(e,t){let n=e.value,r=e.label+` `+n,i=N(n.normalize(`NFKC`),e.label),a=e=>i.find(t=>t.metric===e)?.raw.trim(),o=a(`weight`)?.replace(/\s*(kg|g|lbs?|oz|千克|克)$/i,(e,t)=>` `+(t===`克`?`g`:t===`千克`?`kg`:t));if(/Apple Health/i.test(r)&&/计划/.test(n)&&/单向数据导出/.test(n))return`Exports data to Apple Health at launch; two-way sync is planned.`;if(a(`pcb`))return i.find(e=>e.metric===`pcb`).value+`-layer circuit board`;if(a(`pressure`))return a(`pressure`)+` water resistance`;if(a(`ingress`))return`${a(`ingress`)} ingress protection`;if(o){let e=n.match(/(\d+)\s*号指围|size\s+(\d+)/i);return o+(t&&/钛合金|titanium|重量冲突/i.test(r)?` titanium body`:` product weight`)+(e?` (size `+(e[1]||e[2])+`)`:``)}if(a(`runtime`)&&!/待.{0,12}测试|实测中|计划|expected/i.test(n)){if(/\b(?:continuous recording|standby)\b/i.test(n)&&H(n))return H(n);let e=i.find(e=>e.metric===`runtime`).display;return/连续录音|连续录制/.test(n)?`Up to `+e+` of continuous recording`:/待机/.test(n)?`Up to `+e+` of standby`:(/[实]测|lab.test/i.test(n)?`Lab-tested for `:`Rated for `)+e+` of `+(/播放|playback/i.test(n)?`playback`:`battery life`)}let s=n.match(/(\d+(?:\.\d+)?)\s*bar\b/i);if(s)return`Pump pressure rated at `+s[1]+` bar`;let c=n.match(/(\d+(?:\.\d+)?)\s*GB\b/i);if(c&&/存储|storage/i.test(r))return c[1]+` GB of onboard storage`;if(/胜肽|玻尿酸/i.test(n)){let e=n.match(/(\d+(?:\.\d+)?)\s*%\s*植物胜肽/);return[/胜肽/.test(n)?(e?e[1]+`% `:``)+`plant peptides`:``,/玻尿酸/.test(n)?`hyaluronic acid`:``].filter(Boolean).join(` and `)}if(/28\s*天.{0,24}保湿/.test(n))return`Hydration assessed in a 28-day volunteer self-assessment`;if(/钛合金/.test(n))return`Titanium alloy construction`;if(/续航/.test(r)&&/实测中|待.{0,12}测试/.test(n))return`Battery testing is in progress`;if(/固件/.test(r)&&/不开源/.test(n))return`Firmware is closed-source`;if(/USB-C/i.test(n))return`USB-C charging`;let l=n.match(/(\d+)\s*颗全向麦\s*\+\s*(\d+)\s*颗骨传导/);return l?`${l[1]} omnidirectional mics + ${l[2]} bone-conduction mic`:/骨传导/.test(n)&&!/麦|mic/i.test(n)?`Bone-conduction audio`:/^(?:产品名称|素材要点)$/.test(e.label)&&/\b(?:product brief|draft)\b/i.test(n)?``:H(n)}function Ue(e){return e?{factLabel:e.label,factQuote:e.kind===`conflict`?e.value:e.quote||e.value,factSource:e.source,conflictDecision:e.kind===`conflict`?`已拍板 `+(e.customValue||e.value.match(/^[\d.]+\s*[a-z]+/i)?.[0]||e.options?.find(t=>t.id===e.selectedOption)?.label||e.value):void 0}:{}}function We(e,t){let n=[e.factRef,e.term].filter(e=>!!e),r=t.filter(e=>n.some(t=>e.value.toLowerCase().includes(t.toLowerCase())));if(r.length)return r[0];let i=t.filter(t=>t.label===e.factRef||t.label===e.term);return i.length===1?i[0]:void 0}var Ge={hardware:[`Design made for everyday use`,`Explore how it fits into your day.`],appliance:[`Made for your daily routine`,`Explore the design and how to use it.`],skincare:[`A place in your daily skincare routine`,`Get to know the formula and directions for use.`],general:[`Discover the details`,`Get to know the product before you choose.`]};function U(e,t={}){let n=L(e).filter(t=>!_(e,t)),r=he(e),i=e.productCopy,a=/PulseRing X1/i.test(e.name),o=n.some(e=>/钛合金|titanium/i.test(e.value)),s=e.name.split(/\s*[·—|]|[\p{Script=Han}]/u)[0].trim()||e.name.split(/\s*[·—|]/u)[0].match(/[A-Za-z][A-Za-z0-9 .+-]{1,40}/)?.[0].trim()||`PRODUCT`,c=a?`Smart Ring · Kickstarter Launch`:{US:`North America`,EU:`Europe`,JP:`Japan`,GCC:`Gulf Region`}[e.market]+` · Product Introduction`,l=n.filter(e=>e.label!==`产品名称`).map((e,t)=>{let n=He(e,o),r=a?/PCB|主板/.test(e.label)?0:/防水/.test(e.label)?1:/重量/.test(e.label)?2:20+t:/重量|电池|防水|成分|实测|Bar/i.test(e.label+` `+n)?t:10+t;return{text:n,trace:Ue(e),fact:e,priority:r}}).filter(e=>e.text),u=e.facts.filter(e=>e.kind===`conflict`&&e.selectedOption===`omit`);for(let t of e.insights.filter(e=>e.enabled&&!v(e))){let r=H(t.localized);if(!r||u.some(e=>[t.term,t.factRef,r].some(t=>t&&(e.label.includes(t)||/Apple Health/i.test(e.label)&&/Apple Health/i.test(t)))))continue;let i=We(t,n),o=i?void 0:e.sources.map(e=>({source:e.name,quote:e.content?.split(/\r?\n/).find(e=>[t.factRef,t.term].some(t=>t&&e.toLowerCase().includes(t.toLowerCase())))})).find(e=>e.quote),s={...o?{factLabel:`原始资料 · 待核验`,factSource:o.source,factQuote:o.quote}:{},...Ue(i),insightTerm:t.term,insightLiteral:t.literal,insightLocalized:t.localized,zhihuUrl:t.zhihuUrl??F(t.term+` 出海 英文 文案`)},c=l.find(e=>i&&e.fact===i&&!e.trace.insightTerm),d=c&&(i?.kind===`conflict`||N(c.text).some(e=>!N(r).some(t=>t.metric===e.metric)));c&&!d?Object.assign(c,{text:r,trace:s}):l.push({text:r,trace:s,fact:i,priority:c?c.priority+10:a?30:4})}l.sort((e,t)=>e.priority-t.priority);let d=l.filter((e,t)=>l.findIndex(t=>t.text===e.text)===t),[f,p]=Ge[r],m=i?{posterRatio:i.posterRatio,posterTheme:i.posterTheme,posterLayout:i.posterLayout,posterDesign:i.posterDesign,productImageDataUrl:i.productImageDataUrl,aiPosters:i.aiPosters,posterSource:i.posterSource,aiPosterTemplate:i.aiPosterTemplate,aiPosterText:i.aiPosterText}:void 0,h={brand:s.toUpperCase(),eyebrow:c,headline:a?`Wellness, Designed for Everyday Wear.`:e.isDemo&&i?.headline||f,subheadline:e.isDemo&&i?.subheadline||p,bullets:[],cta:e.market===`JP`?`Learn more`:e.tone===`自然生活化`?`See how it works`:e.tone===`高转化口播`?a?`Reserve your ring`:`Shop now`:e.tone===`强冲突快节奏`?`Take a closer look`:a?`Reserve Early Bird`:`Explore product details`,posterRatio:`portrait`,posterTheme:Ae,posterDesign:3,...m,posterLayout:i?.posterLayout??(e.id,`editorial`)},g=[],y=(e,t)=>{e&&!g.some(t=>t.text===e)&&g.push({text:e,trace:t})},b=Be(e);for(let{finding:t,option:n}of b){let r=H(n.preview);if(`dimension`in t&&t.dimension===`度量衡习惯`&&t.copyMatch&&r){let i=[...t.copyMatch.matchAll(/[\d.]+|[a-z]+|克|米/gi)].map(e=>(e[0]===`克`?`g`:e[0]===`米`?`m`:e[0]).replace(/[.*+?^${}()|[\]\\]/g,`\\$&`)).join(`\\s*`),a=RegExp(`(?<![\\d.])`+i+`(?![\\w.])`,`i`),o=r.match(e.market===`US`?/[\d.]+\s*(?:ft|oz|lbs?)\b/i:/[\d.-]+\s*(?:g|kg|°C)/i)?.[0];for(let t of d.filter(e=>a.test(e.text)))t.trace.unitTag||(t.text=t.text.replace(a,r),t.trace.unitTag=(e.market===`US`?`美区 `:`欧盟 `)+(o??r),t.trace.complianceTag=n.label);continue}let i=(`clause`in t?t.clause:t.dimension)+` · `+n.label;if(`injectDisclaimer`in t&&t.injectDisclaimer&&n.id===`rewrite`&&(h.disclaimer=[...new Set([h.disclaimer,t.injectDisclaimer])].filter(Boolean).join(` `)),`dimension`in t&&t.dimension===`符号数字色彩`){h.headline=r||f;continue}if(`dimension`in t&&t.dimension===`幽默与语境`){h.cta=r||`Learn more`;continue}if(t.copyKey&&!t.copyKey.startsWith(`bullet:`)&&t.copyMatch&&M(h,t.copyKey).toLowerCase().includes(t.copyMatch.toLowerCase())){ce(h,t.copyKey,r);continue}let a=t.copyMatch&&d.find(e=>e.text.toLowerCase().includes(t.copyMatch.toLowerCase()));a?(a.text=r,a.trace.complianceTag=i):r&&!/^\d|^(?:IP\d|(?:See|Explore|View) the (?:product|verified|current))/i.test(r)&&y(r,{factLabel:t.location,factQuote:t.excerpt,complianceTag:i})}for(let t of d)t.text&&T({...e,productCopy:{...h,brand:``,eyebrow:``,headline:``,subheadline:``,cta:``,disclaimer:``,bullets:[t.text]}}).length&&(t.text=t.fact?He(t.fact,o):``,t.trace.insightTerm&&(t.trace=Ue(t.fact)));let x=d.filter(t=>t.text&&!T({...e,productCopy:{...h,brand:``,eyebrow:``,headline:``,subheadline:``,cta:``,disclaimer:``,bullets:[t.text]}}).length),S=x.find(e=>e.trace.insightTerm===`高密度堆料主板`)?.text.match(/\b\d+[- ]layer PCB\b/i)?.[0],ee=b.some(({finding:e})=>e.copyKey===`headline`||`dimension`in e&&e.dimension===`符号数字色彩`);a&&S&&!ee&&(h.headline=`Precision Wellness, Engineered on a `+S.replace(/layer/i,`Layer`)+`.`);let C=x.slice(0,3);for(let e of x.slice(3))y(e.text,e.trace);let te=g.filter(({text:t})=>!T({...e,productCopy:{...h,brand:``,eyebrow:``,headline:``,subheadline:t,cta:``,disclaimer:``,bullets:[]}}).length);h.bullets=Array.from({length:3},(e,t)=>C[t]?.text??``),h.bulletTraces=Array.from({length:3},(e,t)=>C[t]?.trace??{});let ne=({text:e,trace:t})=>/exports data to Apple Health at launch/i.test(e)?0:/battery testing is in progress/i.test(e)?1:t.unitTag||t.conflictDecision||N(e).length?2:3,w=[];h.supplementalTraces=[];for(let{text:e,trace:t}of te.sort((e,t)=>ne(e)-ne(t))){let n=ze(e);if(!(/[.!?]\s+[A-Z]/.test(n)||[...w,n].join(` `).length>135)&&(w.push(n),h.supplementalTraces.push(t),w.length===2))break}h.subheadline=w.join(` `)||h.subheadline;for(let t of T({...e,productCopy:h})){let e=t.fieldKey===`headline`?f:t.fieldKey===`brand`?`PRODUCT`:t.fieldKey===`cta`?`Learn more`:t.fieldKey===`subheadline`?p:``;ce(h,t.fieldKey,e),t.fieldKey===`subheadline`&&(h.supplementalTraces=[])}if(h.syncedFingerprint=Ve(e),h.userEditedFields=t.preserveUserEdits?[...i?.userEditedFields??[]]:[],i)for(let e of me)h.userEditedFields.includes(e)&&ce(h,e,M(i,e));return h}var W={configured:!1,loggedIn:!1,user:null};function Ke(){return W.loggedIn?W.user:null}var qe=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`);function Je(e=`sidebar`){if(!W.configured)return`<span data-zhihu-auth="${e}" hidden></span>`;let t=`zb-zauth zb-zauth-${e}`;return W.loggedIn&&W.user?`<span data-zhihu-auth="${e}" class="${t}">${/^https:\/\//.test(W.user.avatar)?`<img src="${qe(W.user.avatar)}" alt="" class="zb-zauth-avatar" referrerpolicy="no-referrer" />`:`<span class="zb-zauth-avatar zb-zauth-fallback">知</span>`}<span class="zb-zauth-name">${qe(W.user.name)}</span>
      <button type="button" class="zb-zauth-out" onclick="window.zbZhihuLogout()">退出</button></span>`:`<button type="button" data-zhihu-auth="${e}" class="${t} zb-zauth-login" onclick="window.zbZhihuLogin()">
    <span class="zb-zauth-avatar zb-zauth-fallback">知</span>使用知乎账号登录</button>`}function Ye(){document.querySelectorAll(`[data-zhihu-auth]`).forEach(e=>{e.outerHTML=Je(e.dataset.zhihuAuth||`sidebar`)})}async function Xe(){try{let e=await fetch(`/api/auth/me`,{credentials:`same-origin`});e.ok&&(W=await e.json())}catch{}Ye();let e=new URLSearchParams(location.hash.split(`?`)[1]??``).get(`zhihu_login`);if(e){let t={ok:W.user?`已用知乎账号「${W.user.name}」登录`:`知乎登录成功`,expired:`登录已过期，请重新点一次「使用知乎账号登录」`};window.zbToast?.(t[e]??`知乎登录没有完成，请稍后再试`),history.replaceState(null,``,location.hash.split(`?`)[0]||`#/landing`)}}function Ze(){window.zbZhihuLogin=()=>{location.href=`/api/auth/zhihu/login?next=${encodeURIComponent(`/`+(location.hash||`#/landing`))}`},window.zbZhihuLogout=async()=>{await fetch(`/api/auth/logout`,{method:`POST`,credentials:`same-origin`}).catch(()=>{}),W={...W,loggedIn:!1,user:null},Ye(),window.zbToast?.(`已退出知乎账号`)},document.addEventListener(`htmx:afterSettle`,Ye),Xe()}var Qe=[`drama`,`product`],$e=`zb-nav-item flex min-h-9 items-center gap-2 rounded-lg px-2.5 text-[13px] transition-colors`;function et(e){return e.facts.some(t=>e.scenario===`product`?y(t):t.status===`pending`)||!P.isStepUnlocked(e,`insights`)?`materials`:P.isStepUnlocked(e,`review`)?P.isStepUnlocked(e,`content`)?`content`:`review`:`insights`}function tt(e,t,n){let r=D[e].label;return`
    <section class="space-y-1" aria-label="${r}">
      <h2 data-sidebar-label class="zb-sidebar-group px-2.5 pb-1">${r}</h2>
      ${t.map(e=>{let t=e.id===n,r=`workbench/${e.id}/${C(e,et(e))}`,i=P.openCount(e),a=E(e.name),o=e.id===`heir-gate`?`认亲`:E(e.name.replace(/^[《「『]/,``).slice(0,2)),s=`${a} · ${e.market}${i?` · 待处理 ${i}`:``}`;return`
          <a href="#/${r}" hx-get="/hx/${r}" hx-target="#main-view"
            title="${s}" aria-label="${s}" ${t?`aria-current="page"`:``}
            class="${$e}">
            <span data-sidebar-abbr aria-hidden="true" class="shrink-0 text-xs font-semibold">${o}</span>
            <span data-sidebar-label class="min-w-0 flex-1 truncate">${a}</span>
            <span data-sidebar-label title="${A[e.market].label}" class="shrink-0 rounded-md bg-white/8 px-1.5 font-mono text-[10px] leading-5 text-[#a9c4ea]">${e.market}</span>
            ${i?`<span data-sidebar-label class="shrink-0 rounded-md bg-[#d97706]/25 px-1.5 font-mono text-[10px] leading-5 tabular-nums text-[#fcd34d]">${i}</span>`:``}
          </a>`}).join(``)||`<p data-sidebar-label class="px-2.5 py-1 text-xs text-[#9db5d8]">暂无项目</p>`}
    </section>`}function nt(e){let t=e.activeNav===`projects`,n=t?`projects`:`workbench/${e.activeProjectId}/${e.step}`,r=P.visible().sort((e,t)=>Number(e.isDemo??!1)-Number(t.isDemo??!1)||Number(t.id===`heir-gate`)-Number(e.id===`heir-gate`));return`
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
            aria-expanded="true" aria-controls="workspace-sidebar" aria-label="折叠侧边栏" title="折叠侧边栏">${k(`panelLeft`)}</button>
          <button type="button" data-workspace-drawer-close class="btn text-[#9db5d8] lg:hidden" data-variant="ghost" data-size="icon-sm"
            aria-label="关闭项目菜单">${k(`x`)}</button>
        </div>

        <div class="space-y-1.5 px-3 pb-3">
          <button type="button" hx-get="/hx/modal/new-project" hx-target="#modal-root" class="btn zb-btn-glow w-full" data-size="sm"
            title="新建出海项目" aria-label="新建出海项目">${k(`plus`)}<span data-sidebar-label>新建出海项目</span></button>
          <a href="#/projects" hx-get="/hx/projects" hx-target="#main-view" title="项目总览" aria-label="项目总览" ${t?`aria-current="page"`:``}
            class="${$e}">
            ${k(`layers`)}<span data-sidebar-label>项目总览</span>
          </a>
        </div>

        <nav id="workspace-projects" class="min-h-0 flex-1 space-y-5 overflow-y-auto border-t border-white/10 px-3 py-4" aria-label="项目库">
          ${Qe.map(t=>tt(t,r.filter(e=>e.scenario===t),e.activeProjectId)).join(``)}
        </nav>

        <div class="flex shrink-0 flex-col gap-1 border-t border-white/10 p-3">
          ${Je(`sidebar`)}
          <button type="button" data-theme-toggle class="btn justify-start text-[#c4d7f2]" data-variant="ghost" data-size="sm"
            aria-label="切换深浅色模式" title="切换深浅色模式">${be()}<span data-sidebar-label>深浅色切换</span></button>
          <a href="#/landing" hx-get="/hx/landing" hx-target="#main-view" class="btn justify-start text-[#c4d7f2]" data-variant="ghost" data-size="sm"
            aria-label="返回产品主页" title="返回产品主页">${k(`arrowLeft`)}<span data-sidebar-label>返回产品主页</span></a>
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
            <aside id="workspace-right-panel" aria-label="${E(e.rightPanelLabel??`海报实时预览`)}" class="workspace-right-panel zb-stage min-h-0 w-[430px] shrink-0 flex-col border-l border-border">
              ${e.rightPanel}
            </aside>`:``}
        </div>
      </div>
    </div>`}function rt(){return`<button type="button" data-workspace-drawer-open class="btn lg:hidden" data-variant="ghost" data-size="icon-sm"
    aria-controls="workspace-sidebar" aria-expanded="false" aria-label="打开项目菜单">${k(`menu`)}</button>`}var it=[[`materials`,`01 资料`],[`insights`,`02 转译`],[`review`,`03 排查`],[`content`,`04 成品`]];function at(e){return`
    <div class="flex flex-wrap items-center gap-1">
      ${it.map(([t,n])=>{let r=P.isStepUnlocked(e,t);if(e.id===`heir-gate`&&r){let r=t===`review`?P.openCount(e)===0:t!==`content`;return`<button type="button" class="zb-chip zb-chip-mono cursor-pointer hover:underline ${r?`zb-tone-ok`:`zb-tone-info`}" hx-get="/hx/workbench/${e.id}/${C(e,t)}" hx-target="#main-view">${r?k(`check`,`size-2.5`):``}${t===`content`?`04 场景改编`:n}</button>`}return`<span class="zb-chip zb-chip-mono ${r?`zb-tone-ok`:`zb-tone-neutral`}">${k(r?`check`:`lock`,`size-2.5`)}<span>${n}</span></span>`}).join(``)}
    </div>
  `}function ot(e){let t=``;try{let n=e.productCopy??U(e,{preserveUserEdits:!0});t=V(n,`thumb-`+e.id,e)}catch{t=``}return`
    <div class="zb-thumb relative h-44 overflow-hidden">
      <div class="absolute inset-x-0 top-4 mx-auto w-[56%] max-w-[13rem]">
        <div class="zb-pedestal-frame zb-thumb-poster rotate-[-1.5deg] transition-transform duration-300 group-hover:rotate-0 group-hover:-translate-y-1">${t}</div>
      </div>
      <span class="zb-kicker absolute left-3 top-3 rounded-md bg-white/12 px-1.5 py-0.5 text-[10px] text-[#d6e6ff] backdrop-blur-sm">海报 · ${E(e.productCopy?.posterRatio===`square`?`1:1`:e.productCopy?.posterRatio===`landscape`?`16:9`:`4:5`)}</span>
      <div class="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#071a38] to-transparent"></div>
    </div>`}function st(e){let t=we(e),n=le[P.getTargetLang(e)],r=ge[e.platform??`tiktok`],i=(e.dramaCues??[]).length;return e.id===`heir-gate`&&t.src===e.dramaCover&&t.src?.includes(`/remake/`)?`<div class="zb-thumb gate-art"><img src="/assets/drama/remake/films/cn.webp" alt=""><img src="/assets/drama/remake/films/us.webp" alt=""><span>中式版 · 普通话</span><span>美式版 · English</span></div>`:t.kind===`custom`&&t.src?`
      <div class="zb-thumb relative h-44 overflow-hidden bg-[#071a38]">
        <img src="${E(t.src)}" alt="${E(e.name)} 封面" class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
        <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071a38]/80 via-transparent to-[#071a38]/30"></div>
        <span class="zb-kicker absolute left-3 top-3 rounded-md bg-black/45 px-1.5 py-0.5 text-[10px] text-[#e0edff] backdrop-blur-sm">${E(t.badge)} · ${E(n.short)}</span>
        <span class="zb-kicker absolute right-3 top-3 rounded-md bg-black/45 px-1.5 py-0.5 text-[10px] text-[#d6e6ff] backdrop-blur-sm">${E(r.short)} · ${i} 条</span>
      </div>`:`
    <div class="zb-thumb relative h-44 overflow-hidden">
      <div class="absolute inset-x-0 top-3.5 mx-auto w-[52%] max-w-[12rem]">
        <div class="zb-pedestal-frame zb-thumb-poster rotate-[-1.5deg] transition-transform duration-300 group-hover:rotate-0 group-hover:-translate-y-1">${t.svg??``}</div>
      </div>
      <span class="zb-kicker absolute left-3 top-3 rounded-md bg-white/12 px-1.5 py-0.5 text-[10px] text-[#d6e6ff] backdrop-blur-sm">${E(t.badge)} · ${E(n.short)}</span>
      <span class="zb-kicker absolute right-3 top-3 rounded-md bg-white/12 px-1.5 py-0.5 text-[10px] text-[#d6e6ff] backdrop-blur-sm">${E(r.short)} · ${i} 条</span>
      <div class="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#071a38] to-transparent"></div>
    </div>`}function ct(e,t=!1){let n=P.progressPct(e),r=P.openCount(e),i=t&&P.isStepUnlocked(e,`content`),a=i?`films`:C(e,et(e)),o=`hx-get="/hx/workbench/${e.id}/${a}" hx-target="#main-view" hx-swap="innerHTML"`;return`
    <article class="${t?`zb-featured-drama `:``}surface-card zb-lift group flex min-w-0 flex-col overflow-hidden rounded-2xl">
      <div ${o} aria-hidden="true" class="cursor-pointer">${e.scenario===`product`?ot(e):st(e)}</div>
      <div class="flex flex-1 flex-col gap-3 p-4">
        <div class="flex items-start justify-between gap-2">
          <button type="button" ${o}
            class="min-w-0 cursor-pointer text-left text-[15px] font-bold leading-snug tracking-tight text-foreground transition-colors hover:text-primary">${E(e.name)}</button>
          <span class="zb-chip ${r===0?`zb-tone-ok`:`zb-tone-warn`} shrink-0">${r===0?`可导出`:`待处理 ${r}`}</span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span class="zb-chip zb-tone-info">${D[e.scenario].short}</span>
          <span class="zb-chip zb-tone-neutral zb-chip-mono">${A[e.market].short}</span>
          <span class="ml-auto">${E(e.updatedAt)}</span>
        </div>
        ${t?`<div class="gate-intro">试删第 23 句的「后门」，看看第 38 句的反击还成不成立。</div>`:``}
        ${at(e)}
        <div class="mt-auto flex items-center gap-3 pt-1">
          ${t?`<span class="text-xs text-muted-foreground">资料与排查</span>`:``}
          <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
            <div class="h-full rounded-full bg-gradient-to-r from-[#0f6ae6] to-[#4c9aff] transition-all" style="width:${n}%"></div>
          </div>
          <span class="zb-num w-9 text-right text-xs text-foreground">${n}%</span>
        </div>
        <div class="flex items-center justify-between gap-2 border-t border-border pt-3">
          <div class="flex items-center gap-1.5">
            ${i?`<button type="button" class="btn" data-variant="primary" data-size="sm" hx-get="/hx/workbench/${e.id}/films" hx-target="#main-view">中美成片 ${k(`arrowRight`,`size-3.5`)}</button><button type="button" class="btn" data-variant="outline" data-size="sm" hx-get="/hx/workbench/${e.id}/remake" hx-target="#main-view">翻拍拆解</button>`:`<button type="button" ${o} class="btn" data-variant="outline" data-size="sm">
              <span>进入工作台</span>
              ${k(`arrowRight`,`size-3.5`)}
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
                  >${k(`upload`,`size-3`)}<span>换封面</span></button>`:``}
          </div>
          <button
            type="button"
            hx-post="/hx/projects/${e.id}/delete"
            hx-target="#main-view"
            hx-swap="innerHTML"
            class="btn text-muted-foreground hover:text-destructive"
            data-variant="ghost"
            data-size="icon-sm"
            title="删除项目"
            aria-label="删除项目"
          >${k(`trash`,`size-3.5`)}</button>
        </div>
      </div>
    </article>`}function lt(e=`all`){let t=P.visible(e).sort((e,t)=>{let n=e=>e.isDemo?e.id===`heir-gate`?1:e.scenario===`drama`?2:3:0;return n(e)-n(t)}),n=P.visible(),r=n.filter(e=>P.openCount(e)===0).length;return nt({activeNav:`projects`,header:`
    <div class="mx-auto flex min-h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
      ${rt()}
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
            <span class="flex size-9 items-center justify-center rounded-xl bg-white text-[#0450b0] shadow-lg transition-transform group-hover:rotate-90">${k(`plus`)}</span>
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
            <span class="flex size-9 items-center justify-center rounded-xl bg-[var(--navy)] text-white shadow-md transition-transform group-hover:rotate-90 dark:bg-secondary dark:text-secondary-foreground">${k(`plus`)}</span>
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
              >${k(`plus`,`size-3.5`)}<span>新建项目</span></button>
            </div>`:`<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">${t.map(e=>ct(e,e.isDemo&&e.id===`heir-gate`)).join(``)}</div>`}
    </div>
  `})}function G(e,t,n,r=`max-w-lg`){return`
    <div data-modal-backdrop class="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true">
      <div class="w-full ${r} max-h-[90vh] flex flex-col rounded-xl border border-border bg-card shadow-lg overflow-hidden">
        <div class="flex shrink-0 items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div class="min-w-0">
            <h2 class="text-base font-semibold text-foreground truncate">${E(e)}</h2>
            <p class="text-xs text-muted-foreground mt-0.5">${E(t)}</p>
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
          >${k(`x`,`size-4`)}</button>
        </div>
        <div class="p-5 overflow-y-auto">${n}</div>
      </div>
    </div>
  `}function ut(e=`drama`){let t=[`US`,`GCC`,`JP`,`EU`],n=e===`product`;return G(`新建出海项目`,`选择项目类型，上传文件或直接粘贴内容。`,`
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
              onchange="var t=document.getElementById('proj-text'),d=document.getElementById('proj-draft-section'),p=document.getElementById('proj-evidence-picks'),s=document.getElementById('proj-drama-samples'),df=document.getElementById('proj-drama-featured'),pf=document.getElementById('proj-product-samples'),mp=document.getElementById('proj-mock-preset'); if(mp) mp.value=''; if(t) t.placeholder = this.value==='drama' ? '可直接粘贴标准 SRT 时间轴，或按行输入：\\n管家：三年之期已到，恭迎大小姐回府！\\n继母：还不快跪下磕头认错！' : '可补充粘贴原始产品参数、研发说明或知乎评测长文（留空亦可仅靠上方上传的文件）'; if(d) d.classList.toggle('hidden', this.value==='drama'); if(p) p.classList.toggle('hidden', this.value==='drama'); if(s) s.classList.toggle('hidden', this.value!=='drama'); if(df) df.classList.toggle('hidden', this.value!=='drama'); if(pf) pf.classList.toggle('hidden', this.value==='drama'); window.zbChangeUploadScenario?.(this);"
            >
              <option value="drama" ${n?``:`selected`}>${D.drama.label}</option>
              <option value="product" ${n?`selected`:``}>${D.product.label}</option>
            </select>
          </div>
          <div class="space-y-1.5">
            <label for="proj-market" class="text-xs font-medium text-foreground">目标市场（法规与风俗基准）</label>
            <select id="proj-market" name="market" class="select w-full">
              ${t.map(e=>`<option value="${e}">${A[e].label}</option>`).join(``)}
            </select>
          </div>
        </div>


        <fieldset id="proj-drama-settings" class="grid gap-3 sm:grid-cols-3 ${n?`hidden`:``}" ${n?`disabled`:``}>
          <label class="space-y-1 text-xs font-medium text-foreground">
            <span>目标语种</span>
            <select id="proj-lang" name="targetLang" class="select w-full">
              <option value="">按地区推荐</option>
              ${Object.entries(le).map(([e,t])=>`<option value="${e}">${t.label}</option>`).join(``)}
            </select>
          </label>
          <label class="space-y-1 text-xs font-medium text-foreground">
            <span>发布平台</span>
            <select id="proj-platform" name="platform" class="select w-full">
              ${Object.entries(ge).map(([e,t])=>`<option value="${e}" ${e===`tiktok`?`selected`:``}>${t.label}</option>`).join(``)}
            </select>
          </label>
          <label class="space-y-1 text-xs font-medium text-foreground">
            <span>语气</span>
            <select id="proj-tone" name="tone" class="select w-full">
              ${de.map(e=>`<option value="${e}" ${e===`自然生活化`?`selected`:``}>${e}</option>`).join(``)}
            </select>
          </label>
          <div class="sm:col-span-3 grid gap-2 text-xs leading-relaxed text-muted-foreground">
            <label>制作阶段<select id="proj-stage" name="productionStage" class="select w-full">${ve()}</select></label>
            <label class="flex items-start gap-2"><input class="mt-0.5" name="dramaSync" type="checkbox" value="yes">
              <span>同步到当前工作台后端。默认仅存此浏览器，清理浏览器数据会丢失本地项目。</span></label>
            ${ee()?`<label class="flex items-start gap-2"><input class="mt-0.5" name="automaticDrama" type="checkbox" value="yes">
              <span>本次允许自动分析。剧本、设置会发送到已配置的模型，并可按关键词检索知乎。刷新后关闭。</span></label>`:``}
          </div>
        </fieldset>

        <!-- Featured Live Demo Pack: Drama (《豪门认亲：别动我保洁养母》 with mock bilingual video tracks) -->
        <div id="proj-drama-featured" class="${n?`hidden`:``} rounded-xl border border-primary/35 bg-[var(--info-soft)]/55 p-3 space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">${k(`sparkles`,`size-3.5 text-primary`)}<span>主推演示素材 · 含中美双版成片视频（Mock 素材）</span></span>
            <span class="zb-chip zb-tone-info text-[10px]">北美 US · 46 句 + 双片视频</span>
          </div>
          <button
            type="button"
            data-featured-preset="gate"
            onclick="window.zbApplyGateDramaPreset?.()"
            class="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-primary/30 bg-card px-3 py-2.5 text-left transition-all hover:border-primary hover:bg-secondary/35"
          >
            <div class="min-w-0 space-y-0.5">
              <div class="text-xs font-bold text-foreground">《豪门认亲：别动我保洁养母》EP08 · 正门揭牌</div>
              <div class="text-[11px] text-muted-foreground leading-snug">一键载入 46 句原片 SRT、跨集大纲与中式原片视频轨（01:59），一步步动画演示四步工作流与中美成片交付。</div>
            </div>
            <span class="btn shrink-0" data-variant="primary" data-size="xs">一键载入</span>
          </button>
        </div>

        <!-- Featured Live Demo Pack: Product (钉钉 DingTalk A1 original materials) -->
        <div id="proj-product-samples" class="${n?``:`hidden`} rounded-xl border border-primary/35 bg-[var(--info-soft)]/55 p-3 space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">${k(`sparkles`,`size-3.5 text-primary`)}<span>主推演示素材 · 原始官方文件 + 待审北美初稿</span></span>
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
              <div class="text-[11px] text-muted-foreground leading-snug">一键载入官方硬件参数表、快速了解与待审北美推广初稿（对应 product_materials/DingTalk_A1/），动画演示从新建到海报交付全流程。</div>
            </div>
            <span class="btn shrink-0" data-variant="primary" data-size="xs">一键载入</span>
          </button>
        </div>

        <!-- Built-in Real SRT Sample Packs for Judges (Drama only) -->
        <details id="proj-drama-samples" class="${n?`hidden`:``} space-y-2 rounded-xl border border-primary/25 bg-secondary/25 p-3">
          <summary class="cursor-pointer text-sm font-medium">更多剧本样例：从 ${Ce.length} 组 SRT 示例中选择</summary>
          <div class="grid gap-1.5 sm:grid-cols-2">
            ${Ce.map(e=>`
              <button
                type="button"
                data-drama-sample="${e.id}"
                onclick="window.zbApplyDramaSample?.('${e.id}')"
                class="flex flex-col items-start gap-1 rounded-lg border border-border bg-card px-2.5 py-2 text-left transition-all cursor-pointer hover:border-primary/50 hover:bg-secondary/30"
              >
                <div class="flex w-full items-center justify-between gap-1.5">
                  <span class="text-xs font-semibold text-foreground truncate">${E(e.title)}</span>
                  <span class="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">${E(e.badge)}</span>
                </div>
                <span class="text-[10.5px] text-muted-foreground leading-snug line-clamp-1">${E(e.highlight)}</span>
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
            <span class="text-primary">${k(`upload`,`size-4`)}</span>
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
    `,`max-w-2xl`)}function dt(e,t=`primary`){let n=P.get(e),r=n.scenario===`drama`&&t===`primary`,i=r?ie(n).filter(e=>e.severity===`stop`):[],a=P.buildPrimaryExport(n),o=n.insights.filter(e=>e.enabled).map(e=>`${e.term}  →  ${e.localized}\n依据：${e.reason}`).join(`

`),s=t===`compliance`?P.buildComplianceReport(n):t===`glossary`?o||`暂无启用中的术语策略。`:a.content,c=t===`primary`?a.ext:t===`compliance`?`md`:`txt`,u=`${n.id}-${t}.${c}`,d=[[`primary`,a.label],[`compliance`,`合规与礼节排查单`],[`glossary`,`知乎语境术语表`]];return G(`导出交付包 · ${n.name}`,`${D[n.scenario].label} · ${A[n.market].label}`,`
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

        ${i.length?`<div role="alert" class="zb-ad-alert"><b>暂停正式交付 · ${i.length} 项冲突</b><br>${i.slice(0,3).map(e=>l(e.index)+` `+E(e.message)).join(`<br>`)}</div>
        <button type="button" class="btn" data-variant="outline" onclick="window.zbDownloadReview?.('${n.id}')">下载审阅稿 .srt</button>`:``}
        ${r?`<p class="text-xs text-muted-foreground">双语 SRT 保留原始中文，仅供内部校对。投放时请下载纯目标语，并核对画面中的文字。</p>`:``}
        <pre id="export-preview" class="max-h-64 overflow-auto rounded-lg border border-border bg-muted/50 p-3.5 text-xs font-mono text-foreground whitespace-pre-wrap">${E(s)}</pre>

        <div class="flex flex-wrap items-center justify-end gap-2">
          ${r&&!i.length?`<button class="btn" data-size="sm" data-variant="outline" type="button" onclick="window.zbExportDrama?.('${n.id}','srt-en')">纯目标语 SRT</button>`:``}
          <button
            type="button"
            ${i.length?`disabled`:``}
            onclick="${r?`window.zbExportDrama?.('${n.id}','srt-bi',true)`:`window.zbDownloadText?.('${u}', document.getElementById('export-preview')?.textContent || '');`}"
            class="btn"
            data-variant="outline"
            data-size="sm"
          >
            ${k(`download`,`size-3.5`)}
            <span>${i.length?`请先修正冲突`:`下载 .`+c}</span>
          </button>
          <button
            type="button"
            onclick="window.zbCopyPreview(${!!i.length})"
            class="btn"
            data-variant="primary"
            data-size="sm"
          >
            ${k(`copy`,`size-3.5`)}
            <span>${i.length?`复制审阅稿`:`复制内容`}</span>
          </button>
        </div>
      </div>
    `,`max-w-xl`)}function ft(){return G(`Zhihu Bridge 产品架构`,`以短剧出海为主的跨文化改编工作台。`,`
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
    `)}var pt=[[`primary`,`英文广告与落地页文案`],[`posters`,`多尺寸高清海报`],[`compliance`,`合规与礼节体检报告`],[`knowledge`,`中英口径与知乎草稿`]],mt=`https://zhuanlan.zhihu.com/write`,ht=`发帖前请自行确认企业敏感信息脱敏与授权`,gt=`export-preview`,_t=`product-zhihu-draft`,vt=`product-full-delivery`,yt={live:`知乎实检`,cache:`知乎缓存`,seed:`知乎站内检索`,ai_inferred:`AI 语境推断`,custom:`自定义规则`};function bt(e,t){return(t&&/^https:\/\/(?:[\w-]+\.)*zhihu\.com\/[^\s<>"\\]*$/i.test(t)?t:F(e+` 出海 英文`)).replaceAll(`|`,`%7C`)}function xt(e){let t=e.sourceMode===`live`||e.sourceMode===`cache`||e.sourceMode===`custom`&&e.zhihuUrl&&!/^https:\/\/www\.zhihu\.com\/search\?/i.test(e.zhihuUrl),n=bt(e.term,e.zhihuUrl).replaceAll(`(`,`%28`).replaceAll(`)`,`%29`);return`[`+(t?`查看来源`:`站内检索`)+`](`+n+`)`}function St(t,n){let r=t.productCopy,i=L(t),a=t=>t?.trim()?e(t):`—`;return[`# `+e(t.name),``,`- **Market** · `+e(A[t.market].label),`- **Channel** · `+e(t.channel),`- **Tone** · `+e(t.tone),...p(t,n.blockers),``,`**Brand** · `+a(r?.brand),``,`**Eyebrow** · `+a(r?.eyebrow),``,`## Headline`,a(r?.headline),``,`## Subheadline`,a(r?.subheadline),``,`## Key selling points`,...[0,1,2].flatMap(t=>{let n=r?.bullets[t],i=r?.bulletTraces?.[t],o=r?.userEditedFields?.includes(`bullet:`+t);return[t+1+`. `+a(n),!o&&i?.factSource?`   - 事实来源 · `+e([i.factLabel,i.factSource,i.factQuote].filter(Boolean).join(` · `)):`   - 事实来源 · `+(o?`此条已手改，请复核事实出处`:`暂无对应的事实来源记录`),!o&&i?.insightTerm?`   - 知乎转译 · `+e(i.insightTerm)+` → `+e(i.insightLocalized||n||``)+` · [知乎](<`+bt(i.insightTerm,i.zhihuUrl)+`>)`:`   - 知乎转译 · 暂无对应记录`]}),``,`## Technical specifications`,`| 规格 | 核验结果 | 事实来源 |`,`| --- | --- | --- |`,...[...i,...n.pendingFacts].map(e=>pe(e.label,O(e),e.source)),...!i.length&&!n.pendingFacts.length?[pe(`暂无规格记录`,`—`,`—`)]:[],``,`## CTA`,a(r?.cta),``,`## Disclaimer`,a(r?.disclaimer)].join(`
`)}function Ct(t,n,r){let i=t.facts.filter(e=>e.kind===`conflict`&&e.selectedOption),a=t.productCopy,o=(a?.bulletTraces??[]).slice(0,3).flatMap((e,t)=>a?.bullets[t]&&!a.userEditedFields?.includes(`bullet:`+t)?[{trace:e,value:a.bullets[t]}]:[]),s=r.map(t=>{let n=o.find(({trace:e})=>e.insightTerm===t.term&&e.insightLocalized===t.localized);return`- 「`+e(t.term)+`」的直译是 “`+e(t.literal)+`”。本次启用的口径为 “`+e(t.localized)+`”。`+(t.reason?e(t.reason)+`。`:``)+(n?`当前成稿采用 “`+e(n.value)+`”。`:``)+` `+xt(t)}),c=[...[...n.adLaw,...n.cultural].filter(m),...n.blockers].slice(0,6),l=a?(a.userEditedFields??[]).map(t=>{let n=M(a,t);return`- `+e(t)+(n?` 调整为 “`+e(n)+`”。`:` 已清空。`)}):[];return[`# 从中文初稿到海外广告 · `+e(t.name)+` 的改稿记录`,``,`这次面向 `+e(A[t.market].label)+` 整理广告稿，投放渠道是 `+e(t.channel)+`。`,``,`## 先拍板事实，再写卖点`,...i.length?i.map(t=>`- `+e(t.label)+` · 本次拍板为「`+e(O(t))+`」，依据为「`+e(t.source)+`」。`):[`当前项目暂无冲突拍板记录。`],...n.pendingFacts.length?[`还有 `+n.pendingFacts.length+` 项事实待确认，交付文档保留了待确认标记。`]:[],``,`## 把工程术语转成读者能理解的英文`,...s.length?s:[`当前项目暂无启用的转译口径。`],``,`## 记录被拦下的说法与处理方式`,...c.length?c.map(t=>{let n=m(t);return`- 「`+e(t.title)+`」命中 “`+e(t.copyMatch||t.excerpt)+`”。`+e(t.reason)+`。`+(n?`本次选择「`+e(n.label)+`」`+(n.preview?`，改写建议为 “`+e(n.preview)+`”。`:`。`):`这项风险仍未解除。`)}):[`当前项目暂无已选改写或未解除的阻断项。`],...t.productGuardHistory?.length?[``,`### 成稿守门记录`,...t.productGuardHistory.slice(-5).map(t=>`- `+e(t.field)+` 命中 “`+e(t.excerpt)+`”。`+(t.replacement===void 0?`润色候选已被拦下。`:t.replacement?`已换成 “`+e(t.replacement)+`”。`:`已清空命中字段。`))]:[],...l.length?[``,`### 当前人工改稿`,...l]:[],...n.warnings.length?[``,`当前成稿终检仍有 `+n.warnings.length+` 条告警，原文和原因见体检报告。`]:[],``,ht+`。`].join(`
`)}function wt(t,n){let i=r(t.insights).filter(e=>e.enabled),a=t.zhihuFeedback?.draft?.trim()||Ct(t,n,i);return{full:[`# 中英术语口径表 · `+e(t.name),``,`| 中文原词 | 常见踩坑直译 | 推荐英文表达 | 来源标注 | 知乎链接 |`,`| --- | --- | --- | --- | --- |`,...i.map(e=>pe(e.term,e.literal,e.localized,yt[e.sourceMode??`seed`],xt(e))),...i.length?[]:[pe(`暂无启用规则`,`—`,`—`,`—`,`—`)],``,`---`,``,`## 知乎出海避坑草稿`,``,a].join(`
`),draft:a}}function Tt(e,t){let n=[[t.pendingFacts.length,`待确认`,`materials`,!1],[t.blockers.length,`未解除阻断`,`review`,!0],[t.warnings.length,`终检告警`,`content`,!0]];if(e.productCopy&&n.every(([e])=>!e))return`<p class="rounded-lg bg-secondary px-3 py-2 text-sm font-medium text-secondary-foreground">可安全交付 · 当前规则检查通过</p>`;let r=t=>[t,...t===`content`?[`review`]:[],`insights`,`materials`].find(t=>P.isStepUnlocked(e,t))??`materials`;return`<aside class="space-y-1 rounded-lg bg-muted px-3 py-2 text-sm">
    <p class="font-medium">可继续下载与复制，请在投放前复核</p>
    ${e.productCopy?``:`<p class="text-muted-foreground">文案尚未生成</p>`}
    ${n.filter(([e])=>e).map(([t,n,i,a])=>`
      <div class="flex flex-wrap items-center gap-x-2">
        <span class="${a?`text-destructive`:`text-muted-foreground`}">${t} 项${n}</span>
        <a class="font-medium text-primary hover:underline" data-export-fix href="#/workbench/${E(e.id)}/${r(i)}"
          aria-label="去处理${n}">去处理</a>
      </div>`).join(``)}
  </aside>`}function Et(e,t){let n=Te.find(([t])=>t===e.posterTheme)?.[1]??Te[0][1],r=ke.find(([t])=>t===e.posterLayout)?.[1]??ke[0][1],i=B.find(([t])=>t===e.posterRatio)?.[1]??`4:5 竖版`;return`
    <div class="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <figure class="min-w-0 rounded-lg border border-border bg-muted/50 p-3">
        <div id="export-poster-svg" data-poster-zoom title="点击放大查看" class="flex justify-center [&>svg]:h-auto [&>svg]:max-h-60 [&>svg]:max-w-full [&>svg]:w-auto">
          ${V(e,`export-poster`,t)}
        </div>
        <figcaption class="mt-2 text-center text-xs text-muted-foreground">${i} · ${n} · ${r} · 点击放大</figcaption>
      </figure>
      <div class="min-w-0 space-y-2">
        ${B.map(([e,t])=>{let[n,r]=Ne(e);return`<div class="space-y-1 rounded-lg border border-border p-2.5">
            <p class="text-sm font-medium">${t} <span class="text-xs text-muted-foreground">${n}×${r}</span></p>
            <div class="flex flex-wrap gap-2">
              ${K(`png`,`2× 高清 PNG`,{ratio:e,aria:t+` 2× 高清 PNG`})}
              ${K(`svg`,`矢量 SVG`,{ratio:e,aria:t+` 矢量 SVG`})}
              ${K(`pdf`,`高清 PDF`,{ratio:e,aria:t+` 高清 PDF`})}
            </div>
          </div>`}).join(``)}
        <div class="space-y-1 rounded-lg border border-border p-2.5">
          <p class="text-sm font-medium">9:16 竖屏 Story/Reels <span class="text-xs text-muted-foreground">1080×1920</span></p>
          <div class="flex flex-wrap gap-2">
            ${K(`png`,`2× 高清 PNG`,{ratio:`story`,aria:`9:16 竖屏 Story 2× 高清 PNG`})}
            ${K(`svg`,`矢量 SVG`,{ratio:`story`,aria:`9:16 竖屏 Story 矢量 SVG`})}
            ${K(`pdf`,`高清 PDF`,{ratio:`story`,aria:`9:16 竖屏 Story 高清 PDF`})}
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          ${K(`all-png`,`一键下载全部 3 种画幅 PNG`,{primary:!0})}
          ${K(`zip-kit`,k(`download`,`size-3.5`)+` 导出全平台 ZIP 投放包`)}
        </div>
      </div>
    </div>`}function K(e,t,n={}){return`<button type="button" class="btn max-w-full whitespace-normal" data-variant="${n.primary?`primary`:`outline`}" data-size="sm"
    data-product-export-action="${e}"
    ${n.source?`data-source="${n.source}"`:``}
    ${n.file?`data-file="${n.file}"`:``}
    ${n.ratio?`data-ratio="${n.ratio}"`:``}
    ${n.aria?`aria-label="${n.aria}"`:``}>${t}</button>`}function Dt(e){return`<pre id="${gt}" tabindex="0" class="max-h-64 min-w-0 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-muted/50 p-3 text-xs">${E(e).replaceAll(`🔴 **`+s+`**`,`<span class="font-semibold text-destructive">🔴 **`+s+`**</span>`)}</pre>`}function Ot(e,t=`primary`){let n=P.get(e),r=pt.find(([e])=>e===t)?.[0]??`primary`,i=h(n),a=St(n,i),o=f(n,i),s=wt(n,i),c=r===`primary`?a:r===`compliance`?o:s.full,l=r===`posters`?n.productCopy?Et(n.productCopy,n):`<p class="rounded-lg bg-muted p-3 text-sm text-muted-foreground">进入文案与海报后可预览并下载海报。</p>`:`${r===`primary`?Tt(n,i):``}
      ${r===`knowledge`?`
        <div class="space-y-2 rounded-lg border border-primary/25 bg-secondary/30 p-3 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-semibold text-secondary-foreground">回流知乎社区 · 匹配相关问题并生成实战复盘</span>
            <button type="button" id="zhihu-feedback-gen-btn" class="btn h-8 whitespace-nowrap" data-variant="secondary" data-size="sm"
              onclick="window.zbGenerateZhihuFeedback?.('${E(n.id)}')">${k(`sparkles`,`size-3.5`)} 匹配知乎问题 & AI 撰写复盘</button>
          </div>
          ${n.zhihuFeedback?.questions?.length?`
            <ul class="space-y-1 pt-1">
              ${n.zhihuFeedback.questions.map(e=>`<li><a href="${E(e.url)}" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline font-medium">${E(e.title)} ↗</a></li>`).join(``)}
            </ul>`:`<p class="text-muted-foreground">点击上方按钮，自动发现知乎最匹配的出海讨论问题，并基于本次拍板、避坑与海外压力测试记录生成可直接发布的复盘回答。</p>`}
        </div>`:``}
      ${Dt(c)}
      <div class="flex flex-wrap gap-2">
        ${K(`copy`,r===`knowledge`?`复制全部`:`复制内容`,{source:gt})}
        ${K(`text`,`下载 .md`,{source:gt,file:r})}
        ${r===`knowledge`?`
          ${K(`copy`,`复制知乎草稿`,{source:_t})}
          <a href="${mt}" target="_blank" rel="noopener noreferrer" class="btn" data-variant="outline" data-size="sm">打开知乎创作页 ↗</a>
        `:``}
      </div>
      ${r===`knowledge`?`<p class="text-xs text-muted-foreground">${ht}</p>`:``}`;return G(`导出交付包 · `+n.name,`产品广告与海报 · `+A[n.market].label,`
    <div data-product-export="${E(n.id)}" class="min-w-0 space-y-3">
      <nav aria-label="交付内容" class="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1 sm:grid-cols-4">
        ${pt.map(([e,t])=>`<button type="button" id="product-export-tab-${e}"
          aria-pressed="${r===e}" hx-get="/hx/modal/export/${E(n.id)}?tab=${e}" hx-target="#modal-root" hx-swap="innerHTML"
          class="min-h-9 cursor-pointer rounded-md px-2 py-1 text-xs font-medium transition-colors
          ${r===e?`bg-secondary text-secondary-foreground`:`text-muted-foreground hover:bg-card hover:text-foreground`}">${t}</button>`).join(``)}
      </nav>
      <div class="min-w-0 space-y-3">${l}</div>
      <div class="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
        ${n.productCopy?K(`zip-kit`,k(`download`,`size-3.5`)+` 一键打包全平台素材 (.zip)`):``}
        ${K(`text`,k(`download`,`size-3.5`)+` 下载完整交付文档 (.md)`,{source:vt,file:`delivery`})}
      </div>
      <pre id="${vt}" hidden>${E([a,o,s.full].join(`

---

`))}</pre>
      ${r===`knowledge`?`<pre id="${_t}" hidden>${E(s.draft)}</pre>`:``}
    </div>`,`max-w-2xl`)}function kt(e){return`zhihu-`+(e.replace(/[^a-z0-9_-]/gi,`-`).slice(0,80)||`product`)}async function At(e,t){let n=e.target.closest(`[data-product-export-action]`),r=n?.closest(`[data-product-export]`),i=r&&P.get(r.dataset.productExport??``);if(!n||!i||i.scenario!==`product`||i.id!==r?.dataset.productExport||n.disabled)return;let a=n.dataset.productExportAction,o=kt(i.id),s=n.dataset.source?document.getElementById(n.dataset.source)?.textContent??``:``;if(a===`copy`){try{await navigator.clipboard.writeText(s),t(`已复制`)}catch{t(`无法写入剪贴板，可选中预览文字或下载文档`)}return}if(a===`text`){let e=n.dataset.file?.replace(/[^a-z-]/g,``)||`delivery`;S(o+`-`+e+`.md`,new Blob([s],{type:`text/markdown;charset=utf-8`})),t(`已发起文档下载`);return}let c=i.productCopy;if(a===`zip-kit`){if(!c)return;n.disabled=!0,n.setAttribute(`aria-busy`,`true`);try{let e=new TextEncoder,n=h(i),r=wt(i,n),a=[{name:`01-ad-copy.md`,data:e.encode(St(i,n))},{name:`02-compliance-report.md`,data:e.encode(f(i,n))},{name:`03-zhihu-feedback-draft.md`,data:e.encode(r.full)}];for(let t of[`portrait`,`square`,`landscape`,`story`]){let n=V({...c,posterRatio:t},`export-poster`,i);t===c.posterRatio&&a.push({name:`posters/poster-${t}.svg`,data:e.encode(await De(n))});let r=await Le(n);a.push({name:`posters/poster-${t}-2x.png`,data:new Uint8Array(await r.arrayBuffer())})}let s=ne(a);S(`${o}-campaign-kit.zip`,s),t(`已打包下载全平台 ZIP 投放包（4 画幅 2× PNG + SVG + 3 份文档）`)}catch{t(`ZIP 打包失败，请稍后重试`)}finally{n.disabled=!1,n.removeAttribute(`aria-busy`)}return}let l=n.dataset.ratio===`story`?[`story`,`9:16 竖屏 Story`]:void 0,u=B.find(([e])=>e===n.dataset.ratio)??l,d=a===`all-png`?B:u?[u]:[];if(!c||!d.length)return;let p=[...r.querySelectorAll(`[data-product-export-action="png"], [data-product-export-action="svg"], [data-product-export-action="pdf"], [data-product-export-action="all-png"], [data-product-export-action="zip-kit"]`)];p.forEach(e=>{e.disabled=!0}),n.setAttribute(`aria-busy`,`true`);let m=0;try{for(let[e]of d){let t=V({...c,posterRatio:e},`export-poster`,i),n=a===`svg`||a===`pdf`?a:`png`,r=n===`svg`?new Blob([await De(t)],{type:`image/svg+xml;charset=utf-8`}):n===`pdf`?await Me(t,e):await Le(t);S(o+`-poster-`+e+`.`+n,r),m++}t(m>1?`已发起 3 张海报下载，请查看浏览器下载列表`:`已发起海报下载`)}catch{t(m?`已发起 `+m+` 张下载，其余可逐张重试`:`海报导出失败，请重试`)}finally{p.forEach(e=>{e.disabled=!1}),n.removeAttribute(`aria-busy`)}}var q=`class="btn h-8 whitespace-nowrap" data-variant="outline" data-size="sm"`,J=`hx-target="#main-view" hx-swap="innerHTML"`,jt=(e,t=!1)=>`<span ${t?`data-trace-badge`:``} class="zb-chip zb-chip-mono zb-tone-ok shrink-0" title="${E(e)}"><span>${E(e)}</span></span>`;function Mt(e,t=!1){let n=e.zhihuUrl&&/^https:\/\/(?:[a-z-]+\.)*zhihu\.com\//i.test(e.zhihuUrl)?e.zhihuUrl:``;return`<dl class="mt-2.5 grid gap-2 break-words @xl:grid-cols-3">
    <div class="zb-tone-neutral rounded-lg border border-border bg-card px-2.5 py-2"><dt class="zb-kicker text-[10px] text-muted-foreground">事实出处</dt><dd class="mt-1 text-foreground">${E([e.factLabel,e.factSource,e.factQuote].filter(Boolean).join(` · `)||`未关联 Step 1 已确认事实`)}</dd></div>
    <div class="rounded-lg border border-[color-mix(in_srgb,var(--primary)_28%,transparent)] bg-[var(--info-soft)] px-2.5 py-2"><dt class="zb-kicker text-[10px] text-[var(--info-ink)]">知乎转译</dt><dd class="mt-1 text-foreground">${e.insightTerm?`
      ${E(e.insightTerm)} · 直译「${E(e.insightLiteral??``)}」 → 本地化「${E(e.insightLocalized??``)}」
      ${n?`<a href="${E(n)}" target="_blank" rel="noopener noreferrer" class="font-semibold text-primary underline">查看知乎来源</a>`:``}
      `:`常规英文表达`}</dd></div>
    <div class="rounded-lg border border-[color-mix(in_srgb,var(--ok)_28%,transparent)] bg-[var(--ok-soft)] px-2.5 py-2"><dt class="zb-kicker text-[10px] text-[var(--ok-ink)]">合规守门状态</dt><dd class="mt-1 text-foreground" data-trace-status>${E(t?`卖点已手改，请查阅实时守门结果`:e.complianceTag??`实时核验词语与 Step 1 数值`)}</dd></div>
  </dl>`}function Nt(e){let t=T(e);return t.length?`<div class="zb-tone-danger space-y-2 rounded-xl border border-[color-mix(in_srgb,var(--danger)_40%,transparent)] bg-[var(--danger-soft)] px-3 py-2.5 text-xs" data-product-guard-alert>
    <p class="flex items-center gap-1.5 font-bold text-[var(--danger-ink)]">${k(`alert`,`size-3.5`)}实时风控守门 · ${t.length} 项告警</p>
    <ul class="space-y-2">${t.map(t=>`<li class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-card px-2.5 py-2">
        <div class="min-w-0 break-words"><p class="font-semibold text-[var(--danger-ink)]">${j(t.fieldKey)} · <mark class="zb-hit">${E(t.excerpt)}</mark></p><p class="mt-0.5 text-muted-foreground">${E(t.reason)}</p></div>
        <button type="button" ${q} hx-post="/hx/workbench/${e.id}/product/guard/fix?id=${encodeURIComponent(t.id)}" ${J}>一键换回安全表达</button></li>`).join(``)}</ul>
    <button type="button" ${q} hx-get="/hx/workbench/${e.id}/review" ${J}>返回 03 复查</button>
  </div>`:`<div class="zb-guide zb-tone-ok font-semibold">${k(`shield`,`mt-0.5 size-4`)}<span>✓ 实时风控守门：0 违禁词 · 参数与 Step 1 事实一致</span></div>`}function Pt(e){let t=T(e).length,n=r(e.insights).filter(e=>e.enabled).filter(e=>e.sourceMode!==`custom`&&e.sourceMode!==`ai_inferred`).length,i=e.redteamReport?.overallScore,a=i===void 0?`#9db5d8`:i>=80?`#4ade80`:i>=60?`#fbbf24`:`#f87171`,o=(e,t)=>`<div class="min-w-0 rounded-xl bg-white/[0.07] px-3 py-2.5 ring-1 ring-white/10">
    <div class="zb-kicker zb-banner-muted text-[10px]">${e}</div>
    <div class="mt-1 flex min-w-0 items-baseline gap-1.5 text-white">${t}</div>
  </div>`;return`<div class="zb-banner px-4 py-3.5 sm:px-5" aria-label="生态遥测">
    <div class="grid grid-cols-1 gap-2 @lg:grid-cols-3">
      ${o(`守门状态`,`<span data-telemetry="ok" class="flex min-w-0 items-baseline gap-1.5"><span class="zb-live-dot self-center" style="--dot:#4ade80" aria-hidden="true"></span><span class="zb-num text-xl">0</span><span class="truncate text-[11px] font-semibold text-[#cfe1ff]">违禁词 · 参数一致</span></span>
        <span data-telemetry="alert" class="flex min-w-0 items-baseline gap-1.5"><span class="zb-live-dot self-center" style="--dot:#f87171" aria-hidden="true"></span><span class="zb-num text-xl text-[#fca5a5]">${t||`!`}</span><span class="truncate text-[11px] font-semibold text-[#cfe1ff]">处告警 · 见下方一键换回</span></span>`)}
      ${o(`Red-Team 评分`,i===void 0?`<span class="zb-num text-xl text-[#9db5d8]">—</span><span class="truncate text-[11px] font-semibold text-[#cfe1ff]">尚未压力测试</span>`:`<span class="zb-num text-xl" style="color:${a}">${i}</span><span class="text-[11px] font-semibold text-[#cfe1ff]">/100 可信度</span>`)}
      ${o(`知乎共识`,`<span class="zb-num text-xl">${n}</span><span class="truncate text-[11px] font-semibold text-[#cfe1ff]">条转译已注入文案</span>`)}
    </div>
  </div>`}function Ft(e,t){let n=t.overallScore,r=n>=80?`zb-tone-ok`:n>=60?`zb-tone-warn`:`zb-tone-danger`;return`
    <section id="product-redteam-panel" class="surface-card space-y-4 rounded-2xl p-4 sm:p-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex min-w-0 flex-1 basis-72 items-center gap-3.5">
          <div class="${r} grid size-14 shrink-0 place-items-center rounded-2xl bg-[var(--tone-soft)] ring-1 ring-[color-mix(in_srgb,var(--tone)_30%,transparent)]">
            <span class="zb-num text-[1.4rem] text-[var(--tone-ink)]">${n}</span>
          </div>
          <div class="min-w-0">
            <h3 class="text-sm font-bold text-foreground">海外受众 Red-Team 压力测试 · 可信度 ${n}/100</h3>
            <p class="mt-0.5 break-words text-xs text-muted-foreground">${E(t.summary)}</p>
          </div>
        </div>
        <span class="zb-chip ${t.mode===`heuristic`?`zb-tone-neutral`:`zb-tone-info`}">${k(`sparkles`,`size-3`)}${t.mode===`heuristic`?`规则预检`:`DeepSeek 三角色模拟`}</span>
      </div>
      <div class="zb-meter ${r}" aria-hidden="true"><span style="width:${Math.max(0,Math.min(100,n))}%;background:var(--tone)"></span></div>
      <div class="grid gap-3 @3xl:grid-cols-3">
        ${t.reviews.map(t=>{let n=t.riskLevel===`high`?`zb-tone-danger`:t.riskLevel===`medium`?`zb-tone-warn`:`zb-tone-ok`,r=t.riskLevel===`high`?`高风险`:t.riskLevel===`medium`?`待打磨`:`低风险`;return`<article class="${n} relative flex min-w-0 flex-col gap-2.5 overflow-hidden rounded-xl border border-border bg-card p-3.5 text-xs shadow-xs">
            <span aria-hidden="true" class="absolute inset-x-0 top-0 h-1 bg-[var(--tone)]"></span>
            <div class="flex items-start justify-between gap-2 pt-0.5">
              <div class="flex min-w-0 items-center gap-2">
                <span aria-hidden="true" class="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--navy)] text-[11px] font-bold text-white dark:bg-secondary dark:text-secondary-foreground">${E(t.persona.slice(0,1))}</span>
                <div class="min-w-0">
                  <p class="truncate text-[13px] font-bold text-foreground" title="${E(t.persona)}">${E(t.persona)}</p>
                  <p class="truncate text-[11px] text-muted-foreground">${E(t.roleTag)}</p>
                </div>
              </div>
              <span class="zb-chip shrink-0">${r}</span>
            </div>
            <span class="zb-chip zb-chip-mono zb-tone-info w-fit">${E(j(t.targetField))}</span>
            <p class="flex-1 break-words leading-relaxed text-muted-foreground"><span class="font-semibold text-foreground">挑刺：</span>${E(t.misreading)}</p>
            ${t.suggestedFix?`<div class="zb-diff-add break-words px-2.5 py-2 font-mono text-[11px] text-foreground">建议改写：${E(t.suggestedFix)}</div>`:``}
            <div class="flex flex-wrap items-center gap-2 pt-0.5">
              ${t.applied?`<span class="zb-chip zb-tone-ok">${k(`check`,`size-3`)}已采纳并刷新海报</span>`:`<button type="button" ${q} onclick="window.zbApplyRedTeamFix?.('${e.id}', '${E(t.id)}')">一键采纳改写</button>`}
              ${t.zhihuTopic?`<button type="button" class="btn h-8 whitespace-nowrap" data-variant="ghost" data-size="sm"
                onclick="window.zbQueueZhihuTopic?.('${e.id}', '${E(t.id)}')">带回知乎提问</button>`:``}
            </div>
          </article>`}).join(``)}
      </div>
    </section>`}function It(e){let t=e.productCopy;if(!t)return`<p class="text-muted-foreground">请先生成英文广告文案</p>`;let n=`/hx/workbench/`+e.id+`/product`,r=t.syncedFingerprint!==Ve(e),i=new Set(t.userEditedFields),a=e.adLawFindings.find(n=>n.market===e.market&&n.injectDisclaimer&&n.selectedOption===`rewrite`&&t.disclaimer?.includes(n.injectDisclaimer)),o=`<button type="button" ${q} hx-post="${n}/sync?regenerate=1" hx-confirm="按最新规则重生成会覆盖已手改的字段。继续？" ${J}>同步上游并重生成</button>`,s=(e,n=oe[e],r=``)=>{let i=`name="${e}" data-product-field="${e}"`,a=E(t[e]??``);return`<label class="block min-w-0 space-y-1.5 text-sm font-semibold">
      <span class="flex flex-wrap items-center justify-between gap-1">${n}${r?jt(r):``}</span>
      ${e===`subheadline`?`<textarea class="textarea w-full resize-y text-sm" ${i} rows="3" maxlength="4800">${a}</textarea>`:`<input class="input h-9 w-full text-sm ${e===`headline`?`font-semibold`:``}" ${i} value="${a}" maxlength="${e===`disclaimer`?1500:400}">`}</label>`},c=I(e),l=c===`audit`?ae(e):``,u=c===`audit`?`<div class="rounded-xl border border-[color-mix(in_srgb,var(--primary)_30%,transparent)] bg-[var(--info-soft)]/50 p-3 text-xs space-y-2" data-studio-mode="audit">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 font-semibold text-foreground">
            ${k(`shield`,`size-3.5 text-primary`)}
            <span>文案审核与修改模式</span>
            <span class="zb-chip zb-tone-info">已上传宣传推广文案</span>
          </div>
          <button type="button" class="btn h-7 whitespace-nowrap" data-variant="primary" data-size="xs"
            onclick="window.zbAiGenerateOrAuditProduct?.('${e.id}')">${k(`sparkles`,`size-3`)}AI 审核并修改原推广文案</button>
        </div>
        <details class="rounded-lg border border-border bg-card/90 px-2.5 py-1.5 text-muted-foreground">
          <summary class="cursor-pointer font-medium text-foreground">展开对照：您上传的原始宣传推广文案</summary>
          <pre class="mt-2 max-h-40 overflow-y-auto whitespace-pre-wrap break-words font-sans text-[11px] leading-relaxed">${E(l.slice(0,2500))}</pre>
        </details>
      </div>`:`<div class="rounded-xl border border-[color-mix(in_srgb,var(--ok)_35%,transparent)] bg-[var(--ok-soft)]/60 p-3 text-xs flex flex-wrap items-center justify-between gap-2" data-studio-mode="generate">
        <div class="min-w-0 flex-1">
          <p class="flex items-center gap-1.5 font-semibold text-foreground">${k(`sparkles`,`size-3.5 text-[var(--ok)]`)}<span>从零生成模式 · 未上传推广文案</span></p>
          <p class="mt-0.5 text-muted-foreground">系统将完全基于已核验的原始产品素材与知乎转译策略，为您从零撰写合规的海外宣传推广文案。</p>
        </div>
        <button type="button" class="btn h-7 whitespace-nowrap" data-variant="primary" data-size="xs"
          onclick="window.zbAiGenerateOrAuditProduct?.('${e.id}')">${k(`sparkles`,`size-3`)}AI 根据原始素材生成推广文案</button>
      </div>`;return`
    <section data-product-studio="${e.id}" class="min-w-0 space-y-4">
      ${Pt(e)}
      <div class="surface-card min-w-0 space-y-4 rounded-2xl p-4 sm:p-5">
        <header class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-lg font-bold tracking-[-0.01em]">英文广告与海报文案</h2>
          <div class="flex flex-wrap gap-2">
            <button type="button" ${q} data-right-panel-toggle data-right-panel-open-only aria-controls="workspace-right-panel"
              aria-expanded="false">展开实时海报预览</button>
            <button type="button" id="product-redteam-btn" ${q}
              onclick="window.zbRunProductRedTeam?.('${e.id}')">${k(`shield`,`size-3.5`)}海外受众压力测试</button>
            <button type="button" class="btn zb-btn-glow h-8 whitespace-nowrap" data-variant="primary" data-size="sm"
              onclick="window.zbAiRewriteProduct?.('${e.id}')">${k(`sparkles`,`size-3.5`)}AI 一键润色</button>
          </div>
        </header>
        ${u}
        ${r?`<div class="zb-guide zb-tone-warn flex-wrap items-center justify-between">
          <span class="flex items-center gap-1.5 font-semibold">${k(`refresh`,`size-3.5`)}上游事实/转译/排查已更新</span>
          <div class="flex flex-wrap gap-2">
            <button type="button" ${q} hx-post="${n}/sync" ${J}>同步最新规则</button>
            ${i.size?o:``}
          </div></div>`:i.size?`<div class="flex justify-end">${o}</div>`:``}
        <form hx-post="${n}/save" ${J} class="space-y-4">
          <div class="grid gap-3 sm:grid-cols-2">${s(`brand`)}${s(`eyebrow`)}</div>
          ${s(`headline`)}${s(`subheadline`)}
          ${t.supplementalTraces?.length?`<details class="rounded-xl border border-border bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
            <summary class="cursor-pointer font-semibold text-foreground">副标题溯源</summary>
            ${t.supplementalTraces.map(e=>Mt(e,i.has(`subheadline`))).join(``)}</details>`:``}
          <fieldset class="space-y-3">
            <legend class="mb-2 flex items-center gap-2 text-sm font-semibold">卖点（Selling Points）<span class="zb-chip zb-tone-info">事实 → 知乎 → 合规 全链溯源</span></legend>
            ${Array.from({length:3},(e,n)=>{let r=t.bulletTraces?.[n]??{},a=i.has(`bullet:`+n),o=r.unitTag||r.conflictDecision;return`<div data-trace-group class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2.5 gap-y-1.5 text-xs">
                <span aria-hidden="true" class="mt-1 grid size-7 place-items-center rounded-lg bg-primary font-mono text-[12px] font-bold text-primary-foreground shadow-[0_4px_10px_rgba(5,109,232,0.28)]">${String(n+1).padStart(2,`0`)}</span>
                <div class="flex min-w-0 items-center gap-1.5">
                  <input class="input h-9 min-w-0 flex-1 text-sm" aria-label="卖点 ${n+1}" name="bullet${n}" data-product-field="bullet:${n}" value="${E(t.bullets[n]??``)}" maxlength="600">
                  ${o&&!a?jt(o.length>22?o.slice(0,21)+`…`:o,!0):``}
                </div>
                <details class="col-start-2 rounded-xl border border-border bg-muted/50 px-2.5 py-2 text-muted-foreground">
                  <summary class="flex cursor-pointer flex-wrap items-center gap-1.5 font-medium text-foreground">
                    <span class="zb-chip zb-tone-neutral max-w-full"><span>事实：${E(r.factLabel||`待补充`)}</span></span>
                    <span aria-hidden="true" class="text-muted-foreground">→</span>
                    <span class="zb-chip ${r.insightTerm?`zb-tone-info`:`zb-tone-neutral`} max-w-full"><span>知乎：${E(r.insightTerm||`常规表达`)}</span></span>
                    <span aria-hidden="true" class="text-muted-foreground">→</span>
                    <span class="zb-chip zb-tone-ok">合规：实时核验</span>
                  </summary>
                  ${Mt(r,a)}
                </details>
              </div>`}).join(``)}
          </fieldset>
          <div class="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            ${s(`disclaimer`,`免责脚注（Disclaimer）`,a?`FDA 排雷注入`:``)}
            ${s(`cta`,`行动按钮（CTA）`)}
          </div>
          <div class="flex flex-wrap items-start justify-end gap-2">
            <div class="min-w-0 flex-1 basis-52" data-product-guard aria-live="polite">${Nt(e)}</div>
            <button type="submit" class="btn h-9 self-end" data-variant="outline" data-size="sm">保存并重绘海报</button>
          </div>
        </form>
      </div>
      ${e.redteamReport?Ft(e,e.redteamReport):``}
    </section>`}var Y=`hx-target="#main-view" hx-swap="innerHTML"`,Lt=`class="btn h-8 whitespace-nowrap" data-variant="outline" data-size="sm"`,Rt={live:`知乎实检`,cache:`本地缓存`,seed:`知乎站内检索`,ai_inferred:`AI 语境推断`,custom:`自定义术语`};function zt(){return`<button type="button" ${Lt} data-right-panel-toggle aria-controls="workspace-right-panel" aria-expanded="false">
    <span data-right-panel-label>展开预览</span>
  </button>`}function Bt(e,t,n,r,i){let a=t===`theme`,o=r.map(([n,r,o,s])=>`<button type="button" id="live-poster-${t}-${n}"
      class="btn h-8 bg-card aria-pressed:border-primary aria-pressed:bg-[var(--info-soft)] aria-pressed:font-semibold aria-pressed:text-[var(--info-ink)] aria-pressed:shadow-[0_0_0_2px_color-mix(in_srgb,var(--primary)_18%,transparent)] ${a?`min-w-0 gap-1 px-1 text-[11px]`:`px-2 text-xs`}"
      data-variant="outline" data-size="sm" aria-pressed="${i===n}" hx-post="${e}&${t}=${n}" ${Y}>${o&&s?`<span aria-hidden="true" class="size-3 shrink-0 rounded-full border border-foreground/15" style="background:linear-gradient(135deg,${o} 50%,${s} 50%)"></span>`:``}${r}</button>`).join(``);return`<div class="${a?`space-y-1.5`:`flex flex-wrap items-center gap-1.5`}" role="group" aria-label="${n}">
    <span class="zb-kicker mr-1 block w-14 text-[10px] text-muted-foreground">${n}</span>
    ${a?`<div class="grid grid-cols-2 gap-1.5 min-[375px]:grid-cols-4">${o}</div>`:o}
  </div>`}function X(e,t,n){return`<section class="surface-card overflow-hidden rounded-xl">
    <h3 class="flex items-center gap-2 border-b border-border bg-[color-mix(in_srgb,var(--muted)_60%,var(--card))] px-3 py-2.5 text-sm font-bold"><span aria-hidden="true" class="h-3.5 w-1 rounded-full bg-primary"></span>${e}</h3>
    ${t.length?`<ul class="divide-y divide-border px-3">${t.map(e=>`<li class="space-y-1 py-2.5">${e}</li>`).join(``)}</ul>`:`<p class="px-3 py-2.5 text-muted-foreground">${n}</p>`}
  </section>`}function Vt(e,t){let n=T({...e,productCopy:t});return X(`04 成稿守门与手改记录`,[`<p class="font-medium ${n.length?`text-destructive`:`text-secondary-foreground`}">实时守门 · ${n.length} 告警</p>`,...n.map(e=>`<p class="font-medium text-destructive">${j(e.fieldKey)} · ${E(e.excerpt)}</p>
      <p class="text-muted-foreground">${E(e.reason)}</p>`),...(e.productGuardHistory??[]).map(e=>`<p class="font-medium">${j(e.field)} · ${E(e.excerpt)}</p>
      <p class="text-muted-foreground">${e.replacement===void 0?`已拦截润色候选`:e.replacement?`已换为 ${E(e.replacement)}`:`已清空命中字段`}</p>`),...(t.userEditedFields??[]).map(e=>`<p class="font-medium">手改 · ${j(e)}</p>
      <p class="text-muted-foreground">${E(M(t,e)||`已清空`)}</p>`)],``)}function Ht(e,t,n){let i=(t,n,r)=>P.isStepUnlocked(e,t)?`<a data-right-panel-jump class="font-medium text-primary underline-offset-4 hover:underline"
      href="#/workbench/${E(e.id)}/${t}" hx-get="/hx/workbench/${E(e.id)}/${t}${r?`?tab=`+r:``}" ${Y}>${n}</a>`:`<span class="text-muted-foreground">完成前序步骤后可处理</span>`,a=e.facts.filter(e=>e.kind===`conflict`&&e.selectedOption),o=r(e.insights).filter(e=>e.enabled),s=[...n.adLaw,...n.cultural];return`
    ${X(`01 事实拍板`,[...a.map(e=>`<p class="font-medium">${E(e.label)} · ${E(O(e))}</p>
        <p class="text-muted-foreground">${E(e.source)}</p>`),...n.pendingFacts.map(e=>`<p class="font-medium">${E(e.label)} · 待拍板</p>
        <p class="text-muted-foreground">${E(e.source)}</p>${i(`materials`,`去拍板`)}`)],`暂无待拍板事实或冲突记录`)}
    ${X(`02 知乎语境改写`,o.map(e=>{let t=e.zhihuUrl&&/^https:\/\/(?:[\w-]+\.)*zhihu\.com\//i.test(e.zhihuUrl)?e.zhihuUrl:F(e.term+` 出海 英文`),n=e.sourceMode??`seed`;return`<p class="font-medium">${E(e.term)}</p>
        <p>${E(e.literal)} → ${E(e.localized)}</p>
        <p class="text-muted-foreground">${E(e.reason)}</p>
        <span class="zb-chip zb-tone-info">${Rt[n]}</span>
        <a href="${E(t)}" target="_blank" rel="noopener noreferrer" class="ml-1 font-semibold text-primary hover:underline">${n===`live`||n===`cache`?`查看知乎依据`:`知乎相关检索`} ↗</a>`}),`暂无启用的知乎转译`)}
    ${X(`03 法规与礼节拦截`,[...s.flatMap(e=>{let t=m(e);return t?[`<p class="font-medium">${E(e.title)} · ${E(t.label)}</p>
          ${t.preview?`<p>${E(t.preview)}</p>`:``}
          <p class="text-muted-foreground">${E(e.location)} · ${E(e.reason)}</p>`]:[]}),...n.blockers.map(e=>`<p class="font-medium text-destructive">${E(e.title)} · 阻断未解除</p>
        <p class="text-muted-foreground">${E(e.location)} · ${E(e.reason)}</p>
        ${i(`review`,`去处理`,`dimension`in e?`customs`:`adlaw`)}`)],`暂无已选改写或未解除阻断项`)}
    <div data-live-guard-record>${Vt(e,t)}</div>`}function Ut(e,t,n,r,i){let a=te(),o=a.arkPosterConfigured,s=t.aiPosterTemplate??`spotlight`,c=Pe.find(([e])=>e===s)?.[2]??``,l=t.aiPosterText??Ee(t),u=t.aiPosters?.[t.posterRatio],d=u?.template===s,f=B.find(([e])=>e===t.posterRatio)?.[1]??`当前画幅`,p=E(e.id),m=(e,t,n,r=``)=>`<label class="grid gap-0.5">
      <span class="text-[11px] text-muted-foreground">${t}</span>
      <input name="${e}" value="${E(n)}" placeholder="${E(r)}" maxlength="120" class="input h-8 w-full text-xs"
        onchange="window.zbSaveAiPosterText?.('${p}')">
    </label>`;return`<div id="ai-poster-panel" class="space-y-2.5">
    ${o?``:`<p class="zb-chip zb-tone-warn w-full justify-center">${a.checked?`后端未配置火山引擎 Key（ARK_API_KEY），暂不能生成`:`正在连接后端服务…`}</p>`}
    ${Gt(e,t,r,i)}
    <p class="text-[11px] font-semibold text-foreground">风格模板</p>
    <div class="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="海报风格模板">
      ${Pe.map(([e,t,r])=>`<button type="button" role="radio" aria-checked="${e===s}" title="${E(r)}"
        hx-post="${n}&template=${e}" ${Y}
        class="min-h-8 cursor-pointer rounded-lg border border-border bg-card px-1.5 text-xs font-medium text-muted-foreground hover:text-foreground aria-checked:border-primary aria-checked:bg-[var(--info-soft)] aria-checked:font-semibold aria-checked:text-[var(--info-ink)]">${t}</button>`).join(``)}
    </div>
    <p class="text-[11px] text-muted-foreground">${E(c)}</p>
    <details class="rounded-lg border border-border px-2.5 py-2">
      <summary class="cursor-pointer font-semibold text-foreground">海报文字<span class="font-normal text-muted-foreground"> · 已按核验文案预填，模型会逐字绘制</span></summary>
      <div class="mt-2 grid gap-1.5">
        ${m(`ai-name`,`产品名`,l.name)}
        ${m(`ai-headline`,`主标题`,l.headline)}
        ${[0,1,2].map(e=>m(`ai-badge-${e}`,`参数 ${e+1}`,l.badges[e]??``,`数字 · 说明，如 20 m · Water-resistant`)).join(``)}
        ${m(`ai-cta`,`按钮文字`,l.cta)}
      </div>
    </details>
    <button type="button" id="ai-poster-run" class="btn zb-btn-glow h-9 w-full" data-variant="primary" ${o?``:`disabled`}
      onclick="window.zbGenerateAiPoster?.('${p}', '${r}', '${i}')">${k(`sparkles`,`size-4`)}${d?`重新生成`:`生成商业海报`}</button>
    <p class="text-center text-[11px] text-muted-foreground">${E(f)} · 约 20–40 秒 · Seedream 2048 px 级高清 · 文字由模型绘制</p>
    ${u&&u.texts.length?`<details class="rounded-lg bg-[color-mix(in_srgb,var(--muted)_55%,var(--card))] px-2.5 py-2" open>
      <summary class="cursor-pointer font-semibold text-foreground">${k(`check`,`mr-1 inline size-3.5 align-[-2px] text-primary`)}文字核对 · 模型按以下 ${u.texts.length} 段文字绘制</summary>
      <p class="mt-1 text-muted-foreground">放大海报逐条对照；有拼写错误或多出的文字、参数时，点「重新生成」或换个模板。</p>
      <ol class="mt-1.5 space-y-1">${u.texts.map((e,t)=>`<li class="flex gap-2"><span class="zb-num w-4 shrink-0 text-muted-foreground">${t+1}</span><span class="min-w-0 break-words font-medium text-foreground">${E(e)}</span></li>`).join(``)}</ol>
    </details>`:``}
  </div>`}function Wt(e,t,n,r,i,a){let o=E(e.id),s=!!t.productImageDataUrl,c=!s&&!!je(t,e),l=s?`已上传`:c?`官方产品图`:`未设置`,u=`class="btn h-7 whitespace-nowrap px-2 text-xs" data-variant="outline" data-size="sm"`;return`<div class="flex flex-wrap items-center gap-1.5">
    <span class="text-xs font-semibold text-foreground">产品图</span>
    <span class="zb-chip ${s||c?`zb-tone-ok`:`zb-tone-warn`} mr-auto">${l}</span>
    <input id="product-image-file" type="file" accept="image/png,image/jpeg,image/webp" class="sr-only" tabindex="-1" aria-label="上传产品图文件"
      data-refresh-url="/hx/workbench/${o}/${i}?tab=${a}" onchange="window.zbUploadProductImage?.('${o}', this)">
    <button type="button" id="product-image-pick" ${u} onclick="document.getElementById('product-image-file')?.click()">${s?`更换产品图`:`上传产品图`}</button>
    ${s?`<button type="button" id="product-image-cutout" ${u} onclick="window.zbCutoutProductImage?.('${o}', '${i}', '${a}')">智能去背</button>`:``}
    ${s?`<button type="button" ${u} hx-post="${n}/image/clear${r}" ${Y}>移除产品图</button>`:``}
  </div>`}function Gt(e,t,n,r){let i=E(e.id),a=je(t,e),o=t.productImageDataUrl?`已上传`:a?`官方产品图`:`未设置`;return`<div class="space-y-2 rounded-lg border border-border p-2.5">
    <div class="flex items-center gap-2.5">
      <span class="grid size-12 shrink-0 place-items-center overflow-hidden rounded-md bg-[color-mix(in_srgb,var(--muted)_70%,var(--card))] ring-1 ring-border">${a?`<img src="${E(a)}" alt="参考产品图" class="max-h-full max-w-full object-contain">`:k(`file`,`size-4 text-muted-foreground`)}</span>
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
          ${te().supportedImageModels.map(e=>`<option value="${E(e.id)}" ${g().imageModel===e.id?`selected`:``}>${E(e.label)}</option>`).join(``)}
        </select>
        <button type="button" id="hero-gen-run" class="btn zb-btn-glow h-8 whitespace-nowrap" data-variant="primary" data-size="sm"
          onclick="window.zbGenerateHeroImage?.('${i}', '${n}', '${r}')">生成产品图</button>
      </div>
    </div>
  </div>`}function Kt(e,t,n){let r=t!==`content`||!e.productCopy,i=r?U(e,{preserveUserEdits:!0}):e.productCopy,a=h(e),o=E(e.id),s=`/hx/workbench/${o}/product`,c=`?step=${t}&tab=${n}`,l=s+`/poster`+c,u=B.find(([e])=>e===i.posterRatio)?.[1]??`4:5 竖版`,d=Te.find(([e])=>e===i.posterTheme)?.[1]??``,f=ke.find(([e])=>e===(i.posterLayout??`editorial`))?.[1]??``,p=i.aiPosters?.[i.posterRatio],m=Ie(i),g=i.posterSource??(p?`ai`:`vector`),_=e=>Pe.find(([t])=>t===e)?.[1]??e,v=i.aiPosterTemplate??`spotlight`,y=g===`ai`?m?m.template===v?``:`「${_(v)}」还没有生成 · 当前画面是「${_(m.template)}」· 点下方「生成商业海报」`:`${u}还没有 AI 海报 · 在下方选模板后生成`:``,b=m?`AI · ${_(m.template)} · ${u}`:g===`ai`?`AI 海报待生成 · 当前为矢量预览 · ${u}`:`${f} · ${d} · ${u}`;return`
    <div class="zb-header flex shrink-0 items-center gap-2 px-3 py-2.5 sm:px-4">
      <div role="tablist" aria-label="实时预览" class="zb-seg-group grid min-w-0 flex-1 grid-cols-2">
        ${[[`poster`,`实时海报`],[`changes`,`改动留痕`]].map(([e,t])=>`<button type="button"
          id="live-tab-${e}" data-live-tab="${e}" role="tab" aria-controls="live-panel-${e}"
          aria-selected="${e===`poster`}" tabindex="${e===`poster`?0:-1}"
          class="zb-seg-tab min-h-8 w-full px-2 text-xs sm:text-sm">${t}</button>`).join(``)}
      </div>
      <button type="button" id="workspace-right-dismiss" data-right-panel-close
        class="btn xl:hidden" data-variant="ghost" data-size="icon-sm" aria-label="关闭实时预览">${k(`x`)}</button>
    </div>
    <div id="workspace-right-scroll" role="region" aria-label="海报与改动记录" tabindex="0" class="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <div id="live-panel-poster" role="tabpanel" aria-labelledby="live-tab-poster" class="space-y-3 p-3 sm:p-4">
        <div class="flex flex-wrap items-center gap-1.5 text-xs" aria-live="polite">
          <span class="zb-chip ${r?`zb-tone-info`:`zb-tone-ok`}"><span class="zb-live-dot" style="--dot:var(--tone)" aria-hidden="true"></span>${r?`草稿预览 · 随步骤实时更新`:`成稿模式`}</span>
          ${a.pendingFacts.length?`<span class="zb-chip zb-tone-warn">含 ${a.pendingFacts.length} 项待拍板</span>`:``}
          ${a.blockers.length?`<span class="zb-chip zb-tone-danger">含 ${a.blockers.length} 项阻断红线</span>`:``}
        </div>
        ${Wt(e,i,s,c,t,n)}
        <figure class="zb-pedestal">
          <div class="mb-2 flex items-center justify-between gap-2 px-0.5">
            <span class="zb-kicker min-w-0 truncate text-[10px] text-[#9cc6ff]">${E(b)}</span>
            <button type="button" data-poster-zoom-open="live-poster-canvas" aria-label="放大查看海报" title="放大查看"
              class="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-white/12 px-2 text-[11px] font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/22 focus-visible:outline-2 focus-visible:outline-[#9cc6ff]">${k(`expand`,`size-3.5`)}放大</button>
          </div>
          <div class="zb-pedestal-frame relative">
            <div id="live-poster-canvas" data-poster-zoom class="grid w-full place-items-center [&>svg]:block [&>svg]:h-auto [&>svg]:w-full">
              ${V(i,`live-poster`,e)}
            </div>
            ${y?`<div class="pointer-events-none absolute inset-0 grid place-items-center bg-[#04102a]/45 p-4 backdrop-blur-[1px]" data-poster-notice>
              <span class="rounded-full bg-[#04102a]/80 px-3 py-1.5 text-center text-[11px] font-semibold text-white ring-1 ring-white/20">${E(y)}</span>
            </div>`:``}
          </div>
          <figcaption class="mt-2 text-center text-[11px] text-[#bcd3f5]">${m?`点击画面放大查看 · 图中文字由模型绘制，请在下方逐条核对`:`点击画面放大查看 · 点击标题、卖点或脚注可反查左侧出处`}</figcaption>
        </figure>
        <section class="surface-card space-y-3 rounded-xl p-3 text-xs" aria-label="海报设置">
          ${Bt(l,`ratio`,`画幅`,B,i.posterRatio)}
          <div class="zb-seg-group grid w-full grid-cols-2" role="group" aria-label="海报来源">
            ${[[`vector`,`矢量版式`],[`ai`,`AI 商业海报`]].map(([e,t])=>`<button type="button" aria-pressed="${g===e}"
              hx-post="${l}&source=${e}" ${Y}
              class="zb-seg-tab min-h-8 w-full px-2 text-xs">${t}</button>`).join(``)}
          </div>
          ${g===`ai`?Ut(e,i,l,t,n):`${Bt(l,`theme`,`配色`,Te,i.posterTheme)}
               ${Bt(l,`layout`,`版式`,ke,i.posterLayout??`editorial`)}
               <p class="text-[11px] text-muted-foreground">矢量版式即点即改，文字与左侧核验文案实时同步，可点海报反查出处。</p>`}
        </section>
        <div class="grid grid-cols-3 gap-1.5">
          <button type="button" class="btn h-8 px-1.5" data-size="sm" onclick="window.zbDownloadPosterPng?.('${o}-poster.png', document.getElementById('live-poster-canvas')?.innerHTML || '')">${k(`download`,`size-3.5`)} 下载 PNG</button>
          <button type="button" class="btn h-8 bg-card px-1.5" data-variant="outline" data-size="sm" onclick="window.zbDownloadPosterSvg?.('${o}-poster.svg', document.getElementById('live-poster-canvas')?.innerHTML || '')">下载 SVG</button>
          <button type="button" class="btn h-8 bg-card px-1.5" data-variant="outline" data-size="sm" onclick="window.zbDownloadPosterPdf?.('${o}-poster.pdf', document.getElementById('live-poster-canvas')?.innerHTML || '', '${i.posterRatio}')">下载 PDF</button>
        </div>
      </div>
      <div id="live-panel-changes" role="tabpanel" aria-labelledby="live-tab-changes" hidden
        class="space-y-3 p-3 text-xs [overflow-wrap:anywhere] sm:p-4">
        ${Ht(e,i,a)}
      </div>
    </div>`}var Z=`.srt,.md,.txt,.csv,.docx,.pdf`,qt=20971520,Jt=2e5;function Yt(e){return{name:e.name,size:e.size>=1024?(e.size/1024).toFixed(1)+` KB`:e.size+` B`,type:e.name.includes(`.`)?e.name.split(`.`).at(-1).toUpperCase():`文件`,content:``,bytes:e.size}}function Xt(e){let t=e.type===`PDF`?`扫描件或离线模式无法直接读取 PDF，请粘贴文字补录`:`文档解析服务暂不可用，请粘贴 Word 正文补录`;return{...e,status:`unsupported`,note:t}}async function Zt(e,t){try{let n=new TextDecoder(`utf-8`,{fatal:!0}).decode(await e.arrayBuffer());if(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffd]/.test(n))throw Error(`binary`);if(!n.trim())return{...t,status:`unsupported`,note:`文件里没有读到文字，请粘贴补录`};let r=n.length>Jt?`已读取前 20 万字符，可补录剩余内容`:void 0;return{...t,content:n.slice(0,Jt),status:`parsed`,note:r}}catch{return{...t,status:`failed`,note:`文件无法以 UTF-8 读取，请另存为 UTF-8 或粘贴补录`}}}function Qt(e){return new Promise((t,n)=>{let r=new FileReader;r.onload=()=>t(String(r.result).split(`,`,2)[1]??``),r.onerror=()=>n(r.error),r.readAsDataURL(e)})}async function $t(e,t=[]){let n=e.reduce((e,t)=>e+t.size,0)+t.reduce((e,t)=>e+(t.bytes??0),0);if(e.length+t.length>10||n>qt)throw Error(`一次最多上传 10 份文件，总大小不能超过 20 MiB`);let r=e.map(Yt),i=[];if(await Promise.all(e.map(async(e,t)=>{let n=r[t];if([`MD`,`TXT`,`CSV`,`SRT`].includes(n.type))r[t]=await Zt(e,n);else if([`PDF`,`DOCX`].includes(n.type))try{i.push({index:t,name:e.name,content_b64:await Qt(e)})}catch{r[t]={...n,status:`failed`,note:`无法读取文件，请重新选择或粘贴补录`}}else r[t]={...n,status:`unsupported`,note:`暂不支持此文件格式，请粘贴补录`}})),!i.length)return r;try{let e=await fetch(`/api/product/parse-files`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({files:i.map(({name:e,content_b64:t})=>({name:e,content_b64:t}))}),signal:AbortSignal.timeout(18e3)});if(!e.ok)throw Error(`parse service unavailable`);let t=await e.json();if(!t.ok||t.files?.length!==i.length)throw Error(`invalid parse response`);i.forEach(({index:e},n)=>{let i=t.files[n];r[e]={...r[e],status:i.status,note:i.note,content:i.status===`parsed`?i.content.slice(0,Jt):``}})}catch{for(let{index:e}of i)r[e]=Xt(r[e])}return r}var Q=`hx-target="#main-view" hx-swap="innerHTML"`,$=`class="btn" data-variant="outline" data-size="xs"`,en=/^\s*[-+]?\d/;function tn(e,t,n,r){return`<div class="zb-stat ${e} min-w-0">
    <div class="truncate text-[11px] font-semibold leading-tight text-muted-foreground sm:text-xs">${t}</div>
    <div class="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
      <span class="zb-num text-[1.6rem] sm:text-[1.85rem]">${n}</span>
      <span class="whitespace-nowrap text-[11px] font-medium text-[var(--tone-ink)]">${r}</span>
    </div>
  </div>`}function nn(e,t,r,i){let o=e.facts.filter(e=>a(e)&&e.status!==`confirmed`).length,s=e.sources.length-r,c=I(e),l=e.sources.filter(n).length,u=e.sources.length-l,d=[tn(r?`zb-tone-warn`:`zb-tone-info`,`已解析资料`,`${s}/${e.sources.length}`,r?`${r} 份待补录`:`${u} 原始 · ${l} 文案`),tn(t?`zb-tone-warn`:`zb-tone-ok`,`待拍板冲突`,String(t),t?`推荐项已标出`:`已全部拍板`),tn(i?`zb-tone-danger`:`zb-tone-ok`,`已隔离未证实宣称`,String(i),i?`03 步拦截`:`未发现`)],f=c===`audit`?`<div class="zb-guide zb-tone-info" data-workflow-mode="audit">${k(`shield`,`mt-0.5 size-4`)}<span><strong>当前模式：文案审核与修改模式</strong>（已上传 ${l} 份宣传推广文案）· 系统将对照原始产品素材逐条审核冲突与违规词，并为您改写为合规海外文案。</span></div>`:`<div class="zb-guide zb-tone-ok" data-workflow-mode="generate">${k(`sparkles`,`mt-0.5 size-4`)}<span><strong>当前模式：无文案 · 从原始素材生成推广文案模式</strong> · 未检测到宣传推广文案，系统将完全依据已核验的原始产品素材，在后续步骤从零生成合规海外推广文案（也可随时补传推广文案切换为审核模式）。</span></div>`,p=`<span class="zb-guide zb-tone-ok">${k(`check`,`mt-0.5 size-4`)}<span><strong>资料已核验</strong>：点击底部「下一步」，进入知乎语境转译。</span></span>`;return t?p=`<span class="zb-guide zb-tone-warn">${k(`arrowRight`,`mt-0.5 size-4`)}<span><strong>先拍板 ${t} 处冲突</strong>：系统已按资料可信度标出「推荐」项，点选后右侧海报立即更新。</span></span>`:r?p=`<span class="zb-guide zb-tone-warn">${k(`arrowRight`,`mt-0.5 size-4`)}<span><strong>${r} 份资料读不出文字</strong>：展开「粘贴补录」贴入正文，系统会自动提取事实。</span></span>`:o&&(p=`<span class="zb-guide zb-tone-info">${k(`arrowRight`,`mt-0.5 size-4`)}<span><strong>还有 ${o} 条规格未核对</strong>：可逐条确认，也可在规格矩阵里一次确认全部。</span></span>`),`<div class="space-y-2.5">
    <div class="grid grid-cols-3 gap-2.5 sm:gap-3">${d.join(``)}</div>
    ${f}
    ${p}
  </div>`}function rn(e,t,n){let r=!!(t.status&&t.status!==`parsed`),i=`${e}/sources/${encodeURIComponent(t.id)}`;return`
    <div class="min-w-0 rounded-xl border ${r?`border-[color-mix(in_srgb,var(--warn)_45%,transparent)] bg-[var(--warn-soft)]`:n?`border-[color-mix(in_srgb,var(--primary)_35%,transparent)] bg-[var(--info-soft)]/35`:`border-border bg-card`} p-3">
      <div class="flex items-center gap-3">
        <span class="flex size-10 shrink-0 items-center justify-center rounded-lg font-mono text-[10px] font-bold ${r?`bg-[var(--warn)] text-white dark:text-[#2a1800]`:n?`bg-primary text-primary-foreground`:`bg-[var(--navy)] text-white dark:bg-secondary dark:text-secondary-foreground`}">${E(t.type)}</span>
        <div class="min-w-0 flex-1">
          <div class="break-words text-[13px] font-semibold leading-snug" title="${E(t.name)}">${E(t.name)}</div>
          <div class="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground"><span class="font-mono">${E(t.size)}</span>
            <span class="zb-chip ${r?`zb-tone-warn`:`zb-tone-ok`}">${r?`无法读出文字`:`已解析`}</span>
            ${t.category?`<span class="zb-chip zb-tone-neutral text-[10px]">${E(t.category)}</span>`:``}
            <span class="ml-auto flex items-center gap-0.5">
              <button type="button" hx-post="${i}/role" ${Q}
                class="btn h-6 px-1.5 text-[11px] text-muted-foreground hover:text-foreground" data-variant="ghost" data-size="xs"
                title="${n?`移入原始产品素材区作为事实依据`:`移入宣传推广文案区作为待审初稿`}">
                ${n?`移至原始素材`:`移至推广文案`}
              </button>
              <button type="button" hx-post="${i}/delete" ${Q}
                class="btn h-6 px-1.5 text-[11px] text-muted-foreground hover:text-destructive" data-variant="ghost" data-size="xs"
                aria-label="删除 ${E(t.name)}">
                ${k(`trash`,`size-3`)}移除
              </button>
            </span>
          </div>
        </div>
      </div>
      ${t.note&&!r?`<p class="mt-2 text-xs text-muted-foreground">${E(t.note)}</p>`:``}
      ${r?`
        <details class="mt-2 text-xs">
          <summary class="w-fit cursor-pointer rounded-lg border border-[color-mix(in_srgb,var(--warn)_45%,transparent)] bg-card px-2.5 py-1 font-semibold text-[var(--warn-ink)]">粘贴补录</summary>
          ${t.note?`<p class="mt-1.5 text-muted-foreground">${E(t.note)}</p>`:``}
          <form hx-post="${i}/paste" ${Q} class="mt-2 space-y-2">
            <textarea class="textarea w-full bg-card" name="text" rows="4" maxlength="200000" required aria-label="补录 ${E(t.name)} 正文" placeholder="粘贴文件正文"></textarea>
            <button type="submit" ${$}>保存补录</button>
          </form>
        </details>`:``}
    </div>`}function an(e,t){let n=encodeURIComponent(e);return t===`evidence`?`
      <details class="relative">
        <summary class="btn cursor-pointer list-none text-primary" data-variant="outline" data-size="xs">
          ${k(`upload`,`size-3.5`)} 上传原始素材 ▾
        </summary>
        <div class="absolute right-0 z-20 mt-1.5 w-56 rounded-xl border border-border bg-popover p-1.5 text-xs shadow-lg">
          <p class="px-2 py-1 text-[10px] font-semibold text-muted-foreground">选择素材用途（不限格式）</p>
          ${[[`📄`,`产品说明书 / 白皮书`,`产品说明书/白皮书`],[`📊`,`硬件规格 / 参数表`,`硬件规格表`],[`📝`,`研发说明 / 工程文档`,`研发说明/文档`],[`🛡️`,`合规认证 / 检测报告`,`认证/检测报告`]].map(([e,t,r])=>`
            <button type="button" class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-muted"
              onclick="this.closest('details')?.removeAttribute('open'); window.zbTriggerWorkbenchUpload?.('${n}','evidence','${Z}','${r}')">
              <span>${e}</span><span class="truncate">${t}</span>
            </button>`).join(``)}
          <div class="my-1 border-t border-border"></div>
          <button type="button" class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left font-semibold text-primary hover:bg-muted"
            onclick="this.closest('details')?.removeAttribute('open'); window.zbTriggerWorkbenchUpload?.('${n}','evidence','${Z}','原始产品素材')">
            <span>📁</span><span>其他 / 批量上传原始素材</span>
          </button>
          <p class="px-2 pt-1 text-[10px] text-muted-foreground">均支持 .pdf .docx .md .txt .csv</p>
        </div>
      </details>`:`
    <details class="relative">
      <summary class="btn cursor-pointer list-none text-primary" data-variant="outline" data-size="xs">
        ${k(`upload`,`size-3.5`)} 上传推广文案 ▾
      </summary>
      <div class="absolute right-0 z-20 mt-1.5 w-56 rounded-xl border border-border bg-popover p-1.5 text-xs shadow-lg">
        <p class="px-2 py-1 text-[10px] font-semibold text-muted-foreground">选择推广文案类型（不限格式）</p>
        ${[[`📣`,`主推广告 / 详情页文案`,`广告/详情页文案`],[`🎬`,`社媒 / 短视频推广稿`,`社媒推广文案`],[`📄`,`其他待审推广文案`,`待审宣传文案`]].map(([e,t,r])=>`
          <button type="button" class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-muted"
            onclick="this.closest('details')?.removeAttribute('open'); window.zbTriggerWorkbenchUpload?.('${n}','draft','${Z}','${r}')">
            <span>${e}</span><span class="truncate">${t}</span>
          </button>`).join(``)}
        <p class="px-2 pt-1 text-[10px] text-muted-foreground">均支持 .pdf .docx .md .txt .csv</p>
      </div>
    </details>`}function on(e,t,n=``){let r=`${e}/facts/${encodeURIComponent(t.id)}/decide`,i=!!t.selectedOption,a=t.options??[];return`
    <div class="surface-card rounded-2xl p-4 ${i?`zb-tone-ok`:`zb-tone-warn`}">
      <div class="mb-3 flex flex-wrap items-center gap-2">
        <span class="zb-chip">${k(i?`check`:`alert`,`size-3`)}<span>${i?`已拍板`:`待拍板`}</span></span>
        <h4 class="min-w-0 break-words text-sm font-bold">${E(t.label)}</h4>
        ${n&&i?`<form hx-post="${r}" ${Q} class="ml-auto"><input type="hidden" name="optionId" value="restore-original">
          <button type="submit" ${$}>撤回到待定</button></form>`:``}
      </div>
      ${n}
      <div class="flex flex-col items-stretch @lg:flex-row">
        ${a.map((e,n)=>{let i=t.selectedOption===e.id,a=en.test(e.label);return`${n?`<span class="zb-vs-disc relative z-10 self-center @lg:-mx-3 @max-lg:-my-3" aria-hidden="true">VS</span>`:``}<form hx-post="${r}" ${Q} class="min-w-0 flex-1">
            <input type="hidden" name="optionId" value="${E(e.id)}">
            <button type="submit" aria-pressed="${i}" title="${E(e.value||e.label)}" class="zb-option h-full ${a?`@lg:px-4 @lg:py-3.5`:``}">
              <span aria-hidden="true" class="zb-radio"></span>
              <span class="min-w-0 flex-1 break-words">
                <span class="block ${a?`zb-num text-[1.35rem] text-foreground`:`text-sm font-semibold`}">${E(e.label)}</span>
                ${e.value&&e.value!==e.label&&e.label===`照实写计划中`?`<span class="mt-1 block text-xs">${E(e.value)}</span>`:``}
                <span class="mt-2 flex flex-wrap items-center gap-1.5">
                  ${e.recommended?`<span class="zb-chip zb-tone-ok">${k(`sparkles`,`size-3`)}推荐</span>`:``}
                  ${e.source&&e.value?`<span class="zb-chip zb-tone-neutral max-w-full">${k(`file`,`size-3`)}<span>${E(e.source)}</span></span>`:``}
                </span>
              </span>
            </button>
          </form>`}).join(``)}
      </div>
      <details class="mt-2.5 rounded-xl border border-dashed p-2.5 text-xs ${t.selectedOption===`custom`?`border-primary bg-[var(--info-soft)]`:`border-border`}">
        <summary class="cursor-pointer font-semibold text-muted-foreground">${t.selectedOption===`custom`?`已自填`:`自填`}<span class="font-normal"> · 以上都不准确时，写入你核实过的值</span></summary>
        ${t.selectedOption===`custom`&&t.customValue?`<p class="mt-1.5 break-words font-mono text-sm font-semibold text-foreground">${E(t.customValue)}</p>`:``}
        <form hx-post="${r}" ${Q} class="mt-2 flex flex-wrap gap-2">
          <input type="hidden" name="optionId" value="custom">
          <input type="text" class="input h-8 min-w-0 max-w-56 flex-1" aria-label="自填 ${E(t.label)}" name="customValue" required maxlength="300" value="${E(t.customValue??``)}">
          <button type="submit" ${$}>保存</button>
        </form>
      </details>
    </div>`}function sn(e){let t=[...new Set(e)],n=e=>e.replace(/\.[a-z0-9]{2,5}$/i,``),r=t.map(e=>n(e).split(/(?<=[_\s-])/)),i=0;if(t.length>1)for(;r.every(e=>e.length>i+1&&e[i]===r[0][i]);)i++;return new Map(t.map((e,t)=>[e,r[t].slice(i).join(``).replace(/官方中文|官方/g,``).replace(/[_]+/g,` `).replace(/\s{2,}/g,` `).trim()||n(e)]))}var cn=e=>e.value.length<=32&&!/[。！？；]/.test(e.value)&&e.label!==`素材要点`;function ln(e,t,n){return`<button type="button" hx-post="${e}/toggle" ${Q}
    class="mt-px flex size-[18px] shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors ${n?`border-[var(--ok)] bg-[var(--ok)] text-white dark:text-[#06210f]`:`border-[color-mix(in_srgb,var(--primary)_55%,transparent)] bg-card text-transparent hover:bg-[var(--info-soft)] hover:text-primary`}"
    title="${n?`已确认，点击撤销`:`确认这条事实`}" aria-pressed="${n}"
    aria-label="${n?`撤销确认`:`确认`} ${E(t.label)}">${k(`check`,`size-3`)}</button>`}function un(e,t){return`<button type="button" hx-post="${e}/delete" ${Q}
    class="btn shrink-0 text-muted-foreground transition-opacity hover:text-destructive focus-visible:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:group-focus-within:opacity-100"
    data-variant="ghost" data-size="icon-xs" title="删除" aria-label="删除 ${E(t.label)}">${k(`trash`,`size-3.5`)}</button>`}function dn(e,t){let n=(e.quote??``).replace(/^(?:[-*+•·⚫]|#{1,6})\s*/,``).trim(),r=e=>e.replace(/[\s:：*]+/g,``),i=!!n&&![r(e.value),r(e.label+e.value)].includes(r(n)),a=`${k(`file`,`size-3 shrink-0`)}<span class="truncate">${E(t)}</span>`;return i?`<details class="text-[11px] text-muted-foreground">
    <summary class="inline-flex max-w-full cursor-pointer list-none items-center gap-1 hover:text-foreground" title="查看原文 · ${E(e.source)}">${a}<span class="shrink-0 opacity-70">· 原文</span></summary>
    <p class="mt-1 whitespace-pre-wrap rounded-lg bg-muted/60 px-2.5 py-1.5 leading-relaxed">${E(n)}</p>
  </details>`:`<span class="inline-flex max-w-full items-center gap-1 text-[11px] text-muted-foreground" title="${E(e.source)}">${a}</span>`}function fn(e,t){let n=t.filter(e=>e.status===`confirmed`).length,r=sn(t.map(e=>e.source)),i=r.size>1,a=t=>`${e}/facts/${encodeURIComponent(t.id)}`,o=t.filter(cn),s=new Map;for(let e of t.filter(e=>!cn(e))){let t=e.label===`素材要点`?`其他要点`:e.label;s.set(t,[...s.get(t)??[],e])}let c=s.get(`其他要点`);c&&(s.delete(`其他要点`),s.set(`其他要点`,c));let l=o.map(e=>{let t=e.status===`confirmed`;return`<li class="group grid grid-cols-[auto_minmax(5.5rem,34%)_minmax(0,1fr)_auto] items-start gap-x-2.5 px-1 py-2">
      ${ln(a(e),e,t)}
      <span class="break-words pt-px text-xs text-muted-foreground">${E(e.label)}</span>
      <span class="min-w-0 break-words">
        <span class="block text-[13px] font-semibold leading-snug ${t?`text-foreground/80`:`text-foreground`}">${E(e.value)}</span>
        ${i?`<span class="mt-0.5 block">${dn(e,r.get(e.source)??e.source)}</span>`:``}
      </span>
      ${un(a(e),e)}
    </li>`}).join(``),u=[...s].map(([e,t])=>`
    <section class="break-inside-avoid pb-3">
      <h4 class="mb-0.5 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">${E(e)}${t.length>1?`<span class="zb-num text-[10px] opacity-70">${t.length}</span>`:``}</h4>
      <ul class="divide-y divide-border/60">
        ${t.map(e=>{let t=e.status===`confirmed`;return`<li class="group flex items-start gap-2.5 px-1 py-2">
            ${ln(a(e),e,t)}
            <div class="min-w-0 flex-1 break-words">
              <p class="text-[13px] leading-relaxed ${t?`text-foreground/80`:`text-foreground`}">${E(e.value)}</p>
              ${i||e.quote?`<div class="mt-0.5">${dn(e,r.get(e.source)??e.source)}</div>`:``}
            </div>
            ${un(a(e),e)}
          </li>`}).join(``)}
      </ul>
    </section>`).join(``);return`
    <div class="surface-card rounded-2xl p-4">
      <div class="flex flex-wrap items-center justify-between gap-2 pb-1">
        <div class="flex flex-wrap items-center gap-2">
          <h3 class="text-sm font-bold">明确规格事实</h3>
          <span class="zb-chip ${n===t.length?`zb-tone-ok`:`zb-tone-info`}">已确认 <span class="zb-num">${n}/${t.length}</span></span>
        </div>
        <button type="button" hx-post="${e}/facts/confirm-all" ${Q} ${$} ${n===t.length?`disabled`:``}>一键全部确认</button>
      </div>
      <p class="pb-3 text-[11px] text-muted-foreground">${t.length?`点左侧圆圈逐条确认${i?`，点来源可查看原文`:``} · 已自动去重并过滤页眉、版本号、操作步骤${i?``:` · 来源：<span title="${E(t[0].source)}">${E([...r.values()][0])}</span>`}`:`上传原始产品素材或手动新增事实。`}</p>
      ${o.length?`<section class="pb-3">
        <h4 class="mb-0.5 text-xs font-semibold text-muted-foreground">关键参数</h4>
        <ul class="divide-y divide-border/60 rounded-xl bg-[color-mix(in_srgb,var(--muted)_45%,var(--card))] px-2 @xl:grid @xl:grid-cols-2 @xl:gap-x-6 @xl:divide-y-0 @xl:[&>li]:border-b @xl:[&>li]:border-border/60 @xl:[&>li:nth-last-child(-n+2)]:border-b-0">${l}</ul>
      </section>`:``}
      ${u?`<div class="gap-6 @2xl:columns-2">${u}</div>`:``}
      <form hx-post="${e}/facts/add" ${Q} class="mt-3 grid gap-2 border-t border-border pt-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]">
        <input name="label" type="text" required placeholder="事实名称" aria-label="事实名称" class="input w-full text-sm">
        <input name="value" type="text" required placeholder="可核验的规格或说明" aria-label="规格或说明" class="input w-full text-sm">
        <button type="submit" class="btn" data-variant="outline" data-size="sm">${k(`plus`,`size-3.5`)}新增事实</button>
      </form>
    </div>`}function pn(e){let r=`/hx/workbench/`+encodeURIComponent(e.id),i=e.facts.filter(e=>e.kind===`conflict`),o=e.facts.filter(e=>e.kind===`unverified_claim`),s=i.filter(e=>!e.selectedOption).length,c=e.sources.filter(e=>e.status&&e.status!==`parsed`).length,l=e.sources.filter(e=>!n(e)),u=e.sources.filter(n),d=e.isDemo&&e.id===`dingtalk-a1`?i.find(e=>e.id===`a1-f-runtime`):void 0,f=u.find(e=>e.id===`a1-s3`),p=l.find(e=>e.id===`a1-s1`),m=f?.content?.match(/连续录音\s*(\d+)\s*小时/)?.[1],h=p?.content?.match(/录音时长[：:]\s*(\d+)\s*小时连续录音/)?.[1],g=d&&m&&h&&m!==h&&d.options?.some(e=>e.value?.includes(h+` hours of continuous recording`))?d:void 0,_=i.filter(e=>e!==g),v=g?`<div data-runtime-check class="grid grid-cols-2 gap-3 mb-3">
    <div class="rounded-xl border border-border p-3"><span class="text-xs text-muted-foreground">模拟推广初稿</span>
      <p class="font-semibold">连续录音 <strong class="text-xl text-destructive">${m}</strong> 小时</p>
      <p class="mt-1 break-all text-xs text-muted-foreground">${E(f.name)}</p></div>
    <div class="rounded-xl border border-border bg-muted/50 p-3"><span class="text-xs text-muted-foreground">硬件参数表</span>
      <p class="font-semibold">连续录音 <strong class="text-xl text-primary">${h}</strong> 小时</p>
      <p class="mt-1 break-all text-xs text-muted-foreground">${E(p.name)}</p></div>
    <p class="col-span-2 text-sm leading-relaxed">${g.selectedOption?E(g.value):`待机和连续录音是两项指标。选择下方口径，在矢量海报中核对英文。`}</p>
    <button type="button" class="btn col-span-2" data-variant="outline" data-release="product">试算录音时长与短剧免费集数 · 看投放海报</button>
  </div>`:``;return`
    ${g?`<section data-runtime-focus class="mb-4 min-w-0">${on(r,g,v)}</section>`:``}
    ${nn(e,s,c,o.length)}
    <div class="mt-5 space-y-5">
      <div class="grid items-stretch gap-4 @2xl:grid-cols-2">
        <input
          id="wb-upload-input"
          type="file"
          class="sr-only"
          multiple
          accept="${Z}"
          data-upload-role="evidence"
          data-upload-category=""
          onchange="window.zbAppendProjectFiles?.('${encodeURIComponent(e.id)}', this)"
        />

        <!-- 区块 A：原始产品素材（事实底座） -->
        <div class="surface-card flex min-w-0 flex-col gap-2.5 rounded-2xl p-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-sm font-bold">原始素材 · <span class="zb-num">${l.length}</span> 份</h2>
            ${an(e.id,`evidence`)}
          </div>
          <p class="text-[11px] leading-relaxed text-muted-foreground">官方说明书、规格表、认证报告等（作为事实核验底座）</p>
          <div class="grid flex-1 content-start gap-2">
            ${l.length?l.map(e=>rn(r,e,!1)).join(``):`<p class="surface-card rounded-xl p-4 text-xs text-muted-foreground">点击右上角「上传原始素材」选择您本地的 PDF 说明书、CSV 规格表或工程文档。</p>`}
          </div>
          <details class="rounded-xl border border-dashed border-border bg-card/60 px-3 py-2 text-xs">
            <summary class="cursor-pointer font-medium text-muted-foreground hover:text-foreground">+ 直接粘贴原始产品资料</summary>
            <form hx-post="${r}/sources/paste-new" ${Q} class="mt-2 space-y-2">
              <input type="hidden" name="role" value="evidence">
              <input type="text" name="title" placeholder="资料名称（如：产品参数表.md）" class="input h-8 w-full text-xs">
              <textarea name="text" rows="3" required placeholder="粘贴官方参数、研发笔记或检测数据…" class="textarea w-full text-xs"></textarea>
              <button type="submit" ${$}>保存为原始素材</button>
            </form>
          </details>
        </div>

        <!-- 区块 B：宣传推广文案（可选 · 审核修改 vs 从零生成） -->
        <div class="flex min-w-0 flex-col gap-2.5 rounded-2xl border border-dashed border-[color-mix(in_srgb,var(--primary)_35%,transparent)] bg-[var(--info-soft)]/35 p-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-1.5">
              <h2 class="text-sm font-bold">宣传推广文案（可选）· <span class="zb-num">${u.length}</span> 份</h2>
            </div>
            ${an(e.id,`draft`)}
          </div>
          <p class="text-[11px] leading-relaxed text-muted-foreground">
            ${u.length?`已进入 <strong>审核修改模式</strong>：系统将对照原始素材审核以下推广文案并生成合规改写版；移除全部文案可切回「从零生成模式」。`:`当前处于 <strong>从零生成模式</strong>：未上传推广文案时，系统将根据原始素材为您从零生成海外推广文案；如已有初稿，可点击上传或直接粘贴。`}
          </p>
          ${u.length?`<div class="grid flex-1 content-start gap-2">${u.map(e=>rn(r,e,!0)).join(``)}</div>`:`<div class="flex-1 rounded-xl border border-border/70 bg-card/80 px-3 py-2.5 text-xs text-muted-foreground">
                <span class="zb-chip zb-tone-ok mb-1">${k(`sparkles`,`size-3`)}无需上传也可继续</span>
                <p class="leading-relaxed">留空时将由系统直接基于原始产品素材生成推广文案与海报。</p>
              </div>`}
          <details class="rounded-xl border border-dashed border-border bg-card/80 px-3 py-2 text-xs">
            <summary class="cursor-pointer font-medium text-primary">+ 直接粘贴待审宣传推广文案</summary>
            <form hx-post="${r}/sources/paste-new" ${Q} class="mt-2 space-y-2">
              <input type="hidden" name="role" value="draft">
              <input type="text" name="title" placeholder="文案名称（如：北美投放推广初稿.txt）" class="input h-8 w-full text-xs">
              <textarea name="text" rows="3" required placeholder="粘贴待审核修改的宣传推广文案（支持中文或英文）…" class="textarea w-full text-xs"></textarea>
              <button type="submit" class="btn" data-variant="primary" data-size="xs">保存并进入审核修改模式</button>
            </form>
          </details>
        </div>
      </div>

      <section class="min-w-0 space-y-3">
        ${u.length?t(e):``}
        <h2 class="text-base font-bold">核心事实与设定核验</h2>
        ${_.length?`<div class="space-y-3">
          <h3 class="flex items-center gap-2 text-xs font-semibold text-muted-foreground">冲突与计划项 <span class="zb-chip ${_.some(e=>!e.selectedOption)?`zb-tone-warn`:`zb-tone-ok`}">${_.filter(e=>!e.selectedOption).length} 项待定</span></h3>
          ${_.map(e=>on(r,e)).join(``)}
        </div>`:``}
        ${fn(r,e.facts.filter(a))}
        ${o.length?`<details class="zb-tone-danger rounded-2xl border border-[color-mix(in_srgb,var(--danger)_28%,transparent)] bg-[var(--danger-soft)] px-4 py-3 text-xs">
          <summary class="cursor-pointer break-words font-semibold text-[var(--danger-ink)]">${k(`shield`,`mr-1 inline size-3.5 align-[-2px]`)}已隔离的无依据营销宣称（${o.length} 项，将在 03 排查拦截）<span class="font-normal opacity-80"> · ${o.slice(0,2).map(e=>E(e.label.slice(0,48))).join(` · `)}</span></summary>
          <ul class="mt-2.5 grid gap-2 @xl:grid-cols-2">
            ${o.map(e=>`<li class="min-w-0 space-y-1 break-words rounded-xl bg-card px-3 py-2">
              <p class="font-semibold text-[var(--danger-ink)] line-through decoration-[color-mix(in_srgb,var(--danger)_50%,transparent)]">${E(e.label)}</p>
              <p class="text-muted-foreground">${E(e.source)} · ${E(e.why??``)}</p>
              ${e.quote&&e.quote!==e.label?`<p class="text-muted-foreground">${E(e.quote)}</p>`:``}
            </li>`).join(``)}
          </ul>
        </details>`:``}
      </section>
    </div>`}var mn=`hx-target="#main-view" hx-swap="innerHTML"`,hn={live:`知乎实检`,cache:`本地缓存`,seed:`知乎检索`,ai_inferred:`AI 语境推断`,custom:`自定义术语`},gn={live:`zb-tone-ok`,cache:`zb-tone-info`,seed:`zb-tone-info`,ai_inferred:`zb-tone-warn`,custom:`zb-tone-neutral`},_n=/\p{Script=Han}/u;function vn(e,t){if(!e.enabled)return{label:`已停用 · 不进入海报`,field:``,tone:`zb-tone-neutral`};if(v(e))return{label:`措辞指引 · 不单独成卖点`,field:``,tone:`zb-tone-info`};let n=(t.bulletTraces??[]).findIndex(t=>t.insightTerm===e.term);return n>=0?{label:`海报卖点 ${n+1}`,field:`bullet:${n}`,tone:`zb-tone-ok`}:(t.supplementalTraces??[]).some(t=>t.insightTerm===e.term)?{label:`海报副标题`,field:`subheadline`,tone:`zb-tone-ok`}:_n.test(e.localized)||!/[a-z]/i.test(e.localized)?{label:`待补英文表达`,field:``,tone:`zb-tone-warn`}:{label:`排在前 3 条卖点之后`,field:``,tone:`zb-tone-neutral`}}function yn(e,t){if(t.sourceQuote)return{quote:t.sourceQuote,file:t.sourceFile??``};let r=i(t.term)?.pattern,a=[t.term,t.factRef].filter(e=>!!(e&&e.length>=2));for(let t of[...e.sources.filter(n),...e.sources.filter(e=>!n(e))]){let e=(t.content??``).split(/\r?\n/).map(e=>e.trim()).find(e=>e&&(r?.test(e)||a.some(t=>e.toLowerCase().includes(t.toLowerCase()))));if(e)return{quote:e.replace(/^[#>*+\-•·\s\d.、)]+/,``).slice(0,140),file:t.name}}}function bn(e,t){let r=e.sources.find(e=>e.name===t&&n(e)),i=t.replace(/\.[a-z0-9]{2,5}$/i,``).replace(/^【[^】]*】/,``).replace(/_/g,` `);return`${r?`<span class="zb-chip zb-tone-warn mr-1 text-[10px]">待审推广文案</span>`:``}<span title="${E(t)}">${E(i.length>30?i.slice(0,29)+`…`:i)}</span>`}function xn(e,t){let n=i(t.term)?.pattern,r=(n?e.match(n)?.[0]:void 0)??(e.includes(t.term)?t.term:``);if(!r)return E(e);let a=e.indexOf(r);return E(e.slice(0,a))+`<mark class="zb-term-mark">${E(r)}</mark>`+E(e.slice(a+r.length))}function Sn(e,t){let n=t.filter(e=>e.sourceMode!==`custom`),r=t.filter(e=>e.sourceMode===`live`||e.sourceMode===`cache`).length;return`<ol class="mt-4 grid grid-cols-2 gap-2 @2xl:grid-cols-[repeat(4,minmax(0,1fr))]" aria-label="知乎转译工作量">
    ${[[String(e.sentences),`句中文资料`,`已扫描`],[String(Math.max(e.riskTerms,n.length)),`处直译风险`,`识别`],[String(n.length),`个术语`,r?`知乎检索 · 命中 ${r} 条讨论`:`知乎检索 · 待实检`],[String(t.length),`条转译规则`,`保留`]].map(([e,t,n],r)=>`<li class="relative rounded-xl bg-white/10 px-3 py-2 ring-1 ring-white/12">
      <span class="block text-[10.5px] font-semibold text-[#9cc6ff]">${r+1} · ${n}</span>
      <span class="mt-0.5 flex items-baseline gap-1 text-white"><span class="zb-num text-xl">${e}</span><span class="text-xs font-semibold">${t}</span></span>
      ${r<3?`<span aria-hidden="true" class="absolute -right-2 top-1/2 z-10 hidden -translate-y-1/2 text-[#9cc6ff] @2xl:block">${k(`arrowRight`,`size-3.5`)}</span>`:``}
    </li>`).join(``)}
  </ol>
  ${e.directSpecs?`<p class="mt-2.5 text-[11.5px] text-[#cfe1ff]">${k(`check`,`mr-1 inline size-3.5 align-[-2px] text-[#86efac]`)}另有 <span class="zb-num">${e.directSpecs}</span> 条规格参数（型号、电压、温度等）可直接翻译，无需改写</p>`:``}`}function Cn(e,t,n){let r=e.zhihuConsensusSummary;return`<div class="zb-banner px-5 py-5 sm:px-6">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0 flex-1 basis-72 space-y-2">
        <span class="zb-kicker zb-banner-muted inline-flex items-center gap-1.5"><span class="zb-live-dot" style="--dot:#4ade80" aria-hidden="true"></span>Zhihu Consensus · 02</span>
        <p class="text-lg font-extrabold tracking-[-0.02em] text-white sm:text-xl">知乎社区跨文化共识</p>
        <p class="zb-banner-muted max-w-2xl break-words text-[13px] leading-relaxed">${r?E(r):`把中文卖点里的「黑话」交给知乎出海实操回答校准：先看直译会踩什么坑，再换成海外用户真正买账的表达。`}</p>
      </div>
      <button type="button" id="zhihu-consensus-btn" class="zb-banner-btn shrink-0"
        onclick="window.zbRunZhihuConsensus?.('${E(e.id)}')">
        ${k(`sparkles`,`size-4`)} 知乎实时深析
      </button>
    </div>
    ${Sn(t,n)}
  </div>`}function wn(e,t){let n=e.sourceMode??`seed`,r=n===`live`||n===`cache`,i=e.zhihuTitle||(r?e.zhihuCite:``);return e.zhihuExcerpt?`<div class="zb-ev-step is-evidence">
      <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>依据 · 知乎原帖</span></div>
      <blockquote class="text-[13px] leading-relaxed text-foreground">「${E(e.zhihuExcerpt)}」</blockquote>
      <a class="zb-ev-cite-row mt-1.5" href="${E(t)}" target="_blank" rel="noopener noreferrer">
        <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
        <span class="min-w-0 flex-1 truncate">${E(i||`查看知乎讨论`)}</span>
        ${k(`external`,`size-3.5 shrink-0 opacity-75`)}
      </a>
    </div>`:r&&i?`<div class="zb-ev-step is-evidence">
      <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>依据 · 知乎原帖</span></div>
      <a class="zb-ev-cite-row" href="${E(t)}" target="_blank" rel="noopener noreferrer">
        <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
        <span class="min-w-0 flex-1 truncate">${E(i)}</span>
        ${k(`external`,`size-3.5 shrink-0 opacity-75`)}
      </a>
    </div>`:`<div class="zb-ev-step is-evidence">
    <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>依据 · 知乎检索${n===`ai_inferred`?`（AI 语境推断）`:``}</span></div>
    <a class="zb-ev-cite-row" href="${E(t)}" target="_blank" rel="noopener noreferrer">
      <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
      <span class="min-w-0 flex-1 truncate">在知乎搜「${E(e.term)}」查看同行出海经验</span>
      ${k(`external`,`size-3.5 shrink-0 opacity-75`)}
    </a>
  </div>`}function Tn(e,t,n,r){let a=t+`/`+encodeURIComponent(n.id),o=n.zhihuUrl&&/^https:\/\/(?:[\w-]+\.)*zhihu\.com\//i.test(n.zhihuUrl)?n.zhihuUrl:F(n.term+` 出海 英文`),s=n.sourceMode??`seed`,c=v(n),l=n.misread??i(n.term)?.misread,u=yn(e,n),d=vn(n,r);return`<article class="zb-ev-card zb-lift ${n.enabled?`zb-tone-info`:`zb-tone-neutral opacity-65`}" data-source-mode="${s}"
      data-rule-id="${E(n.id)}" data-poster-target="${d.field}">
    <div class="zb-ev-card-head">
      <div class="flex min-w-0 flex-wrap items-center gap-2">
        <h3 class="break-words text-base font-bold">${E(n.term)}</h3>
        <span class="zb-chip ${n.enabled?`zb-tone-ok`:`zb-tone-neutral`}">${n.enabled?k(`check`,`size-3`):``}${n.enabled?`已启用`:`已停用`}</span>
        ${c?`<span class="zb-chip zb-tone-warn">营销黑话</span>`:``}
        <span class="zb-chip ${gn[s]}">${hn[s]}</span>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <span class="zb-chip ${d.tone}" title="${d.field?`鼠标停在这张卡片上，右侧海报会高亮对应位置`:``}">${k(`arrowRight`,`size-3`)}<span>${d.label}</span></span>
        <button type="button" hx-post="${a}/toggle" ${mn} class="btn whitespace-nowrap" data-variant="outline" data-size="xs" data-rule-toggle>${n.enabled?`停用`:`启用`}</button>
        <button type="button" hx-post="${a}/delete" ${mn} class="btn text-muted-foreground hover:text-destructive" data-variant="ghost" data-size="icon-xs"
          aria-label="删除 ${E(n.term)}">${k(`trash`,`size-4`)}</button>
      </div>
    </div>
    <div class="zb-ev-flow">
      ${u?`<div class="zb-ev-step is-source">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">1</span><span>原句 · 中文原句</span></span>
          ${u.file?`<span class="inline-flex min-w-0 items-center gap-1 text-[11px] text-muted-foreground">${k(`file`,`size-3 shrink-0`)}${bn(e,u.file)}</span>`:``}
        </div>
        <blockquote class="break-words text-[13.5px] font-medium leading-relaxed text-foreground">${xn(u.quote,n)}</blockquote>
      </div>`:``}

      <div class="zb-ev-step is-issue">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">2</span><span>问题 / 误读 · 踩坑直译</span></div>
        <p class="zb-ev-literal-strike">${E(n.literal||`—`)}</p>
        ${l?`<p class="mt-1.5 text-xs font-semibold leading-relaxed text-[var(--warn-ink)]">海外读者会读成：${E(l)}</p>`:``}
      </div>

      ${wn(n,o)}

      <div class="zb-ev-step is-fix">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">4</span><span>改法 · ${c?`推荐措辞`:`海外高转化表达`}</span></div>
        <p class="break-words text-[15px] font-bold leading-snug text-foreground">${E(n.localized)}</p>
        <p class="mt-1 text-xs leading-relaxed text-muted-foreground" title="${E(n.reason)}">${E(n.reason)}${!c&&n.factRef&&e.facts.some(e=>e.label===n.factRef)?` · 依据：`+E(n.factRef):``}</p>
      </div>
    </div>
  </article>`}function En(e){let t=`/hx/workbench/`+E(e.id)+`/insights`,n=r(e.insights),i=n.filter(e=>e.enabled).length,a=b(e),o=U(e,{preserveUserEdits:!0});return`
    <section class="space-y-4">
      ${Cn(e,a,n)}
      <header class="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="text-base font-bold tracking-[-0.01em] whitespace-nowrap">知乎语境转译规则</h2>
          <span class="zb-chip ${i===n.length?`zb-tone-ok`:`zb-tone-info`}">已启用 <span class="zb-num">${i}/${n.length}</span></span>
        </div>
        <p class="text-xs text-muted-foreground">统一四段证据：原句 → 问题/误读 → 知乎依据 → 海外表达 · 悬停卡片可在右侧海报定位</p>
      </header>
      <div class="grid gap-3.5">
        ${n.map(n=>Tn(e,t,n,o)).join(``)||`<p class="surface-card rounded-2xl p-5 text-sm text-muted-foreground">补充产品资料后可提取术语，也可以手动添加规则。</p>`}
      </div>
      <form class="surface-card space-y-3 rounded-2xl border-dashed p-4" hx-post="${t}/add" ${mn}>
        <h3 class="flex items-center gap-2 text-sm font-bold">${k(`plus`,`size-4 text-primary`)}新增自定义转译规则</h3>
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
    </section>`}var Dn=`hx-target="#main-view" hx-swap="innerHTML"`;function On(e){let t=Se(e)?.base;if(!t?.findings.length)return``;let n=Object.keys(fe).map(e=>[fe[e],t.findings.filter(t=>t.kind===e).length]).filter(([,e])=>e).map(([e,t])=>`${e} ${t}`).join(` · `);return`<p class="zb-guide zb-tone-warn" data-reconcile-carry>${k(`layers`,`mt-0.5 size-4`)}<span>
    <strong>第 1 步已拦下初稿中 ${t.findings.length} 处问题</strong>（${E(n)}）。最终英文文案只采用官方核实过的事实，不会沿用这些说法；这里继续排查成稿的措辞与当地礼节。
    <a class="font-semibold underline underline-offset-2" hx-get="/hx/workbench/${E(e.id)}/materials" ${Dn} href="#/workbench/${E(e.id)}/materials">回看对账明细</a>
  </span></p>`}function kn(e,t,n){let r=`/hx/workbench/`+E(e.id)+`/review/`+n+`/`+encodeURIComponent(t.id),i=`category`in t&&t.category===`numeric_guard`,a=t.severity===`blocker`&&!t.selectedOption,o=!!t.selectedOption,s=`clause`in t?t.clause:t.dimension,c=a?`zb-tone-danger`:o?`zb-tone-ok`:`zb-tone-warn`,l=i?`数值守门 · `+(o?`已应用`:`待处理`):a?`阻断发布`:o?`已应用`:`待处理`,u=ue(e,t),d=t.zhihuCite?.trim()||(n===`adlaw`?`查看知乎合规检索`:`查看知乎礼节检索`),f=!!(t.zhihuUrl&&/zhihu\.com\/(question|p\/|answer|zvideo)|zhuanlan\.zhihu\.com/.test(t.zhihuUrl)&&!/\/search\?/.test(t.zhihuUrl));return`<article class="zb-ev-card ${c}">
    <div class="zb-ev-card-head">
      <div class="flex min-w-0 flex-wrap items-center gap-2">
        <span class="zb-chip"${a?` style="background:var(--danger);color:#fff"`:``}>${k(a?`alert`:o?`check`:`shield`,`size-3`)}<span>${l}</span></span>
        <span class="zb-chip zb-chip-mono zb-tone-neutral max-w-full" title="${E(s)}"><span>${E(s)}</span></span>
        <span class="min-w-0 truncate text-xs text-muted-foreground">${E(t.location)}</span>
      </div>
    </div>

    <div class="zb-ev-flow">
      <div class="zb-ev-step is-source">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">1</span><span>原句 · 命中原文</span></div>
        <p class="break-words text-[13.5px] leading-relaxed text-foreground"><mark class="zb-hit ${o?`zb-tone-ok`:c}">${E(t.excerpt)}</mark></p>
      </div>

      <div class="zb-ev-step is-issue ${a?``:`is-warn`}">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">2</span><span>问题 / 误读</span></div>
        <h3 class="break-words text-sm font-bold text-foreground">${E(t.title)}</h3>
        <p class="mt-1 break-words text-xs leading-relaxed text-muted-foreground">${E(t.reason)}</p>
      </div>

      <div class="zb-ev-step is-evidence">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>依据 · ${f?`知乎原帖`:`知乎检索`}</span></div>
        <a class="zb-ev-cite-row" href="${E(u)}" target="_blank" rel="noopener noreferrer" title="${E(d)}">
          <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
          <span class="min-w-0 flex-1 truncate">${E(d)}</span>
          ${k(`external`,`size-3.5 shrink-0 opacity-75`)}
        </a>
      </div>

      <div class="zb-ev-step is-fix">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">4</span><span>改法 · 选择合规处理方案</span></div>
        <div class="mt-1.5 grid gap-2.5 @lg:grid-cols-2" role="group" aria-label="处理方案">
          ${t.options.map(e=>`<button type="button" aria-pressed="${t.selectedOption===e.id}" hx-post="${r}?option=${encodeURIComponent(e.id)}" ${Dn}
              class="zb-option">
              <span aria-hidden="true" class="zb-radio"></span>
              <span class="min-w-0 break-words">
                <span class="block text-sm font-semibold text-foreground">${E(e.label)}</span>
                ${e.preview?`<span class="mt-1 block text-xs leading-relaxed text-muted-foreground">`+E(e.preview)+`</span>`:``}
              </span>
            </button>`).join(``)}
        </div>
      </div>
    </div>
  </article>`}function An(e,t,n,r,i,a){let o=e.length+t.length,s=e=>e.filter(e=>!e.selectedOption).length,c=e=>o?(e/o*100).toFixed(2)+`%`:`0%`,l=[[`zb-tone-danger`,`未解除阻断项`,String(n),n?`必须先处理`:`红线已清零`],[`zb-tone-warn`,`广告法与数值待处理`,s(e)+`/`+e.length,`条款与数值`],[`zb-tone-warn`,`礼节风俗待处理`,s(t)+`/`+t.length,`五维礼节`],[`zb-tone-ok`,`已通过`,i+`/`+o,`已选定方案`]],u=`<p class="zb-guide zb-tone-ok">${k(`check`,`mt-0.5 size-4 shrink-0`)}<span><strong>红线已全部排除</strong>：点击底部「下一步」，生成英文文案与海报。</span></p>`;return n?u=`<p class="zb-guide zb-tone-danger">${k(`alert`,`mt-0.5 size-4 shrink-0`)}<span><strong>先解除 ${n} 项阻断</strong>：在红色卡片里点选一个处理方案，右侧海报会立刻换成安全表达。</span></p>`:r&&(u=`<p class="zb-guide zb-tone-warn">${k(`arrowRight`,`mt-0.5 size-4 shrink-0`)}<span><strong>还有 ${r} 项建议处理</strong>：不阻断发布，但处理后海外投放更稳；${a===`adlaw`?`也别忘了切到「当地礼节习俗排查」`:`可切回「当地广告法排查」复核`}。</span></p>`),`<div class="space-y-3">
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
    ${u}
  </div>`}function jn(e,t){let{adLaw:n,cultural:r}=w(e),i=e=>e.filter(e=>!e.selectedOption).length,a=[...n,...r],o=a.filter(e=>e.severity===`blocker`&&!e.selectedOption).length,s=i(a)-o,c=a.length-i(a),l=`/hx/workbench/`+E(e.id)+`/review`,u=t===`adlaw`?n:r,d=[[`adlaw`,`当地广告法排查`,n],[`customs`,`当地礼节习俗排查`,r]],f=e.market===`US`&&e.productCopy?[e.productCopy.subheadline,...e.productCopy.bullets].join(` `).match(/(?:\d+(?:\.\d+)?)\s*ft\b/i)?.[0]:void 0,p=I(e);return`
    <section class="space-y-4">
      ${p===`audit`?`<p class="zb-guide zb-tone-info">${k(`shield`,`mt-0.5 size-4`)}<span><strong>文案审核修改模式</strong>：正在审核您上传的宣传推广文案（对照原始产品素材与 ${E(_e[e.market])}），点选方案即可直接改写违规项。</span></p>`:`<p class="zb-guide zb-tone-ok">${k(`sparkles`,`mt-0.5 size-4`)}<span><strong>从零生成模式 · 预检</strong>：当前未上传待审推广文案，系统正在对基于原始素材生成的海外文案执行合规与礼节预检。</span></p>`}
      ${p===`audit`?On(e):``}
      ${An(n,r,o,s,c,t)}
      <div class="flex flex-wrap items-center justify-between gap-2.5">
        <div role="group" aria-label="排查类别" class="zb-seg-group">
          ${d.map(([e,n,r])=>{let a=i(r);return`
            <button type="button" hx-get="${l}?tab=${e}" ${Dn} aria-pressed="${t===e}"
              class="zb-seg-tab focus-visible:outline-2 focus-visible:outline-primary">
              ${n} (${r.length})${a?`<span aria-hidden="true" class="size-1.5 rounded-full bg-[var(--warn)]"></span>`:``}
            </button>`}).join(``)}
        </div>
        <div class="flex flex-wrap items-center gap-2.5">
          <span class="zb-chip zb-chip-mono zb-tone-neutral max-w-full" title="${E(_e[e.market])}"><span>适用 · ${E(_e[e.market])}</span></span>
          <button type="button" hx-post="${l}/rescan?tab=${t}" ${Dn}
            class="btn whitespace-nowrap" data-variant="outline" data-size="sm">${k(`refresh`,`size-3.5`)}重新扫描当前内容</button>
        </div>
      </div>

      <div class="space-y-3">
        ${u.map(n=>kn(e,n,t)).join(``)||`<p class="surface-card flex items-center gap-2 rounded-2xl p-5 text-sm text-muted-foreground">${k(`check`,`size-4 text-[var(--ok)]`)}当前内容未命中此类排查规则。</p>`}
      </div>

      <ul aria-label="五维礼节状态" class="zb-header bottom-3 z-10 grid grid-cols-2 gap-1.5 rounded-2xl border border-border p-1.5 text-xs @2xl:grid-cols-5 lg:sticky">
        ${xe.map(e=>{let t=r.filter(t=>t.dimension===e),n=i(t),a=e===`度量衡习惯`&&f?` · 美区已补 `+E(f):``;return`<li class="${n?`zb-tone-warn`:t.length||a?`zb-tone-ok`:`zb-tone-neutral`} flex min-w-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--tone-soft)] px-2 py-1.5 text-center font-medium text-foreground"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-[var(--tone)]"></span><span class="min-w-0 break-words">${e}<span class="text-[var(--tone-ink)]">${n?` · `+n+` 待处理`:t.length&&!a?` · 已处理`:``}${a}</span></span></li>`}).join(``)}
      </ul>
    </section>`}function Mn(e){let t=`仍有 `+e+` 项阻断发布红线尚未选定方案，是否带风险标记继续生成成品？`;if(typeof HTMLDialogElement>`u`||!HTMLDialogElement.prototype.showModal)return Promise.resolve(window.confirm(t));if(document.getElementById(`product-risk-dialog`))return Promise.resolve(!1);let n=document.createElement(`dialog`);return n.id=`product-risk-dialog`,n.setAttribute(`aria-labelledby`,`product-risk-title`),n.className=`m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xl backdrop:bg-black/45`,n.innerHTML=`
    <h2 id="product-risk-title" class="text-base font-semibold">确认带风险继续</h2>
    <p class="mt-2 text-sm text-muted-foreground">${t}</p>
    <form method="dialog" class="mt-5 flex flex-wrap justify-end gap-2">
      <button class="btn" data-variant="outline" data-size="sm" value="stay" autofocus>留在这里处理</button>
      <button class="btn" data-variant="primary" data-size="sm" value="proceed">带风险继续</button>
    </form>`,document.body.append(n),new Promise(e=>{n.addEventListener(`close`,()=>{e(n.returnValue===`proceed`),n.remove()},{once:!0}),n.showModal()})}function Nn(e){document.querySelector(`[data-product-studio]`)?.getAttribute(`data-product-studio`)===e&&z.ajax(`get`,`/hx/workbench/${e}/content`,{target:`#main-view`,swap:`innerHTML`})}function Pn(e){let t=e.target;if(!(t instanceof HTMLInputElement||t instanceof HTMLTextAreaElement))return;let n=me.find(e=>e===t.dataset.productField),r=t.closest(`[data-product-studio]`);if(!n||!r?.dataset.productStudio)return;let i=P.get(r.dataset.productStudio);if(i.scenario!==`product`||!i.productCopy)return;let a=re(i.productCopy,{[n]:t.value});P.updateProductCopy(i.id,a);let o=document.getElementById(`live-poster-canvas`);o&&(o.innerHTML=V(a,`live-poster`,i));let s=document.querySelector(`[data-live-guard-record]`);s&&(s.innerHTML=Vt(i,a));let c=r.querySelector(`[data-product-guard]`);if(c){let e=Nt(i);c.dataset.rendered!==e&&(c.dataset.rendered=e,c.innerHTML=e,z.process(c))}let l=t.closest(`[data-trace-group]`);if(a.userEditedFields?.includes(n)){l?.querySelector(`[data-trace-badge]`)?.remove();let e=l?.querySelector(`[data-trace-status]`);e&&(e.textContent=`卖点已手改，请查阅实时守门结果`)}}var Fn=[`headline`,`subheadline`,`cta`],In=new WeakMap;async function Ln(e,t,n){let r=P.get(e),i=t.files?.[0];if(r.id!==e||r.scenario!==`product`||!r.productCopy||!i)return;let a=r.productCopy.productImageDataUrl,o=Symbol();In.set(r,o),t.value=``;try{let s=await Fe(i);if(In.get(r)!==o||!t.isConnected||r.productCopy.productImageDataUrl!==a)return;if(!P.setProductImage(e,s)){n(`浏览器存储空间不足，产品图未保存`);return}let c=t.dataset.refreshUrl;c&&z.ajax(`get`,c,{target:`#main-view`,swap:`innerHTML`}),n(`已保存产品图并重绘海报`)}catch(e){In.get(r)===o&&t.isConnected&&n(e instanceof Error&&/[\p{Script=Han}]/u.test(e.message)?e.message:`无法读取产品图，请检查文件格式`)}}async function Rn(e,t){let n=P.get(e);if(n.id!==e||n.scenario!==`product`||!n.productCopy)return;let r=n.productCopy,i=`已检查文案。连接实时 AI 引擎后可润色英文表达`;await R(`正在润色英文广告与海报文案…`,[`读取已核验产品事实`,`优化英文表达`,`重新执行实时风控守门`],async()=>{if(ee())try{let t=n.market,a=await x(`Polish only the headline, subheadline and CTA for ${A[t].label}. Tone: ${n.tone}. Preserve every verified fact, qualification and planned-vs-current distinction. Do not add claims or facts. Return JSON with keys headline, subheadline, cta.`,JSON.stringify({headline:r.headline,subheadline:r.subheadline,cta:r.cta}),400),o=JSON.parse(a?.match(/\{[\s\S]*\}/)?.[0]??`{}`);if(n.market!==t||n.productCopy!==r){i=`文案已更新，请重新发起润色`;return}let s=n.culturalFindings.filter(e=>e.market===t&&e.selectedOption),c={...r},l=[];for(let e of Fn){let t=o?.[e];if(typeof t!=`string`||!t.trim()||/\p{Script=Han}/u.test(t)||r.userEditedFields?.includes(e)||e===`subheadline`&&r.supplementalTraces?.length||e===`headline`&&s.some(e=>e.dimension===`符号数字色彩`)||e===`cta`&&s.some(e=>e.dimension===`幽默与语境`))continue;let a={...c,[e]:t.trim()},u=T({...n,productCopy:a}).find(t=>t.fieldKey===e);u?(l.push({field:e,excerpt:u.excerpt}),i=`守门器拦截了含高风险宣称或不一致参数的润色`):c[e]=a[e]}Fn.some(e=>c[e]!==r[e])&&(P.updateProductCopy(e,c),i.startsWith(`守门器`)||(i=`实时 AI 润色完成并已刷新海报`)),P.recordProductGuard(n,l)}catch{i=`AI 润色未完成，已重新检查文案`}}),Nn(e),t(i)}async function zn(e,t){let n=P.get(e);if(n.id!==e||n.scenario!==`product`)return;let r=I(n),i=ae(n),a=n.market,o=L(n).filter(e=>!_(n,e)).map(e=>`- ${e.label}: ${e.value}（来源：${e.source}）`).slice(0,12).join(`
`),s=n.insights.filter(e=>e.enabled).map(e=>`- ${e.term} → ${e.localized}（${e.reason}）`).slice(0,8).join(`
`),c=r===`audit`?`已按原始素材与合规规则完成推广文案审核改写`:`已根据原始素材与知乎转译从零生成海外推广文案`;await R(r===`audit`?`正在对照原始素材审核并修改您的宣传推广文案…`:`正在根据原始产品素材从零生成海外宣传推广文案…`,r===`audit`?[`读取已核验原始素材事实`,`逐句比对用户上传的宣传推广文案与法规红线`,`输出合规改写版英文海报文案并执行风控守门`]:[`读取已核验原始素材事实与知乎语境策略`,`从零撰写高转化海外英文推广文案`,`执行实时风控守门并刷新实时海报`],async()=>{let t=U(n,{preserveUserEdits:!1});if(!ee())P.updateProductCopy(e,t);else try{let l=r===`audit`?`You are a senior cross-border product copy compliance auditor for ${A[a].label} (${A[a].lawFramework}).
Review the user's promotional draft strictly against the Verified Ground-Truth Facts.
1. Remove or rewrite every exaggerated, unverified, or legally risky claim (e.g., false waterproof claims, superlatives like "#1/best", unverified medical diagnosis claims).
2. Preserve the core marketing intent of the draft while keeping EVERY number and boundary 100% faithful to the Verified Facts.
3. Tone: ${n.tone}. Output natural, idiomatic English (no Chinese characters) in strict JSON:
{"headline":"...","subheadline":"...","bullets":["...","...","..."],"cta":"...","disclaimer":"..."}`:`You are a senior cross-border hardware marketing copywriter for ${A[a].label} (${A[a].lawFramework}).
No promotional draft was provided. Generate a compelling, compliant overseas ad & poster copy FROM SCRATCH using ONLY the Verified Ground-Truth Facts and Zhihu Localization Insights below.
1. Never invent specs, numbers, certifications, or superlatives not in Verified Facts.
2. Include appropriate units for ${A[a].label} (e.g. ft/oz for US when relevant) and an accurate short disclaimer if boundaries exist.
3. Tone: ${n.tone}. Output natural, idiomatic English (no Chinese characters) in strict JSON:
{"headline":"...","subheadline":"...","bullets":["...","...","..."],"cta":"...","disclaimer":"..."}`,u=[`Product: ${n.name}`,`Verified Ground-Truth Facts:\n${o||`(No confirmed facts yet; keep copy conservative)`}`,s?`Zhihu Localization Rules:\n${s}`:``,r===`audit`?`User's Promotional Draft to Audit & Revise:\n${i.slice(0,3500)}`:``].filter(Boolean).join(`

`),d=await x(l,u,700),f=JSON.parse(d?.match(/\{[\s\S]*\}/)?.[0]??`{}`),p={...t,bullets:[...t.bullets],userEditedFields:[]},m=[],h=e=>typeof e==`string`&&e.trim()&&!/\p{Script=Han}/u.test(e)?e.trim():``;for(let e of[`headline`,`subheadline`,`cta`,`disclaimer`]){let t=h(f[e]);if(!t)continue;let r={...p,[e]:t},i=T({...n,productCopy:r}).find(t=>t.fieldKey===e);i?m.push({field:e,excerpt:i.excerpt}):p[e]=t}Array.isArray(f.bullets)&&f.bullets.slice(0,3).forEach((e,t)=>{let r=h(e);if(!r)return;let i=[...p.bullets];i[t]=r;let a={...p,bullets:i},o=T({...n,productCopy:a}).find(e=>e.fieldKey===`bullet:${t}`);o?m.push({field:`bullet:${t}`,excerpt:o.excerpt}):p.bullets[t]=r}),P.updateProductCopy(e,p),m.length?(P.recordProductGuard(n,m),c=r===`audit`?`AI 审核修改完成（风控守门器额外拦截了高风险词）`:`AI 已按原始素材生成文案（风控守门器额外拦截了高风险词）`):c=r===`audit`?`AI 已对照原始素材完成推广文案审核与合规改写`:`AI 已基于原始素材从零生成海外推广文案并刷新海报`}catch{P.updateProductCopy(e,t),c=r===`audit`?`已由确定性规则引擎完成推广文案合规改写`:`已由确定性规则引擎依据原始素材生成推广文案`}}),Nn(e),t(c)}async function Bn(e,t,n,r){let i=P.get(e);if(i.id!==e||i.scenario!==`product`)return;let a=document.getElementById(`hero-gen-prompt`),o=document.getElementById(`hero-gen-model`),s=a?.value.trim()||``,c=o?.value.trim()||``,l=i.facts.filter(e=>e.kind!==`unverified_claim`&&e.value).map(e=>`${e.label}: ${e.value}`).slice(0,8),u=`产品主视觉生成失败，请确认后端已配置模型 Key`,d=!1;await R(`正在生成产品透明主视觉…`,[`读取已核验材质与规格`,`调用文生图模型棚拍渲染`,`自动去除棚拍背景并合成产品海报`],async()=>{let t=await ye({projectId:i.id,productName:i.name,facts:l,customPrompt:s,imageModel:c});t.ok&&t.dataUrl?P.setProductImage(e,t.dataUrl)?(d=!0,u=t.mode===`cache`?`已命中缓存并合成透明主视觉`:`AI 透明主视觉已生成并合成海报`):u=`生成成功，但浏览器本地空间不足（已保留在后端资产目录）`:u=t.detail||u}),d&&z.ajax(`get`,`/hx/workbench/${e}/${t}?tab=${n}`,{target:`#main-view`,swap:`innerHTML`}),r(u)}async function Vn(e,t,n,r){let i=P.get(e),a=i.productCopy?.productImageDataUrl;if(i.id!==e||i.scenario!==`product`||!a)return;let o=`智能去背失败，请确认图片为清晰白底/纯色背景`,s=!1;await R(`正在执行棚拍产品图智能去背…`,[`分析边缘背景色`,`剥离纯色背景并抗锯齿羽化`,`重绘实时海报`],async()=>{let t=await c(a);t.ok&&t.dataUrl?(s=P.setProductImage(e,t.dataUrl),o=s?`已完成自动去背并刷新海报`:`去背成功，但浏览器存储空间不足`):t.detail&&(o=t.detail)}),s&&z.ajax(`get`,`/hx/workbench/${e}/${t}?tab=${n}`,{target:`#main-view`,swap:`innerHTML`}),r(o)}async function Hn(e,t){let n=P.get(e);if(n.id!==e||n.scenario!==`product`)return;let i=r(n.insights);if(!i.length){t(`请先在 01 资料与设定中提取或添加术语`);return}let a=`知乎社区共识深析失败，已保留当前规则`;await R(`正在结合知乎讨论提炼跨文化共识…`,[`检索知乎相关工程与出海讨论`,`提炼目标市场语境共识`,`校准每条术语的本地化表达`],async()=>{let t=await d({projectId:n.id,productName:n.name,market:n.market,terms:i.map(e=>({id:e.id,term:e.term,literal:e.literal,localized:e.localized,reason:e.reason}))});if(t.ok&&Array.isArray(t.items)){n.zhihuConsensusSummary=t.consensusSummary||n.zhihuConsensusSummary;let r=new Map(t.items.map(e=>[e.id,e]));n.insights=i.map(e=>{let t=r.get(e.id);return t?{...e,localized:t.localized||e.localized,reason:t.reason||e.reason,zhihuCite:t.zhihuCite||e.zhihuCite,zhihuUrl:t.zhihuUrl||e.zhihuUrl,sourceMode:t.sourceMode||e.sourceMode,zhihuTitle:o(t.zhihuTitle)||e.zhihuTitle,zhihuExcerpt:o(t.zhihuExcerpt)||e.zhihuExcerpt}:e}),P.save(e),a=t.mode===`live`?`已完成知乎语境深析并更新转译口径`:t.mode===`cache`?`已命中知乎语境共识缓存并更新口径`:`已刷新知乎社区检索线索`}else t.detail&&(a=t.detail)}),z.ajax(`get`,`/hx/workbench/${e}/insights`,{target:`#main-view`,swap:`innerHTML`}),t(a)}async function Un(e,t){let n=P.get(e);if(n.id!==e||n.scenario!==`product`||!n.productCopy)return;let r=n.facts.filter(e=>e.kind!==`unverified_claim`&&e.value).map(e=>`${e.label}: ${O(e)}`),i=`海外受众压力测试未完成`;await R(`正在启动海外受众 Red-Team 压力测试…`,[`召集 Kickstarter 极客 / 当地广告法审核员 / 原生消费者`,`比对已核验工程事实与英文成稿`,`定位隐性误解并生成合规改写建议`],async()=>{let t=await se({projectId:n.id,productName:n.name,market:n.market,tone:n.tone,copy:n.productCopy,facts:r});t.ok&&Array.isArray(t.reviews)&&t.reviews.length?(n.redteamReport={mode:t.mode||`live`,overallScore:t.overallScore??84,summary:t.summary||`已完成三角色海外受众挑刺评审。`,reviews:t.reviews},P.save(e),i=t.mode===`heuristic`?`已完成规则预检（后端配置模型 Key 后启用三角色深度挑刺）`:`海外受众压力测试完成 · 综合可信度 ${n.redteamReport.overallScore}/100`):t.detail&&(i=t.detail)}),z.ajax(`get`,`/hx/workbench/${e}/content`,{target:`#main-view`,swap:`innerHTML`}),t(i)}function Wn(e,t,n){let r=P.get(e);if(r.id!==e||!r.productCopy||!r.redteamReport)return;let i=r.redteamReport.reviews.find(e=>e.id===t);if(!i||!i.suggestedFix.trim())return;let a=re(r.productCopy,{[i.targetField]:i.suggestedFix.trim()}),o=T({...r,productCopy:a}).find(e=>e.fieldKey===i.targetField);o?(P.recordProductGuard(r,[{field:i.targetField,excerpt:o.excerpt}]),n(`实时守门拦截了该候选建议（含高风险词或参数不一致）`),z.ajax(`get`,`/hx/workbench/${e}/content`,{target:`#main-view`,swap:`innerHTML`})):(P.updateProductCopy(e,a),i.applied=!0,P.save(e),z.ajax(`get`,`/hx/workbench/${e}/content`,{target:`#main-view`,swap:`innerHTML`}),n(`已采纳「${i.persona}」的改写建议并实时刷新海报`))}function Gn(e,t,n){let r=P.get(e);if(r.id!==e||!r.redteamReport)return;let i=r.redteamReport.reviews.find(e=>e.id===t);if(!i?.zhihuTopic)return;let a=new Set(r.zhihuFeedbackTopics??[]);a.add(`${i.persona} 指出：${i.misreading}（话题：${i.zhihuTopic}）`),r.zhihuFeedbackTopics=Array.from(a),P.save(e),n(`已将该海外误解点加入「回流知乎复盘素材」`)}async function Kn(e,t){let n=P.get(e);if(n.id!==e||n.scenario!==`product`)return;let i=h(n),a=n.facts.filter(e=>e.kind===`conflict`&&e.selectedOption).map(e=>`${e.label}：拍板为「${O(e)}」（来源：${e.source}）`),o=r(n.insights).filter(e=>e.enabled).map(e=>`「${e.term}」直译 "${e.literal}" → 改写 "${e.localized}"（${e.reason}）`),s=[...i.adLaw,...i.cultural].flatMap(e=>{let t=m(e);return t?[`${e.title}：采用「${t.label}」${t.preview?`（${t.preview}）`:``}`]:[]}).slice(0,8),c=[...n.zhihuFeedbackTopics??[],...(n.redteamReport?.reviews??[]).map(e=>`${e.persona}：${e.misreading}`)].slice(0,6),l=`生成知乎复盘失败`;await R(`正在匹配知乎相关热议问题并生成实战复盘…`,[`检索知乎最匹配出海讨论问题`,`汇总本次事实拍板与海外受众挑刺记录`,`生成可直接发布的知乎高赞体复盘草稿`],async()=>{let t=await u({projectId:n.id,productName:n.name,market:n.market,decisions:a,insights:o,complianceFixes:s,redteamFindings:c});t.ok&&t.draft?(n.zhihuFeedback={mode:t.mode||`live`,questions:t.questions||[],draft:t.draft},P.save(e),l=t.mode===`live`?`已匹配知乎相关问题并生成 AI 深度复盘草稿`:`已生成知乎实战复盘草稿并匹配知乎讨论入口`):t.detail&&(l=t.detail)}),z.ajax(`get`,`/hx/modal/export/${e}?tab=knowledge`,{target:`#modal-root`,swap:`innerHTML`}),t(l)}var qn={portrait:`4:5 竖版`,square:`1:1 方图`,landscape:`16:9 横版`,story:`9:16 竖屏`};function Jn(e){let t=document.getElementById(`ai-poster-panel`),n=P.get(e);if(!t||n.scenario!==`product`||!n.productCopy)return;let r=e=>t.querySelector(`[name="${e}"]`)?.value.trim()??``,i={name:r(`ai-name`),headline:r(`ai-headline`),badges:[r(`ai-badge-0`),r(`ai-badge-1`),r(`ai-badge-2`)].filter(Boolean),cta:r(`ai-cta`)};P.updateProductCopy(e,{aiPosterText:i})}async function Yn(e,t,n,r){let i=P.get(e);if(i.scenario!==`product`)return;document.getElementById(`ai-poster-panel`)&&Jn(e);let a=i.productCopy??U(i,{preserveUserEdits:!0}),o=a.aiPosterText??Ee(a);if(!o.name.trim()){r(`请先填写海报上的产品名`);return}let s=a.aiPosterTemplate??`spotlight`,c=Pe.find(([e])=>e===s)?.[1]??s,l=a.posterRatio,u=je(a,i),d=a.aiPosters?.[l]?.template===s,f=`AI 海报生成失败，请稍后重试`,p=!1;await R(`正在生成「${c}」商业海报…`,[u?`读取产品参考图与已核验文案`:`读取已核验文案（未找到产品图，将按描述生成）`,`调用火山引擎 Seedream 渲染主视觉与排版`,`保存高清海报并更新预览`],async()=>{try{let t=await fetch(`/api/product/ai-poster`,{method:`POST`,headers:{"Content-Type":`application/json`},signal:AbortSignal.timeout(3e5),body:JSON.stringify({projectId:i.id,template:s,ratio:l,subject:Oe(a,i),productName:o.name,headline:o.headline,badges:o.badges.slice(0,3),cta:o.cta,disclaimer:a.disclaimer??``,referenceImages:u?[u]:[],regenerate:d})}),n=await t.json().catch(()=>({}));if(!t.ok||!n.ok||!n.assetUrl){let e=n.detail;f=typeof e==`string`?e:Array.isArray(e)?`海报文字有误（${String(e[0]?.loc?.at?.(-1)??`字段`)}），请修改后重试`:t.status===404?`后端未启动或版本过旧：请用 start.py 启动服务后重试`:f;return}let r=P.get(e);r.productCopy||=a,P.updateProductCopy(e,{aiPosters:{...r.productCopy.aiPosters,[l]:{assetUrl:n.assetUrl,template:n.template??s,model:n.model??``,size:n.size??``,texts:n.texts??[],createdAt:new Date().toISOString()}},posterSource:`ai`}),p=!0,f=n.mode===`cache`?`已复用上次生成的「${c}」${qn[l]}海报`:`「${c}」${qn[l]}海报已生成，请核对图中文字`}catch(e){f=e instanceof DOMException&&e.name===`TimeoutError`?`生成超时，请稍后重试`:`无法连接后端服务，请确认已用 start.py 启动`}}),p&&z.ajax(`get`,`/hx/workbench/${e}/${t}?tab=${n}`,{target:`#main-view`,swap:`innerHTML`}),r(f)}export{nt as A,At as C,ut as D,dt as E,U as F,Ke as M,Ze as N,G as O,Je as P,It as S,ft as T,pn as _,Gn as a,zt as b,Vn as c,Pn as d,Rn as f,En as g,jn as h,Kn as i,rt as j,lt as k,Bn as l,Mn as m,Jn as n,Un as o,Ln as p,Wn as r,Hn as s,Yn as t,zn as u,Z as v,Ot as w,Kt as x,$t as y};