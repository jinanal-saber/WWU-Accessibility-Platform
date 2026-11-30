// Text list view of every accessibility feature, grouped by building, for screen reader and
// keyboard users (and anyone who finds a map hard to use). Built from the same data as the map.
(function () {
    const TYPE_LABEL = {
        accessible_entrance: "Accessible entrances",
        elevator: "Elevators and lifts",
        accessible_restroom: "Accessible restrooms",
        gender_neutral_restroom: "Gender-neutral restrooms (not wheelchair accessible)",
        surveyed_door: "Door and restroom measurements",
        accessible_parking: "Accessible parking"
        // Route points are left out of the list: each is a single dot with no description.
    };
    const TYPE_ORDER = Object.keys(TYPE_LABEL);
    const MAX_M = 80; // features farther than this from any building go under "Outdoors"
    const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const dist = (a, b, c, d) => Math.hypot((a - c) * 111320, (b - d) * 111320 * Math.cos(a * Math.PI / 180));

    function allFeatures() {
        const a = (typeof ACCESSIBILITY_FEATURES !== "undefined") ? ACCESSIBILITY_FEATURES : [];
        const d = (typeof DOOR_SURVEY_FEATURES !== "undefined") ? DOOR_SURVEY_FEATURES : [];
        return a.concat(d);
    }

    function init() {
        const root = document.getElementById("lv-groups");
        if (!root) return;
        const buildings = LIST_VIEW_BUILDINGS;
        const names = Object.keys(buildings).sort((x, y) => x.localeCompare(y));
        const groups = {}; names.forEach(n => groups[n] = []); groups["Outdoors and other areas"] = [];

        allFeatures().forEach(f => {
            if (!TYPE_LABEL[f.type]) return;
            let best = null, bd = Infinity;
            names.forEach(n => { const c = buildings[n].center; const m = dist(f.lat, f.lng, c.lat, c.lng); if (m < bd) { bd = m; best = n; } });
            groups[bd <= MAX_M ? best : "Outdoors and other areas"].push(f);
        });

        // Building filter options
        const bSel = document.getElementById("lv-building");
        names.concat(["Outdoors and other areas"]).forEach(n => {
            if (groups[n].length || buildings[n]) { const o = document.createElement("option"); o.value = n; o.textContent = n; bSel.appendChild(o); }
        });
        const tSel = document.getElementById("lv-type");
        TYPE_ORDER.forEach(t => { const o = document.createElement("option"); o.value = t; o.textContent = TYPE_LABEL[t]; tSel.appendChild(o); });

        const fpOn = (typeof wwuBuildingCode === "function" && typeof wwuFloorPlanUrl === "function");
        const html = [];
        names.concat(["Outdoors and other areas"]).forEach((n, bi) => {
            const list = groups[n];
            const info = buildings[n];
            const ada = info && info.ada;
            const code = fpOn ? wwuBuildingCode(n) : null;
            let inner = "";
            if (ada) {
                inner += `<p class="lv-ada"><strong>Documented by WWU:</strong> Elevators: ${esc(ada.elevators)}. Automatic doors: ${esc(ada.autoDoors)}. Restrooms: ${esc(ada.restrooms)}. Ramps: ${esc(ada.ramps)}.</p>`;
            } else if (info) {
                inner += `<p class="lv-ada">No building-level accessibility summary has been documented yet.</p>`;
            }
            if (code) inner += `<p><a href="${esc(wwuFloorPlanUrl(code))}" target="_blank" rel="noopener noreferrer">Floor plan for ${esc(n)} (PDF, opens in a new tab)</a></p>`;
            TYPE_ORDER.forEach(t => {
                const items = list.filter(f => f.type === t).sort((x, y) => String(x.title).localeCompare(String(y.title)));
                if (!items.length) return;
                inner += `<section class="lv-type" data-type="${t}"><h4>${esc(TYPE_LABEL[t])} <span class="lv-count">(${items.length})</span></h4><ul>` +
                    items.map(f => {
                        const det = (f.details && f.details.length) ? `<ul class="lv-details">${f.details.map(d => `<li>${esc(d[0])}: ${esc(d[1])}</li>`).join("")}</ul>` : "";
                        const note = (t === "ada_route" || t === "functional_route") ? " One point along a route; the full path isn't shown here." : "";
                        return `<li class="lv-item" data-type="${t}"><span class="lv-title">${esc(f.title)}</span>` +
                            (f.description ? ` <span class="lv-desc">${esc(f.description)}</span>` : "") + esc(note) + det +
                            ` <a class="lv-maplink" href="map.html?lat=${f.lat}&amp;lng=${f.lng}&amp;z=19">Show on map<span class="lv-sr"> (${esc(f.title)})</span></a></li>`;
                    }).join("") + `</ul></section>`;
            });
            if (!list.length && !inner) return;
            html.push(`<details class="lv-building" data-building="${esc(n)}" id="lv-b${bi}"><summary><span class="lv-bname">${esc(n)}</span> <span class="lv-count">${list.length} feature${list.length === 1 ? "" : "s"}</span></summary><div class="lv-body">${inner || "<p>No mapped features near this building yet.</p>"}</div></details>`);
        });
        root.innerHTML = html.join("");

        // Construction notices
        const cz = document.getElementById("lv-construction");
        if (cz && typeof CONSTRUCTION_ZONES !== "undefined") {
            cz.innerHTML = CONSTRUCTION_ZONES.map(z => `<li><strong>${esc(z.title)}.</strong> ${esc(z.note)} <span class="lv-src">${esc(z.asOf)}</span></li>`).join("");
        }

        const search = document.getElementById("lv-search"), status = document.getElementById("lv-status"), empty = document.getElementById("lv-empty");
        function apply() {
            const q = search.value.trim().toLowerCase(), tv = tSel.value, bv = bSel.value;
            const filtering = !!(q || tv || bv);
            let shown = 0;
            root.querySelectorAll(".lv-building").forEach(b => {
                let any = 0;
                if (bv && b.dataset.building !== bv) { b.hidden = true; return; }
                b.querySelectorAll(".lv-item").forEach(li => {
                    const ok = (!tv || li.dataset.type === tv) && (!q || li.textContent.toLowerCase().includes(q) || b.dataset.building.toLowerCase().includes(q));
                    li.hidden = !ok; if (ok) any++;
                });
                b.querySelectorAll(".lv-type").forEach(s => { s.hidden = !s.querySelector(".lv-item:not([hidden])"); });
                b.hidden = !any && filtering;
                if (any) b.open = filtering;
                else if (!filtering) { b.open = false; }
                shown += any;
            });
            if (!filtering) { root.querySelectorAll(".lv-item").forEach(li => li.hidden = false); shown = root.querySelectorAll(".lv-item").length; }
            empty.hidden = shown !== 0;
            status.textContent = filtering ? `${shown} result${shown === 1 ? "" : "s"} found` : "";
        }
        [search, tSel, bSel].forEach(el => el.addEventListener("input", apply));
        tSel.addEventListener("change", apply); bSel.addEventListener("change", apply);
        document.getElementById("lv-clear").addEventListener("click", () => { search.value = ""; tSel.value = ""; bSel.value = ""; apply(); search.focus(); });
        apply();
    }
    document.addEventListener("DOMContentLoaded", init);
})();