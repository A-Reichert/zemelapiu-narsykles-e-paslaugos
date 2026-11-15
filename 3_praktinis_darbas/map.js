
import * as maplibregl from 'https://unpkg.com/maplibre-gl@^6.18.0/dist/maplibre-gl.mjs';

const map = new maplibregl.Map({
    container: 'map',
    style: '../1_praktinis_darbas/outdoor.json',
    hash: true,
    center: [23.573, 55.298],
    zoom: 6.55
});