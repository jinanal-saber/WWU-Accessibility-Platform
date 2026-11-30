// Accessibility settings: (1) accessible text, (2) keyboard shortcuts. Both default OFF and are
// remembered per browser. Single-key shortcuts only work while the switch is on, so they never
// get in the way of screen readers or voice control (WCAG 2.1.4).
(function () {
    const KEYS = { text: "wwuAccessibleText", keys: "wwuKeyShortcuts" };
    const get = k => { try { return localStorage.getItem(k) === "1"; } catch (e) { return false; } };
    const set = (k, v) => { try { localStorage.setItem(k, v ? "1" : "0"); } catch (e) {} };
    let textOn = get(KEYS.text), keysOn = get(KEYS.keys);

    const css = `
    html.a11y-text body :where(p,li,label,td,th,input,select,textarea,button,summary,a,span,div):not(.gm-style *):not(#a11y-panel *) { font-size: max(16px, 1em); }
    html.a11y-text body { line-height: 1.6; letter-spacing: 0.02em; word-spacing: 0.08em; }
    html.a11y-text body :where(p,li,td,label):not(.gm-style *) { line-height: 1.6; }
    html.a11y-text a:not(.gm-style a) { text-decoration: underline; text-underline-offset: 3px; }
    html.a11y-text :focus-visible { outline: 3px solid #FFC61E !important; outline-offset: 2px; box-shadow: 0 0 0 5px #003F87 !important; }
    html.a11y-keys :focus-visible { outline: 3px solid #FFC61E !important; outline-offset: 2px; }
    #a11y-btn { position: fixed; left: 14px; bottom: 14px; z-index: 99999; display: flex; align-items: center; gap: 8px; padding: 10px 14px; border-radius: 999px; border: 2px solid #FFC61E; background: #003F87; color: #fff; font: 600 14px/1 system-ui, sans-serif; cursor: pointer; box-shadow: 0 2px 8px rgba(0,0,0,.3); }
    #a11y-panel { position: fixed; left: 14px; bottom: 64px; z-index: 99999; width: min(340px, calc(100vw - 28px)); max-height: calc(100vh - 90px); overflow: auto; background: #fff; color: #0f172a; border: 2px solid #003F87; border-radius: 12px; padding: 16px; font: 15px/1.5 system-ui, sans-serif; box-shadow: 0 8px 24px rgba(0,0,0,.3); }
    #a11y-panel[hidden] { display: none; }
    #a11y-panel h2 { margin: 0 0 10px; font-size: 17px; }
    #a11y-panel .row { display: flex; align-items: flex-start; gap: 10px; margin: 10px 0; }
    #a11y-panel .row input { width: 22px; height: 22px; margin-top: 2px; flex: none; }
    #a11y-panel small { display: block; color: #475569; }
    #a11y-panel table { border-collapse: collapse; margin-top: 8px; width: 100%; }
    #a11y-panel td { padding: 3px 6px 3px 0; vertical-align: top; }
    #a11y-panel kbd { background: #e2e8f0; border: 1px solid #94a3b8; border-radius: 4px; padding: 1px 6px; font: 600 13px monospace; }
    #a11y-panel .close { margin-top: 10px; padding: 8px 14px; border: 0; border-radius: 8px; background: #003F87; color: #fff; font-weight: 600; cursor: pointer; }
    @media (max-width: 700px) { #a11y-btn { bottom: 70px; } #a11y-panel { bottom: 120px; } }`;

    function apply() {
        document.documentElement.classList.toggle("a11y-text", textOn);
        document.documentElement.classList.toggle("a11y-keys", keysOn);
    }

    const SHORTCUTS = [
        ["?", "Show or hide this panel"], ["h", "Home"], ["m", "Map"], ["r", "Reports"], ["f", "Floor plans"],
        ["/", "Jump to search"], ["l", "Open or close the layers list (map)"], ["Esc", "Leave a search box, or close the panel or a popup"]
    ];
    const PAGES = { h: "index.html", m: "map.html", r: "reports.html", f: "floor-plans.html" };

    function build() {
        const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

        const btn = document.createElement("button");
        btn.id = "a11y-btn"; btn.type = "button";
        btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "a11y-panel");
        btn.textContent = "⚙ Settings";
        btn.setAttribute("aria-label", "Settings: accessible text and keyboard shortcuts");
        const panel = document.createElement("div");
        panel.id = "a11y-panel"; panel.hidden = true; panel.setAttribute("role", "dialog");
        panel.setAttribute("aria-label", "Settings");
        panel.innerHTML = `<h2>Settings</h2>
          <label class="row"><input type="checkbox" id="a11y-text-cb"><span><strong>Accessible text</strong>
            <small>Larger minimum text, more spacing, underlined links, stronger focus outline.</small></span></label>
          <label class="row"><input type="checkbox" id="a11y-keys-cb"><span><strong>Keyboard shortcuts</strong>
            <small>Single-key shortcuts. Off by default so they don't clash with assistive technology.</small></span></label>
          <div id="a11y-shortcuts"><table aria-label="Keyboard shortcuts">${SHORTCUTS.map(s => `<tr><td><kbd>${s[0]}</kbd></td><td>${s[1]}</td></tr>`).join("")}</table></div>
          <button type="button" class="close">Close</button>`;
        document.body.appendChild(btn); document.body.appendChild(panel);

        const tcb = panel.querySelector("#a11y-text-cb"), kcb = panel.querySelector("#a11y-keys-cb");
        tcb.checked = textOn; kcb.checked = keysOn;
        const sc = panel.querySelector("#a11y-shortcuts");
        const syncSc = () => { sc.style.opacity = keysOn ? "1" : "0.55"; };
        syncSc();
        tcb.addEventListener("change", () => { textOn = tcb.checked; set(KEYS.text, textOn); apply(); });
        kcb.addEventListener("change", () => { keysOn = kcb.checked; set(KEYS.keys, keysOn); apply(); syncSc(); });

        const open = show => { panel.hidden = !show; btn.setAttribute("aria-expanded", String(show)); if (show) tcb.focus(); else btn.focus(); };
        btn.addEventListener("click", () => open(panel.hidden));
        panel.querySelector(".close").addEventListener("click", () => open(false));

        document.addEventListener("keydown", e => {
            if (e.key === "Escape") {
                if (!panel.hidden) { open(false); return; }
                // Esc leaves a search box / field so the shortcut keys work again
                const el = document.activeElement;
                if (keysOn && el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT")) { el.blur(); return; }
                // close an open map popup (Google's own close button)
                const x = document.querySelector(".gm-ui-hover-effect"); if (x && keysOn) x.click();
                return;
            }
            if (!keysOn || e.ctrlKey || e.metaKey || e.altKey) return;
            const t = e.target, tag = t && t.tagName;
            if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable)) return;
            if (e.key === "?") { e.preventDefault(); open(panel.hidden); }
            else if (PAGES[e.key.toLowerCase()]) { location.href = PAGES[e.key.toLowerCase()]; }
            else if (e.key === "/") {
                const s = document.querySelector(".search-bar, #fp-search, input[type=search]");
                if (s) { e.preventDefault(); s.focus(); }
            } else if (e.key.toLowerCase() === "l") {
                const d = document.querySelector("details.accessibility-layers");
                if (d) { d.open = !d.open; const sm = d.querySelector("summary"); if (sm) sm.focus(); }
            }
        });
    }
    apply();
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();