// =====================================================================================
// Floor plans + library links.
//
// WWU's Facilities Development & Operations (FDO) publishes a floor plan PDF per building at
//   https://fdo.wwu.edu/files/floor-plans/<CODE>.pdf      (each PDF holds every floor)
// We LINK to WWU's own files instead of copying them, so students always see WWU's current
// version. WWU states the plans are provided "as is", and some are several years old.
//
// If one building's link doesn't open, delete that building from FLOOR_PLAN_BUILDINGS below.
// The page and the map popups update automatically.
// =====================================================================================

const FLOOR_PLAN_BASE_URL = "https://fdo.wwu.edu/files/floor-plans/";
const FLOOR_PLAN_INDEX_URL = "https://fdo.wwu.edu/campus-floor-plans";

// Western Libraries "Find a Space": much more detailed maps, photos and walking directions
// for the library (Wilson + Haggard) than the plain floor plan.
const LIBRARY_FIND_A_SPACE_URL = "https://findaspace.wwu.edu/hh-310";
const LIBRARY_FIND_A_SPACE_HOME = "https://findaspace.wwu.edu/";
const LIBRARY_BUILDING_CODES = ["WL", "HH"];

// Western Libraries' interactive virtual tour of the main library (Haggard + Wilson), and its
// audio and text versions of the same tour.
const LIBRARY_VIRTUAL_TOUR_URL = "https://library.wwu.edu/main-library-haggard-wilson";
const LIBRARY_ACCESSIBLE_TOURS_URL = "https://library.wwu.edu/western-libraries-accessible-tours";

// Building codes confirmed to have a PDF at the address above when this file was made.
// The rest follow the same pattern but were not individually checked.
const FLOOR_PLAN_CHECKED_CODES = ["CF", "CS", "PP", "FA", "CH", "EH", "WL", "ES", "HH", "HS"];

const FLOOR_PLAN_BUILDINGS = [
  { "name": "Academic Instructional Center", "code": "AI" },
  { "name": "Academic Instructional West", "code": "AW" },
  { "name": "Administrative Services Center", "code": "AC" },
  { "name": "Alma Clark Glass Hall", "code": "CG" },
  { "name": "Archives Building", "code": "AB" },
  { "name": "Arntzen Hall", "code": "AH" },
  { "name": "Art Annex", "code": "AA" },
  { "name": "Biology", "code": "BI" },
  { "name": "Bond Hall", "code": "BH" },
  { "name": "Buchanan Towers", "code": "BT" },
  { "name": "Campus Services", "code": "CS" },
  { "name": "Canada House", "code": "CA" },
  { "name": "Carver", "code": "CV" },
  { "name": "College Hall", "code": "CH" },
  { "name": "Commissary", "code": "CM" },
  { "name": "Communications Facility", "code": "CF" },
  { "name": "Edens Hall", "code": "EH" },
  { "name": "Environmental Studies", "code": "ES" },
  { "name": "Fairhaven Academic Building / Fairhaven College", "code": "FA" },
  { "name": "Fairhaven Complex", "code": "FX" },
  { "name": "Fine Arts", "code": "FI" },
  { "name": "Fraser Hall", "code": "FR" },
  { "name": "Haggard Hall", "code": "HH" },
  { "name": "Higginson Hall", "code": "HG" },
  { "name": "High Street Hall", "code": "HS" },
  { "name": "Humanities Building", "code": "HU" },
  { "name": "Mathes Hall", "code": "MA" },
  { "name": "Miller Hall", "code": "MH" },
  { "name": "Morse Hall / Chemistry Building", "code": "CB" },
  { "name": "Nash Hall", "code": "NA" },
  { "name": "Old Main", "code": "OM" },
  { "name": "Parks Hall", "code": "PH" },
  { "name": "Performing Arts Center", "code": "PA" },
  { "name": "Physical Plant", "code": "PP" },
  { "name": "Ridgeway Commons", "code": "RC" },
  { "name": "Ross Engineering Technology", "code": "ET" },
  { "name": "SMATE / Science Lecture", "code": "SL" },
  { "name": "Viking Commons", "code": "VC" },
  { "name": "Viking Union", "code": "VU" },
  { "name": "Wade King Recreation Center", "code": "SV" },
  { "name": "Wilson Library", "code": "WL" }
];

function wwuBuildingCode(buildingName) {
    const m = /\(([A-Z]{2})\)\s*$/.exec(String(buildingName || ""));
    return m ? m[1] : null;
}

function wwuFloorPlanUrl(code) {
    return FLOOR_PLAN_BASE_URL + encodeURIComponent(code) + ".pdf";
}

// The little "Floor plans" block shown at the bottom of a building's popup on the map
function wwuFloorPlanLinksHtml(buildingName) {
    const code = wwuBuildingCode(buildingName);
    if (!code || !FLOOR_PLAN_BUILDINGS.some(b => b.code === code)) return "";
    const link = (href, text) =>
        `<a href="${href}" target="_blank" rel="noopener noreferrer" style="color: #003F87; font-weight: 600;">${text}</a>`;
    const rows = [`<div style="margin-bottom: 4px;">\uD83D\uDCD0 ${link(wwuFloorPlanUrl(code), "Floor plans (PDF)")}</div>`];
    if (LIBRARY_BUILDING_CODES.includes(code)) {
        rows.push(`<div style="margin-bottom: 4px;">\uD83C\uDFA5 ${link(LIBRARY_VIRTUAL_TOUR_URL, "Library virtual tour")}</div>`);
        rows.push(`<div style="margin-bottom: 4px;">\uD83C\uDFA7 ${link(LIBRARY_ACCESSIBLE_TOURS_URL, "Audio &amp; text tours")}</div>`);
        rows.push(`<div style="margin-bottom: 4px;">\uD83D\uDCDA ${link(LIBRARY_FIND_A_SPACE_URL, "Detailed library maps &amp; directions")}</div>`);
    }
    return `<div style="margin-top: 10px; padding-top: 8px; border-top: 1px solid #e2e8f0; font-size: 12px;">
        ${rows.join("")}
        <div style="font-size: 11px; color: #64748b;">Plans come from WWU and may be out of date. Opens in a new tab.</div>
    </div>`;
}

// ---- Floor Plans page (floor-plans.html) ---------------------------------------------
// Does nothing on the map page, where there is no #fp-list element.
function initFloorPlansPage() {
    const list = document.getElementById("fp-list");
    if (!list) return;
    const search = document.getElementById("fp-search");
    const empty = document.getElementById("fp-empty");
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

    list.innerHTML = FLOOR_PLAN_BUILDINGS.map(b => `
        <li class="fp-item" data-name="${esc((b.name + " " + b.code).toLowerCase())}">
            <a class="fp-link" href="${wwuFloorPlanUrl(b.code)}" target="_blank" rel="noopener noreferrer">
                <span class="fp-name">${esc(b.name)}</span>
                <span class="fp-meta">${esc(b.code)} &middot; PDF, all floors <span class="sr-only">(opens in a new tab)</span></span>
            </a>
        </li>`).join("");

    function applyFilter() {
        const q = (search.value || "").trim().toLowerCase();
        let shown = 0;
        list.querySelectorAll(".fp-item").forEach(li => {
            const match = !q || li.getAttribute("data-name").includes(q);
            li.hidden = !match;
            if (match) shown++;
        });
        empty.hidden = shown !== 0;
    }
    search.addEventListener("input", applyFilter);
}
document.addEventListener("DOMContentLoaded", initFloorPlansPage);