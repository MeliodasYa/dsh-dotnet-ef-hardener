/**
 * dsh-dotnet-ef-hardener — Browser UI (Apple HIG .NET / EF Hardener Workbench, zero external deps).
 */
window.__ModuleLoader__.load({
  id: "dsh-dotnet-ef-hardener",
  factory: (require) => {
    const React = require("react");
    const { useState, useEffect, useCallback } = React;
    const h = React.createElement;

    const PANEL_ID = "dsh-dotnet-ef-hardener-panel";
    const SIDE_ID = "dsh-dotnet-ef-hardener-side";
    const API_BASE = "/dsh-dotnet-ef-hardener/api";
    const STYLE_ID = "dsh-dotnet-ef-hardener-style";

    const I18N = {
      "en": {
        "filesScanned": "Files",
        "critical": "Critical",
        "liveAlerts": "Live Alerts",
        "scanning": "Auditing...",
        "title": ".NET / EF Hardener",
        "subtitle": "FromSqlRaw SQLi · BinaryFormatter RCE · TLS Bypass · CORS *+Creds · [AllowAnonymous]",
        "auditTab": ".NET Risks",
        "guardTab": "Program.cs Gen",
        "hits": ".NET Risks",
        "scanBtn": "Audit C# / .NET",
        "genBtn": "Generate Hardened Setup",
        "noScan": "Click Audit C# / .NET to catch FromSqlRaw SQLi, BinaryFormatter RCE, and TLS skips.",
        "cleanMsg": "ASP.NET Core uses FromSqlInterpolated, System.Text.Json, strict TLS, and pinned CORS."
      },
      "zh": {
        "filesScanned": "已扫文件",
        "critical": "高危",
        "liveAlerts": "写入告警",
        "scanning": "正在审计...",
        "title": ".NET / EF Hardener 安全加固",
        "subtitle": "FromSqlRaw 注入 · BinaryFormatter RCE · 跳过 TLS · 通配凭据跨域 · 匿名写接口",
        "auditTab": ".NET 隐患",
        "guardTab": "安全启动代码生成",
        "hits": ".NET 风险",
        "scanBtn": "审计 C# / .NET",
        "genBtn": "生成加固 Program.cs",
        "noScan": "点击「审计 C# / .NET」，清除 BinaryFormatter 反序列化与 TLS 回调恒真漏洞。",
        "cleanMsg": "参数化 EF 查询、System.Text.Json、严格证书验证与白名单 CORS 均已就绪！"
      }
    };

    const CSS = `
.dn-root { --dn-bg:#f5f5f7; --dn-surface:#ffffff; --dn-glass:rgba(255,255,255,0.78); --dn-fill:rgba(118,118,128,0.12); --dn-border:rgba(60,60,67,0.12); --dn-text:#1d1d1f; --dn-text-2:rgba(29,29,31,0.68); --dn-blue:#0071e3; --dn-green:#248a3d; --dn-red:#d70015; --dn-red-tint:rgba(255,59,48,0.14); --dn-font:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC",sans-serif; --dn-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace; font-family:var(--dn-font); color:var(--dn-text); background:var(--dn-bg); height:100%; display:flex; flex-direction:column; overflow:hidden; -webkit-font-smoothing:antialiased; }
html.dark .dn-root,[data-theme="dark"] .dn-root,[data-color-mode="dark"] .dn-root { --dn-bg:#000000; --dn-surface:#1c1c1e; --dn-glass:rgba(28,28,30,0.78); --dn-fill:rgba(118,118,128,0.24); --dn-border:rgba(255,255,255,0.12); --dn-text:#f5f5f7; --dn-text-2:rgba(245,245,247,0.70); --dn-blue:#0a84ff; --dn-green:#30d158; --dn-red:#ff453a; --dn-red-tint:rgba(255,69,58,0.18); }
@media (prefers-color-scheme:dark) { .dn-root { --dn-bg:#000000; --dn-surface:#1c1c1e; --dn-glass:rgba(28,28,30,0.78); --dn-fill:rgba(118,118,128,0.24); --dn-border:rgba(255,255,255,0.12); --dn-text:#f5f5f7; --dn-text-2:rgba(245,245,247,0.70); --dn-blue:#0a84ff; --dn-green:#30d158; --dn-red:#ff453a; --dn-red-tint:rgba(255,69,58,0.18); } }
.dn-num { font-variant-numeric:tabular-nums; }
.dn-bar { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px 16px; background:var(--dn-glass); backdrop-filter:blur(20px) saturate(180%); border-bottom:1px solid var(--dn-border); flex-wrap:wrap; }
.dn-seg { display:inline-flex; padding:2px; gap:2px; background:var(--dn-fill); border-radius:10px; }
.dn-seg button { border:0; background:transparent; color:var(--dn-text-2); font-size:12px; font-weight:500; padding:4px 10px; border-radius:8px; cursor:pointer; }
.dn-seg button[aria-selected="true"] { background:var(--dn-surface); color:var(--dn-text); box-shadow:0 1px 3px rgba(0,0,0,0.12); }
.dn-btn { border:0; border-radius:9999px; font-size:12px; font-weight:500; padding:6px 13px; cursor:pointer; background:var(--dn-fill); color:var(--dn-text); }
.dn-btn-primary { background:var(--dn-blue); color:#fff; }
.dn-body { flex:1; overflow-y:auto; padding:14px 16px; display:flex; flex-direction:column; gap:12px; }
.dn-bento { display:grid; grid-template-columns:repeat(auto-fit,minmax(135px,1fr)); gap:10px; }
.dn-card { background:var(--dn-surface); border:1px solid var(--dn-border); border-radius:14px; padding:13px 15px; }
.dn-kpi-label { font-size:11px; color:var(--dn-text-2); font-weight:500; }
.dn-kpi-val { font-size:21px; font-weight:600; letter-spacing:-0.025em; margin-top:3px; }
.dn-pill { display:inline-flex; align-items:center; gap:6px; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:600; border:1px solid var(--dn-border); background:var(--dn-fill); cursor:pointer; }
.dn-badge { display:inline-flex; align-items:center; padding:2px 8px; border-radius:9999px; font-size:11px; font-weight:600; }
.dn-area { width:100%; min-height:110px; box-sizing:border-box; background:var(--dn-fill); border:1px solid transparent; border-radius:10px; padding:9px 11px; color:var(--dn-text); font-family:var(--dn-mono); font-size:12px; outline:none; resize:vertical; }
`;

    function ensureStyle() { if (typeof document !== "undefined" && !document.getElementById(STYLE_ID)) { const el = document.createElement("style"); el.id = STYLE_ID; el.textContent = CSS; document.head.appendChild(el); } }
    function GlyphIcon({ size = 18 }) {
      return h("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" },
        h("path", { d: "M4 15L8 15M11 15L11 7L17 15L17 7M19 15L20 15" })
      );
    }
    async function apiFetch(route, opts = {}) { const res = await fetch(`${API_BASE}${route}`, { headers: { "Content-Type": "application/json", ...(opts.headers || {}) }, ...opts }); return res.json(); }
    class ErrorBoundary extends React.Component {
      constructor(props) { super(props); this.state = { error: null }; }
      static getDerivedStateFromError(error) { return { error }; }
      render() { return this.state.error ? h("div", { className: "dn-root", style: { padding: 16 } }, String(this.state.error.message || this.state.error)) : this.props.children; }
    }

    function MainPanel({ defaultLang = "zh" }) {
      const [lang, setLang] = useState(defaultLang);
      const t = I18N[lang] || I18N.en;
      const [tab, setTab] = useState("audit");
      const [state, setState] = useState(null);
      const [scan, setScan] = useState(null);
      const [ifaceIn, setIfaceIn] = useState("origin=https://app.example.com maxBodyMb=5");
      const [gRes, setGRes] = useState(null);
      const [busy, setBusy] = useState(false);

      useEffect(() => { ensureStyle(); }, []);
      const refresh = useCallback(async () => { try { const r = await apiFetch("/state"); if (r?.ok) { setState(r); if (r.lastScan) setScan(r.lastScan); } } catch {} }, []);
      useEffect(() => { refresh(); }, [refresh]);

      async function runScan() { setBusy(true); try { const r = await apiFetch("/scan", { method: "POST", body: JSON.stringify({}) }); if (r?.ok) setScan(r); } finally { setBusy(false); } }
      async function genGuard() { setBusy(true); try { setGRes(await apiFetch("/generate", { method: "POST", body: JSON.stringify({ input: ifaceIn }) })); } finally { setBusy(false); } }

      return h("div", { className: "dn-root" },
        h("div", { className: "dn-bar" },
          h("div", { style: { display: "flex", alignItems: "center", gap: 10 } }, h(GlyphIcon, { size: 19 }),
            h("div", null, h("div", { style: { fontSize: 14, fontWeight: 600, letterSpacing: "-0.02em" } }, t.title), h("div", { style: { fontSize: 11, color: "var(--dn-text-2)" } }, t.subtitle))
          ),
          h("div", { style: { display: "flex", alignItems: "center", gap: 8 } },
            h("div", { className: "dn-seg" },
              h("button", { "aria-selected": tab === "audit", onClick: () => setTab("audit") }, t.auditTab),
              h("button", { "aria-selected": tab === "guard", onClick: () => setTab("guard") }, t.guardTab)
            ),
            h("button", { className: "dn-btn", onClick: () => setLang(lang === "zh" ? "en" : "zh") }, lang === "zh" ? "EN" : "中文"),
            h("button", { className: "dn-btn dn-btn-primary", disabled: busy, onClick: runScan }, busy ? t.scanning : t.scanBtn)
          )
        ),
        h("div", { className: "dn-body" },
          h("div", { className: "dn-bento dn-num" },
            h("div", { className: "dn-card" }, h("div", { className: "dn-kpi-label" }, t.filesScanned), h("div", { className: "dn-kpi-val" }, scan?.filesScanned ?? 0)),
            h("div", { className: "dn-card" }, h("div", { className: "dn-kpi-label" }, t.hits), h("div", { className: "dn-kpi-val", style: { color: (scan?.totalFindings || 0) > 0 ? "var(--dn-red)" : "var(--dn-green)" } }, scan?.totalFindings ?? 0)),
            h("div", { className: "dn-card" }, h("div", { className: "dn-kpi-label" }, t.critical), h("div", { className: "dn-kpi-val", style: { color: (scan?.criticalCount || 0) > 0 ? "var(--dn-red)" : "var(--dn-text)" } }, scan?.criticalCount ?? 0)),
            h("div", { className: "dn-card" }, h("div", { className: "dn-kpi-label" }, t.liveAlerts), h("div", { className: "dn-kpi-val" }, state?.liveAlerts?.length ?? 0))
          ),
          tab === "audit" && (!scan ? h("div", { className: "dn-card", style: { color: "var(--dn-text-2)", fontSize: 13 } }, t.noScan)
            : scan.totalFindings === 0 ? h("div", { className: "dn-card", style: { color: "var(--dn-green)", fontSize: 13, fontWeight: 500 } }, t.cleanMsg)
            : h("div", { style: { display: "flex", flexDirection: "column", gap: 8 } },
                ...scan.findings.slice(0, 60).map((f, idx) => h("div", { key: idx, className: "dn-card" },
                  h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    h("span", { style: { fontFamily: "var(--dn-mono)", fontWeight: 600, fontSize: 12.5 } }, `${f.file}:${f.line}:${f.column}`),
                    h("span", { className: "dn-badge", style: { background: "var(--dn-red-tint)", color: "var(--dn-red)" } }, `${f.severity} · ${f.ruleId}`)
                  ),
                  h("div", { style: { fontSize: 12, color: "var(--dn-text-2)", marginTop: 4 } }, f.message),
                  h("div", { style: { fontSize: 11.5, color: "var(--dn-green)", marginTop: 4 } }, f.fixHint)
                )))),
          tab === "guard" && h("div", { className: "dn-card", style: { display: "flex", flexDirection: "column", gap: 10 } },
            h("textarea", { className: "dn-area", value: ifaceIn, onChange: (e) => setIfaceIn(e.target.value) }),
            h("div", null, h("button", { className: "dn-btn dn-btn-primary", disabled: busy, onClick: genGuard }, t.genBtn)),
            gRes && h("pre", { style: { fontFamily: "var(--dn-mono)", fontSize: 11.5, background: "var(--dn-fill)", padding: "8px 10px", borderRadius: 10, margin: 0, overflowX: "auto" } }, gRes.code || JSON.stringify(gRes, null, 2))
          )
        )
      );
    }

    function HeaderPill({ onClick }) {
      const [scan, setScan] = useState(null);
      useEffect(() => { ensureStyle(); let a = true; const l = async () => { try { const r = await apiFetch("/state"); if (a && r?.ok) setScan(r.lastScan); } catch {} }; l(); const t = setInterval(l, 15000); return () => { a = false; clearInterval(t); }; }, []);
      const c = scan?.totalFindings ?? 0;
      return h("button", { className: "dn-pill dn-num", onClick, title: "Open .NET / EF Hardener" },
        h("span", { style: { width: 7, height: 7, borderRadius: "50%", background: !scan ? "#8e8e93" : c > 0 ? "#ff3b30" : "#34c759", display: "inline-block" } }),
        h("span", null, scan ? `NET · ${c} risks` : "NET · Ready")
      );
    }

    function apply(ctx) {
      const lang = String(ctx?.locale?.current || (typeof navigator !== "undefined" ? navigator.language : "zh")).toLowerCase().startsWith("zh") ? "zh" : "en";
      const wrap = () => () => h(ErrorBoundary, null, h(MainPanel, { defaultLang: lang }));
      try {
        ctx.slots?.inject?.("main", function* () { yield ctx.slots.register({ name: "main", key: PANEL_ID }, wrap()); });
        ctx.slots?.inject?.("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: PANEL_ID, order: 237, label: () => ".NET / EF Hardener" }, () => h(GlyphIcon, { size: 18 })));
      } catch {}
      try {
        ctx.effect?.(() => ctx.sidebarRightTabs?.register?.({
          id: SIDE_ID, kind: SIDE_ID, priority: "extension", title: () => ".NET / EF Hardener",
          guide: [{ id: "dnguide", order: 227, title: () => ".NET / EF Hardener", description: () => "C# ASP.NET Core & Entity Framework Core Security Auditor" }],
        }), "dsh-dotnet-ef-hardener: side tab");
        ctx.slots?.inject?.("sidebar.right.pane.tab", () => ctx.slots.register({ name: "sidebar.right.pane.tab", key: SIDE_ID }, wrap()));
        ctx.slots?.inject?.("conversation.session.header.utilities", () => ctx.slots.register({ name: "conversation.session.header.utilities", id: "dsh-dotnet-ef-hardener-hdr", order: 209 }, () =>
          h(HeaderPill, { onClick: () => ctx.sidebarRight?.open?.({ kind: SIDE_ID }) || ctx.layout?.openPanel?.(PANEL_ID) })
        ));
      } catch {}
    }

    return { apply, inject: ["slots", "locale", "sidebarRightTabs", "sidebarRight", "layout"] };
  },
});
