
import * as maplibregl from 'https://unpkg.com/maplibre-gl@^6.18.0/dist/maplibre-gl.mjs';

const map = new maplibregl.Map({
    container: 'map',
    style: '../1_praktinis_darbas/grey.json',
    hash: true,
    center: [25.300, 54.692],
    zoom: 9.75
});