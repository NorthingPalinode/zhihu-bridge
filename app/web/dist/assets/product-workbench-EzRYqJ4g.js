import{$n as e,$t as t,At as n,Bn as r,Bt as i,Cn as a,Dn as o,En as s,Et as c,Ft as l,Gn as u,Hn as d,Ht as f,In as p,It as m,Jn as h,Jt as g,Kn as _,Lt as v,Mn as y,Nn as ee,Nt as b,On as x,Pn as S,Pt as C,Q as w,Qn as T,Qt as E,Rn as te,Rt as D,Sn as ne,Tn as O,Tr as re,Un as ie,Vn as ae,Vt as oe,Wn as k,Wt as se,Xn as A,Xt as ce,Yn as le,Z as ue,Zt as j,_n as M,_t as de,an as N,ar as fe,bn as pe,cn as me,cr as P,dr as he,en as ge,er as _e,hn as ve,in as F,ir as ye,jt as be,kn as I,ln as L,lr as R,mn as xe,nn as z,nr as Se,on as Ce,or as we,ot as Te,qn as Ee,rn as De,rr as Oe,sn as ke,sr as Ae,tr as je,un as Me,ur as Ne,vn as B,xn as V,yn as Pe,zn as Fe}from"./drama-adaptation-bJ0HxoJr.js";import{c as Ie,d as H,f as U,l as Le}from"./drama-core-Cg3NmpUp.js";var W={configured:!1,loggedIn:!1,user:null};function Re(){return W.loggedIn?W.user:null}var ze=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`);function Be(e=`sidebar`){if(!W.configured)return`<span data-zhihu-auth="${e}" hidden></span>`;let t=`zb-zauth zb-zauth-${e}`;return W.loggedIn&&W.user?`<span data-zhihu-auth="${e}" class="${t}">${/^https:\/\//.test(W.user.avatar)?`<img src="${ze(W.user.avatar)}" alt="" class="zb-zauth-avatar" referrerpolicy="no-referrer" />`:`<span class="zb-zauth-avatar zb-zauth-fallback">知</span>`}<span class="zb-zauth-name">${ze(W.user.name)}</span>
      <button type="button" class="zb-zauth-out" onclick="window.zbZhihuLogout()">退出</button></span>`:`<button type="button" data-zhihu-auth="${e}" class="${t} zb-zauth-login" onclick="window.zbZhihuLogin()">
    <span class="zb-zauth-avatar zb-zauth-fallback">知</span>使用知乎账号登录</button>`}function Ve(){document.querySelectorAll(`[data-zhihu-auth]`).forEach(e=>{e.outerHTML=Be(e.dataset.zhihuAuth||`sidebar`)})}async function He(){try{let e=await fetch(`/api/auth/me`,{credentials:`same-origin`});e.ok&&(W=await e.json())}catch{}Ve();let e=new URLSearchParams(location.hash.split(`?`)[1]??``).get(`zhihu_login`);if(e){let t={ok:W.user?`已用知乎账号「${W.user.name}」登录`:`知乎登录成功`,expired:`登录已过期，请重新点一次「使用知乎账号登录」`};window.zbToast?.(t[e]??`知乎登录没有完成，请稍后再试`),history.replaceState(null,``,location.hash.split(`?`)[0]||`#/landing`)}}function Ue(){window.zbZhihuLogin=()=>{location.href=`/api/auth/zhihu/login?next=${encodeURIComponent(`/`+(location.hash||`#/landing`))}`},window.zbZhihuLogout=async()=>{await fetch(`/api/auth/logout`,{method:`POST`,credentials:`same-origin`}).catch(()=>{}),W={...W,loggedIn:!1,user:null},Ve(),window.zbToast?.(`已退出知乎账号`)},document.addEventListener(`htmx:afterSettle`,Ve),He()}var We=`<svg class="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>`;function Ge(e=`header`){return e===`sidebar`?`
      <button
        type="button"
        data-open-settings
        data-runtime-mode-btn="sidebar"
        onclick="window.zbOpenSettings?.()"
        class="btn justify-start gap-2 text-[#c4d7f2] hover:bg-white/10"
        data-variant="ghost"
        data-size="sm"
        title="设置"
        aria-label="设置"
      >
        ${We}
        <span data-sidebar-label class="truncate">设置</span>
      </button>`:`
    <button
      type="button"
      data-open-settings
      data-runtime-mode-btn="header"
      onclick="window.zbOpenSettings?.()"
      class="btn gap-1.5"
      data-variant="ghost"
      data-size="sm"
      title="设置"
      aria-label="设置"
    >
      ${We}
      <span class="hidden sm:inline">设置</span>
    </button>`}var Ke={localServer:`本地工作台后端`,server:`本地工作台后端`,llm:`大模型推理引擎`,zhihu:`知乎语境检索`,image:`AI 商业生图`};function qe(e,t=!1){let n=v(),r=m(),i=!!(r.siliconflowConfigured||r.llmKeyConfigured),a=!!(r.arkPosterConfigured||r.siliconflowConfigured),o=r.siliconflowModel||`deepseek-chat`,s=r.arkPosterConfigured?r.arkImageModel||`Seedream`:r.siliconflowImageModel||`Kwai-Kolors/Kolors`,c=(e,t,n)=>`<span class="zb-chip ${e?`zb-tone-ok`:`zb-tone-neutral`} text-[11px]">${M(e?t:n)}</span>`,l=t?`<div class="rounded-xl border border-primary/30 bg-secondary/30 p-3.5 text-xs text-foreground flex items-center gap-2.5">
        <span class="inline-block size-2.5 rounded-full bg-primary animate-pulse shrink-0"></span>
        <span>正在检测本地服务、大模型推理响应耗时、知乎能力与生图接口连通性…</span>
      </div>`:e?`<div class="rounded-xl border ${e.ok?`border-emerald-500/35 bg-emerald-500/8`:`border-amber-500/40 bg-amber-500/8`} p-3.5 space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-semibold text-foreground">${M(e.summary)}</span>
            <span class="zb-chip ${e.ok?`zb-tone-ok`:`zb-tone-warn`} text-[10.5px]">${e.ok?`检测通过`:`存在告警`}</span>
          </div>
          <div class="grid gap-1.5 sm:grid-cols-2">
            ${Object.entries(e.checks).map(([e,t])=>{let n=Ke[e]||e,r=t.skipped?`<span class="zb-chip zb-tone-neutral text-[10px]">已跳过</span>`:t.ok?`<span class="zb-chip zb-tone-ok text-[10px]">正常${typeof t.latencyMs==`number`?` · ${t.latencyMs}ms`:``}</span>`:`<span class="zb-chip zb-tone-danger text-[10px]">不可用</span>`;return`
                  <div class="rounded-lg border border-border/70 bg-card/85 px-2.5 py-2 text-[11px] space-y-1">
                    <div class="flex items-center justify-between gap-1.5">
                      <span class="font-semibold text-foreground">${M(n)}</span>
                      ${r}
                    </div>
                    <p class="text-muted-foreground leading-snug">${M(t.detail)}${t.model?`（${M(t.model)}）`:``}</p>
                  </div>`}).join(``)}
          </div>
        </div>`:`<div class="rounded-xl border border-dashed border-border bg-muted/20 px-3.5 py-3 text-xs text-muted-foreground">
          点击右侧「一键测试连通性」，验证当前运行模式下的后端服务、大模型推理耗时与知乎/生图配置状态。
        </div>`;return`
    <div id="settings-modal" data-modal-backdrop class="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true" aria-labelledby="settings-modal-title">
      <div class="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl border border-border bg-card shadow-lg overflow-hidden">
        <div class="flex shrink-0 items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div class="min-w-0">
            <h2 id="settings-modal-title" class="text-base font-semibold text-foreground truncate">系统设置 · 运行模式与引擎诊断</h2>
            <p class="text-xs text-muted-foreground mt-0.5">在「离线彩排模式」与「在线大模型模式」间一键切换；所有密钥仅存于服务端环境变量，浏览器不暴露明文。</p>
          </div>
          <button
            type="button"
            onclick="window.zbCloseSettings?.()"
            class="btn shrink-0"
            data-variant="ghost"
            data-size="icon-sm"
            aria-label="关闭设置弹窗"
          >${B(`x`,`size-4`)}</button>
        </div>

        <div class="p-5 overflow-y-auto space-y-5">
          <!-- Mode Dual Cards -->
          <section class="space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-xs font-semibold text-foreground">运行模式选择</h3>
              <span class="zb-chip ${n===`online`?`zb-tone-warn`:`zb-tone-ok`} text-[11px]">
                当前：${n===`online`?`在线模式 · 真实大模型 API`:`离线模式 · 零外网请求`}
              </span>
            </div>
            <div class="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                data-mode-card="offline"
                aria-pressed="${n===`offline`}"
                onclick="window.zbSetRuntimeMode?.('offline')"
                class="flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all cursor-pointer ${n===`offline`?`border-emerald-500 bg-emerald-500/8 ring-2 ring-emerald-500/30`:`border-border bg-muted/20 hover:border-primary/45 hover:bg-muted/35`}"
              >
                <div class="flex w-full items-center justify-between gap-2">
                  <span class="text-sm font-bold text-foreground">离线模式</span>
                  <span class="zb-chip zb-tone-ok text-[10px]">彩排推荐 · 零外网</span>
                </div>
                <p class="text-xs leading-relaxed text-muted-foreground">
                  全流程走本地确定性引擎、内置知乎原帖线索、矢量海报与双版成片，前端前置拦截外网请求，演示零卡顿、零红框报错。
                </p>
                <span class="text-[11px] font-semibold ${n===`offline`?`text-emerald-600 dark:text-emerald-400`:`text-muted-foreground`}">
                  ${n===`offline`?`✓ 当前生效中`:`点击切换至离线模式`}
                </span>
              </button>

              <button
                type="button"
                data-mode-card="online"
                aria-pressed="${n===`online`}"
                onclick="window.zbSetRuntimeMode?.('online')"
                class="flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all cursor-pointer ${n===`online`?`border-amber-500 bg-amber-500/10 ring-2 ring-amber-500/30`:`border-border bg-muted/20 hover:border-primary/45 hover:bg-muted/35`}"
              >
                <div class="flex w-full items-center justify-between gap-2">
                  <span class="text-sm font-bold text-foreground">在线模式</span>
                  <span class="zb-chip zb-tone-warn text-[10px]">真实大模型 API</span>
                </div>
                <p class="text-xs leading-relaxed text-muted-foreground">
                  启用服务端代理的大模型推理、实时知乎检索、AI 分镜与商业海报生成；若某接口超时或未配置，将自动提示并安全回退。
                </p>
                <span class="text-[11px] font-semibold ${n===`online`?`text-amber-600 dark:text-amber-400`:`text-muted-foreground`}">
                  ${n===`online`?`✓ 当前生效中`:`点击切换至在线模式`}
                </span>
              </button>
            </div>
          </section>

          <!-- Server Capabilities Snapshot (No plaintext keys) -->
          <section class="space-y-2.5">
            <h3 class="text-xs font-semibold text-foreground">服务端能力状态（只读 · 密钥已脱敏保护）</h3>
            <div class="grid gap-2.5 sm:grid-cols-2">
              <div class="rounded-xl border border-border bg-muted/20 px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div class="min-w-0">
                  <div class="text-xs font-semibold text-foreground">文本推理模型</div>
                  <div class="text-[11px] font-mono text-muted-foreground truncate">${M(o)}</div>
                </div>
                ${c(i,`已配置`,`未配置`)}
              </div>
              <div class="rounded-xl border border-border bg-muted/20 px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div class="min-w-0">
                  <div class="text-xs font-semibold text-foreground">知乎开放能力</div>
                  <div class="text-[11px] text-muted-foreground truncate">${r.zhihuLive?`支持实时检索与知乎直答`:`使用内置原帖与本地语料`}</div>
                </div>
                ${c(r.zhihuLive,`已接通`,`内置线索`)}
              </div>
              <div class="rounded-xl border border-border bg-muted/20 px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div class="min-w-0">
                  <div class="text-xs font-semibold text-foreground">AI 商业生图</div>
                  <div class="text-[11px] font-mono text-muted-foreground truncate">${M(s)}</div>
                </div>
                ${c(a,`已配置`,`矢量模式`)}
              </div>
              <div class="rounded-xl border border-border bg-muted/20 px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div class="min-w-0">
                  <div class="text-xs font-semibold text-foreground">当前生效策略</div>
                  <div class="text-[11px] text-muted-foreground truncate">${n===`offline`?`离线锁死 · 零外网调用`:i?`在线实时推理已就绪`:`在线但缺少服务端 Key`}</div>
                </div>
                ${c(n===`offline`||i,`状态正常`,`待配置 Key`)}
              </div>
            </div>
          </section>

          <!-- Connectivity Check -->
          <section class="space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-xs font-semibold text-foreground">连通性自检</h3>
              <button
                type="button"
                id="zb-btn-test-connectivity"
                ${t?`disabled`:``}
                onclick="window.zbTestConnectivity?.()"
                class="btn"
                data-variant="primary"
                data-size="xs"
              >
                ${B(`refresh`,`size-3.5`)}
                <span>${t?`正在测试…`:`一键测试连通性`}</span>
              </button>
            </div>
            <div id="zb-settings-check-result">
              ${l}
            </div>
          </section>

          <div class="flex items-center justify-end gap-2 pt-1 border-t border-border">
            <button
              type="button"
              onclick="window.zbCloseSettings?.()"
              class="btn"
              data-variant="outline"
              data-size="sm"
            >完成</button>
          </div>
        </div>
      </div>
    </div>
  `}function G(e,t,n,r=`max-w-lg`){return`
    <div data-modal-backdrop class="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true">
      <div class="w-full ${r} max-h-[90vh] flex flex-col rounded-xl border border-border bg-card shadow-lg overflow-hidden">
        <div class="flex shrink-0 items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div class="min-w-0">
            <h2 class="text-base font-semibold text-foreground truncate">${M(e)}</h2>
            <p class="text-xs text-muted-foreground mt-0.5">${M(t)}</p>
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
          >${B(`x`,`size-4`)}</button>
        </div>
        <div class="p-5 overflow-y-auto">${n}</div>
      </div>
    </div>
  `}function Je(e=`drama`){let n=[`US`,`GCC`,`JP`,`EU`],r=e===`product`;return G(`新建出海项目`,`选择项目类型，上传文件或直接粘贴内容。`,`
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
              onchange="var t=document.getElementById('proj-text'),d=document.getElementById('proj-draft-section'),p=document.getElementById('proj-evidence-picks'),df=document.getElementById('proj-drama-featured'),pf=document.getElementById('proj-product-samples'),zg=document.getElementById('proj-zip-guide'),mp=document.getElementById('proj-mock-preset'); if(mp) mp.value=''; if(t) t.placeholder = this.value==='drama' ? '可直接粘贴标准 SRT 时间轴，或按行输入：\\n管家：三年之期已到，恭迎大小姐回府！\\n继母：还不快跪下磕头认错！' : '可补充粘贴原始产品参数、研发说明或知乎评测长文（留空亦可仅靠上方上传的文件）'; if(d) d.classList.toggle('hidden', this.value==='drama'); if(p) p.classList.toggle('hidden', this.value==='drama'); if(df) df.classList.toggle('hidden', this.value!=='drama'); if(pf) pf.classList.toggle('hidden', this.value==='drama'); if(zg) zg.classList.toggle('hidden', this.value!=='drama'); window.zbChangeUploadScenario?.(this);"
            >
              <option value="drama" ${r?``:`selected`}>${t.drama.label}</option>
              <option value="product" ${r?`selected`:``}>${t.product.label}</option>
            </select>
          </div>
          <div class="space-y-1.5">
            <label for="proj-market" class="text-xs font-medium text-foreground">目标市场（法规与风俗基准）</label>
            <select id="proj-market" name="market" class="select w-full">
              ${n.map(e=>`<option value="${e}">${j[e].label}</option>`).join(``)}
            </select>
          </div>
        </div>


        <fieldset id="proj-drama-settings" class="grid gap-3 sm:grid-cols-3 ${r?`hidden`:``}" ${r?`disabled`:``}>
          <label class="space-y-1 text-xs font-medium text-foreground">
            <span>目标语种</span>
            <select id="proj-lang" name="targetLang" class="select w-full">
              <option value="en" selected>英语（EN · 当前支持）</option>
            </select>
          </label>
          <label class="space-y-1 text-xs font-medium text-foreground">
            <span>发布平台</span>
            <select id="proj-platform" name="platform" class="select w-full">
              ${Object.entries(E).map(([e,t])=>`<option value="${e}" ${e===`tiktok`?`selected`:``}>${t.label}</option>`).join(``)}
            </select>
          </label>
          <label class="space-y-1 text-xs font-medium text-foreground">
            <span>语气</span>
            <select id="proj-tone" name="tone" class="select w-full">
              ${ge.map(e=>`<option value="${e}" ${e===`自然生活化`?`selected`:``}>${e}</option>`).join(``)}
            </select>
          </label>
          <div class="sm:col-span-3 grid gap-2 text-xs leading-relaxed text-muted-foreground">
            <label>制作阶段<select id="proj-stage" name="productionStage" class="select w-full">${c()}</select></label>
            <label class="flex items-start gap-2"><input class="mt-0.5" name="dramaSync" type="checkbox" value="yes">
              <span>同步到当前工作台后端。默认仅存此浏览器，清理浏览器数据会丢失本地项目。</span></label>
            ${D()?`<label class="flex items-start gap-2"><input class="mt-0.5" name="automaticDrama" type="checkbox" value="yes">
              <span>本次允许自动分析。剧本、设置会发送到已配置的模型，并可按关键词检索知乎。刷新后关闭。</span></label>`:``}
          </div>
        </fieldset>

        <!-- Featured Offline Creation Case: Drama (《豪门认亲：别动我保洁养母》) -->
        <div id="proj-drama-featured" class="${r?`hidden`:``} rounded-xl border border-primary/35 bg-[var(--info-soft)]/55 p-3 space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">${B(`sparkles`,`size-3.5 text-primary`)}<span>内置完整案例 · 创建后体验完整四步流程</span></span>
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
              <div class="text-[11px] text-muted-foreground leading-snug">一键载入 46 句原片字幕、跨集大纲与双版成片视频轨（01:59），创建后即可逐步体验审核与中美成片交付。</div>
            </div>
            <span data-preset-cta class="btn shrink-0" data-variant="primary" data-size="xs">一键载入</span>
          </button>
        </div>

        <!-- Featured Offline Creation Case: Product (钉钉 DingTalk A1) -->
        <div id="proj-product-samples" class="${r?``:`hidden`} rounded-xl border border-primary/35 bg-[var(--info-soft)]/55 p-3 space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">${B(`sparkles`,`size-3.5 text-primary`)}<span>内置完整案例 · 创建后体验完整四步流程</span></span>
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
              <div class="text-[11px] text-muted-foreground leading-snug">一键载入官方硬件参数表、快速了解与待审北美推广初稿，创建后即可逐步体验事实对账、知乎转译与海报交付。</div>
            </div>
            <span data-preset-cta class="btn shrink-0" data-variant="primary" data-size="xs">一键载入</span>
          </button>
        </div>

        <!-- Built-in Extra SRT Sample Packs temporarily hidden for focused demo -->
        <details id="proj-drama-samples" class="hidden space-y-2 rounded-xl border border-primary/25 bg-secondary/25 p-3">
          <summary class="cursor-pointer text-sm font-medium">更多剧本样例：从 ${Ie.length} 组 SRT 示例中选择</summary>
          <div class="grid gap-1.5 sm:grid-cols-2">
            ${Ie.map(e=>`
              <button
                type="button"
                data-drama-sample="${e.id}"
                onclick="window.zbApplyDramaSample?.('${e.id}')"
                class="flex flex-col items-start gap-1 rounded-lg border border-border bg-card px-2.5 py-2 text-left transition-all cursor-pointer hover:border-primary/50 hover:bg-secondary/30"
              >
                <div class="flex w-full items-center justify-between gap-1.5">
                  <span class="text-xs font-semibold text-foreground truncate">${M(e.title)}</span>
                  <span class="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">${M(e.badge)}</span>
                </div>
                <span class="text-[10.5px] text-muted-foreground leading-snug line-clamp-1">${M(e.highlight)}</span>
              </button>`).join(``)}
          </div>
        </details>

        <div class="space-y-2 rounded-xl border border-border bg-muted/20 p-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span id="proj-source-heading" class="text-xs font-semibold text-foreground">${r?`① 原始产品素材`:`上传剧本或字幕（可多选或追加）`}</span>
            <span class="zb-chip zb-tone-info text-[10px]">作为核验依据</span>
          </div>
          <div id="proj-evidence-picks" class="flex ${r?``:`hidden`} flex-wrap gap-1.5">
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
            <span class="text-primary">${B(`upload`,`size-4`)}</span>
            <span id="proj-file-label" class="text-xs font-medium text-foreground">点击选择 ${r?`一份或多份原始素材文件（不限类别对应格式）`:`.zip 原始素材包，或单/多份 .srt / .md / .txt / .csv`}</span>
            <span id="proj-format-note" class="text-[11px] text-muted-foreground">${r?`支持 .pdf / .docx / .md / .txt / .csv`:`支持直接上传整包 .zip 自动解包字幕、大纲、证件照与原片 MP4`}</span>
            <input
              id="proj-file-input"
              type="file"
              multiple
              accept="${r?`.srt,.md,.txt,.csv,.docx,.pdf`:`.zip,.srt,.md,.txt,.csv`}"
              class="sr-only"
              onchange="window.zbReadUploadFiles?.(this)"
            />
            <input id="proj-files-json" type="hidden" name="filesJson" value="[]" />
            <input id="proj-zip-meta" type="hidden" name="zipMetaJson" value="" />
          </label>
          <div id="proj-zip-summary" class="hidden rounded-lg border border-primary/30 bg-[var(--info-soft)]/55 px-3 py-2 text-[11px] text-foreground"></div>
          <div id="proj-file-list" class="flex flex-wrap gap-1.5 empty:hidden pt-0.5"></div>
          <details id="proj-zip-guide" class="${r?`hidden`:``} rounded-lg border border-border/80 bg-card/75 px-3 py-2 text-[11px]">
            <summary class="flex cursor-pointer items-center justify-between gap-2 font-semibold text-foreground select-none">
              <span>📦 上传 ZIP 素材包推荐目录格式（上传后自动识别解包）</span>
              <span class="text-[10.5px] font-normal text-primary">展开/收起示例</span>
            </summary>
            <div class="mt-2 space-y-1.5 border-t border-border/60 pt-2 text-muted-foreground leading-relaxed">
              <pre class="overflow-x-auto rounded-md bg-muted/45 px-2.5 py-2 font-mono text-[10.5px] leading-relaxed text-foreground">剧名_完整原始素材.zip
├── 剧名_完整字幕.srt              # 必选 · 标准时间轴中文对白
├── 剧名_剧情大纲与前情脉络.md      # 推荐 · 自动提炼核心事实与前因后果
├── 剧名_分时段剧情与人物调度.md    # 推荐 · 自动对齐各时段冲突与镜头
├── 剧名_人物设定.md               # 推荐 · 自动填充角色身份/性格/造型/口吻
├── 角色证件照/                    # 可选 · 按角色名/拼音自动匹配定妆证件照
│   └── linwan.webp / xiulan.webp ...
└── 原片视频/                      # 可选 · 优先载入无字幕干净轨用于放映
    ├── 剧名_中文原片_无字幕干净轨.mp4
    └── 剧名_中文原片_字幕版.mp4</pre>
              <p class="text-[10.5px]">说明：目录层级与文件名支持灵活识别，只要包含 <code class="font-mono">.srt</code> 即可自动建档；若同时包含大纲、人物设定、证件照与原片 MP4，系统会自动完成绑定，后续任何步骤修改均会联动生效。</p>
            </div>
          </details>
          <div class="space-y-1 pt-1">
            <label for="proj-text" class="text-[11px] font-medium text-muted-foreground">${r?`或直接粘贴原始产品资料（可选）`:`短剧字幕 / 剧本内容`}</label>
            <textarea
              id="proj-text"
              name="rawText"
              rows="2"
              placeholder="${r?`可补充粘贴产品规格参数、工程笔记或知乎评测长文（已上传文件时可留空）`:`可直接粘贴标准 SRT 时间轴，或按行输入：
管家：三年之期已到，恭迎大小姐回府！
继母：还不快跪下磕头认错！`}"
              class="textarea w-full text-xs"
            ></textarea>
          </div>
        </div>

        <div id="proj-draft-section" class="${r?`space-y-2`:`hidden space-y-2`} rounded-xl border border-dashed border-[color-mix(in_srgb,var(--primary)_35%,transparent)] bg-[var(--info-soft)]/45 p-3.5">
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
    `,`max-w-2xl`)}function Ye(e,n=`primary`){let r=z.get(e),i=r.scenario===`drama`&&n===`primary`,a=i?Te(r).filter(e=>e.severity===`stop`):[],o=z.buildPrimaryExport(r),s=r.insights.filter(e=>e.enabled).map(e=>`${e.term}  →  ${e.localized}\n依据：${e.reason}`).join(`

`),c=n===`compliance`?z.buildComplianceReport(r):n===`glossary`?s||`暂无启用中的术语策略。`:o.content,l=n===`primary`?o.ext:n===`compliance`?`md`:`txt`,u=`${r.id}-${n}.${l}`,d=[[`primary`,o.label],[`compliance`,`合规与礼节排查单`],[`glossary`,`知乎语境术语表`]];return G(`导出交付包 · ${r.name}`,`${t[r.scenario].label} · ${j[r.market].label}`,`
      <div class="space-y-4">
        <div class="inline-flex items-center rounded-md bg-muted p-0.5">
          ${d.map(([e,t])=>`
            <button
              type="button"
              hx-get="/hx/modal/export/${r.id}?tab=${e}"
              hx-target="#modal-root"
              hx-swap="innerHTML"
              class="px-3 py-1 text-xs font-medium rounded-sm transition-colors cursor-pointer ${n===e?`bg-card text-foreground shadow-xs`:`text-muted-foreground hover:text-foreground`}"
            >${t}</button>`).join(``)}
        </div>

        ${a.length?`<div role="alert" class="zb-ad-alert"><b>暂停正式交付 · ${a.length} 项冲突</b><br>${a.slice(0,3).map(e=>re(e.index)+` `+M(e.message)).join(`<br>`)}</div>
        <button type="button" class="btn" data-variant="outline" onclick="window.zbDownloadReview?.('${r.id}')">下载审阅稿 .srt</button>`:``}
        ${i?`<p class="text-xs text-muted-foreground">双语 SRT 保留原始中文，仅供内部校对。投放时请下载纯目标语，并核对画面中的文字。</p>`:``}
        <pre id="export-preview" class="max-h-64 overflow-auto rounded-lg border border-border bg-muted/50 p-3.5 text-xs font-mono text-foreground whitespace-pre-wrap">${M(c)}</pre>

        <div class="flex flex-wrap items-center justify-end gap-2">
          ${i&&!a.length?`<button class="btn" data-size="sm" data-variant="outline" type="button" onclick="window.zbExportDrama?.('${r.id}','srt-en')">纯目标语 SRT</button>`:``}
          <button
            type="button"
            ${a.length?`disabled`:``}
            onclick="${i?`window.zbExportDrama?.('${r.id}','srt-bi',true)`:`window.zbDownloadText?.('${u}', document.getElementById('export-preview')?.textContent || '');`}"
            class="btn"
            data-variant="outline"
            data-size="sm"
          >
            ${B(`download`,`size-3.5`)}
            <span>${a.length?`请先修正冲突`:`下载 .`+l}</span>
          </button>
          <button
            type="button"
            onclick="window.zbCopyPreview(${!!a.length})"
            class="btn"
            data-variant="primary"
            data-size="sm"
          >
            ${B(`copy`,`size-3.5`)}
            <span>${a.length?`复制审阅稿`:`复制内容`}</span>
          </button>
        </div>
      </div>
    `,`max-w-xl`)}function Xe(){return G(`Zhihu Bridge 产品架构`,`以短剧出海为主的跨文化改编工作台。`,`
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
    `)}var Ze=[`drama`,`product`],Qe=`zb-nav-item flex min-h-9 items-center gap-2 rounded-lg px-2.5 text-[13px] transition-colors`;function $e(e){return e.facts.some(t=>e.scenario===`product`?Ne(t):t.status===`pending`)||!z.isStepUnlocked(e,`insights`)?`materials`:z.isStepUnlocked(e,`review`)?z.isStepUnlocked(e,`content`)?`content`:`review`:`insights`}function et(e,n,r){let i=t[e].label;return`
    <section class="space-y-1" aria-label="${i}">
      <h2 data-sidebar-label class="zb-sidebar-group px-2.5 pb-1">${i}</h2>
      ${n.map(e=>{let t=e.id===r,n=`workbench/${e.id}/${de(e,$e(e))}`,i=z.openCount(e),a=M(e.name),o=e.id===`heir-gate`?`认亲`:M(e.name.replace(/^[《「『]/,``).slice(0,2)),s=`${a} · ${e.market}${i?` · 待处理 ${i}`:``}`;return`
          <a href="#/${n}" hx-get="/hx/${n}" hx-target="#main-view"
            title="${s}" aria-label="${s}" ${t?`aria-current="page"`:``}
            class="${Qe}">
            <span data-sidebar-abbr aria-hidden="true" class="shrink-0 text-xs font-semibold">${o}</span>
            <span data-sidebar-label class="min-w-0 flex-1 truncate">${a}</span>
            <span data-sidebar-label title="${j[e.market].label}" class="shrink-0 rounded-md bg-white/8 px-1.5 font-mono text-[10px] leading-5 text-[#a9c4ea]">${e.market}</span>
            ${i?`<span data-sidebar-label class="shrink-0 rounded-md bg-[#d97706]/25 px-1.5 font-mono text-[10px] leading-5 tabular-nums text-[#fcd34d]">${i}</span>`:``}
          </a>`}).join(``)||`<p data-sidebar-label class="px-2.5 py-1 text-xs text-[#9db5d8]">暂无项目</p>`}
    </section>`}function tt(e){let t=e.activeNav===`projects`,n=t?`projects`:`workbench/${e.activeProjectId}/${e.step}`,r=z.visible().sort((e,t)=>Number(e.isDemo??!1)-Number(t.isDemo??!1)||Number(t.id===`heir-gate`)-Number(e.id===`heir-gate`));return`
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
            aria-expanded="true" aria-controls="workspace-sidebar" aria-label="折叠侧边栏" title="折叠侧边栏">${B(`panelLeft`)}</button>
          <button type="button" data-workspace-drawer-close class="btn text-[#9db5d8] lg:hidden" data-variant="ghost" data-size="icon-sm"
            aria-label="关闭项目菜单">${B(`x`)}</button>
        </div>

        <div class="space-y-1.5 px-3 pb-3">
          <button type="button" hx-get="/hx/modal/new-project" hx-target="#modal-root" class="btn zb-btn-glow w-full justify-center" data-size="sm"
            title="新建出海项目" aria-label="新建出海项目">${B(`plus`)}<span data-sidebar-label>新建出海项目</span></button>
          <a href="#/projects" hx-get="/hx/projects" hx-target="#main-view" title="项目总览" aria-label="项目总览" ${t?`aria-current="page"`:``}
            class="${Qe} w-full justify-center">
            ${B(`layers`)}<span data-sidebar-label>项目总览</span>
          </a>
        </div>

        <nav id="workspace-projects" class="min-h-0 flex-1 space-y-5 overflow-y-auto border-t border-white/10 px-3 py-4" aria-label="项目库">
          ${Ze.map(t=>et(t,r.filter(e=>e.scenario===t),e.activeProjectId)).join(``)}
        </nav>

        <div class="flex shrink-0 flex-col gap-1 border-t border-white/10 p-3">
          ${Ge(`sidebar`)}
          ${Be(`sidebar`)}
          <button type="button" data-theme-toggle class="btn justify-start text-[#c4d7f2]" data-variant="ghost" data-size="sm"
            aria-label="切换深浅色模式" title="切换深浅色模式">${Pe()}<span data-sidebar-label>深浅色切换</span></button>
          <a href="#/landing" hx-get="/hx/landing" hx-target="#main-view" class="btn justify-start text-[#c4d7f2]" data-variant="ghost" data-size="sm"
            aria-label="返回产品主页" title="返回产品主页">${B(`arrowLeft`)}<span data-sidebar-label>返回产品主页</span></a>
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
            <aside id="workspace-right-panel" aria-label="${M(e.rightPanelLabel??`海报实时预览`)}" class="workspace-right-panel zb-stage min-h-0 w-[430px] shrink-0 flex-col border-l border-border">
              ${e.rightPanel}
            </aside>`:``}
        </div>
      </div>
    </div>`}function nt(){return`<button type="button" data-workspace-drawer-open class="btn lg:hidden" data-variant="ghost" data-size="icon-sm"
    aria-controls="workspace-sidebar" aria-expanded="false" aria-label="打开项目菜单">${B(`menu`)}</button>`}var rt=[[`materials`,`01 资料`],[`insights`,`02 转译`],[`review`,`03 排查`],[`content`,`04 成品`]];function it(e){return`
    <div class="flex flex-wrap items-center gap-1">
      ${rt.map(([t,n])=>{let r=z.isStepUnlocked(e,t);if(e.id===`heir-gate`&&r){let r=t===`review`?z.openCount(e)===0:t!==`content`;return`<button type="button" class="zb-chip zb-chip-mono cursor-pointer hover:underline ${r?`zb-tone-ok`:`zb-tone-info`}" hx-get="/hx/workbench/${e.id}/${de(e,t)}" hx-target="#main-view">${r?B(`check`,`size-2.5`):``}${t===`content`?`04 场景改编`:n}</button>`}return`<span class="zb-chip zb-chip-mono ${r?`zb-tone-ok`:`zb-tone-neutral`}">${B(r?`check`:`lock`,`size-2.5`)}<span>${n}</span></span>`}).join(``)}
    </div>
  `}function at(e){let t=``;try{let n=e.productCopy??V(e,{preserveUserEdits:!0});t=S(n,`thumb-`+e.id,e)}catch{t=``}return`
    <div class="zb-thumb relative h-44 overflow-hidden">
      <div class="absolute inset-x-0 top-4 mx-auto w-[56%] max-w-[13rem]">
        <div class="zb-pedestal-frame zb-thumb-poster rotate-[-1.5deg] transition-transform duration-300 group-hover:rotate-0 group-hover:-translate-y-1">${t}</div>
      </div>
      <span class="zb-kicker absolute left-3 top-3 rounded-md bg-white/12 px-1.5 py-0.5 text-[10px] text-[#d6e6ff] backdrop-blur-sm">海报 · ${M(e.productCopy?.posterRatio===`square`?`1:1`:e.productCopy?.posterRatio===`landscape`?`16:9`:`4:5`)}</span>
      <div class="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#071a38] to-transparent"></div>
    </div>`}function ot(e){let t=Le(e),n=ce[z.getTargetLang(e)],r=E[e.platform??`tiktok`],i=(e.dramaCues??[]).length;return e.id===`heir-gate`&&t.src===e.dramaCover&&t.src?.includes(`/remake/`)?`<div class="zb-thumb gate-art"><img src="/assets/drama/remake/films/cn.webp" alt=""><img src="/assets/drama/remake/films/us.webp" alt=""><span>中式版 · 普通话</span><span>美式版 · English</span></div>`:t.kind===`custom`&&t.src?`
      <div class="zb-thumb relative h-44 overflow-hidden bg-[#071a38]">
        <img src="${M(t.src)}" alt="${M(e.name)} 封面" class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
        <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071a38]/80 via-transparent to-[#071a38]/30"></div>
        <span class="zb-kicker absolute left-3 top-3 rounded-md bg-black/45 px-1.5 py-0.5 text-[10px] text-[#e0edff] backdrop-blur-sm">${M(t.badge)} · ${M(n.short)}</span>
        <span class="zb-kicker absolute right-3 top-3 rounded-md bg-black/45 px-1.5 py-0.5 text-[10px] text-[#d6e6ff] backdrop-blur-sm">${M(r.short)} · ${i} 条</span>
      </div>`:`
    <div class="zb-thumb relative h-44 overflow-hidden">
      <div class="absolute inset-x-0 top-3.5 mx-auto w-[52%] max-w-[12rem]">
        <div class="zb-pedestal-frame zb-thumb-poster rotate-[-1.5deg] transition-transform duration-300 group-hover:rotate-0 group-hover:-translate-y-1">${t.svg??``}</div>
      </div>
      <span class="zb-kicker absolute left-3 top-3 rounded-md bg-white/12 px-1.5 py-0.5 text-[10px] text-[#d6e6ff] backdrop-blur-sm">${M(t.badge)} · ${M(n.short)}</span>
      <span class="zb-kicker absolute right-3 top-3 rounded-md bg-white/12 px-1.5 py-0.5 text-[10px] text-[#d6e6ff] backdrop-blur-sm">${M(r.short)} · ${i} 条</span>
      <div class="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#071a38] to-transparent"></div>
    </div>`}function st(e,n=!1){let r=z.progressPct(e),i=z.openCount(e),a=n&&z.isStepUnlocked(e,`content`),o=a?`films`:de(e,$e(e)),s=`hx-get="/hx/workbench/${e.id}/${o}" hx-target="#main-view" hx-swap="innerHTML"`;return`
    <article class="${n?`zb-featured-drama `:``}surface-card zb-lift group flex min-w-0 flex-col overflow-hidden rounded-2xl">
      <div ${s} aria-hidden="true" class="cursor-pointer">${e.scenario===`product`?at(e):ot(e)}</div>
      <div class="flex flex-1 flex-col gap-3 p-4">
        <div class="flex items-start justify-between gap-2">
          <button type="button" ${s}
            class="min-w-0 cursor-pointer text-left text-[15px] font-bold leading-snug tracking-tight text-foreground transition-colors hover:text-primary">${M(e.name)}</button>
          <span class="zb-chip ${i===0?`zb-tone-ok`:`zb-tone-warn`} shrink-0">${i===0?`可导出`:`待处理 ${i}`}</span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span class="zb-chip zb-tone-info">${t[e.scenario].short}</span>
          <span class="zb-chip zb-tone-neutral zb-chip-mono">${j[e.market].short}</span>
          <span class="ml-auto">${M(e.updatedAt)}</span>
        </div>
        ${n?`<div class="gate-intro">试删第 23 句的「后门」，看看第 38 句的反击还成不成立。</div>`:``}
        ${it(e)}
        <div class="mt-auto flex items-center gap-3 pt-1">
          ${n?`<span class="text-xs text-muted-foreground">资料与排查</span>`:``}
          <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
            <div class="h-full rounded-full bg-gradient-to-r from-[#0f6ae6] to-[#4c9aff] transition-all" style="width:${r}%"></div>
          </div>
          <span class="zb-num w-9 text-right text-xs text-foreground">${r}%</span>
        </div>
        <div class="flex items-center justify-between gap-2 border-t border-border pt-3">
          <div class="flex items-center gap-1.5">
            ${a?`<button type="button" class="btn" data-variant="primary" data-size="sm" hx-get="/hx/workbench/${e.id}/films" hx-target="#main-view">中美成片 ${B(`arrowRight`,`size-3.5`)}</button><button type="button" class="btn" data-variant="outline" data-size="sm" hx-get="/hx/workbench/${e.id}/remake" hx-target="#main-view">翻拍拆解</button>`:`<button type="button" ${s} class="btn" data-variant="outline" data-size="sm">
              <span>进入工作台</span>
              ${B(`arrowRight`,`size-3.5`)}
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
                  >${B(`upload`,`size-3`)}<span>换封面</span></button>`:``}
          </div>
          <button
            type="button"
            hx-post="/hx/projects/${e.id}/delete"
            hx-confirm="确认永久删除项目「${M(e.name)}」吗？删除后该项目的所有设定、修改记录与字幕/海报草稿将被清除。"
            hx-target="#main-view"
            hx-swap="innerHTML"
            class="btn text-muted-foreground hover:text-destructive"
            data-variant="ghost"
            data-size="icon-sm"
            title="删除项目"
            aria-label="删除项目"
          >${B(`trash`,`size-3.5`)}</button>
        </div>
      </div>
    </article>`}function ct(e=`all`){let t=z.visible(e).sort((e,t)=>{let n=e=>e.isDemo?e.id===`heir-gate`?1:e.scenario===`drama`?2:3:0;return n(e)-n(t)}),n=z.visible(),r=n.filter(e=>z.openCount(e)===0).length;return tt({activeNav:`projects`,header:`
    <div class="mx-auto flex min-h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
      ${nt()}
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
            <span class="flex size-9 items-center justify-center rounded-xl bg-white text-[#0450b0] shadow-lg transition-transform group-hover:rotate-90">${B(`plus`)}</span>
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
            <span class="flex size-9 items-center justify-center rounded-xl bg-[var(--navy)] text-white shadow-md transition-transform group-hover:rotate-90 dark:bg-secondary dark:text-secondary-foreground">${B(`plus`)}</span>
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
            hx-confirm="确认重置示例数据吗？将清空当前已新建的示例项目与本地修改，恢复到仅含内置案例的初始状态。"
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
              >${B(`plus`,`size-3.5`)}<span>新建项目</span></button>
            </div>`:`<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">${t.map(e=>st(e,e.isDemo&&e.id===`heir-gate`)).join(``)}</div>`}
    </div>
  `})}var lt=[[`primary`,`英文广告与落地页文案`],[`posters`,`多尺寸高清海报`],[`compliance`,`合规与礼节体检报告`],[`knowledge`,`中英口径与知乎草稿`]],ut=`https://zhuanlan.zhihu.com/write`,dt=`发帖前请自行确认企业敏感信息脱敏与授权`,ft=`export-preview`,pt=`product-zhihu-draft`,mt=`product-full-delivery`,ht={live:`知乎实检`,cache:`知乎缓存`,seed:`知乎站内检索`,ai_inferred:`AI 语境推断`,custom:`自定义规则`};function gt(e,t){return(t&&/^https:\/\/(?:[\w-]+\.)*zhihu\.com\/[^\s<>"\\]*$/i.test(t)?t:R(e+` 出海 英文`)).replaceAll(`|`,`%7C`)}function _t(e){let t=e.sourceMode===`live`||e.sourceMode===`cache`||e.sourceMode===`custom`&&e.zhihuUrl&&!/^https:\/\/www\.zhihu\.com\/search\?/i.test(e.zhihuUrl),n=gt(e.term,e.zhihuUrl).replaceAll(`(`,`%28`).replaceAll(`)`,`%29`);return`[`+(t?`查看来源`:`站内检索`)+`](`+n+`)`}function vt(e,t){let n=e.productCopy,r=ye(e),i=e=>e?.trim()?N(e):`—`;return[`# `+N(e.name),``,`- **Market** · `+N(j[e.market].label),`- **Channel** · `+N(e.channel),`- **Tone** · `+N(e.tone),...me(e,t.blockers),``,`**Brand** · `+i(n?.brand),``,`**Eyebrow** · `+i(n?.eyebrow),``,`## Headline`,i(n?.headline),``,`## Subheadline`,i(n?.subheadline),``,`## Key selling points`,...[0,1,2].flatMap(e=>{let t=n?.bullets[e],r=n?.bulletTraces?.[e],a=n?.userEditedFields?.includes(`bullet:`+e);return[e+1+`. `+i(t),!a&&r?.factSource?`   - 事实来源 · `+N([r.factLabel,r.factSource,r.factQuote].filter(Boolean).join(` · `)):`   - 事实来源 · `+(a?`此条已手改，请复核事实出处`:`暂无对应的事实来源记录`),!a&&r?.insightTerm?`   - 知乎转译 · `+N(r.insightTerm)+` → `+N(r.insightLocalized||t||``)+` · [知乎](<`+gt(r.insightTerm,r.zhihuUrl)+`>)`:`   - 知乎转译 · 暂无对应记录`]}),``,`## Technical specifications`,`| 规格 | 核验结果 | 事实来源 |`,`| --- | --- | --- |`,...[...r,...t.pendingFacts].map(e=>Ce(e.label,F(e),e.source)),...!r.length&&!t.pendingFacts.length?[Ce(`暂无规格记录`,`—`,`—`)]:[],``,`## CTA`,i(n?.cta),``,`## Disclaimer`,i(n?.disclaimer)].join(`
`)}function yt(e,t,n){let r=e.facts.filter(e=>e.kind===`conflict`&&e.selectedOption),i=e.productCopy,a=(i?.bulletTraces??[]).slice(0,3).flatMap((e,t)=>i?.bullets[t]&&!i.userEditedFields?.includes(`bullet:`+t)?[{trace:e,value:i.bullets[t]}]:[]),o=n.map(e=>{let t=a.find(({trace:t})=>t.insightTerm===e.term&&t.insightLocalized===e.localized);return`- 「`+N(e.term)+`」的直译是 “`+N(e.literal)+`”。本次启用的口径为 “`+N(e.localized)+`”。`+(e.reason?N(e.reason)+`。`:``)+(t?`当前成稿采用 “`+N(t.value)+`”。`:``)+` `+_t(e)}),s=[...[...t.adLaw,...t.cultural].filter(De),...t.blockers].slice(0,6),c=i?(i.userEditedFields??[]).map(e=>{let t=x(i,e);return`- `+N(e)+(t?` 调整为 “`+N(t)+`”。`:` 已清空。`)}):[];return[`# 从中文初稿到海外广告 · `+N(e.name)+` 的改稿记录`,``,`这次面向 `+N(j[e.market].label)+` 整理广告稿，投放渠道是 `+N(e.channel)+`。`,``,`## 先拍板事实，再写卖点`,...r.length?r.map(e=>`- `+N(e.label)+` · 本次拍板为「`+N(F(e))+`」，依据为「`+N(e.source)+`」。`):[`当前项目暂无冲突拍板记录。`],...t.pendingFacts.length?[`还有 `+t.pendingFacts.length+` 项事实待确认，交付文档保留了待确认标记。`]:[],``,`## 把工程术语转成读者能理解的英文`,...o.length?o:[`当前项目暂无启用的转译口径。`],``,`## 记录被拦下的说法与处理方式`,...s.length?s.map(e=>{let t=De(e);return`- 「`+N(e.title)+`」命中 “`+N(e.copyMatch||e.excerpt)+`”。`+N(e.reason)+`。`+(t?`本次选择「`+N(t.label)+`」`+(t.preview?`，改写建议为 “`+N(t.preview)+`”。`:`。`):`这项风险仍未解除。`)}):[`当前项目暂无已选改写或未解除的阻断项。`],...e.productGuardHistory?.length?[``,`### 成稿守门记录`,...e.productGuardHistory.slice(-5).map(e=>`- `+N(e.field)+` 命中 “`+N(e.excerpt)+`”。`+(e.replacement===void 0?`润色候选已被拦下。`:e.replacement?`已换成 “`+N(e.replacement)+`”。`:`已清空命中字段。`))]:[],...c.length?[``,`### 当前人工改稿`,...c]:[],...t.warnings.length?[``,`当前成稿终检仍有 `+t.warnings.length+` 条告警，原文和原因见体检报告。`]:[],``,dt+`。`].join(`
`)}function bt(e,t){let n=A(e.insights).filter(e=>e.enabled),r=e.zhihuFeedback?.draft?.trim()||yt(e,t,n);return{full:[`# 中英术语口径表 · `+N(e.name),``,`| 中文原词 | 常见踩坑直译 | 推荐英文表达 | 来源标注 | 知乎链接 |`,`| --- | --- | --- | --- | --- |`,...n.map(e=>Ce(e.term,e.literal,e.localized,ht[e.sourceMode??`seed`],_t(e))),...n.length?[]:[Ce(`暂无启用规则`,`—`,`—`,`—`,`—`)],``,`---`,``,`## 知乎出海避坑草稿`,``,r].join(`
`),draft:r}}function xt(e,t){let n=[[t.pendingFacts.length,`待确认`,`materials`,!1],[t.blockers.length,`未解除阻断`,`review`,!0],[t.warnings.length,`终检告警`,`content`,!0]];if(e.productCopy&&n.every(([e])=>!e))return`<p class="rounded-lg bg-secondary px-3 py-2 text-sm font-medium text-secondary-foreground">可安全交付 · 当前规则检查通过</p>`;let r=t=>[t,...t===`content`?[`review`]:[],`insights`,`materials`].find(t=>z.isStepUnlocked(e,t))??`materials`,i={materials:`[data-conflict-pending="1"], [data-source-unreadable="1"]`,insights:`[data-rule-id]`,review:`[data-finding-blocker="1"]`,content:`[data-product-guard-alert], [data-product-guard]`};return`<aside class="space-y-1 rounded-lg bg-muted px-3 py-2 text-sm">
    <p class="font-medium">可继续下载与复制，请在投放前复核</p>
    ${e.productCopy?``:`<p class="text-muted-foreground">文案尚未生成</p>`}
    ${n.filter(([e])=>e).map(([t,n,a,o])=>{let s=r(a);return`
      <div class="flex flex-wrap items-center gap-x-2">
        <span class="${o?`text-destructive`:`text-muted-foreground`}">${t} 项${n}</span>
        <a class="font-medium text-primary hover:underline" data-export-fix data-fix-focus="${M(i[s])}" href="#/workbench/${encodeURIComponent(e.id)}/${s}"
          aria-label="去处理${n}">去处理</a>
      </div>`}).join(``)}
  </aside>`}function St(e,t){let n=h.find(([t])=>t===e.posterTheme)?.[1]??h[0][1],r=k.find(([t])=>t===e.posterLayout)?.[1]??k[0][1],i=u.find(([t])=>t===e.posterRatio)?.[1]??`4:5 竖版`;return`
    <div class="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <figure class="min-w-0 rounded-lg border border-border bg-muted/50 p-3">
        <div id="export-poster-svg" data-poster-zoom title="点击放大查看" class="flex justify-center [&>svg]:h-auto [&>svg]:max-h-60 [&>svg]:max-w-full [&>svg]:w-auto">
          ${S(e,`export-poster`,t)}
        </div>
        <figcaption class="mt-2 text-center text-xs text-muted-foreground">${i} · ${n} · ${r} · 点击放大</figcaption>
      </figure>
      <div class="min-w-0 space-y-2">
        ${u.map(([e,t])=>{let[n,r]=_(e);return`<div class="space-y-1 rounded-lg border border-border p-2.5">
            <p class="text-sm font-medium">${t} <span class="text-xs text-muted-foreground">${n}×${r}</span></p>
            <div class="flex flex-wrap gap-2">
              ${K(`png`,`2× 高清 PNG`,{ratio:e,aria:t+` 2× 高清 PNG`})}
              ${K(`svg`,`矢量 SVG`,{ratio:e,aria:t+` 矢量 SVG`})}
              ${K(`pdf`,`高清 PDF`,{ratio:e,aria:t+` 高清 PDF`})}
            </div>
          </div>`}).join(``)}
        <div class="flex flex-wrap gap-2">
          ${K(`all-png`,`一键下载全部 ${u.length} 种画幅 PNG`,{primary:!0})}
          ${K(`zip-kit`,B(`download`,`size-3.5`)+` 导出全平台 ZIP 投放包`)}
        </div>
      </div>
    </div>`}function K(e,t,n={}){return`<button type="button" class="btn max-w-full whitespace-normal" data-variant="${n.primary?`primary`:`outline`}" data-size="sm"
    data-product-export-action="${e}"
    ${n.source?`data-source="${n.source}"`:``}
    ${n.file?`data-file="${n.file}"`:``}
    ${n.ratio?`data-ratio="${n.ratio}"`:``}
    ${n.aria?`aria-label="${n.aria}"`:``}>${t}</button>`}function Ct(e){return`<pre id="${ft}" tabindex="0" class="max-h-64 min-w-0 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-muted/50 p-3 text-xs">${M(e).replaceAll(`🔴 **`+Me+`**`,`<span class="font-semibold text-destructive">🔴 **`+Me+`**</span>`)}</pre>`}function wt(e,t=`primary`){let n=z.get(e),r=lt.find(([e])=>e===t)?.[0]??`primary`,i=L(n),a=vt(n,i),o=ke(n,i),s=bt(n,i),c=r===`primary`?a:r===`compliance`?o:s.full,l=r===`posters`?n.productCopy?St(n.productCopy,n):`<p class="rounded-lg bg-muted p-3 text-sm text-muted-foreground">进入文案与海报后可预览并下载海报。</p>`:`${r===`primary`?xt(n,i):``}
      ${r===`knowledge`?`
        <div class="space-y-2 rounded-lg border border-primary/25 bg-secondary/30 p-3 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-semibold text-secondary-foreground">回流知乎社区 · 匹配相关问题并生成实战复盘</span>
            <button type="button" id="zhihu-feedback-gen-btn" class="btn h-8 whitespace-nowrap" data-variant="secondary" data-size="sm"
              onclick="window.zbGenerateZhihuFeedback?.('${M(n.id)}')">${B(`sparkles`,`size-3.5`)} 匹配知乎问题 & AI 撰写复盘</button>
          </div>
          ${n.zhihuFeedback?.questions?.length?`
            <ul class="space-y-1 pt-1">
              ${n.zhihuFeedback.questions.map(e=>`<li><a href="${M(e.url)}" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline font-medium">${M(e.title)} ↗</a></li>`).join(``)}
            </ul>`:`<p class="text-muted-foreground">点击上方按钮，自动发现知乎最匹配的出海讨论问题，并基于本次拍板、避坑与海外压力测试记录生成可直接发布的复盘回答。</p>`}
        </div>`:``}
      ${Ct(c)}
      <div class="flex flex-wrap gap-2">
        ${K(`copy`,r===`knowledge`?`复制全部`:`复制内容`,{source:ft})}
        ${K(`text`,`下载 .md`,{source:ft,file:r})}
        ${r===`knowledge`?`
          ${K(`copy`,`复制知乎草稿`,{source:pt})}
          <a href="${ut}" target="_blank" rel="noopener noreferrer" class="btn" data-variant="outline" data-size="sm">打开知乎创作页 ↗</a>
        `:``}
      </div>
      ${r===`knowledge`?`<p class="text-xs text-muted-foreground">${dt}</p>`:``}`;return G(`导出交付包 · `+n.name,`产品广告与海报 · `+j[n.market].label,`
    <div data-product-export="${M(n.id)}" class="min-w-0 space-y-3">
      <nav aria-label="交付内容" class="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1 sm:grid-cols-4">
        ${lt.map(([e,t])=>`<button type="button" id="product-export-tab-${e}"
          aria-pressed="${r===e}" hx-get="/hx/modal/export/${encodeURIComponent(n.id)}?tab=${e}" hx-target="#modal-root" hx-swap="innerHTML"
          class="min-h-9 cursor-pointer rounded-md px-2 py-1 text-xs font-medium transition-colors
          ${r===e?`bg-secondary text-secondary-foreground`:`text-muted-foreground hover:bg-card hover:text-foreground`}">${t}</button>`).join(``)}
      </nav>
      <div class="min-w-0 space-y-3">${l}</div>
      <div class="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
        ${n.productCopy?K(`zip-kit`,B(`download`,`size-3.5`)+` 一键打包全平台素材 (.zip)`):``}
        ${K(`text`,B(`download`,`size-3.5`)+` 下载完整交付文档 (.md)`,{source:mt,file:`delivery`})}
      </div>
      <pre id="${mt}" hidden>${M([a,o,s.full].join(`

---

`))}</pre>
      ${r===`knowledge`?`<pre id="${pt}" hidden>${M(s.draft)}</pre>`:``}
    </div>`,`max-w-2xl`)}function Tt(e){return`zhihu-`+(e.replace(/[^a-z0-9_-]/gi,`-`).slice(0,80)||`product`)}async function Et(e,t){let n=e.target.closest(`[data-product-export] [data-export-fix]`);if(n){let e=n.dataset.fixFocus;if(e){let t=()=>{let t=document.querySelector(e);return t?(t.scrollIntoView({behavior:`smooth`,block:`center`}),t.hasAttribute(`tabindex`)||t.setAttribute(`tabindex`,`-1`),t.focus({preventScroll:!0}),t.classList.add(`ring-2`,`ring-primary`),setTimeout(()=>t.classList.remove(`ring-2`,`ring-primary`),1800),!0):!1};requestAnimationFrame(()=>{t()||setTimeout(()=>{t()},260)})}return}let r=e.target.closest(`[data-product-export-action]`),i=r?.closest(`[data-product-export]`),a=i&&z.get(i.dataset.productExport??``);if(!r||!a||a.scenario!==`product`||a.id!==i?.dataset.productExport||r.disabled)return;let o=r.dataset.productExportAction,s=Tt(a.id),c=r.dataset.source?document.getElementById(r.dataset.source)?.textContent??``:``;if(o===`copy`){try{await navigator.clipboard.writeText(c),t(`已复制`)}catch{t(`无法写入剪贴板，可选中预览文字或下载文档`)}return}if(o===`text`){let e=r.dataset.file?.replace(/[^a-z-]/g,``)||`delivery`;ue(s+`-`+e+`.md`,new Blob([c],{type:`text/markdown;charset=utf-8`})),t(`已发起文档下载`);return}let l=a.productCopy,f=!!(l&&(l.posterSource===`ai`||l.posterSource!==`vector`&&Object.keys(l.aiPosters??{}).length>0)),p=e=>{if(!l||!f)return``;let t=e.filter(e=>!l.aiPosters?.[e]);return t.length?e.length===1?`（该画幅未单独生成概念海报，已使用高精矢量版式兜底）`:`（${t.map(e=>u.find(([t])=>t===e)?.[1]??e).join(`、`)} 未单独生图，已使用高精矢量版式兜底）`:``};if(o===`zip-kit`){if(!l)return;r.disabled=!0,r.setAttribute(`aria-busy`,`true`);try{let e=new TextEncoder,n=L(a),r=bt(a,n),i=[{name:`01-ad-copy.md`,data:e.encode(vt(a,n))},{name:`02-compliance-report.md`,data:e.encode(ke(a,n))},{name:`03-zhihu-feedback-draft.md`,data:e.encode(r.full)}],o=u.map(([e])=>e);for(let t of o){let n=S({...l,posterRatio:t},`export-poster`,a);t===l.posterRatio&&i.push({name:`posters/poster-${t}.svg`,data:e.encode(await Fe(n))});let r=await d(n);i.push({name:`posters/poster-${t}-2x.png`,data:new Uint8Array(await r.arrayBuffer())})}let c=w(i);ue(`${s}-campaign-kit.zip`,c),t(`已打包下载全平台 ZIP 投放包（4 画幅 2× PNG + SVG + 3 份文档）${p(o)}`)}catch(e){t(`ZIP 打包失败${e instanceof Error&&e.message?`：${e.message}`:``}`)}finally{r.disabled=!1,r.removeAttribute(`aria-busy`)}return}let m=u.find(([e])=>e===r.dataset.ratio),h=o===`all-png`?u:m?[m]:[];if(!l||!h.length)return;let g=[...i.querySelectorAll(`[data-product-export-action="png"], [data-product-export-action="svg"], [data-product-export-action="pdf"], [data-product-export-action="all-png"], [data-product-export-action="zip-kit"]`)];g.forEach(e=>{e.disabled=!0}),r.setAttribute(`aria-busy`,`true`);let _=0;try{for(let[e]of h){let t=S({...l,posterRatio:e},`export-poster`,a),n=o===`svg`||o===`pdf`?o:`png`,r=n===`svg`?new Blob([await Fe(t)],{type:`image/svg+xml;charset=utf-8`}):n===`pdf`?await ae(t,e):await d(t);ue(s+`-poster-`+e+`.`+n,r),_++}let e=p(h.map(([e])=>e));t(_>1?`已发起 ${_} 张海报下载，请查看浏览器下载列表${e}`:`已发起海报下载${e}`)}catch(e){let n=e instanceof Error&&e.message?`：${e.message}`:``;t(_?`已发起 ${_} 张下载，其余失败${n}`:`海报导出失败${n}`)}finally{g.forEach(e=>{e.disabled=!1}),r.removeAttribute(`aria-busy`)}}var q=`class="btn h-8 whitespace-nowrap" data-variant="outline" data-size="sm"`,J=`hx-target="#main-view" hx-swap="innerHTML"`,Dt=(e,t=!1)=>`<span ${t?`data-trace-badge`:``} class="zb-chip zb-chip-mono zb-tone-ok shrink-0" title="${M(e)}"><span>${M(e)}</span></span>`;function Ot(e,t=!1){let n=e.zhihuUrl&&/^https:\/\/(?:[a-z-]+\.)*zhihu\.com\//i.test(e.zhihuUrl)?e.zhihuUrl:``;return`<dl class="mt-2.5 grid gap-2 break-words @xl:grid-cols-3">
    <div class="zb-tone-neutral rounded-lg border border-border bg-card px-2.5 py-2"><dt class="zb-kicker text-[10px] text-muted-foreground">事实出处</dt><dd class="mt-1 text-foreground">${M([e.factLabel,e.factSource,e.factQuote].filter(Boolean).join(` · `)||`未关联 Step 1 已确认事实`)}</dd></div>
    <div class="rounded-lg border border-[color-mix(in_srgb,var(--primary)_28%,transparent)] bg-[var(--info-soft)] px-2.5 py-2"><dt class="zb-kicker text-[10px] text-[var(--info-ink)]">知乎转译</dt><dd class="mt-1 text-foreground">${e.insightTerm?`
      ${M(e.insightTerm)} · 直译「${M(e.insightLiteral??``)}」 → 本地化「${M(e.insightLocalized??``)}」
      ${n?`<a href="${M(n)}" target="_blank" rel="noopener noreferrer" class="font-semibold text-primary underline">查看知乎来源</a>`:``}
      `:`常规英文表达`}</dd></div>
    <div class="rounded-lg border border-[color-mix(in_srgb,var(--ok)_28%,transparent)] bg-[var(--ok-soft)] px-2.5 py-2"><dt class="zb-kicker text-[10px] text-[var(--ok-ink)]">合规守门状态</dt><dd class="mt-1 text-foreground" data-trace-status>${M(t?`卖点已手改，请查阅实时守门结果`:e.complianceTag??`实时核验词语与 Step 1 数值`)}</dd></div>
  </dl>`}function kt(e){let t=I(e);if(!t.length)return`<div class="zb-guide zb-tone-ok font-semibold">${B(`shield`,`mt-0.5 size-4`)}<span>✓ 实时风控守门：0 违禁词 · 参数与 Step 1 事实一致</span></div>`;let n=encodeURIComponent(e.id);return`<div class="zb-tone-danger space-y-2 rounded-xl border border-[color-mix(in_srgb,var(--danger)_40%,transparent)] bg-[var(--danger-soft)] px-3 py-2.5 text-xs" data-product-guard-alert>
    <p class="flex items-center gap-1.5 font-bold text-[var(--danger-ink)]">${B(`alert`,`size-3.5`)}实时风控守门 · ${t.length} 项告警</p>
    <ul class="space-y-2">${t.map(e=>`<li class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-card px-2.5 py-2">
        <div class="min-w-0 break-words"><p class="font-semibold text-[var(--danger-ink)]">${O(e.fieldKey)} · <mark class="zb-hit">${M(e.excerpt)}</mark></p><p class="mt-0.5 text-muted-foreground">${M(e.reason)}</p></div>
        <button type="button" ${q} hx-post="/hx/workbench/${n}/product/guard/fix?id=${encodeURIComponent(e.id)}" ${J}>${M(e.fixLabel||`一键换回安全表达`)}</button></li>`).join(``)}</ul>
    <button type="button" ${q} hx-get="/hx/workbench/${n}/review" ${J}>返回 03 复查</button>
  </div>`}function At(e){let t=I(e).length,n=A(e.insights).filter(e=>e.enabled).filter(e=>e.sourceMode!==`custom`&&e.sourceMode!==`ai_inferred`).length,r=e.redteamReport?.overallScore,i=r===void 0?`#9db5d8`:r>=80?`#4ade80`:r>=60?`#fbbf24`:`#f87171`,a=(e,t)=>`<div class="min-w-0 rounded-xl bg-white/[0.07] px-3 py-2.5 ring-1 ring-white/10">
    <div class="zb-kicker zb-banner-muted text-[10px]">${e}</div>
    <div class="mt-1 flex min-w-0 items-baseline gap-1.5 text-white">${t}</div>
  </div>`;return`<div class="zb-banner px-4 py-3.5 sm:px-5" aria-label="生态遥测">
    <div class="grid grid-cols-1 gap-2 @lg:grid-cols-3">
      ${a(`守门状态`,`<span data-telemetry="ok" class="flex min-w-0 items-baseline gap-1.5"><span class="zb-live-dot self-center" style="--dot:#4ade80" aria-hidden="true"></span><span class="zb-num text-xl">0</span><span class="truncate text-[11px] font-semibold text-[#cfe1ff]">违禁词 · 参数一致</span></span>
        <span data-telemetry="alert" class="flex min-w-0 items-baseline gap-1.5"><span class="zb-live-dot self-center" style="--dot:#f87171" aria-hidden="true"></span><span class="zb-num text-xl text-[#fca5a5]" data-telemetry-count>${t}</span><span class="truncate text-[11px] font-semibold text-[#cfe1ff]">处告警 · 见下方一键换回</span></span>`)}
      ${a(`Red-Team 评分`,r===void 0?`<span class="zb-num text-xl text-[#9db5d8]">—</span><span class="truncate text-[11px] font-semibold text-[#cfe1ff]">尚未压力测试</span>`:`<span class="zb-num text-xl" style="color:${i}">${r}</span><span class="text-[11px] font-semibold text-[#cfe1ff]">/100 可信度</span>`)}
      ${a(`知乎共识`,`<span class="zb-num text-xl">${n}</span><span class="truncate text-[11px] font-semibold text-[#cfe1ff]">条转译已注入文案</span>`)}
    </div>
  </div>`}function jt(e,t){let n=t.overallScore,r=n>=80?`zb-tone-ok`:n>=60?`zb-tone-warn`:`zb-tone-danger`,a=m(),o=!i()&&a.siliconflowConfigured&&a.siliconflowModel?a.siliconflowModel.split(`/`).pop():``,s=t.mode===`offline`?`AI 三角色预检`:t.mode===`heuristic`?`规则预检`:o?`${o} 三角色模拟`:`AI 三角色模拟`,c=M(e.id);return`
    <section id="product-redteam-panel" class="surface-card space-y-4 rounded-2xl p-4 sm:p-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex min-w-0 flex-1 basis-72 items-center gap-3.5">
          <div class="${r} grid size-14 shrink-0 place-items-center rounded-2xl bg-[var(--tone-soft)] ring-1 ring-[color-mix(in_srgb,var(--tone)_30%,transparent)]">
            <span class="zb-num text-[1.4rem] text-[var(--tone-ink)]">${n}</span>
          </div>
          <div class="min-w-0">
            <h3 class="text-sm font-bold text-foreground">海外受众 Red-Team 压力测试 · 可信度 ${n}/100</h3>
            <p class="mt-0.5 break-words text-xs text-muted-foreground">${M(t.summary)}</p>
          </div>
        </div>
        <span class="zb-chip ${t.mode===`heuristic`||t.mode===`offline`?`zb-tone-neutral`:`zb-tone-info`}">${B(`sparkles`,`size-3`)}${M(s)}</span>
      </div>
      <div class="zb-meter ${r}" aria-hidden="true"><span style="width:${Math.max(0,Math.min(100,n))}%;background:var(--tone)"></span></div>
      <div class="grid gap-3 @3xl:grid-cols-3">
        ${t.reviews.map(e=>{let t=e.riskLevel===`high`?`zb-tone-danger`:e.riskLevel===`medium`?`zb-tone-warn`:`zb-tone-ok`,n=e.riskLevel===`high`?`高风险`:e.riskLevel===`medium`?`待打磨`:`低风险`;return`<article class="${t} relative flex min-w-0 flex-col gap-2.5 overflow-hidden rounded-xl border border-border bg-card p-3.5 text-xs shadow-xs">
            <span aria-hidden="true" class="absolute inset-x-0 top-0 h-1 bg-[var(--tone)]"></span>
            <div class="flex items-start justify-between gap-2 pt-0.5">
              <div class="flex min-w-0 items-center gap-2">
                <span aria-hidden="true" class="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--navy)] text-[11px] font-bold text-white dark:bg-secondary dark:text-secondary-foreground">${M(e.persona.slice(0,1))}</span>
                <div class="min-w-0">
                  <p class="truncate text-[13px] font-bold text-foreground" title="${M(e.persona)}">${M(e.persona)}</p>
                  <p class="truncate text-[11px] text-muted-foreground">${M(e.roleTag)}</p>
                </div>
              </div>
              <span class="zb-chip shrink-0">${n}</span>
            </div>
            <span class="zb-chip zb-chip-mono zb-tone-info w-fit">${M(O(e.targetField))}</span>
            <p class="flex-1 break-words leading-relaxed text-muted-foreground"><span class="font-semibold text-foreground">挑刺：</span>${M(e.misreading)}</p>
            ${e.suggestedFix?`<div class="zb-diff-add break-words px-2.5 py-2 font-mono text-[11px] text-foreground">建议改写：${M(e.suggestedFix)}</div>`:``}
            <div class="flex flex-wrap items-center gap-2 pt-0.5">
              ${e.applied?`<span class="zb-chip zb-tone-ok">${B(`check`,`size-3`)}已采纳并刷新海报</span>`:`<button type="button" ${q} onclick="window.zbApplyRedTeamFix?.('${c}', '${M(e.id)}')">一键采纳改写</button>`}
              ${e.zhihuTopic?`<button type="button" class="btn h-8 whitespace-nowrap" data-variant="ghost" data-size="sm"
                onclick="window.zbQueueZhihuTopic?.('${c}', '${M(e.id)}')">带回知乎提问</button>`:``}
            </div>
          </article>`}).join(``)}
      </div>
    </section>`}function Mt(e){let t=e.productCopy;if(!t)return`<p class="text-muted-foreground">请先生成英文广告文案</p>`;let n=`/hx/workbench/`+encodeURIComponent(e.id)+`/product`,r=M(e.id),i=t.syncedFingerprint!==ne(e),a=new Set(t.userEditedFields),o=e.adLawFindings.find(n=>n.market===e.market&&n.injectDisclaimer&&n.selectedOption===`rewrite`&&t.disclaimer?.includes(n.injectDisclaimer)),c=`<button type="button" ${q} hx-post="${n}/sync?regenerate=1" hx-confirm="按最新规则重生成会覆盖已手改的字段。继续？" ${J}>同步上游并重生成</button>`,l=(e,n=s[e],r=``)=>{let i=`name="${e}" data-product-field="${e}"`,a=M(t[e]??``);return`<label class="block min-w-0 space-y-1.5 text-sm font-semibold">
      <span class="flex flex-wrap items-center justify-between gap-1">${n}${r?Dt(r):``}</span>
      ${e===`subheadline`?`<textarea class="textarea w-full resize-y text-sm" ${i} rows="3" maxlength="4800">${a}</textarea>`:`<input class="input h-9 w-full text-sm ${e===`headline`?`font-semibold`:``}" ${i} value="${a}" maxlength="${e===`disclaimer`?1500:400}">`}</label>`},u=we(e),d=u===`audit`?fe(e):``,f=u===`audit`?`<div class="rounded-xl border border-[color-mix(in_srgb,var(--primary)_30%,transparent)] bg-[var(--info-soft)]/50 p-3 text-xs space-y-2" data-studio-mode="audit">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 font-semibold text-foreground">
            ${B(`shield`,`size-3.5 text-primary`)}
            <span>文案审核与修改模式</span>
            <span class="zb-chip zb-tone-info">已上传宣传推广文案</span>
          </div>
          <button type="button" class="btn h-7 whitespace-nowrap" data-variant="primary" data-size="xs"
            onclick="window.zbAiGenerateOrAuditProduct?.('${r}')">${B(`sparkles`,`size-3`)}AI 审核并修改原推广文案</button>
        </div>
        <details class="rounded-lg border border-border bg-card/90 px-2.5 py-1.5 text-muted-foreground">
          <summary class="cursor-pointer font-medium text-foreground">展开对照：您上传的原始宣传推广文案</summary>
          <pre class="mt-2 max-h-40 overflow-y-auto whitespace-pre-wrap break-words font-sans text-[11px] leading-relaxed">${M(d.slice(0,2500))}</pre>
        </details>
      </div>`:`<div class="rounded-xl border border-[color-mix(in_srgb,var(--ok)_35%,transparent)] bg-[var(--ok-soft)]/60 p-3 text-xs flex flex-wrap items-center justify-between gap-2" data-studio-mode="generate">
        <div class="min-w-0 flex-1">
          <p class="flex items-center gap-1.5 font-semibold text-foreground">${B(`sparkles`,`size-3.5 text-[var(--ok)]`)}<span>从零生成模式 · 未上传推广文案</span></p>
          <p class="mt-0.5 text-muted-foreground">系统将完全基于已核验的原始产品素材与知乎转译策略，为您从零撰写合规的海外宣传推广文案。</p>
        </div>
        <button type="button" class="btn h-7 whitespace-nowrap" data-variant="primary" data-size="xs"
          onclick="window.zbAiGenerateOrAuditProduct?.('${r}')">${B(`sparkles`,`size-3`)}AI 根据原始素材生成推广文案</button>
      </div>`;return`
    <section data-product-studio="${r}" class="min-w-0 space-y-4">
      ${At(e)}
      <div class="surface-card min-w-0 space-y-4 rounded-2xl p-4 sm:p-5">
        <header class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-lg font-bold tracking-[-0.01em]">英文广告与海报文案</h2>
          <div class="flex flex-wrap gap-2">
            <button type="button" ${q} data-right-panel-toggle data-right-panel-open-only aria-controls="workspace-right-panel"
              aria-expanded="false">展开实时海报预览</button>
            <button type="button" id="product-redteam-btn" ${q}
              onclick="window.zbRunProductRedTeam?.('${r}')">${B(`shield`,`size-3.5`)}海外受众压力测试</button>
            <button type="button" class="btn zb-btn-glow h-8 whitespace-nowrap" data-variant="primary" data-size="sm"
              onclick="window.zbAiRewriteProduct?.('${r}')">${B(`sparkles`,`size-3.5`)}AI 一键润色</button>
          </div>
        </header>
        ${f}
        ${i?`<div class="zb-guide zb-tone-warn flex-wrap items-center justify-between">
          <span class="flex items-center gap-1.5 font-semibold">${B(`refresh`,`size-3.5`)}上游事实/转译/排查已更新</span>
          <div class="flex flex-wrap gap-2">
            <button type="button" ${q} hx-post="${n}/sync" ${J}>同步最新规则</button>
            ${a.size?c:``}
          </div></div>`:a.size?`<div class="flex justify-end">${c}</div>`:``}
        <form hx-post="${n}/save" ${J} class="space-y-4">
          <div class="grid gap-3 sm:grid-cols-2">${l(`brand`)}${l(`eyebrow`)}</div>
          ${l(`headline`)}${l(`subheadline`)}
          ${t.supplementalTraces?.length?`<details class="rounded-xl border border-border bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
            <summary class="cursor-pointer font-semibold text-foreground">副标题溯源</summary>
            ${t.supplementalTraces.map(e=>Ot(e,a.has(`subheadline`))).join(``)}</details>`:``}
          <fieldset class="space-y-3">
            <legend class="mb-2 flex items-center gap-2 text-sm font-semibold">卖点（Selling Points）<span class="zb-chip zb-tone-info">事实 → 知乎 → 合规 全链溯源</span></legend>
            ${Array.from({length:3},(e,n)=>{let r=t.bulletTraces?.[n]??{},i=a.has(`bullet:`+n),o=r.unitTag||r.conflictDecision;return`<div data-trace-group class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2.5 gap-y-1.5 text-xs">
                <span aria-hidden="true" class="mt-1 grid size-7 place-items-center rounded-lg bg-primary font-mono text-[12px] font-bold text-primary-foreground shadow-[0_4px_10px_rgba(5,109,232,0.28)]">${String(n+1).padStart(2,`0`)}</span>
                <div class="flex min-w-0 items-center gap-1.5">
                  <input class="input h-9 min-w-0 flex-1 text-sm" aria-label="卖点 ${n+1}" name="bullet${n}" data-product-field="bullet:${n}" value="${M(t.bullets[n]??``)}" maxlength="600">
                  ${o&&!i?Dt(o.length>22?o.slice(0,21)+`…`:o,!0):``}
                </div>
                <details class="col-start-2 rounded-xl border border-border bg-muted/50 px-2.5 py-2 text-muted-foreground">
                  <summary class="flex cursor-pointer flex-wrap items-center gap-1.5 font-medium text-foreground">
                    <span class="zb-chip zb-tone-neutral max-w-full"><span>事实：${M(r.factLabel||`待补充`)}</span></span>
                    <span aria-hidden="true" class="text-muted-foreground">→</span>
                    <span class="zb-chip ${r.insightTerm?`zb-tone-info`:`zb-tone-neutral`} max-w-full"><span>知乎：${M(r.insightTerm||`常规表达`)}</span></span>
                    <span aria-hidden="true" class="text-muted-foreground">→</span>
                    <span class="zb-chip zb-tone-ok">合规：实时核验</span>
                  </summary>
                  ${Ot(r,i)}
                </details>
              </div>`}).join(``)}
          </fieldset>
          <div class="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            ${l(`disclaimer`,`免责脚注（Disclaimer）`,o?`FDA 排雷注入`:``)}
            ${l(`cta`,`行动按钮（CTA）`)}
          </div>
          <div class="flex flex-wrap items-start justify-end gap-2">
            <div class="min-w-0 flex-1 basis-52" data-product-guard aria-live="polite">${kt(e)}</div>
            <button type="submit" class="btn h-9 self-end" data-variant="outline" data-size="sm">保存并重绘海报</button>
          </div>
        </form>
      </div>
      ${e.redteamReport?jt(e,e.redteamReport):``}
    </section>`}var Y=`hx-target="#main-view" hx-swap="innerHTML"`,Nt=`class="btn h-8 whitespace-nowrap" data-variant="outline" data-size="sm"`,Pt={live:`知乎实检`,cache:`本地缓存`,seed:`知乎站内检索`,ai_inferred:`AI 语境推断`,custom:`自定义术语`};function Ft(){return`<button type="button" ${Nt} data-right-panel-toggle aria-controls="workspace-right-panel" aria-expanded="false">
    <span data-right-panel-label>展开预览</span>
  </button>`}function It(e,t,n,r,i){let a=t===`theme`,o=r.map(([n,r,o,s])=>`<button type="button" id="live-poster-${t}-${n}"
      class="btn h-8 bg-card aria-pressed:border-primary aria-pressed:bg-[var(--info-soft)] aria-pressed:font-semibold aria-pressed:text-[var(--info-ink)] aria-pressed:shadow-[0_0_0_2px_color-mix(in_srgb,var(--primary)_18%,transparent)] ${a?`min-w-0 gap-1 px-1 text-[11px]`:`px-2 text-xs`}"
      data-variant="outline" data-size="sm" aria-pressed="${i===n}" hx-post="${e}&${t}=${n}" ${Y}>${o&&s?`<span aria-hidden="true" class="size-3 shrink-0 rounded-full border border-foreground/15" style="background:linear-gradient(135deg,${o} 50%,${s} 50%)"></span>`:``}${r}</button>`).join(``);return`<div class="${a?`space-y-1.5`:`flex flex-wrap items-center gap-1.5`}" role="group" aria-label="${n}">
    <span class="zb-kicker mr-1 block w-14 text-[10px] text-muted-foreground">${n}</span>
    ${a?`<div class="grid grid-cols-2 gap-1.5 min-[375px]:grid-cols-4">${o}</div>`:o}
  </div>`}function Lt(e,t,n){return`<section class="surface-card overflow-hidden rounded-xl">
    <h3 class="flex items-center gap-2 border-b border-border bg-[color-mix(in_srgb,var(--muted)_60%,var(--card))] px-3 py-2.5 text-sm font-bold"><span aria-hidden="true" class="h-3.5 w-1 rounded-full bg-primary"></span>${e}</h3>
    ${t.length?`<ul class="divide-y divide-border px-3">${t.map(e=>`<li class="space-y-1 py-2.5">${e}</li>`).join(``)}</ul>`:`<p class="px-3 py-2.5 text-muted-foreground">${n}</p>`}
  </section>`}function Rt(e,t){let n=I({...e,productCopy:t});return Lt(`04 成稿守门与手改记录`,[`<p class="font-medium ${n.length?`text-destructive`:`text-secondary-foreground`}">实时守门 · ${n.length} 告警</p>`,...n.map(e=>`<p class="font-medium text-destructive">${O(e.fieldKey)} · ${M(e.excerpt)}</p>
      <p class="text-muted-foreground">${M(e.reason)}</p>`),...(e.productGuardHistory??[]).map(e=>`<p class="font-medium">${O(e.field)} · ${M(e.excerpt)}</p>
      <p class="text-muted-foreground">${e.replacement===void 0?`已拦截润色候选`:e.replacement?`已换为 ${M(e.replacement)}`:`已清空命中字段`}</p>`),...(t.userEditedFields??[]).map(e=>`<p class="font-medium">手改 · ${O(e)}</p>
      <p class="text-muted-foreground">${M(x(t,e)||`已清空`)}</p>`)],``)}function zt(e,t,n){let r=(t,n,r)=>{if(!z.isStepUnlocked(e,t))return`<span class="text-muted-foreground">完成前序步骤后可处理</span>`;let i=encodeURIComponent(e.id);return`<a data-right-panel-jump class="font-medium text-primary underline-offset-4 hover:underline"
      href="#/workbench/${i}/${t}" hx-get="/hx/workbench/${i}/${t}${r?`?tab=`+r:``}" ${Y}>${n}</a>`},i=e.facts.filter(e=>e.kind===`conflict`&&e.selectedOption),a=A(e.insights).filter(e=>e.enabled),o=[...n.adLaw,...n.cultural];return`
    ${Lt(`01 事实拍板`,[...i.map(e=>`<p class="font-medium">${M(e.label)} · ${M(F(e))}</p>
        <p class="text-muted-foreground">${M(e.source)}</p>`),...n.pendingFacts.map(e=>`<p class="font-medium">${M(e.label)} · 待拍板</p>
        <p class="text-muted-foreground">${M(e.source)}</p>${r(`materials`,`去拍板`)}`)],`暂无待拍板事实或冲突记录`)}
    ${Lt(`02 知乎语境改写`,a.map(e=>{let t=e.zhihuUrl&&/^https:\/\/(?:[\w-]+\.)*zhihu\.com\//i.test(e.zhihuUrl)?e.zhihuUrl:R(e.term+` 出海 英文`),n=e.sourceMode??`seed`;return`<p class="font-medium">${M(e.term)}</p>
        <p>${M(e.literal)} → ${M(e.localized)}</p>
        <p class="text-muted-foreground">${M(e.reason)}</p>
        <span class="zb-chip zb-tone-info">${Pt[n]}</span>
        <a href="${M(t)}" target="_blank" rel="noopener noreferrer" class="ml-1 font-semibold text-primary hover:underline">${n===`live`||n===`cache`?`查看知乎依据`:`知乎相关检索`} ↗</a>`}),`暂无启用的知乎转译`)}
    ${Lt(`03 法规与礼节拦截`,[...o.flatMap(e=>{let t=De(e);return t?[`<p class="font-medium">${M(e.title)} · ${M(t.label)}</p>
          ${t.preview?`<p>${M(t.preview)}</p>`:``}
          <p class="text-muted-foreground">${M(e.location)} · ${M(e.reason)}</p>`]:[]}),...n.blockers.map(e=>`<p class="font-medium text-destructive">${M(e.title)} · 阻断未解除</p>
        <p class="text-muted-foreground">${M(e.location)} · ${M(e.reason)}</p>
        ${r(`review`,`去处理`,`dimension`in e?`customs`:`adlaw`)}`)],`暂无已选改写或未解除阻断项`)}
    <div data-live-guard-record>${Rt(e,t)}</div>`}function Bt(e,t,n,a,o){let s=m(),c=i(),l=!c&&s.arkPosterConfigured,d=t.aiPosterTemplate??`spotlight`,f=ee.find(([e])=>e===d)?.[2]??``,h=t.aiPosterText??p(t),g=t.aiPosters?.[t.posterRatio],_=g?.template===d,v=u.find(([e])=>e===t.posterRatio)?.[1]??`当前画幅`,y=M(e.id),b=c?`<p class="zb-chip zb-tone-info w-full justify-center">概念海报引擎 · 即时出图</p>`:l?``:`<p class="zb-chip zb-tone-info w-full justify-center">未配火山生图 Key · 本地高精模式（即时出图）</p>`,x=l?_?`重新生成`:`生成商业海报`:_?`重新生成概念海报`:`生成概念海报`,S=r(g),C=(e,t,n,r=``)=>`<label class="grid gap-0.5">
      <span class="text-[11px] text-muted-foreground">${t}</span>
      <input name="${e}" value="${M(n)}" placeholder="${M(r)}" maxlength="120" class="input h-8 w-full text-xs"
        onchange="window.zbSaveAiPosterText?.('${y}')">
    </label>`;return`<div id="ai-poster-panel" class="space-y-2.5">
    ${b}
    ${Ht(e,t,a,o)}
    <p class="text-[11px] font-semibold text-foreground">风格模板</p>
    <div class="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="海报风格模板">
      ${ee.map(([e,t,r])=>`<button type="button" role="radio" aria-checked="${e===d}" title="${M(r)}"
        hx-post="${n}&template=${e}" ${Y}
        class="min-h-8 cursor-pointer rounded-lg border border-border bg-card px-1.5 text-xs font-medium text-muted-foreground hover:text-foreground aria-checked:border-primary aria-checked:bg-[var(--info-soft)] aria-checked:font-semibold aria-checked:text-[var(--info-ink)]">${t}</button>`).join(``)}
    </div>
    <p class="text-[11px] text-muted-foreground">${M(f)}</p>
    <details class="rounded-lg border border-border px-2.5 py-2">
      <summary class="cursor-pointer font-semibold text-foreground">海报文字<span class="font-normal text-muted-foreground"> · 已按核验文案预填，支持自定义微调</span></summary>
      <div class="mt-2 grid gap-1.5">
        ${C(`ai-name`,`产品名`,h.name)}
        ${C(`ai-headline`,`主标题`,h.headline)}
        ${[0,1,2].map(e=>C(`ai-badge-${e}`,`参数 ${e+1}`,h.badges[e]??``,`数字 · 说明，如 20 m · Water-resistant`)).join(``)}
        ${C(`ai-cta`,`按钮文字`,h.cta)}
      </div>
    </details>
    <button type="button" id="ai-poster-run" class="btn zb-btn-glow h-9 w-full" data-variant="primary"
      onclick="window.zbGenerateAiPoster?.('${y}', '${a}', '${o}')">${B(`sparkles`,`size-4`)}${x}</button>
    <p class="text-center text-[11px] text-muted-foreground">${l?`${M(v)} · 约 20–40 秒 · Seedream 2048 px 级高清 · 文字由模型绘制`:`${M(v)} · 本地高精概念海报引擎 · 6 套商业主题 + 产品实拍图 + 合规文案`}</p>
    ${g&&g.texts.length?`<details class="rounded-lg bg-[color-mix(in_srgb,var(--muted)_55%,var(--card))] px-2.5 py-2" open>
      <summary class="cursor-pointer font-semibold text-foreground">${B(`check`,`mr-1 inline size-3.5 align-[-2px] text-primary`)}${S?`本地高精概念海报 · 已同步 ${g.texts.length} 段核验文案`:`文字核对 · 模型按以下 ${g.texts.length} 段文字绘制`}</summary>
      <p class="mt-1 text-muted-foreground">${S?`由本地高精概念海报引擎按当前核验文案与合规免责脚注即时排版，支持 4 种画幅高清 PNG/SVG/PDF 导出。`:`放大海报逐条对照；有拼写错误或多出的文字、参数时，点「重新生成」或换个模板。`}</p>
      <ol class="mt-1.5 space-y-1">${g.texts.map((e,t)=>`<li class="flex gap-2"><span class="zb-num w-4 shrink-0 text-muted-foreground">${t+1}</span><span class="min-w-0 break-words font-medium text-foreground">${M(e)}</span></li>`).join(``)}</ol>
    </details>`:``}
  </div>`}function Vt(e,t,n,r,i,a){let o=M(e.id),s=!!t.productImageDataUrl,c=!s&&!!Ee(t,e),l=s?`已上传`:c?`官方产品图`:`未设置`,u=`class="btn h-7 whitespace-nowrap px-2 text-xs" data-variant="outline" data-size="sm"`;return`<div class="flex flex-wrap items-center gap-1.5">
    <span class="text-xs font-semibold text-foreground">产品图</span>
    <span class="zb-chip ${s||c?`zb-tone-ok`:`zb-tone-warn`} mr-auto">${l}</span>
    <input id="product-image-file" type="file" accept="image/png,image/jpeg,image/webp" class="sr-only" tabindex="-1" aria-label="上传产品图文件"
      data-refresh-url="/hx/workbench/${encodeURIComponent(e.id)}/${i}?tab=${a}" onchange="window.zbUploadProductImage?.('${o}', this)">
    <button type="button" id="product-image-pick" ${u} onclick="document.getElementById('product-image-file')?.click()">${s?`更换产品图`:`上传产品图`}</button>
    ${s?`<button type="button" id="product-image-cutout" ${u} onclick="window.zbCutoutProductImage?.('${o}', '${i}', '${a}')">智能去背</button>`:``}
    ${s?`<button type="button" ${u} hx-post="${n}/image/clear${r}" hx-confirm="确认移除当前已上传的产品图吗？移除后海报将恢复为默认产品图或图标。" ${Y}>移除产品图</button>`:``}
  </div>`}function Ht(e,t,n,r){let i=M(e.id),a=Ee(t,e),o=t.productImageDataUrl?`已上传`:a?`官方产品图`:`未设置`;return`<div class="space-y-2 rounded-lg border border-border p-2.5">
    <div class="flex items-center gap-2.5">
      <span class="grid size-12 shrink-0 place-items-center overflow-hidden rounded-md bg-[color-mix(in_srgb,var(--muted)_70%,var(--card))] ring-1 ring-border">${a?`<img src="${M(a)}" alt="参考产品图" class="max-h-full max-w-full object-contain">`:B(`file`,`size-4 text-muted-foreground`)}</span>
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
          ${m().supportedImageModels.map(e=>`<option value="${M(e.id)}" ${oe().imageModel===e.id?`selected`:``}>${M(e.label)}</option>`).join(``)}
        </select>
        <button type="button" id="hero-gen-run" class="btn zb-btn-glow h-8 whitespace-nowrap" data-variant="primary" data-size="sm"
          onclick="window.zbGenerateHeroImage?.('${i}', '${n}', '${r}')">生成产品图</button>
      </div>
    </div>
  </div>`}function Ut(e,t,n){let a=t!==`content`||!e.productCopy,o=a?V(e,{preserveUserEdits:!0}):e.productCopy,s=L(e),c=M(e.id),l=`/hx/workbench/${encodeURIComponent(e.id)}/product`,d=`?step=${t}&tab=${n}`,f=l+`/poster`+d,p=u.find(([e])=>e===o.posterRatio)?.[1]??`4:5 竖版`,g=h.find(([e])=>e===o.posterTheme)?.[1]??``,_=k.find(([e])=>e===(o.posterLayout??`editorial`))?.[1]??``,v=o.aiPosters?.[o.posterRatio],b=y(o),x=r(b),C=!i()&&m().arkPosterConfigured,w=o.posterSource??(v?`ai`:`vector`),T=e=>ee.find(([t])=>t===e)?.[1]??e,E=o.aiPosterTemplate??`spotlight`,te=C?`生成商业海报`:`生成概念海报`,D=w===`ai`?b?b.template===E?``:`「${T(E)}」还没有生成 · 当前画面是「${T(b.template)}」· 点下方「${te}」`:`${p}还没有概念海报 · 在下方选模板后点「${te}」`:``,ne=b?x?`${b.model===`local-concept-offline`?`概念海报引擎`:`高清概念海报`} · ${T(b.template)} · ${p}`:`AI · ${T(b.template)} · ${p}`:w===`ai`?`概念海报待生成 · 当前为矢量预览 · ${p}`:`${_} · ${g} · ${p}`;return`
    <div class="zb-header flex shrink-0 items-center gap-2 px-3 py-2.5 sm:px-4">
      <div role="tablist" aria-label="实时预览" class="zb-seg-group grid min-w-0 flex-1 grid-cols-2">
        ${[[`poster`,`实时海报`],[`changes`,`改动留痕`]].map(([e,t])=>`<button type="button"
          id="live-tab-${e}" data-live-tab="${e}" role="tab" aria-controls="live-panel-${e}"
          aria-selected="${e===`poster`}" tabindex="${e===`poster`?0:-1}"
          class="zb-seg-tab min-h-8 w-full px-2 text-xs sm:text-sm">${t}</button>`).join(``)}
      </div>
      <button type="button" id="workspace-right-dismiss" data-right-panel-close
        class="btn xl:hidden" data-variant="ghost" data-size="icon-sm" aria-label="关闭实时预览">${B(`x`)}</button>
    </div>
    <div id="workspace-right-scroll" role="region" aria-label="海报与改动记录" tabindex="0" class="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <div id="live-panel-poster" role="tabpanel" aria-labelledby="live-tab-poster" class="space-y-3 p-3 sm:p-4">
        <div class="flex flex-wrap items-center gap-1.5 text-xs" aria-live="polite">
          <span class="zb-chip ${a?`zb-tone-info`:`zb-tone-ok`}"><span class="zb-live-dot" style="--dot:var(--tone)" aria-hidden="true"></span>${a?`草稿预览 · 随步骤实时更新`:`成稿模式`}</span>
          ${s.pendingFacts.length?`<span class="zb-chip zb-tone-warn">含 ${s.pendingFacts.length} 项待拍板</span>`:``}
          ${s.blockers.length?`<span class="zb-chip zb-tone-danger">含 ${s.blockers.length} 项阻断红线</span>`:``}
        </div>
        ${Vt(e,o,l,d,t,n)}
        <figure class="zb-pedestal">
          <div class="mb-2 flex items-center justify-between gap-2 px-0.5">
            <span class="zb-kicker min-w-0 truncate text-[10px] text-[#9cc6ff]">${M(ne)}</span>
            <button type="button" data-poster-zoom-open="live-poster-canvas" aria-label="放大查看海报" title="放大查看"
              class="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-white/12 px-2 text-[11px] font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/22 focus-visible:outline-2 focus-visible:outline-[#9cc6ff]">${B(`expand`,`size-3.5`)}放大</button>
          </div>
          <div class="zb-pedestal-frame relative">
            <div id="live-poster-canvas" data-poster-zoom class="grid w-full place-items-center [&>svg]:block [&>svg]:h-auto [&>svg]:w-full">
              ${S(o,`live-poster`,e)}
            </div>
            ${D?`<div class="pointer-events-none absolute inset-0 grid place-items-center bg-[#04102a]/45 p-4 backdrop-blur-[1px]" data-poster-notice>
              <span class="rounded-full bg-[#04102a]/80 px-3 py-1.5 text-center text-[11px] font-semibold text-white ring-1 ring-white/20">${M(D)}</span>
            </div>`:``}
          </div>
          <figcaption class="mt-2 text-center text-[11px] text-[#bcd3f5]">${b?x?`点击画面放大查看 · 本地高精概念海报引擎渲染（文案与合规脚注已同步）`:`点击画面放大查看 · 图中文字由模型绘制，请在下方逐条核对`:`点击画面放大查看 · 点击标题、卖点或脚注可反查左侧出处`}</figcaption>
        </figure>
        <section class="surface-card space-y-3 rounded-xl p-3 text-xs" aria-label="海报设置">
          ${It(f,`ratio`,`画幅`,u,o.posterRatio)}
          <div class="zb-seg-group grid w-full grid-cols-2" role="group" aria-label="海报来源">
            ${[[`vector`,`矢量版式`],[`ai`,`AI 商业海报`]].map(([e,t])=>`<button type="button" aria-pressed="${w===e}"
              hx-post="${f}&source=${e}" ${Y}
              class="zb-seg-tab min-h-8 w-full px-2 text-xs">${t}</button>`).join(``)}
          </div>
          ${w===`ai`?Bt(e,o,f,t,n):`${It(f,`theme`,`配色`,h,o.posterTheme)}
               ${It(f,`layout`,`版式`,k,o.posterLayout??`editorial`)}
               <p class="text-[11px] text-muted-foreground">矢量版式即点即改，文字与左侧核验文案实时同步，可点海报反查出处。</p>`}
        </section>
        <div class="grid grid-cols-3 gap-1.5">
          <button type="button" class="btn h-8 px-1.5" data-size="sm" onclick="window.zbDownloadPosterPng?.('${c}-poster.png', document.getElementById('live-poster-canvas')?.innerHTML || '')">${B(`download`,`size-3.5`)} 下载 PNG</button>
          <button type="button" class="btn h-8 bg-card px-1.5" data-variant="outline" data-size="sm" onclick="window.zbDownloadPosterSvg?.('${c}-poster.svg', document.getElementById('live-poster-canvas')?.innerHTML || '')">下载 SVG</button>
          <button type="button" class="btn h-8 bg-card px-1.5" data-variant="outline" data-size="sm" onclick="window.zbDownloadPosterPdf?.('${c}-poster.pdf', document.getElementById('live-poster-canvas')?.innerHTML || '', '${o.posterRatio}')">下载 PDF</button>
        </div>
      </div>
      <div id="live-panel-changes" role="tabpanel" aria-labelledby="live-tab-changes" hidden
        class="space-y-3 p-3 text-xs [overflow-wrap:anywhere] sm:p-4">
        ${zt(e,o,s)}
      </div>
    </div>`}var X=`.srt,.md,.txt,.csv,.docx,.pdf`,Wt=20971520,Gt=2e5;function Kt(e){return{name:e.name,size:e.size>=1024?(e.size/1024).toFixed(1)+` KB`:e.size+` B`,type:e.name.includes(`.`)?e.name.split(`.`).at(-1).toUpperCase():`文件`,content:``,bytes:e.size}}function qt(e){let t=e.type===`PDF`?`扫描件或加密 PDF 暂无法直接解析，请粘贴文字补录`:`文档解析服务暂不可用，请粘贴 Word 正文补录`;return{...e,status:`unsupported`,note:t}}async function Jt(e,t){try{let n=new TextDecoder(`utf-8`,{fatal:!0}).decode(await e.arrayBuffer());if(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffd]/.test(n))throw Error(`binary`);if(!n.trim())return{...t,status:`unsupported`,note:`文件里没有读到文字，请粘贴补录`};let r=n.length>Gt?`已读取前 20 万字符，可补录剩余内容`:void 0;return{...t,content:n.slice(0,Gt),status:`parsed`,note:r}}catch{return{...t,status:`failed`,note:`文件无法以 UTF-8 读取，请另存为 UTF-8 或粘贴补录`}}}function Yt(e){return new Promise((t,n)=>{let r=new FileReader;r.onload=()=>t(String(r.result).split(`,`,2)[1]??``),r.onerror=()=>n(r.error),r.readAsDataURL(e)})}async function Xt(e,t=[]){let n=e.reduce((e,t)=>e+t.size,0)+t.reduce((e,t)=>e+(t.bytes??0),0);if(e.length+t.length>10||n>Wt)throw Error(`一次最多上传 10 份文件，总大小不能超过 20 MiB`);let r=e.map(Kt),i=[];if(await Promise.all(e.map(async(e,t)=>{let n=r[t];if([`MD`,`TXT`,`CSV`,`SRT`].includes(n.type))r[t]=await Jt(e,n);else if([`PDF`,`DOCX`].includes(n.type))try{i.push({index:t,name:e.name,content_b64:await Yt(e)})}catch{r[t]={...n,status:`failed`,note:`无法读取文件，请重新选择或粘贴补录`}}else r[t]={...n,status:`unsupported`,note:`暂不支持此文件格式，请粘贴补录`}})),!i.length)return r;try{let e=await fetch(`/api/product/parse-files`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({files:i.map(({name:e,content_b64:t})=>({name:e,content_b64:t}))}),signal:AbortSignal.timeout(18e3)});if(!e.ok)throw Error(`parse service unavailable`);let t=await e.json();if(!t.ok||t.files?.length!==i.length)throw Error(`invalid parse response`);i.forEach(({index:e},n)=>{let i=t.files[n];r[e]={...r[e],status:i.status,note:i.note,content:i.status===`parsed`?i.content.slice(0,Gt):``}})}catch{for(let{index:e}of i)r[e]=qt(r[e])}return r}var Z=`hx-target="#main-view" hx-swap="innerHTML"`,Q=`class="btn" data-variant="outline" data-size="xs"`,Zt=/^\s*[-+]?\d/;function Qt(e,t,n,r){return`<div class="zb-stat ${e} min-w-0">
    <div class="truncate text-[11px] font-semibold leading-tight text-muted-foreground sm:text-xs">${t}</div>
    <div class="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
      <span class="zb-num text-[1.6rem] sm:text-[1.85rem]">${n}</span>
      <span class="whitespace-nowrap text-[11px] font-medium text-[var(--tone-ink)]">${r}</span>
    </div>
  </div>`}function $t(e,t,n,r){let i=e.facts.filter(e=>he(e)&&e.status!==`confirmed`).length,a=e.sources.length-n,o=we(e),s=e.sources.filter(P).length,c=e.sources.length-s,l=[Qt(n?`zb-tone-warn`:`zb-tone-info`,`已解析资料`,`${a}/${e.sources.length}`,n?`${n} 份待补录`:`${c} 原始 · ${s} 文案`),Qt(t?`zb-tone-warn`:`zb-tone-ok`,`待拍板冲突`,String(t),t?`推荐项已标出`:`已全部拍板`),Qt(r?`zb-tone-danger`:`zb-tone-ok`,`已隔离未证实宣称`,String(r),r?`03 步拦截`:`未发现`)],u=o===`audit`?`<div class="zb-guide zb-tone-info" data-workflow-mode="audit">${B(`shield`,`mt-0.5 size-4`)}<span><strong>当前模式：文案审核与修改模式</strong>（已上传 ${s} 份宣传推广文案）· 系统将对照原始产品素材逐条审核冲突与违规词，并为您改写为合规海外文案。</span></div>`:`<div class="zb-guide zb-tone-ok" data-workflow-mode="generate">${B(`sparkles`,`mt-0.5 size-4`)}<span><strong>当前模式：无文案 · 从原始素材生成推广文案模式</strong> · 未检测到宣传推广文案，系统将完全依据已核验的原始产品素材，在后续步骤从零生成合规海外推广文案（也可随时补传推广文案切换为审核模式）。</span></div>`,d=`<span class="zb-guide zb-tone-ok">${B(`check`,`mt-0.5 size-4`)}<span><strong>资料已核验</strong>：点击底部「下一步」，进入知乎语境转译。</span></span>`;return t?d=`<span class="zb-guide zb-tone-warn">${B(`arrowRight`,`mt-0.5 size-4`)}<span><strong>先拍板 ${t} 处冲突</strong>：系统已按资料可信度标出「推荐」项，点选后右侧海报立即更新。</span></span>`:n?d=`<span class="zb-guide zb-tone-warn">${B(`arrowRight`,`mt-0.5 size-4`)}<span><strong>${n} 份资料读不出文字</strong>：展开「粘贴补录」贴入正文，系统会自动提取事实。</span></span>`:i&&(d=`<span class="zb-guide zb-tone-info">${B(`arrowRight`,`mt-0.5 size-4`)}<span><strong>还有 ${i} 条规格未核对</strong>：可逐条确认，也可在规格矩阵里一次确认全部。</span></span>`),`<div class="space-y-2.5">
    <div class="grid grid-cols-3 gap-2.5 sm:gap-3">${l.join(``)}</div>
    ${u}
    ${d}
  </div>`}function en(e,t,n){let r=!!(t.status&&t.status!==`parsed`),i=`${e}/sources/${encodeURIComponent(t.id)}`;return`
    <div ${r?`data-source-unreadable="1"`:``} class="min-w-0 rounded-xl border ${r?`border-[color-mix(in_srgb,var(--warn)_45%,transparent)] bg-[var(--warn-soft)]`:n?`border-[color-mix(in_srgb,var(--primary)_35%,transparent)] bg-[var(--info-soft)]/35`:`border-border bg-card`} p-3">
      <div class="flex items-center gap-3">
        <span class="flex size-10 shrink-0 items-center justify-center rounded-lg font-mono text-[10px] font-bold ${r?`bg-[var(--warn)] text-white dark:text-[#2a1800]`:n?`bg-primary text-primary-foreground`:`bg-[var(--navy)] text-white dark:bg-secondary dark:text-secondary-foreground`}">${M(t.type)}</span>
        <div class="min-w-0 flex-1">
          <div class="break-words text-[13px] font-semibold leading-snug" title="${M(t.name)}">${M(t.name)}</div>
          <div class="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground"><span class="font-mono">${M(t.size)}</span>
            <span class="zb-chip ${r?`zb-tone-warn`:`zb-tone-ok`}">${r?`无法读出文字`:`已解析`}</span>
            ${t.category?`<span class="zb-chip zb-tone-neutral text-[10px]">${M(t.category)}</span>`:``}
            <span class="ml-auto flex items-center gap-0.5">
              <button type="button" hx-post="${i}/role" ${Z}
                class="btn h-6 px-1.5 text-[11px] text-muted-foreground hover:text-foreground" data-variant="ghost" data-size="xs"
                title="${n?`移入原始产品素材区作为事实依据`:`移入宣传推广文案区作为待审初稿`}">
                ${n?`移至原始素材`:`移至推广文案`}
              </button>
              <button type="button" hx-post="${i}/delete" hx-confirm="确认移除素材文件「${M(t.name)}」吗？移除后相关提取事实与对账项会重新计算。" ${Z}
                class="btn h-6 px-1.5 text-[11px] text-muted-foreground hover:text-destructive" data-variant="ghost" data-size="xs"
                aria-label="删除 ${M(t.name)}">
                ${B(`trash`,`size-3`)}移除
              </button>
            </span>
          </div>
        </div>
      </div>
      ${t.note&&!r?`<p class="mt-2 text-xs text-muted-foreground">${M(t.note)}</p>`:``}
      ${r?`
        <details class="mt-2 text-xs">
          <summary class="w-fit cursor-pointer rounded-lg border border-[color-mix(in_srgb,var(--warn)_45%,transparent)] bg-card px-2.5 py-1 font-semibold text-[var(--warn-ink)]">粘贴补录</summary>
          ${t.note?`<p class="mt-1.5 text-muted-foreground">${M(t.note)}</p>`:``}
          <form hx-post="${i}/paste" ${Z} class="mt-2 space-y-2">
            <textarea class="textarea w-full bg-card" name="text" rows="4" maxlength="200000" required aria-label="补录 ${M(t.name)} 正文" placeholder="粘贴文件正文"></textarea>
            <button type="submit" ${Q}>保存补录</button>
          </form>
        </details>`:``}
    </div>`}function tn(e,t){let n=encodeURIComponent(e);return t===`evidence`?`
      <details class="relative">
        <summary class="btn cursor-pointer list-none text-primary" data-variant="outline" data-size="xs">
          ${B(`upload`,`size-3.5`)} 上传原始素材 ▾
        </summary>
        <div class="absolute right-0 z-20 mt-1.5 w-56 rounded-xl border border-border bg-popover p-1.5 text-xs shadow-lg">
          <p class="px-2 py-1 text-[10px] font-semibold text-muted-foreground">选择素材用途（不限格式）</p>
          ${[[`📄`,`产品说明书 / 白皮书`,`产品说明书/白皮书`],[`📊`,`硬件规格 / 参数表`,`硬件规格表`],[`📝`,`研发说明 / 工程文档`,`研发说明/文档`],[`🛡️`,`合规认证 / 检测报告`,`认证/检测报告`]].map(([e,t,r])=>`
            <button type="button" class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-muted"
              onclick="this.closest('details')?.removeAttribute('open'); window.zbTriggerWorkbenchUpload?.('${n}','evidence','${X}','${r}')">
              <span>${e}</span><span class="truncate">${t}</span>
            </button>`).join(``)}
          <div class="my-1 border-t border-border"></div>
          <button type="button" class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left font-semibold text-primary hover:bg-muted"
            onclick="this.closest('details')?.removeAttribute('open'); window.zbTriggerWorkbenchUpload?.('${n}','evidence','${X}','原始产品素材')">
            <span>📁</span><span>其他 / 批量上传原始素材</span>
          </button>
          <p class="px-2 pt-1 text-[10px] text-muted-foreground">均支持 .pdf .docx .md .txt .csv</p>
        </div>
      </details>`:`
    <details class="relative">
      <summary class="btn cursor-pointer list-none text-primary" data-variant="outline" data-size="xs">
        ${B(`upload`,`size-3.5`)} 上传推广文案 ▾
      </summary>
      <div class="absolute right-0 z-20 mt-1.5 w-56 rounded-xl border border-border bg-popover p-1.5 text-xs shadow-lg">
        <p class="px-2 py-1 text-[10px] font-semibold text-muted-foreground">选择推广文案类型（不限格式）</p>
        ${[[`📣`,`主推广告 / 详情页文案`,`广告/详情页文案`],[`🎬`,`社媒 / 短视频推广稿`,`社媒推广文案`],[`📄`,`其他待审推广文案`,`待审宣传文案`]].map(([e,t,r])=>`
          <button type="button" class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-muted"
            onclick="this.closest('details')?.removeAttribute('open'); window.zbTriggerWorkbenchUpload?.('${n}','draft','${X}','${r}')">
            <span>${e}</span><span class="truncate">${t}</span>
          </button>`).join(``)}
        <p class="px-2 pt-1 text-[10px] text-muted-foreground">均支持 .pdf .docx .md .txt .csv</p>
      </div>
    </details>`}function nn(e,t,n=``){let r=`${e}/facts/${encodeURIComponent(t.id)}/decide`,i=!!t.selectedOption,a=t.options??[];return`
    <div ${i?``:`data-conflict-pending="1"`} class="surface-card rounded-2xl p-4 ${i?`zb-tone-ok`:`zb-tone-warn`}">
      <div class="mb-3 flex flex-wrap items-center gap-2">
        <span class="zb-chip">${B(i?`check`:`alert`,`size-3`)}<span>${i?`已拍板`:`待拍板`}</span></span>
        <h4 class="min-w-0 break-words text-sm font-bold">${M(t.label)}</h4>
        ${n&&i?`<form hx-post="${r}" ${Z} class="ml-auto"><input type="hidden" name="optionId" value="restore-original">
          <button type="submit" ${Q}>撤回到待定</button></form>`:``}
      </div>
      ${n}
      <div class="flex flex-col items-stretch @lg:flex-row">
        ${a.map((e,n)=>{let i=t.selectedOption===e.id,a=Zt.test(e.label);return`${n?`<span class="zb-vs-disc relative z-10 self-center @lg:-mx-3 @max-lg:-my-3" aria-hidden="true">VS</span>`:``}<form hx-post="${r}" ${Z} class="min-w-0 flex-1">
            <input type="hidden" name="optionId" value="${M(e.id)}">
            <button type="submit" aria-pressed="${i}" title="${M(e.value||e.label)}" class="zb-option h-full ${a?`@lg:px-4 @lg:py-3.5`:``}">
              <span aria-hidden="true" class="zb-radio"></span>
              <span class="min-w-0 flex-1 break-words">
                <span class="block ${a?`zb-num text-[1.35rem] text-foreground`:`text-sm font-semibold`}">${M(e.label)}</span>
                ${e.value&&e.value!==e.label&&e.label===`照实写计划中`?`<span class="mt-1 block text-xs">${M(e.value)}</span>`:``}
                <span class="mt-2 flex flex-wrap items-center gap-1.5">
                  ${e.recommended?`<span class="zb-chip zb-tone-ok">${B(`sparkles`,`size-3`)}推荐</span>`:``}
                  ${e.source&&e.value?`<span class="zb-chip zb-tone-neutral max-w-full">${B(`file`,`size-3`)}<span>${M(e.source)}</span></span>`:``}
                </span>
              </span>
            </button>
          </form>`}).join(``)}
      </div>
      <details class="mt-2.5 rounded-xl border border-dashed p-2.5 text-xs ${t.selectedOption===`custom`?`border-primary bg-[var(--info-soft)]`:`border-border`}">
        <summary class="cursor-pointer font-semibold text-muted-foreground">${t.selectedOption===`custom`?`已自填`:`自填`}<span class="font-normal"> · 以上都不准确时，写入你核实过的值</span></summary>
        ${t.selectedOption===`custom`&&t.customValue?`<p class="mt-1.5 break-words font-mono text-sm font-semibold text-foreground">${M(t.customValue)}</p>`:``}
        <form hx-post="${r}" ${Z} class="mt-2 flex flex-wrap gap-2">
          <input type="hidden" name="optionId" value="custom">
          <input type="text" class="input h-8 min-w-0 max-w-56 flex-1" aria-label="自填 ${M(t.label)}" name="customValue" required maxlength="300" value="${M(t.customValue??``)}">
          <button type="submit" ${Q}>保存</button>
        </form>
      </details>
    </div>`}function rn(e){let t=[...new Set(e)],n=e=>e.replace(/\.[a-z0-9]{2,5}$/i,``),r=t.map(e=>n(e).split(/(?<=[_\s-])/)),i=0;if(t.length>1)for(;r.every(e=>e.length>i+1&&e[i]===r[0][i]);)i++;return new Map(t.map((e,t)=>[e,r[t].slice(i).join(``).replace(/官方中文|官方/g,``).replace(/[_]+/g,` `).replace(/\s{2,}/g,` `).trim()||n(e)]))}var an=e=>e.value.length<=32&&!/[。！？；]/.test(e.value)&&e.label!==`素材要点`;function on(e,t,n){return`<button type="button" hx-post="${e}/toggle" ${Z}
    class="mt-px flex size-[18px] shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors ${n?`border-[var(--ok)] bg-[var(--ok)] text-white dark:text-[#06210f]`:`border-[color-mix(in_srgb,var(--primary)_55%,transparent)] bg-card text-transparent hover:bg-[var(--info-soft)] hover:text-primary`}"
    title="${n?`已确认，点击撤销`:`确认这条事实`}" aria-pressed="${n}"
    aria-label="${n?`撤销确认`:`确认`} ${M(t.label)}">${B(`check`,`size-3`)}</button>`}function sn(e,t){return`<button type="button" hx-post="${e}/delete" hx-confirm="确认删除规格事实「${M(t.label)}」吗？删除后将不再进入后续文案与海报核验。" ${Z}
    class="btn shrink-0 text-muted-foreground transition-opacity hover:text-destructive focus-visible:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:group-focus-within:opacity-100"
    data-variant="ghost" data-size="icon-xs" title="删除" aria-label="删除 ${M(t.label)}">${B(`trash`,`size-3.5`)}</button>`}function cn(e,t){let n=(e.quote??``).replace(/^(?:[-*+•·⚫]|#{1,6})\s*/,``).trim(),r=e=>e.replace(/[\s:：*]+/g,``),i=!!n&&![r(e.value),r(e.label+e.value)].includes(r(n)),a=`${B(`file`,`size-3 shrink-0`)}<span class="truncate">${M(t)}</span>`;return i?`<details class="text-[11px] text-muted-foreground">
    <summary class="inline-flex max-w-full cursor-pointer list-none items-center gap-1 hover:text-foreground" title="查看原文 · ${M(e.source)}">${a}<span class="shrink-0 opacity-70">· 原文</span></summary>
    <p class="mt-1 whitespace-pre-wrap rounded-lg bg-muted/60 px-2.5 py-1.5 leading-relaxed">${M(n)}</p>
  </details>`:`<span class="inline-flex max-w-full items-center gap-1 text-[11px] text-muted-foreground" title="${M(e.source)}">${a}</span>`}function ln(e,t){let n=t.filter(e=>e.status===`confirmed`).length,r=rn(t.map(e=>e.source)),i=r.size>1,a=t=>`${e}/facts/${encodeURIComponent(t.id)}`,o=t.filter(an),s=new Map;for(let e of t.filter(e=>!an(e))){let t=e.label===`素材要点`?`其他要点`:e.label;s.set(t,[...s.get(t)??[],e])}let c=s.get(`其他要点`);c&&(s.delete(`其他要点`),s.set(`其他要点`,c));let l=o.map(e=>{let t=e.status===`confirmed`;return`<li class="group grid grid-cols-[auto_minmax(5.5rem,34%)_minmax(0,1fr)_auto] items-start gap-x-2.5 px-1 py-2">
      ${on(a(e),e,t)}
      <span class="break-words pt-px text-xs text-muted-foreground">${M(e.label)}</span>
      <span class="min-w-0 break-words">
        <span class="block text-[13px] font-semibold leading-snug ${t?`text-foreground/80`:`text-foreground`}">${M(e.value)}</span>
        ${i?`<span class="mt-0.5 block">${cn(e,r.get(e.source)??e.source)}</span>`:``}
      </span>
      ${sn(a(e),e)}
    </li>`}).join(``),u=[...s].map(([e,t])=>`
    <section class="break-inside-avoid pb-3">
      <h4 class="mb-0.5 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">${M(e)}${t.length>1?`<span class="zb-num text-[10px] opacity-70">${t.length}</span>`:``}</h4>
      <ul class="divide-y divide-border/60">
        ${t.map(e=>{let t=e.status===`confirmed`;return`<li class="group flex items-start gap-2.5 px-1 py-2">
            ${on(a(e),e,t)}
            <div class="min-w-0 flex-1 break-words">
              <p class="text-[13px] leading-relaxed ${t?`text-foreground/80`:`text-foreground`}">${M(e.value)}</p>
              ${i||e.quote?`<div class="mt-0.5">${cn(e,r.get(e.source)??e.source)}</div>`:``}
            </div>
            ${sn(a(e),e)}
          </li>`}).join(``)}
      </ul>
    </section>`).join(``);return`
    <div class="surface-card rounded-2xl p-4">
      <div class="flex flex-wrap items-center justify-between gap-2 pb-1">
        <div class="flex flex-wrap items-center gap-2">
          <h3 class="text-sm font-bold">明确规格事实</h3>
          <span class="zb-chip ${n===t.length?`zb-tone-ok`:`zb-tone-info`}">已确认 <span class="zb-num">${n}/${t.length}</span></span>
        </div>
        <button type="button" hx-post="${e}/facts/confirm-all" ${Z} ${Q} ${n===t.length?`disabled`:``}>一键全部确认</button>
      </div>
      <p class="pb-3 text-[11px] text-muted-foreground">${t.length?`点左侧圆圈逐条确认${i?`，点来源可查看原文`:``} · 已自动去重并过滤页眉、版本号、操作步骤${i?``:` · 来源：<span title="${M(t[0].source)}">${M([...r.values()][0])}</span>`}`:`上传原始产品素材或手动新增事实。`}</p>
      ${o.length?`<section class="pb-3">
        <h4 class="mb-0.5 text-xs font-semibold text-muted-foreground">关键参数</h4>
        <ul class="divide-y divide-border/60 rounded-xl bg-[color-mix(in_srgb,var(--muted)_45%,var(--card))] px-2 @xl:grid @xl:grid-cols-2 @xl:gap-x-6 @xl:divide-y-0 @xl:[&>li]:border-b @xl:[&>li]:border-border/60 @xl:[&>li:nth-last-child(-n+2)]:border-b-0">${l}</ul>
      </section>`:``}
      ${u?`<div class="gap-6 @2xl:columns-2">${u}</div>`:``}
      <form hx-post="${e}/facts/add" ${Z} class="mt-3 grid gap-2 border-t border-border pt-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]">
        <input name="label" type="text" required placeholder="事实名称" aria-label="事实名称" class="input w-full text-sm">
        <input name="value" type="text" required placeholder="可核验的规格或说明" aria-label="规格或说明" class="input w-full text-sm">
        <button type="submit" class="btn" data-variant="outline" data-size="sm">${B(`plus`,`size-3.5`)}新增事实</button>
      </form>
    </div>`}function un(e){let t=`/hx/workbench/`+encodeURIComponent(e.id),n=e.facts.filter(e=>e.kind===`conflict`),r=e.facts.filter(e=>e.kind===`unverified_claim`),i=n.filter(e=>!e.selectedOption).length,a=e.sources.filter(e=>e.status&&e.status!==`parsed`).length,o=e.sources.filter(e=>!P(e)),s=e.sources.filter(P),c=e.isDemo&&e.id===`dingtalk-a1`?n.find(e=>e.id===`a1-f-runtime`):void 0,l=s.find(e=>e.id===`a1-s3`),u=o.find(e=>e.id===`a1-s1`),d=l?.content?.match(/连续录音\s*(\d+)\s*小时/)?.[1],f=u?.content?.match(/录音时长[：:]\s*(\d+)\s*小时连续录音/)?.[1],p=c&&d&&f&&d!==f&&c.options?.some(e=>e.value?.includes(f+` hours of continuous recording`))?c:void 0,m=n.filter(e=>e!==p),h=p?`<div data-runtime-check class="grid grid-cols-2 gap-3 mb-3">
    <div class="rounded-xl border border-border p-3"><span class="text-xs text-muted-foreground">模拟推广初稿</span>
      <p class="font-semibold">连续录音 <strong class="text-xl text-destructive">${d}</strong> 小时</p>
      <p class="mt-1 break-all text-xs text-muted-foreground">${M(l.name)}</p></div>
    <div class="rounded-xl border border-border bg-muted/50 p-3"><span class="text-xs text-muted-foreground">硬件参数表</span>
      <p class="font-semibold">连续录音 <strong class="text-xl text-primary">${f}</strong> 小时</p>
      <p class="mt-1 break-all text-xs text-muted-foreground">${M(u.name)}</p></div>
    <p class="col-span-2 text-sm leading-relaxed">${p.selectedOption?M(p.value):`待机和连续录音是两项指标。选择下方口径，在矢量海报中核对英文。`}</p>
    <button type="button" class="btn col-span-2" data-variant="outline" data-release="product">试算录音时长与短剧免费集数 · 看投放海报</button>
  </div>`:``;return`
    ${p?`<section data-runtime-focus class="mb-4 min-w-0">${nn(t,p,h)}</section>`:``}
    ${$t(e,i,a,r.length)}
    <div class="mt-5 space-y-5">
      <div class="grid items-stretch gap-4 @2xl:grid-cols-2">
        <input
          id="wb-upload-input"
          type="file"
          class="sr-only"
          multiple
          accept="${X}"
          data-upload-role="evidence"
          data-upload-category=""
          onchange="window.zbAppendProjectFiles?.('${encodeURIComponent(e.id)}', this)"
        />

        <!-- 区块 A：原始产品素材（事实底座） -->
        <div class="surface-card flex min-w-0 flex-col gap-2.5 rounded-2xl p-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-sm font-bold">原始素材 · <span class="zb-num">${o.length}</span> 份</h2>
            ${tn(e.id,`evidence`)}
          </div>
          <p class="text-[11px] leading-relaxed text-muted-foreground">官方说明书、规格表、认证报告等（作为事实核验底座）</p>
          <div class="grid flex-1 content-start gap-2">
            ${o.length?o.map(e=>en(t,e,!1)).join(``):`<p class="surface-card rounded-xl p-4 text-xs text-muted-foreground">点击右上角「上传原始素材」选择您本地的 PDF 说明书、CSV 规格表或工程文档。</p>`}
          </div>
          <details class="rounded-xl border border-dashed border-border bg-card/60 px-3 py-2 text-xs">
            <summary class="cursor-pointer font-medium text-muted-foreground hover:text-foreground">+ 直接粘贴原始产品资料</summary>
            <form hx-post="${t}/sources/paste-new" ${Z} class="mt-2 space-y-2">
              <input type="hidden" name="role" value="evidence">
              <input type="text" name="title" placeholder="资料名称（如：产品参数表.md）" class="input h-8 w-full text-xs">
              <textarea name="text" rows="3" required placeholder="粘贴官方参数、研发笔记或检测数据…" class="textarea w-full text-xs"></textarea>
              <button type="submit" ${Q}>保存为原始素材</button>
            </form>
          </details>
        </div>

        <!-- 区块 B：宣传推广文案（可选 · 审核修改 vs 从零生成） -->
        <div class="flex min-w-0 flex-col gap-2.5 rounded-2xl border border-dashed border-[color-mix(in_srgb,var(--primary)_35%,transparent)] bg-[var(--info-soft)]/35 p-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-1.5">
              <h2 class="text-sm font-bold">宣传推广文案（可选）· <span class="zb-num">${s.length}</span> 份</h2>
            </div>
            ${tn(e.id,`draft`)}
          </div>
          <p class="text-[11px] leading-relaxed text-muted-foreground">
            ${s.length?`已进入 <strong>审核修改模式</strong>：系统将对照原始素材审核以下推广文案并生成合规改写版；移除全部文案可切回「从零生成模式」。`:`当前处于 <strong>从零生成模式</strong>：未上传推广文案时，系统将根据原始素材为您从零生成海外推广文案；如已有初稿，可点击上传或直接粘贴。`}
          </p>
          ${s.length?`<div class="grid flex-1 content-start gap-2">${s.map(e=>en(t,e,!0)).join(``)}</div>`:`<div class="flex-1 rounded-xl border border-border/70 bg-card/80 px-3 py-2.5 text-xs text-muted-foreground">
                <span class="zb-chip zb-tone-ok mb-1">${B(`sparkles`,`size-3`)}无需上传也可继续</span>
                <p class="leading-relaxed">留空时将由系统直接基于原始产品素材生成推广文案与海报。</p>
              </div>`}
          <details class="rounded-xl border border-dashed border-border bg-card/80 px-3 py-2 text-xs">
            <summary class="cursor-pointer font-medium text-primary">+ 直接粘贴待审宣传推广文案</summary>
            <form hx-post="${t}/sources/paste-new" ${Z} class="mt-2 space-y-2">
              <input type="hidden" name="role" value="draft">
              <input type="text" name="title" placeholder="文案名称（如：北美投放推广初稿.txt）" class="input h-8 w-full text-xs">
              <textarea name="text" rows="3" required placeholder="粘贴待审核修改的宣传推广文案（支持中文或英文）…" class="textarea w-full text-xs"></textarea>
              <button type="submit" class="btn" data-variant="primary" data-size="xs">保存并进入审核修改模式</button>
            </form>
          </details>
        </div>
      </div>

      <section class="min-w-0 space-y-3">
        ${s.length?ve(e):``}
        <h2 class="text-base font-bold">核心事实与设定核验</h2>
        ${m.length?`<div class="space-y-3">
          <h3 class="flex items-center gap-2 text-xs font-semibold text-muted-foreground">冲突与计划项 <span class="zb-chip ${m.some(e=>!e.selectedOption)?`zb-tone-warn`:`zb-tone-ok`}">${m.filter(e=>!e.selectedOption).length} 项待定</span></h3>
          ${m.map(e=>nn(t,e)).join(``)}
        </div>`:``}
        ${ln(t,e.facts.filter(he))}
        ${r.length?`<details class="zb-tone-danger rounded-2xl border border-[color-mix(in_srgb,var(--danger)_28%,transparent)] bg-[var(--danger-soft)] px-4 py-3 text-xs">
          <summary class="cursor-pointer break-words font-semibold text-[var(--danger-ink)]">${B(`shield`,`mr-1 inline size-3.5 align-[-2px]`)}已隔离的无依据营销宣称（${r.length} 项，将在 03 排查拦截）<span class="font-normal opacity-80"> · ${r.slice(0,2).map(e=>M(e.label.slice(0,48))).join(` · `)}</span></summary>
          <ul class="mt-2.5 grid gap-2 @xl:grid-cols-2">
            ${r.map(e=>`<li class="min-w-0 space-y-1 break-words rounded-xl bg-card px-3 py-2">
              <p class="font-semibold text-[var(--danger-ink)] line-through decoration-[color-mix(in_srgb,var(--danger)_50%,transparent)]">${M(e.label)}</p>
              <p class="text-muted-foreground">${M(e.source)} · ${M(e.why??``)}</p>
              ${e.quote&&e.quote!==e.label?`<p class="text-muted-foreground">${M(e.quote)}</p>`:``}
            </li>`).join(``)}
          </ul>
        </details>`:``}
      </section>
    </div>`}var dn=`hx-target="#main-view" hx-swap="innerHTML"`,fn={live:`知乎实检`,cache:`本地缓存`,seed:`知乎检索`,ai_inferred:`AI 语境推断`,custom:`自定义术语`},pn={live:`zb-tone-ok`,cache:`zb-tone-info`,seed:`zb-tone-info`,ai_inferred:`zb-tone-warn`,custom:`zb-tone-neutral`},mn=/\p{Script=Han}/u;function hn(e,t){if(!e.enabled)return{label:`已停用 · 不进入海报`,field:``,tone:`zb-tone-neutral`};if(le(e))return{label:`措辞指引 · 不单独成卖点`,field:``,tone:`zb-tone-info`};let n=(t.bulletTraces??[]).findIndex(t=>t.insightTerm===e.term);return n>=0?{label:`海报卖点 ${n+1}`,field:`bullet:${n}`,tone:`zb-tone-ok`}:(t.supplementalTraces??[]).some(t=>t.insightTerm===e.term)?{label:`海报副标题`,field:`subheadline`,tone:`zb-tone-ok`}:mn.test(e.localized)||!/[a-z]/i.test(e.localized)?{label:`待补英文表达`,field:``,tone:`zb-tone-warn`}:{label:`排在前 3 条卖点之后`,field:``,tone:`zb-tone-neutral`}}function gn(e,t){if(t.sourceQuote)return{quote:t.sourceQuote,file:t.sourceFile??``};let n=_e(t.term)?.pattern,r=[t.term,t.factRef].filter(e=>!!(e&&e.length>=2));for(let t of[...e.sources.filter(P),...e.sources.filter(e=>!P(e))]){let e=(t.content??``).split(/\r?\n/).map(e=>e.trim()).find(e=>e&&(n?.test(e)||r.some(t=>e.toLowerCase().includes(t.toLowerCase()))));if(e)return{quote:e.replace(/^[#>*+\-•·\s\d.、)]+/,``).slice(0,140),file:t.name}}}function _n(e,t){let n=e.sources.find(e=>e.name===t&&P(e)),r=t.replace(/\.[a-z0-9]{2,5}$/i,``).replace(/^【[^】]*】/,``).replace(/_/g,` `);return`${n?`<span class="zb-chip zb-tone-warn mr-1 text-[10px]">待审推广文案</span>`:``}<span title="${M(t)}">${M(r.length>30?r.slice(0,29)+`…`:r)}</span>`}function vn(e,t){let n=_e(t.term)?.pattern,r=(n?e.match(n)?.[0]:void 0)??(e.includes(t.term)?t.term:``);if(!r)return M(e);let i=e.indexOf(r);return M(e.slice(0,i))+`<mark class="zb-term-mark">${M(r)}</mark>`+M(e.slice(i+r.length))}function yn(e,t){let n=t.filter(e=>e.sourceMode!==`custom`),r=t.filter(e=>e.sourceMode===`live`||e.sourceMode===`cache`).length;return`<ol class="mt-4 grid grid-cols-2 gap-2 @2xl:grid-cols-[repeat(4,minmax(0,1fr))]" aria-label="知乎转译工作量">
    ${[[String(e.sentences),`句中文资料`,`已扫描`],[String(Math.max(e.riskTerms,n.length)),`处直译风险`,`识别`],[String(n.length),`个术语`,r?`知乎检索 · 命中 ${r} 条讨论`:`知乎检索 · 待实检`],[String(t.length),`条转译规则`,`保留`]].map(([e,t,n],r)=>`<li class="relative rounded-xl bg-white/10 px-3 py-2 ring-1 ring-white/12">
      <span class="block text-[10.5px] font-semibold text-[#9cc6ff]">${r+1} · ${n}</span>
      <span class="mt-0.5 flex items-baseline gap-1 text-white"><span class="zb-num text-xl">${e}</span><span class="text-xs font-semibold">${t}</span></span>
      ${r<3?`<span aria-hidden="true" class="absolute -right-2 top-1/2 z-10 hidden -translate-y-1/2 text-[#9cc6ff] @2xl:block">${B(`arrowRight`,`size-3.5`)}</span>`:``}
    </li>`).join(``)}
  </ol>
  ${e.directSpecs?`<p class="mt-2.5 text-[11.5px] text-[#cfe1ff]">${B(`check`,`mr-1 inline size-3.5 align-[-2px] text-[#86efac]`)}另有 <span class="zb-num">${e.directSpecs}</span> 条规格参数（型号、电压、温度等）可直接翻译，无需改写</p>`:``}`}function bn(e,t,n){let r=e.zhihuConsensusSummary;return`<div class="zb-banner px-5 py-5 sm:px-6">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0 flex-1 basis-72 space-y-2">
        <span class="zb-kicker zb-banner-muted inline-flex items-center gap-1.5"><span class="zb-live-dot" style="--dot:#4ade80" aria-hidden="true"></span>Zhihu Consensus · 02</span>
        <p class="text-lg font-extrabold tracking-[-0.02em] text-white sm:text-xl">知乎社区跨文化共识</p>
        <p class="zb-banner-muted max-w-2xl break-words text-[13px] leading-relaxed">${r?M(r):`把中文卖点里的「黑话」交给知乎出海实操回答校准：先看直译会踩什么坑，再换成海外用户真正买账的表达。`}</p>
      </div>
      <button type="button" id="zhihu-consensus-btn" class="zb-banner-btn shrink-0"
        onclick="window.zbRunZhihuConsensus?.('${M(e.id)}')">
        ${B(`sparkles`,`size-4`)} 知乎实时深析
      </button>
    </div>
    ${yn(t,n)}
  </div>`}function xn(e,t){let n=e.sourceMode??`seed`,r=n===`live`||n===`cache`,i=e.zhihuTitle||(r?e.zhihuCite:``);return e.zhihuExcerpt?`<div class="zb-ev-step is-evidence">
      <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>依据 · 知乎原帖</span></div>
      <blockquote class="text-[13px] leading-relaxed text-foreground">「${M(e.zhihuExcerpt)}」</blockquote>
      <a class="zb-ev-cite-row mt-1.5" href="${M(t)}" target="_blank" rel="noopener noreferrer">
        <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
        <span class="min-w-0 flex-1 truncate">${M(i||`查看知乎讨论`)}</span>
        ${B(`external`,`size-3.5 shrink-0 opacity-75`)}
      </a>
    </div>`:r&&i?`<div class="zb-ev-step is-evidence">
      <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>依据 · 知乎原帖</span></div>
      <a class="zb-ev-cite-row" href="${M(t)}" target="_blank" rel="noopener noreferrer">
        <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
        <span class="min-w-0 flex-1 truncate">${M(i)}</span>
        ${B(`external`,`size-3.5 shrink-0 opacity-75`)}
      </a>
    </div>`:`<div class="zb-ev-step is-evidence">
    <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>依据 · 知乎检索${n===`ai_inferred`?`（AI 语境推断）`:``}</span></div>
    <a class="zb-ev-cite-row" href="${M(t)}" target="_blank" rel="noopener noreferrer">
      <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
      <span class="min-w-0 flex-1 truncate">在知乎搜「${M(e.term)}」查看同行出海经验</span>
      ${B(`external`,`size-3.5 shrink-0 opacity-75`)}
    </a>
  </div>`}function Sn(e,t,n,r){let i=t+`/`+encodeURIComponent(n.id),a=n.zhihuUrl&&/^https:\/\/(?:[\w-]+\.)*zhihu\.com\//i.test(n.zhihuUrl)?n.zhihuUrl:R(n.term+` 出海 英文`),o=n.sourceMode??`seed`,s=le(n),c=n.misread??_e(n.term)?.misread,l=gn(e,n),u=hn(n,r);return`<article class="zb-ev-card zb-lift ${n.enabled?`zb-tone-info`:`zb-tone-neutral opacity-65`}" data-source-mode="${o}"
      data-rule-id="${M(n.id)}" data-poster-target="${u.field}">
    <div class="zb-ev-card-head">
      <div class="flex min-w-0 flex-wrap items-center gap-2">
        <h3 class="break-words text-base font-bold">${M(n.term)}</h3>
        <span class="zb-chip ${n.enabled?`zb-tone-ok`:`zb-tone-neutral`}">${n.enabled?B(`check`,`size-3`):``}${n.enabled?`已启用`:`已停用`}</span>
        ${s?`<span class="zb-chip zb-tone-warn">营销黑话</span>`:``}
        <span class="zb-chip ${pn[o]}">${fn[o]}</span>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <span class="zb-chip ${u.tone}" title="${u.field?`鼠标停在这张卡片上，右侧海报会高亮对应位置`:``}">${B(`arrowRight`,`size-3`)}<span>${u.label}</span></span>
        <button type="button" hx-post="${i}/toggle" ${dn} class="btn whitespace-nowrap" data-variant="outline" data-size="xs" data-rule-toggle>${n.enabled?`停用`:`启用`}</button>
        <button type="button" hx-post="${i}/delete" hx-confirm="确认删除知乎转译规则「${M(n.term)}」吗？删除后将不再注入广告文案与海报。" ${dn} class="btn text-muted-foreground hover:text-destructive" data-variant="ghost" data-size="icon-xs"
          aria-label="删除 ${M(n.term)}">${B(`trash`,`size-4`)}</button>
      </div>
    </div>
    <div class="zb-ev-flow">
      ${l?`<div class="zb-ev-step is-source">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">1</span><span>原句 · 中文原句</span></span>
          ${l.file?`<span class="inline-flex min-w-0 items-center gap-1 text-[11px] text-muted-foreground">${B(`file`,`size-3 shrink-0`)}${_n(e,l.file)}</span>`:``}
        </div>
        <blockquote class="break-words text-[13.5px] font-medium leading-relaxed text-foreground">${vn(l.quote,n)}</blockquote>
      </div>`:``}

      <div class="zb-ev-step is-issue">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">2</span><span>问题 / 误读 · 踩坑直译</span></div>
        <p class="zb-ev-literal-strike">${M(n.literal||`—`)}</p>
        ${c?`<p class="mt-1.5 text-xs font-semibold leading-relaxed text-[var(--warn-ink)]">海外读者会读成：${M(c)}</p>`:``}
      </div>

      ${xn(n,a)}

      <div class="zb-ev-step is-fix">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">4</span><span>改法 · ${s?`推荐措辞`:`海外高转化表达`}</span></div>
        <p class="break-words text-[15px] font-bold leading-snug text-foreground">${M(n.localized)}</p>
        <p class="mt-1 text-xs leading-relaxed text-muted-foreground" title="${M(n.reason)}">${M(n.reason)}${!s&&n.factRef&&e.facts.some(e=>e.label===n.factRef)?` · 依据：`+M(n.factRef):``}</p>
      </div>
    </div>
  </article>`}function Cn(e){let t=`/hx/workbench/`+encodeURIComponent(e.id)+`/insights`,n=A(e.insights),r=n.filter(e=>e.enabled).length,i=T(e),a=V(e,{preserveUserEdits:!0});return`
    <section class="space-y-4" data-insights-step="${M(e.id)}">
      ${bn(e,i,n)}
      <header class="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="text-base font-bold tracking-[-0.01em] whitespace-nowrap">知乎语境转译规则</h2>
          <span class="zb-chip ${r===n.length?`zb-tone-ok`:`zb-tone-info`}">已启用 <span class="zb-num">${r}/${n.length}</span></span>
        </div>
        <p class="text-xs text-muted-foreground">统一四段证据：原句 → 问题/误读 → 知乎依据 → 海外表达 · 悬停卡片可在右侧海报定位</p>
      </header>
      <div class="grid gap-3.5">
        ${n.map(n=>Sn(e,t,n,a)).join(``)||`<p class="surface-card rounded-2xl p-5 text-sm text-muted-foreground">补充产品资料后可提取术语，也可以手动添加规则。</p>`}
      </div>
      <form class="surface-card space-y-3 rounded-2xl border-dashed p-4" hx-post="${t}/add" ${dn}>
        <h3 class="flex items-center gap-2 text-sm font-bold">${B(`plus`,`size-4 text-primary`)}新增自定义转译规则</h3>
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
    </section>`}var $=`hx-target="#main-view" hx-swap="innerHTML"`;function wn(e){let t=xe(e)?.base;if(!t?.findings.length)return``;let n=Object.keys(pe).map(e=>[pe[e],t.findings.filter(t=>t.kind===e).length]).filter(([,e])=>e).map(([e,t])=>`${e} ${t}`).join(` · `),r=encodeURIComponent(e.id);return`<p class="zb-guide zb-tone-warn" data-reconcile-carry>${B(`layers`,`mt-0.5 size-4`)}<span>
    <strong>第 1 步已拦下初稿中 ${t.findings.length} 处问题</strong>（${M(n)}）。最终英文文案只采用官方核实过的事实，不会沿用这些说法；这里继续排查成稿的措辞与当地礼节。
    <a class="font-semibold underline underline-offset-2" hx-get="/hx/workbench/${r}/materials" ${$} href="#/workbench/${r}/materials">回看对账明细</a>
  </span></p>`}function Tn(e,t,n){let r=`/hx/workbench/`+encodeURIComponent(e.id)+`/review/`+n+`/`+encodeURIComponent(t.id),i=`category`in t&&t.category===`numeric_guard`,a=t.severity===`blocker`&&!t.selectedOption,o=!!t.selectedOption,s=`clause`in t?t.clause:t.dimension,c=a?`zb-tone-danger`:o?`zb-tone-ok`:`zb-tone-warn`,l=i?`数值守门 · `+(o?`已应用`:`待处理`):a?`阻断发布`:o?`已应用`:`待处理`,u=Se(e,t),d=t.zhihuCite?.trim()||(n===`adlaw`?`查看知乎合规检索`:`查看知乎礼节检索`),f=!!(t.zhihuUrl&&/zhihu\.com\/(question|p\/|answer|zvideo)|zhuanlan\.zhihu\.com/.test(t.zhihuUrl)&&!/\/search\?/.test(t.zhihuUrl));return`<article ${a?`data-finding-blocker="1"`:``} class="zb-ev-card ${c}">
    <div class="zb-ev-card-head">
      <div class="flex min-w-0 flex-wrap items-center gap-2">
        <span class="zb-chip"${a?` style="background:var(--danger);color:#fff"`:``}>${B(a?`alert`:o?`check`:`shield`,`size-3`)}<span>${l}</span></span>
        <span class="zb-chip zb-chip-mono zb-tone-neutral max-w-full" title="${M(s)}"><span>${M(s)}</span></span>
        <span class="min-w-0 truncate text-xs text-muted-foreground">${M(t.location)}</span>
      </div>
    </div>

    <div class="zb-ev-flow">
      <div class="zb-ev-step is-source">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">1</span><span>原句 · 命中原文</span></div>
        <p class="break-words text-[13.5px] leading-relaxed text-foreground"><mark class="zb-hit ${o?`zb-tone-ok`:c}">${M(t.excerpt)}</mark></p>
      </div>

      <div class="zb-ev-step is-issue ${a?``:`is-warn`}">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">2</span><span>问题 / 误读</span></div>
        <h3 class="break-words text-sm font-bold text-foreground">${M(t.title)}</h3>
        <p class="mt-1 break-words text-xs leading-relaxed text-muted-foreground">${M(t.reason)}</p>
      </div>

      <div class="zb-ev-step is-evidence">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>依据 · ${f?`知乎原帖`:`知乎检索`}</span></div>
        <a class="zb-ev-cite-row" href="${M(u)}" target="_blank" rel="noopener noreferrer" title="${M(d)}">
          <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
          <span class="min-w-0 flex-1 truncate">${M(d)}</span>
          ${B(`external`,`size-3.5 shrink-0 opacity-75`)}
        </a>
      </div>

      <div class="zb-ev-step is-fix">
        <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">4</span><span>改法 · 选择合规处理方案（支持随时切换，海报实时更新）</span></div>
        <div class="mt-1.5 grid gap-2.5 @lg:grid-cols-2" role="group" aria-label="处理方案">
          ${t.options.map((e,n)=>{let i=t.selectedOption===e.id,a=e.label.includes(`推荐`)||!t.options.some(e=>e.label.includes(`推荐`))&&n===0;return`<button type="button" aria-pressed="${i}" hx-post="${r}?option=${encodeURIComponent(e.id)}" ${$}
              class="zb-option">
              <span aria-hidden="true" class="zb-radio"></span>
              <span class="min-w-0 break-words">
                <span class="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-foreground">
                  <span>${M(e.label)}</span>
                  ${a&&!e.label.includes(`推荐`)?`<span class="zb-chip zb-tone-info text-[10px] py-0 px-1.5">推荐</span>`:``}
                </span>
                ${e.preview?`<span class="mt-1 block text-xs leading-relaxed text-muted-foreground">`+M(e.preview)+`</span>`:``}
              </span>
            </button>`}).join(``)}
        </div>
      </div>
    </div>
  </article>`}function En(e,t,n,r,i,a){let o=e.length+t.length,s=e=>e.filter(e=>!e.selectedOption).length,c=e=>o?(e/o*100).toFixed(2)+`%`:`0%`,l=[[`zb-tone-danger`,`未解除阻断项`,String(n),n?`必须先处理`:`红线已清零`],[`zb-tone-warn`,`广告法与数值待处理`,s(e)+`/`+e.length,`条款与数值`],[`zb-tone-warn`,`礼节风俗待处理`,s(t)+`/`+t.length,`五维礼节`],[`zb-tone-ok`,`已通过`,i+`/`+o,`已选定方案`]],u=`<p class="zb-guide zb-tone-ok">${B(`check`,`mt-0.5 size-4 shrink-0`)}<span><strong>红线已全部排除</strong>：点击底部「下一步」，生成英文文案与海报。</span></p>`;return n?u=`<p class="zb-guide zb-tone-danger">${B(`alert`,`mt-0.5 size-4 shrink-0`)}<span><strong>先解除 ${n} 项阻断</strong>：在红色卡片里点选一个处理方案，右侧海报会立刻换成安全表达。</span></p>`:r&&(u=`<p class="zb-guide zb-tone-warn">${B(`arrowRight`,`mt-0.5 size-4 shrink-0`)}<span><strong>还有 ${r} 项建议处理</strong>：不阻断发布，但处理后海外投放更稳；${a===`adlaw`?`也别忘了切到「当地礼节习俗排查」`:`可切回「当地广告法排查」复核`}。</span></p>`),`<div class="space-y-3">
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
  </div>`}function Dn(e,t){let{adLaw:n,cultural:r}=Oe(e),i=e=>e.filter(e=>!e.selectedOption).length,a=[...n,...r],o=a.filter(e=>e.severity===`blocker`&&!e.selectedOption).length,s=i(a)-o,c=a.length-i(a),l=`/hx/workbench/`+encodeURIComponent(e.id)+`/review`,u=t===`adlaw`?n:r,d=[[`adlaw`,`当地广告法排查`,n],[`customs`,`当地礼节习俗排查`,r]],f=e.market===`US`&&e.productCopy?[e.productCopy.subheadline,...e.productCopy.bullets].join(` `).match(/(?:\d+(?:\.\d+)?)\s*ft\b/i)?.[0]:void 0,p=we(e);return`
    <section class="space-y-4">
      ${p===`audit`?`<p class="zb-guide zb-tone-info">${B(`shield`,`mt-0.5 size-4`)}<span><strong>文案审核修改模式</strong>：正在审核您上传的宣传推广文案（对照原始产品素材与 ${M(je[e.market])}），点选方案即可直接改写违规项。</span></p>`:`<p class="zb-guide zb-tone-ok">${B(`sparkles`,`mt-0.5 size-4`)}<span><strong>从零生成模式 · 预检</strong>：当前未上传待审推广文案，系统正在对基于原始素材生成的海外文案执行合规与礼节预检。</span></p>`}
      ${p===`audit`?wn(e):``}
      ${En(n,r,o,s,c,t)}
      <div class="flex flex-wrap items-center justify-between gap-2.5">
        <div role="group" aria-label="排查类别" class="zb-seg-group">
          ${d.map(([e,n,r])=>{let a=i(r);return`
            <button type="button" hx-get="${l}?tab=${e}" ${$} aria-pressed="${t===e}"
              class="zb-seg-tab focus-visible:outline-2 focus-visible:outline-primary">
              ${n} (${r.length})${a?`<span aria-hidden="true" class="size-1.5 rounded-full bg-[var(--warn)]"></span>`:``}
            </button>`}).join(``)}
        </div>
        <div class="flex flex-wrap items-center gap-2.5">
          <span class="zb-chip zb-chip-mono zb-tone-neutral max-w-full" title="${M(je[e.market])}"><span>适用 · ${M(je[e.market])}</span></span>
          ${i(a)>0?`<button type="button" hx-post="${l}/apply-best?tab=${t}" hx-target="#main-view" hx-swap="innerHTML show:none"
                  class="btn whitespace-nowrap" data-variant="primary" data-size="sm">${B(`sparkles`,`size-3.5`)}一键采纳推荐方案 (${i(a)})</button>`:`<span class="zb-chip zb-tone-ok">${B(`check`,`size-3`)}已全部采纳方案</span>`}
          <button type="button" hx-post="${l}/rescan?tab=${t}" ${$}
            class="btn whitespace-nowrap" data-variant="outline" data-size="sm">${B(`refresh`,`size-3.5`)}重新扫描当前内容</button>
        </div>
      </div>

      <div class="space-y-3">
        ${u.map(n=>Tn(e,n,t)).join(``)||`<p class="surface-card flex items-center gap-2 rounded-2xl p-5 text-sm text-muted-foreground">${B(`check`,`size-4 text-[var(--ok)]`)}当前内容未命中此类排查规则。</p>`}
      </div>

      <ul aria-label="五维礼节状态" class="zb-header bottom-3 z-10 grid grid-cols-2 gap-1.5 rounded-2xl border border-border p-1.5 text-xs @2xl:grid-cols-5 lg:sticky">
        ${g.map(e=>{let t=r.filter(t=>t.dimension===e),n=i(t),a=e===`度量衡习惯`&&f?` · 美区已补 `+M(f):``;return`<li class="${n?`zb-tone-warn`:t.length||a?`zb-tone-ok`:`zb-tone-neutral`} flex min-w-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--tone-soft)] px-2 py-1.5 text-center font-medium text-foreground"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-[var(--tone)]"></span><span class="min-w-0 break-words">${e}<span class="text-[var(--tone-ink)]">${n?` · `+n+` 待处理`:t.length&&!a?` · 已处理`:``}${a}</span></span></li>`}).join(``)}
      </ul>
    </section>`}function On(e){document.querySelector(`[data-product-studio]`)?.getAttribute(`data-product-studio`)===e&&U.ajax(`get`,`/hx/workbench/${encodeURIComponent(e)}/content`,{target:`#main-view`,swap:`innerHTML`})}function kn(e){let t=e.target;if(!(t instanceof HTMLInputElement||t instanceof HTMLTextAreaElement))return;let n=o.find(e=>e===t.dataset.productField),r=t.closest(`[data-product-studio]`);if(!n||!r?.dataset.productStudio)return;let i=z.get(r.dataset.productStudio);if(i.scenario!==`product`||!i.productCopy)return;let s=a(i.productCopy,{[n]:t.value}),c=n===`brand`||n===`headline`||n===`cta`||n.startsWith(`bullet:`)?{...s,aiPosterText:void 0}:s;z.updateProductCopy(i.id,c);let l=document.getElementById(`live-poster-canvas`);l&&(l.innerHTML=S(c,`live-poster`,i));let u=document.querySelector(`[data-live-guard-record]`);u&&(u.innerHTML=Rt(i,c));let d=I({...i,productCopy:c}).length,f=r.querySelector(`[data-telemetry-count]`);f&&(f.textContent=String(d));let p=r.querySelector(`[data-product-guard]`);if(p){let e=kt(i);p.dataset.rendered!==e&&(p.dataset.rendered=e,p.innerHTML=e,U.process(p))}let m=t.closest(`[data-trace-group]`);if(c.userEditedFields?.includes(n)){m?.querySelector(`[data-trace-badge]`)?.remove();let e=m?.querySelector(`[data-trace-status]`);e&&(e.textContent=`卖点已手改，请查阅实时守门结果`)}}var An=[`headline`,`subheadline`,`cta`],jn=new WeakMap;async function Mn(e,t,n){let r=z.get(e),i=t.files?.[0];if(r.id!==e||r.scenario!==`product`||!r.productCopy||!i)return;let a=r.productCopy.productImageDataUrl,o=Symbol();jn.set(r,o),t.value=``;try{let s=await te(i);if(jn.get(r)!==o||!t.isConnected||r.productCopy.productImageDataUrl!==a)return;if(!z.setProductImage(e,s)){n(`浏览器存储空间不足，产品图未保存`);return}let c=t.dataset.refreshUrl;c&&U.ajax(`get`,c,{target:`#main-view`,swap:`innerHTML`}),n(`已保存产品图并重绘海报`)}catch(e){jn.get(r)===o&&t.isConnected&&n(e instanceof Error&&/[\p{Script=Han}]/u.test(e.message)?e.message:`无法读取产品图，请检查文件格式`)}}async function Nn(e,t){let r=z.get(e);if(r.id!==e||r.scenario!==`product`||!r.productCopy)return;let a=r.productCopy;if(i()){let n=I(r);On(e),t(n.length?`已检查文案，检出 ${n.length} 处风控告警，请点下方按钮一键换回`:`已检查文案并确认符合合规规则`);return}let o=`已检查文案。连接实时 AI 引擎后可润色英文表达`;await H(`正在润色英文广告与海报文案…`,[`读取已核验产品事实`,`优化英文表达`,`重新执行实时风控守门`],async()=>{if(D())try{let t=r.market,i=await n(`Polish only the headline, subheadline and CTA for ${j[t].label}. Tone: ${r.tone}. Preserve every verified fact, qualification and planned-vs-current distinction. Do not add claims or facts. Return JSON with keys headline, subheadline, cta.`,JSON.stringify({headline:a.headline,subheadline:a.subheadline,cta:a.cta}),400),s=f(i??``)??{};if(r.market!==t||r.productCopy!==a){o=`文案已更新，请重新发起润色`;return}let c=r.culturalFindings.filter(e=>e.market===t&&e.selectedOption),l={...a},u=[];for(let e of An){let t=s?.[e];if(typeof t!=`string`||!t.trim()||/\p{Script=Han}/u.test(t)||a.userEditedFields?.includes(e)||e===`subheadline`&&a.supplementalTraces?.length||e===`headline`&&c.some(e=>e.dimension===`符号数字色彩`)||e===`cta`&&c.some(e=>e.dimension===`幽默与语境`))continue;let n={...l,[e]:t.trim()},i=I({...r,productCopy:n}).find(t=>t.fieldKey===e);i?(u.push({field:e,excerpt:i.excerpt}),o=`守门器拦截了含高风险宣称或不一致参数的润色`):l[e]=n[e]}An.some(e=>l[e]!==a[e])&&(z.updateProductCopy(e,{...l,aiPosterText:void 0}),o.startsWith(`守门器`)||(o=`实时 AI 润色完成并已刷新海报`)),z.recordProductGuard(r,u)}catch(e){o=`AI 润色未完成${e instanceof Error&&e.message?`（${e.message}）`:``}，已重新检查文案`}}),On(e),t(o)}async function Pn(e,t){let r=z.get(e);if(r.id!==e||r.scenario!==`product`)return;let a=we(r),o=fe(r),s=r.market,c=ye(r).filter(e=>!Ae(r,e)).map(e=>`- ${e.label}: ${e.value}（来源：${e.source}）`).slice(0,12).join(`
`),l=r.insights.filter(e=>e.enabled).map(e=>`- ${e.term} → ${e.localized}（${e.reason}）`).slice(0,8).join(`
`);if(i()){let n=V(r,{preserveUserEdits:!1});z.updateProductCopy(e,{...n,aiPosterText:void 0}),On(e),t(a===`audit`?`已按原始素材与合规规则完成推广文案审核改写`:`已按原始素材与知乎转译生成合规推广文案`);return}let u=a===`audit`?`已按原始素材与合规规则完成推广文案审核改写`:`已根据原始素材与知乎转译从零生成海外推广文案`;await H(a===`audit`?`正在对照原始素材审核并修改您的宣传推广文案…`:`正在根据原始产品素材从零生成海外宣传推广文案…`,a===`audit`?[`读取已核验原始素材事实`,`逐句比对用户上传的宣传推广文案与法规红线`,`输出合规改写版英文海报文案并执行风控守门`]:[`读取已核验原始素材事实与知乎语境策略`,`从零撰写高转化海外英文推广文案`,`执行实时风控守门并刷新实时海报`],async()=>{let t=V(r,{preserveUserEdits:!1});if(!D())z.updateProductCopy(e,{...t,aiPosterText:void 0});else try{let i=a===`audit`?`You are a senior cross-border product copy compliance auditor for ${j[s].label} (${j[s].lawFramework}).
Review the user's promotional draft strictly against the Verified Ground-Truth Facts.
1. Remove or rewrite every exaggerated, unverified, or legally risky claim (e.g., false waterproof claims, superlatives like "#1/best", unverified medical diagnosis claims).
2. Preserve the core marketing intent of the draft while keeping EVERY number and boundary 100% faithful to the Verified Facts.
3. Tone: ${r.tone}. Output natural, idiomatic English (no Chinese characters) in strict JSON:
{"headline":"...","subheadline":"...","bullets":["...","...","..."],"cta":"...","disclaimer":"..."}`:`You are a senior cross-border hardware marketing copywriter for ${j[s].label} (${j[s].lawFramework}).
No promotional draft was provided. Generate a compelling, compliant overseas ad & poster copy FROM SCRATCH using ONLY the Verified Ground-Truth Facts and Zhihu Localization Insights below.
1. Never invent specs, numbers, certifications, or superlatives not in Verified Facts.
2. Include appropriate units for ${j[s].label} (e.g. ft/oz for US when relevant) and an accurate short disclaimer if boundaries exist.
3. Tone: ${r.tone}. Output natural, idiomatic English (no Chinese characters) in strict JSON:
{"headline":"...","subheadline":"...","bullets":["...","...","..."],"cta":"...","disclaimer":"..."}`,d=[`Product: ${r.name}`,`Verified Ground-Truth Facts:\n${c||`(No confirmed facts yet; keep copy conservative)`}`,l?`Zhihu Localization Rules:\n${l}`:``,a===`audit`?`User's Promotional Draft to Audit & Revise:\n${o.slice(0,3500)}`:``].filter(Boolean).join(`

`),p=await n(i,d,700),m=f(p??``)??{},h={...t,bullets:[...t.bullets],userEditedFields:[],aiPosterText:void 0},g=[],_=e=>typeof e==`string`&&e.trim()&&!/\p{Script=Han}/u.test(e)?e.trim():``;for(let e of[`headline`,`subheadline`,`cta`,`disclaimer`]){let t=_(m[e]);if(!t)continue;let n={...h,[e]:t},i=I({...r,productCopy:n}).find(t=>t.fieldKey===e);i?g.push({field:e,excerpt:i.excerpt}):h[e]=t}Array.isArray(m.bullets)&&m.bullets.slice(0,3).forEach((e,t)=>{let n=_(e);if(!n)return;let i=[...h.bullets];i[t]=n;let a={...h,bullets:i},o=I({...r,productCopy:a}).find(e=>e.fieldKey===`bullet:${t}`);o?g.push({field:`bullet:${t}`,excerpt:o.excerpt}):h.bullets[t]=n}),z.updateProductCopy(e,h),g.length?(z.recordProductGuard(r,g),u=a===`audit`?`AI 审核修改完成（风控守门器额外拦截了高风险词）`:`AI 已按原始素材生成文案（风控守门器额外拦截了高风险词）`):u=a===`audit`?`AI 已对照原始素材完成推广文案审核与合规改写`:`AI 已基于原始素材从零生成海外推广文案并刷新海报`}catch(n){let r=n instanceof Error&&n.message?`（${n.message}）`:``;z.updateProductCopy(e,{...t,aiPosterText:void 0}),u=a===`audit`?`在线 AI 调用失败${r}，已由确定性规则引擎完成推广文案合规改写`:`在线 AI 调用失败${r}，已由确定性规则引擎依据原始素材生成推广文案`}}),On(e),t(u)}async function Fn(e,t,n,r){let a=z.get(e);if(a.id!==e||a.scenario!==`product`)return;if(i()){r(`已启用内置官方实拍图与概念海报引擎，亦可直接上传本地产品图`);return}let o=document.getElementById(`hero-gen-prompt`),s=document.getElementById(`hero-gen-model`),c=o?.value.trim()||``,l=s?.value.trim()||``,u=a.facts.filter(e=>e.kind!==`unverified_claim`&&e.value).map(e=>`${e.label}: ${e.value}`).slice(0,8),d=`产品主视觉生成失败，请确认后端已配置模型 Key`,f=!1;await H(`正在生成产品透明主视觉…`,[`读取已核验材质与规格`,`调用文生图模型棚拍渲染`,`自动去除棚拍背景并合成产品海报`],async()=>{try{let t=await C({projectId:a.id,productName:a.name,facts:u,customPrompt:c,imageModel:l});t.ok&&t.dataUrl?z.setProductImage(e,t.dataUrl)?(f=!0,d=t.mode===`cache`?`已命中缓存并合成透明主视觉`:`AI 透明主视觉已生成并合成海报`):d=`生成成功，但浏览器本地空间不足（已保留在后端资产目录）`:d=t.detail||d}catch(e){d=e instanceof Error&&e.message?`产品图生成失败：${e.message}`:d}}),f&&U.ajax(`get`,`/hx/workbench/${encodeURIComponent(e)}/${t}?tab=${n}`,{target:`#main-view`,swap:`innerHTML`}),r(d)}async function In(e,t,n,r){let i=z.get(e),a=i.productCopy?.productImageDataUrl;if(i.id!==e||i.scenario!==`product`||!a)return;let o=`智能去背失败，请确认图片为清晰白底/纯色背景`,s=!1;await H(`正在执行棚拍产品图智能去背…`,[`分析边缘背景色`,`剥离纯色背景并抗锯齿羽化`,`重绘实时海报`],async()=>{try{let t=await be(a);t.ok&&t.dataUrl?(s=z.setProductImage(e,t.dataUrl),o=s?`已完成自动去背并刷新海报`:`去背成功，但浏览器存储空间不足`):t.detail&&(o=t.detail)}catch(e){o=e instanceof Error&&e.message?`智能去背失败：${e.message}`:o}}),s&&U.ajax(`get`,`/hx/workbench/${encodeURIComponent(e)}/${t}?tab=${n}`,{target:`#main-view`,swap:`innerHTML`}),r(o)}function Ln(e){let t=document.querySelector(`[data-insights-step]`);return t?t.dataset.insightsStep===e:document.getElementById(`zhihu-consensus-btn`)?.isConnected?location.hash.includes(e)||location.hash.includes(encodeURIComponent(e)):!1}function Rn(e){return document.querySelector(`[data-product-studio]`)?.dataset.productStudio===e}function zn(e){return document.querySelector(`[data-product-export]`)?.dataset.productExport===e}function Bn(e){let t=e.productCopy,n=I(e),r=n[0],i=!!t.disclaimer?.trim(),a=e.market===`US`&&/\b\d+(?:\.\d+)?\s*(?:m|g|kg|°C)\b/i.test([t.subheadline,...t.bullets].join(` `))&&!/\b\d+(?:\.\d+)?\s*(?:ft|oz|lbs?|°F)\b/i.test([t.subheadline,...t.bullets].join(` `)),o=(e=>e===`headline`||e===`subheadline`||e===`bullet:0`||e===`bullet:1`||e===`bullet:2`||e===`cta`||e===`disclaimer`?e:`bullet:0`)(r?.fieldKey),s=r?{id:`offline-rt-geek`,persona:`Kickstarter 极客评测人`,roleTag:`硬件规格核查`,riskLevel:`high`,misreading:`检测到「${r.excerpt}」与 Step 1 规格书或合规口径冲突：${r.reason}`,targetField:o,excerpt:x(t,o),suggestedFix:r.replacementValue,zhihuTopic:`${e.name} 参数核验与海外硬件众筹避坑`}:{id:`offline-rt-geek`,persona:`Kickstarter 极客评测人`,roleTag:`硬件规格核查`,riskLevel:`low`,misreading:a?`核心参数已对齐 Step 1 事实，但北美买家习惯同时看到英制换算（ft / oz / °F），建议补齐双单位减少理解成本。`:`核心规格与 Step 1 已确认事实一致，未见虚标参数；可保持精炼的工程化表达并突出测试边界。`,targetField:`bullet:0`,excerpt:t.bullets[0]||``,suggestedFix:t.bullets[0]||``,zhihuTopic:`${e.name} 海外规格表述与单位习惯`},c=i?{id:`offline-rt-law`,persona:`${j[e.market].short} 广告法审核员`,roleTag:`合规与免责把关`,riskLevel:n.length?`high`:`low`,misreading:n.length?`当前成稿仍有 ${n.length} 项风控告警，建议先通过实时守门「一键换回」清零后再投放。`:`已包含明确免责脚注且实时风控守门 0 告警，符合目标市场基础合规基线。`,targetField:`disclaimer`,excerpt:t.disclaimer||``,suggestedFix:t.disclaimer||``,zhihuTopic:`${j[e.market].short} 广告合规红线与实操案例`}:{id:`offline-rt-law`,persona:`${j[e.market].short} 广告法审核员`,roleTag:`合规与免责把关`,riskLevel:`medium`,misreading:`当前缺少底部免责与使用条件脚注（Disclaimer），投放前建议补齐测试条件与当地法规边界说明。`,targetField:`disclaimer`,excerpt:t.disclaimer||`（空）`,suggestedFix:`Specifications based on controlled lab testing; actual performance varies by usage conditions. See product documentation for details.`,zhihuTopic:`${j[e.market].short} 出海广告免责声明怎么写`},l={id:`offline-rt-consumer`,persona:`目标市场原生消费者`,roleTag:`转化与语感体验`,riskLevel:t.headline.length>72?`medium`:`low`,misreading:t.headline.length>72?`主标题偏长，在信息流海报首屏容易折行过多，建议压缩到 8–10 个英文单词以内。`:`主标题与行动按钮语气克制自然，贴近当地消费电子品牌语感，适合直接用于海外社媒与落地页测试。`,targetField:`cta`,excerpt:t.cta||``,suggestedFix:t.cta||`Explore product details`,zhihuTopic:`中国科技品牌出海 ${j[e.market].short} 文案转化复盘`};return{overallScore:Math.max(52,Math.min(94,89-n.length*14-(i?0:7)-(a?4:0))),summary:n.length?`三角色预检完成：检出 ${n.length} 处风控/口径告警，建议先采纳改写后再导出投放。`:`三角色预检完成：参数与合规基线整体稳健。`,reviews:[s,c,l]}}async function Vn(t,n){let r=z.get(t);if(r.id!==t||r.scenario!==`product`)return;let a=A(r.insights);if(!a.length){n(`请先在 01 资料与设定中提取或添加术语`);return}if(i()){let e=a.filter(e=>e.enabled),i=e.slice(0,4).map(e=>`「${e.term}」→ ${e.localized}`).join(`；`);r.zhihuConsensusSummary=r.zhihuConsensusSummary?.trim()||`知乎语境共识（${j[r.market].label}）：已校准 ${e.length} 条转译规则${i?`（${i}）`:``}，避免中式直译引发海外误解与合规风险。`,r.insights=a.map(e=>({...e,zhihuCite:e.zhihuCite||`知乎站内语境线索`,zhihuUrl:e.zhihuUrl||R(`${e.term} 出海 英文`),sourceMode:e.sourceMode??`seed`})),z.save(t),Ln(t)&&U.ajax(`get`,`/hx/workbench/${encodeURIComponent(t)}/insights`,{target:`#main-view`,swap:`innerHTML`}),n(`已基于知乎语境规则完成校准`);return}let o=`知乎社区共识深析失败，已保留当前规则`;await H(`正在结合知乎讨论提炼跨文化共识…`,[`检索知乎相关工程与出海讨论`,`提炼目标市场语境共识`,`校准每条术语的本地化表达`],async()=>{try{let n=await b({projectId:r.id,productName:r.name,market:r.market,terms:a.slice(0,12).map(e=>({id:e.id,term:e.term,literal:e.literal,localized:e.localized,reason:e.reason}))});if(n.ok&&Array.isArray(n.items)){r.zhihuConsensusSummary=n.consensusSummary||r.zhihuConsensusSummary;let i=new Map(n.items.map(e=>[e.id,e]));r.insights=a.map(t=>{let n=i.get(t.id);return n?{...t,localized:n.localized||t.localized,reason:n.reason||t.reason,zhihuCite:n.zhihuCite||t.zhihuCite,zhihuUrl:n.zhihuUrl||t.zhihuUrl,sourceMode:n.sourceMode||t.sourceMode,zhihuTitle:e(n.zhihuTitle)||t.zhihuTitle,zhihuExcerpt:e(n.zhihuExcerpt)||t.zhihuExcerpt}:t}),z.save(t),o=n.mode===`live`?`已完成知乎语境深析并更新转译口径`:n.mode===`cache`?`已命中知乎语境共识缓存并更新口径`:`已刷新知乎社区检索线索`}else n.detail&&(o=n.detail)}catch(e){o=e instanceof Error&&e.message?`知乎语境深析失败：${e.message}`:o}}),Ln(t)&&U.ajax(`get`,`/hx/workbench/${encodeURIComponent(t)}/insights`,{target:`#main-view`,swap:`innerHTML`}),n(o)}async function Hn(e,t){let n=z.get(e);if(n.id!==e||n.scenario!==`product`||!n.productCopy)return;if(i()){let r=Bn(n);n.redteamReport={mode:`offline`,...r},z.save(e),Rn(e)&&U.ajax(`get`,`/hx/workbench/${encodeURIComponent(e)}/content`,{target:`#main-view`,swap:`innerHTML`}),t(`三角色压力测试完成 · 可信度 ${r.overallScore}/100`);return}let r=n.facts.filter(e=>e.kind!==`unverified_claim`&&e.value).map(e=>`${e.label}: ${F(e)}`).slice(0,20),a=`海外受众压力测试未完成`;await H(`正在启动海外受众 Red-Team 压力测试…`,[`召集 Kickstarter 极客 / 当地广告法审核员 / 原生消费者`,`比对已核验工程事实与英文成稿`,`定位隐性误解并生成合规改写建议`],async()=>{try{let t=await se({projectId:n.id,productName:n.name,market:n.market,tone:n.tone,copy:n.productCopy,facts:r});t.ok&&Array.isArray(t.reviews)&&t.reviews.length?(n.redteamReport={mode:t.mode||`live`,overallScore:t.overallScore??84,summary:t.summary||`已完成三角色海外受众挑刺评审。`,reviews:t.reviews},z.save(e),a=t.mode===`heuristic`?`已完成规则预检（后端配置模型 Key 后启用三角色深度挑刺）`:`海外受众压力测试完成 · 综合可信度 ${n.redteamReport.overallScore}/100`):t.detail&&(a=t.detail)}catch(e){a=e instanceof Error&&e.message?`海外受众压力测试失败：${e.message}`:a}}),Rn(e)&&U.ajax(`get`,`/hx/workbench/${encodeURIComponent(e)}/content`,{target:`#main-view`,swap:`innerHTML`}),t(a)}function Un(e,t,n){let r=z.get(e);if(r.id!==e||!r.productCopy||!r.redteamReport)return;let i=r.redteamReport.reviews.find(e=>e.id===t);if(!i||!i.suggestedFix.trim())return;let o=a(r.productCopy,{[i.targetField]:i.suggestedFix.trim()}),s=I({...r,productCopy:o}).find(e=>e.fieldKey===i.targetField);s?(z.recordProductGuard(r,[{field:i.targetField,excerpt:s.excerpt}]),n(`实时守门拦截了该候选建议（含高风险词或参数不一致）`),Rn(e)&&U.ajax(`get`,`/hx/workbench/${encodeURIComponent(e)}/content`,{target:`#main-view`,swap:`innerHTML`})):(z.updateProductCopy(e,{...o,aiPosterText:void 0}),i.applied=!0,z.save(e),Rn(e)&&U.ajax(`get`,`/hx/workbench/${encodeURIComponent(e)}/content`,{target:`#main-view`,swap:`innerHTML`}),n(`已采纳「${i.persona}」的改写建议并实时刷新海报`))}function Wn(e,t,n){let r=z.get(e);if(r.id!==e||!r.redteamReport)return;let i=r.redteamReport.reviews.find(e=>e.id===t);if(!i?.zhihuTopic)return;let a=new Set(r.zhihuFeedbackTopics??[]);a.add(`${i.persona} 指出：${i.misreading}（话题：${i.zhihuTopic}）`),r.zhihuFeedbackTopics=Array.from(a),z.save(e),n(`已将该海外误解点加入「回流知乎复盘素材」`)}async function Gn(e,t){let n=z.get(e);if(n.id!==e||n.scenario!==`product`)return;let r=L(n),a=n.facts.filter(e=>e.kind===`conflict`&&e.selectedOption).map(e=>`${e.label}：拍板为「${F(e)}」（来源：${e.source}）`).slice(0,12),o=A(n.insights).filter(e=>e.enabled).map(e=>`「${e.term}」直译 "${e.literal}" → 改写 "${e.localized}"（${e.reason}）`).slice(0,12),s=[...r.adLaw,...r.cultural].flatMap(e=>{let t=De(e);return t?[`${e.title}：采用「${t.label}」${t.preview?`（${t.preview}）`:``}`]:[]}).slice(0,12),c=[...n.zhihuFeedbackTopics??[],...(n.redteamReport?.reviews??[]).map(e=>`${e.persona}：${e.misreading}`)].slice(0,12);if(i()){let r=j[n.market].label;n.zhihuFeedback={mode:`offline`,questions:[{title:`${n.name} 出海 ${r} 硬件宣传如何避免参数夸大与合规红线？`,url:R(`${n.name} 出海 合规 英文 文案`),source:`offline_seed`},{title:`中国硬件品牌出海 ${r}，中文卖点直译踩过哪些坑？`,url:R(`硬件出海 ${j[n.market].short} 英文文案 避坑`),source:`offline_seed`},{title:`${j[n.market].lawFramework} 下，产品广告和免责脚注怎么写更稳妥？`,url:R(`${j[n.market].short} 广告法 合规 免责声明`),source:`offline_seed`}],draft:[`# 实战复盘｜${n.name} 出海 ${r} 文案核验与合规避坑记录`,``,`本次面向 **${r}**（投放渠道：${n.channel}）整理海外广告与海报文案，全程对照官方原始资料核对每一条参数与法规边界。`,``,`## 一、先拍板事实冲突，拒绝把未证实参数写进海外文案`,...a.length?a.map(e=>`- ${e}`):[`- 本次核对所有规格均已对齐官方原始资料，无未决冲突。`],``,`## 二、用知乎出海语境替代中式直译`,...o.length?o.map(e=>`- ${e}`):[`- 保持平实、可核验的英文工程表达，避免中式营销黑话直译。`],``,`## 三、拦下当地广告法与文化红线`,...s.length?s.map(e=>`- ${e}`):[`- 已通过目标市场基础广告法与五维礼节排查。`],...c.length?[``,`## 四、海外受众压力测试反馈`,...c.map(e=>`- ${e}`)]:[],``,`> 提示：公开发布前请自行确认企业敏感信息脱敏与授权。`].join(`
`)},z.save(e),zn(e)&&U.ajax(`get`,`/hx/modal/export/${encodeURIComponent(e)}?tab=knowledge`,{target:`#modal-root`,swap:`innerHTML`}),t(`已生成知乎实战复盘草稿`);return}let u=`生成知乎复盘失败`;await H(`正在匹配知乎相关热议问题并生成实战复盘…`,[`检索知乎最匹配出海讨论问题`,`汇总本次事实拍板与海外受众挑刺记录`,`生成可直接发布的知乎高赞体复盘草稿`],async()=>{try{let t=await l({projectId:n.id,productName:n.name,market:n.market,decisions:a,insights:o,complianceFixes:s,redteamFindings:c});t.ok&&t.draft?(n.zhihuFeedback={mode:t.mode||`live`,questions:t.questions||[],draft:t.draft},z.save(e),u=t.mode===`live`?`已匹配知乎相关问题并生成 AI 深度复盘草稿`:`已生成知乎实战复盘草稿并匹配知乎讨论入口`):t.detail&&(u=t.detail)}catch(e){u=e instanceof Error&&e.message?`生成知乎复盘失败：${e.message}`:u}}),zn(e)&&U.ajax(`get`,`/hx/modal/export/${encodeURIComponent(e)}?tab=knowledge`,{target:`#modal-root`,swap:`innerHTML`}),t(u)}var Kn={portrait:`4:5 竖版`,square:`1:1 方形`,landscape:`16:9 横版`,story:`9:16 竖屏`};function qn(e){let t=document.getElementById(`ai-poster-panel`),n=z.get(e);if(!t||n.scenario!==`product`||!n.productCopy)return;let r=e=>t.querySelector(`[name="${e}"]`)?.value.trim()??``,i={name:r(`ai-name`),headline:r(`ai-headline`),badges:[r(`ai-badge-0`),r(`ai-badge-1`),r(`ai-badge-2`)].filter(Boolean),cta:r(`ai-cta`)};z.updateProductCopy(e,{aiPosterText:i})}async function Jn(e,t,n,r){let a=z.get(e);if(a.scenario!==`product`)return;document.getElementById(`ai-poster-panel`)&&qn(e);let o=a.productCopy??V(a,{preserveUserEdits:!0}),s=o.aiPosterText??p(o);if(!s.name.trim()){r(`请先填写海报上的产品名`);return}let c=o.aiPosterTemplate??`spotlight`,l=ee.find(([e])=>e===c)?.[1]??c,u=o.posterRatio,d=i(),f=m();if(d||!f.arkPosterConfigured){let[i,a]=_(u),f=[s.name,s.headline,...s.badges.slice(0,3),s.cta].filter(Boolean),p=z.get(e);p.productCopy||=o,z.updateProductCopy(e,{aiPosterText:s,aiPosters:{...p.productCopy.aiPosters,[u]:{assetUrl:`local-concept:${c}:${u}`,template:c,model:d?`local-concept-offline`:`local-concept-nokey`,size:`${i}x${a}`,texts:f,createdAt:new Date().toISOString()}},posterSource:`ai`}),U.ajax(`get`,`/hx/workbench/${encodeURIComponent(e)}/${t}?tab=${n}`,{target:`#main-view`,swap:`innerHTML`}),r(d?`已即时生成「${l}」${Kn[u]}概念海报`:`未配火山生图 Key · 本地高精模式已即时生成「${l}」${Kn[u]}概念海报`);return}let h=Ee(o,a),g=o.aiPosters?.[u]?.template===c,v=ie(o,a),y=v===`recorder`?`generic`:v,b=v===`recorder`?`Ultra-thin credit-card-sized metallic AI voice recorder card (3.8 mm thin, magnetic snap-on), executive minimalist desk aesthetic.`:``,x=`AI 海报生成失败，请稍后重试`,S=!1;await H(`正在生成「${l}」商业海报…`,[h?`读取产品参考图与已核验文案`:`读取已核验文案（未找到产品图，将按描述生成）`,`调用火山引擎 Seedream 渲染主视觉与排版`,`保存高清海报并更新预览`],async()=>{try{let t=await fetch(`/api/product/ai-poster`,{method:`POST`,headers:{"Content-Type":`application/json`},signal:AbortSignal.timeout(18e4),body:JSON.stringify({projectId:a.id,template:c,ratio:u,subject:y,notes:b,productName:s.name,headline:s.headline,badges:s.badges.slice(0,3),cta:s.cta,disclaimer:o.disclaimer??``,referenceImages:h?[h]:[],regenerate:g})}),n=await t.json().catch(()=>({}));if(!t.ok||!n.ok||!n.assetUrl){let e=n.detail;x=typeof e==`string`?e:Array.isArray(e)?`海报文字有误（${String(e[0]?.loc?.at?.(-1)??`字段`)}），请修改后重试`:t.status===404?`后端未启动或版本过旧：请用 start.py 启动服务后重试`:`${x} (HTTP ${t.status})`;return}let r=z.get(e);r.productCopy||=o,z.updateProductCopy(e,{aiPosters:{...r.productCopy.aiPosters,[u]:{assetUrl:n.assetUrl,template:n.template??c,model:n.model??``,size:n.size??``,texts:n.texts??[],createdAt:new Date().toISOString()}},posterSource:`ai`}),S=!0,x=n.mode===`cache`?`已复用上次生成的「${l}」${Kn[u]}海报`:`「${l}」${Kn[u]}海报已生成，请核对图中文字`}catch(e){x=e instanceof DOMException&&e.name===`TimeoutError`?`云端生图请求超时（>180s），请稍后重试或改用概念海报引擎`:e instanceof Error&&e.message?`生图连接失败：${e.message}`:`无法连接后端服务，请确认已用 start.py 启动`}}),S&&U.ajax(`get`,`/hx/workbench/${encodeURIComponent(e)}/${t}?tab=${n}`,{target:`#main-view`,swap:`innerHTML`}),r(x)}export{Ge as A,wt as C,Xe as D,nt as E,Be as F,G as M,Re as N,Ye as O,Ue as P,Et as S,tt as T,X as _,Wn as a,Ut as b,In as c,kn as d,Nn as f,un as g,Cn as h,Gn as i,qe as j,Je as k,Fn as l,Dn as m,qn as n,Hn as o,Mn as p,Un as r,Vn as s,Jn as t,Pn as u,Xt as v,ct as w,Mt as x,Ft as y};