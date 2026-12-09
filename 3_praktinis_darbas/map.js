
import * as maplibregl from 'https://unpkg.com/maplibre-gl@^6.18.0/dist/maplibre-gl.mjs';

const map = new maplibregl.Map({
  container: 'map',
  style: '../1_praktinis_darbas/grey.json',
  hash: true,
  center: [25.307, 54.711],
  zoom: 10.09
});

// paspaudus ant žemėlapio, atsiranda popup su koordinatėmis

/* map.on("click", (e) => {
  new maplibregl.Popup()
    .setLngLat(e.lngLat)
    .setText(`Koordinatės: ${e.lngLat}`)
    .addTo(map);
}); */

//vietoj demonstruoto .setText naudojamas .setHTML

map.on("click", (e) => {
    const { lng, lat } = e.lngLat;

    new maplibregl.Popup()
        .setLngLat(e.lngLat)
        .setHTML(`
            <b>Koordinatės</b><br>
            Platuma: ${lat.toFixed(5)}°<br>
            Ilguma: ${lng.toFixed(5)}°
        `)
        .addTo(map);
});

//pridedamas navigation control zoom (css dokumente pakeiciama jo padetis)

map.addControl(new maplibregl.NavigationControl({
    visualizePitch: true,
    visualizeRoll: true,
    showZoom: true,
    showCompass: true
}),
"top-left");



//pridedamas naudotojo lokacijos mygtukas

/* map.addControl(
    new maplibregl.GeolocateControl({
        positionOptions: {
            enableHighAccuracy: true
        },
        trackUserLocation: true
    })
  
);
 */


//Sukuriama funkcija wms sluoksnių perjungimui

function toggleWmsLayer(wmsSource) {
  const url = wmsSource.target.value;
  //tikrinama ar checkbox pažymėtas
  if (!wmsSource.target.checked) {
    map.removeLayer(url);
    map.removeSource(url);
    return;
  }
  //pridedamas sluoksnis prie žemėlapio
  map.addSource(url, {
    type: "raster",
    tiles: [url],
    tileSize: 256,
  });
  map.addLayer({
    id: url,
    type: "raster",
    source: url,
    paint: {},
  });
}

// Funkcija skirta perjungti foninius zemelapius
function changeBaseMap(event) {
  console.log(event.currentTarget.value);
  map.setStyle(`../1_praktinis_darbas/${event.currentTarget.value}.json`);
}

// Basemap konfiguracija
const basemaps_btn_ap = document.getElementById("basemaps_btn_ap");
const basemaps_btn_topo = document.getElementById("basemaps_btn_topo");
const basemaps_btn_lauko = document.getElementById("basemaps_btn_lauko");

basemaps_btn_topo.onclick = changeBaseMap;
basemaps_btn_lauko.onclick = changeBaseMap;
basemaps_btn_ap.onclick = changeBaseMap;





// WMS paslaugu konfiguracija
const mze = document.getElementById("mze");
const infrastruktura = document.getElementById("infrastruktura");
const keliai_takai = document.getElementById("keliai_takai");
const gelezinkeliai_triuksmas = document.getElementById("gelezinkeliai_triuksmas");
const keliai_triuksmas = document.getElementById("keliai_triuksmas");
const oro_uostas_triuksmas = document.getElementById("oro_uostas_triuksmas");
const pramone_triuksmas = document.getElementById("pramone_triuksmas");



mze.onchange = toggleWmsLayer;
infrastruktura.onchange = toggleWmsLayer;
keliai_takai.onchange = toggleWmsLayer;
gelezinkeliai_triuksmas.onchange = toggleWmsLayer;
keliai_triuksmas.onchange = toggleWmsLayer;
oro_uostas_triuksmas.onchange = toggleWmsLayer;
pramone_triuksmas.onchange = toggleWmsLayer;

//pmtiles protokolo registracija
const protocol = new pmtiles.Protocol();
maplibregl.addProtocol("pmtiles", protocol.tile);



//reikejo paekist i async funkcija, nes await funkcija, kuri naudojama paveiksleliui uzkraut, netinkama neasinchroninei funkcijai (?)

async function togglePmtilesLayer(event) {
  if (!event.target.checked) {
    map.removeLayer("invazines_rusys_pavadinimai")
    map.removeLayer("invazines_rusys_pattern")
    map.removeLayer("invazines_rusys");
    map.removeSource("invazines_rusys");
    return;
  }
  const fileUrl = new URL("data/invazines_rusys.pmtiles", location.href);
  map.addSource("invazines_rusys", {
    type: "vector",
    url: `pmtiles://${fileUrl}`,
  });

  //pridedami paveiksliukai is https://maplibre.org/maplibre-gl-js/docs/examples/add-a-pattern-to-a-polygon/


  // pridedami kintamieji, kurie uzkrauna paveikslelius
  const image1 = await map.loadImage("img/bloom.png");
  const image2 = await map.loadImage("img/crab.png");
  const image3 = await map.loadImage("img/fish.png");
  const image4 = await map.loadImage("img/shell.png");
  const image5 = await map.loadImage("img/track.png");
  // pridedami paveikleliai, kur jie ivardijami
  map.addImage('bloom', image1.data);
  map.addImage('crab', image2.data);
  map.addImage('fish', image3.data);
  map.addImage('shell', image4.data);
  map.addImage('track', image5.data);

  //sluoksnis su spalva

  map.addLayer({
    id: "invazines_rusys",
    type: "fill",
    source: "invazines_rusys",
    "source-layer": "invazines_rusys",

    paint: {
      "fill-color": [
        "match",
        ["get", "Grupė"],
        "Moliuskai", "#434f84",
        "Vėžiagyviai", "#aec43f",
        "Žiediniai augalai", "#D5B85C",
        "Žinduoliai", "#b39927",
        "Žuvys", "#5fc0d6",
        "#808080"
      ],

      "fill-opacity": 0.65,
      "fill-outline-color": "#364A36"
    }
  });

  //sluoksnis su pattern (paveiksliukai)

  map.addLayer({
    id: "invazines_rusys_pattern",
    type: "fill",
    source: "invazines_rusys",
    "source-layer": "invazines_rusys",

    paint: {
      "fill-pattern": [
        "match",
        ["get", "Grupė"],
        "Moliuskai", "shell",
        "Vėžiagyviai", "crab",
        "Žiediniai augalai", "bloom",
        "Žinduoliai", "track",
        "Žuvys", "fish",
"bloom"
      ],

      "fill-opacity": 0.8,
      "fill-outline-color": "#364A36"
    }
  });

  //sluoksnis su labeliais

  map.addLayer({
    id: "invazines_rusys_pavadinimai",
    type: "symbol",
    source: "invazines_rusys",
    "source-layer": "invazines_rusys",

    layout: {
      "text-field": ["get", "Rūšies_pavadinimas"],
      "text-size": 12,
      "text-font": ["Noto Sans Regular"],
      "text-anchor": "center"
    },

    paint: {
      "text-color": "#152110",
      "text-halo-color": "#fafafa",
      "text-halo-width": 1
    }
  });


  //pameginti sukurti pattern ir uzdeti skirtingom rusim

}

const invazines_rusys = document.getElementById("invazines_rusys");
invazines_rusys.onchange = togglePmtilesLayer;

const invazines_rusys_pavadinimai = document.getElementById("invazines_rusys_pavadinimai");
const invazines_rusys_pattern = document.getElementById("invazines_rusys_pattern");


