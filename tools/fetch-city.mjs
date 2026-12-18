// Downloads the raw OpenStreetMap data and walking route for one city.
// usage: node tools/fetch-city.mjs <city id> <raw data folder>
// Map data © OpenStreetMap contributors, ODbL. Be gentle: these are free public servers.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CITIES } from './cities.mjs';

const [id, rawDir] = process.argv.slice(2);
const city = CITIES[id];
if (!city || !rawDir) { console.error('usage: node tools/fetch-city.mjs <' + Object.keys(CITIES).join('|') + '> <raw folder>'); process.exit(1); }
const dir = join(rawDir, id);
mkdirSync(dir, { recursive: true });
const BB = city.bbox.join(',');
const UA = { 'User-Agent': 'landing-page-prototype/1.0' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const SERVERS = ['https://overpass-api.de/api/interpreter'];

async function overpass(query, file) {
  if (existsSync(join(dir, file))) { console.log(file, 'already downloaded'); return; }
  for (let attempt = 0; attempt < 30; attempt++) {
    const url = SERVERS[attempt % SERVERS.length];
    try {
      const res = await fetch(url, { method: 'POST', headers: { ...UA, 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(query), signal: AbortSignal.timeout(240000) });
      const text = await res.text();
      if (res.ok && text.trimStart().startsWith('{')) { writeFileSync(join(dir, file), text); console.log(file, (text.length / 1e6).toFixed(1) + ' MB', 'from', new URL(url).host); return; }
      console.log('  retry:', new URL(url).host, res.status, text.slice(0, 80).replace(/\s+/g, ' '));
    } catch (e) { console.log('  retry:', new URL(url).host, e.name); }
    await sleep(Math.min(60000, 10000 + 5000 * attempt));
  }
  throw new Error('Overpass failed for ' + file);
}

const ROADS = 'motorway|trunk|primary|secondary|tertiary|unclassified|residential|pedestrian|living_street|primary_link|secondary_link|tertiary_link';
await overpass(`[out:json][timeout:200];(
  way["building"](${BB});way["building:part"](${BB});relation["building"](${BB});relation["building:part"](${BB});
  way["leisure"~"^(park|garden)$"](${BB});relation["leisure"~"^(park|garden)$"](${BB});
  way["landuse"~"^(grass|forest|village_green)$"](${BB});way["natural"~"^(wood|beach|sand)$"](${BB});
  way["highway"~"^(${ROADS})$"](${BB});
  way["railway"="rail"]["bridge"](${BB});way["highway"~"^(footway|path|cycleway)$"]["bridge"](${BB});way["man_made"~"^(bridge|pier)$"](${BB});
  way["natural"="coastline"](${BB});
);out geom;`, 'main.json');
await sleep(5000);
// small towns (detail: true) also get the minor ways that a big city would drown in: service roads, paths,
// ground-level railways, streams, and the fields and meadows around the edge
if (city.detail) {
  await overpass(`[out:json][timeout:200];(
  way["highway"~"^(service|track|footway|path|cycleway|steps)$"](${BB});
  way["railway"~"^(rail|narrow_gauge)$"](${BB});
  way["waterway"~"^(river|stream|canal|ditch|drain)$"](${BB});
  way["landuse"~"^(meadow|farmland|orchard|allotments|cemetery|recreation_ground)$"](${BB});relation["landuse"~"^(meadow|farmland|forest|cemetery)$"](${BB});
  way["leisure"~"^(pitch|playground|nature_reserve)$"](${BB});way["natural"~"^(scrub|grassland|heath)$"](${BB});relation["natural"="wood"](${BB});
);out geom;`, 'detail.json');
  await sleep(5000);
}
// water separately, cut to the box: rivers are long relations and only the local part is wanted
await overpass(`[out:json][timeout:120];(way["natural"="water"](${BB});relation["natural"="water"](${BB}););out geom(${BB});`, 'water.json');

const coords = city.route.map(([lat, lon]) => lon + ',' + lat).join(';');
const route = await (await fetch(`https://routing.openstreetmap.de/routed-foot/route/v1/foot/${coords}?overview=full&geometries=geojson`, { headers: UA })).json();
if (route.code !== 'Ok') throw new Error('routing failed: ' + route.code);
writeFileSync(join(dir, 'route.json'), JSON.stringify(route));
console.log('route', (route.routes[0].distance / 1000).toFixed(1) + ' km');
