// Construction zone shading for the WWU map.
// Outline traced from a campus map image (construction zone between the Wade King Student
// Recreation Center / track and Academic Instructional Center West). The position is
// APPROXIMATE (placed by matching building positions) - edit CONSTRUCTION_ZONES to adjust,
// or replace the points with ones read from the official map.
const CONSTRUCTION_ZONES = [
    {
        title: "Wilson Library accessibility improvements",
        note: "Work to add an accessible ramp to the main entrance on the north side of Wilson Library took place through the summer of 2026. The entrance is open, but the ramp will remain closed until guardrails are installed in December of 2026.",
        asOf: "Source: WWU campus map construction notice. Outline is approximate.",
        path: [
            { lat: 48.737976, lng: -122.485364 }, { lat: 48.737800, lng: -122.485132 },
            { lat: 48.737737, lng: -122.485296 }, { lat: 48.737865, lng: -122.485445 }
        ]
    },
    {
        title: "Construction zone",
        note: "Active construction between the Wade King Student Recreation Center / track and Academic Instructional Center West. Plan a different route around it, and check with the Disability Access Center if you need help finding an accessible path.",
        asOf: "Shown on the campus map used for this project; the area and dates may have changed.",
        path: [
            { lat: 48.732972, lng: -122.487068 }, { lat: 48.732799, lng: -122.486667 },
            { lat: 48.731559, lng: -122.487305 }, { lat: 48.731309, lng: -122.487526 },
            { lat: 48.731026, lng: -122.487767 }, { lat: 48.731052, lng: -122.488290 }
        ]
    }
];

function initConstructionZones(map, openExclusive) {
    const checkbox = document.getElementById("construction-layer-checkbox");
    const polygons = CONSTRUCTION_ZONES.map(zone => {
        const polygon = new google.maps.Polygon({
            paths: zone.path,
            strokeColor: "#1C2023", strokeOpacity: 0.95, strokeWeight: 3,
            fillColor: "#F59E0B", fillOpacity: 0.38,
            clickable: true, zIndex: 50, map
        });
        const info = new google.maps.InfoWindow({
            content: `<div style="font-family:sans-serif;padding:4px;max-width:260px;color:#0f172a;">
                <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.4px;color:#92400e;">Construction zone</div>
                <h4 style="margin:4px 0;font-size:14px;">${zone.title}</h4>
                <p style="margin:0;font-size:12px;line-height:1.4;color:#334155;">${zone.note}</p>
                <p style="margin:8px 0 0;font-size:11px;color:#64748b;font-style:italic;">${zone.asOf}</p></div>`
        });
        polygon.addListener("click", e => {
            info.setPosition(e.latLng);
            if (typeof openExclusive === "function") openExclusive(info, null);
            else info.open({ map });
        });
        return polygon;
    });
    if (checkbox) {
        checkbox.addEventListener("change", () => polygons.forEach(p => p.setMap(checkbox.checked ? map : null)));
    }
}