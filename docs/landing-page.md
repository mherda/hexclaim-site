# The landing page: how it works

The site's home page (`/index.html`). A real city sits under morning fog; as you scroll, a walker
follows a real route past its landmarks, the fog lifts around them and the 50 m hexes they pass
through are claimed, as in the app.

The page shows one of 37 places, chosen by where the visitor is: London (the default), thirteen
other UK cities and towns, eleven Polish ones, the main European capitals, Las Palmas and Agaete. A switcher
in the corner lets the visitor change it. See "Which city a visitor gets" below.

- `index.html`: the page, its styles and all the 3D code. No build step.
- `cities/<id>.json`: the map data for each city.
- `where/<id>.json` and the rewrites in `vercel.json`: the visitor-location answer.
- `tools/`: the scripts that download and convert the map data.

## What it is built with

| Piece | What we use |
| --- | --- |
| 3D rendering | [three.js](https://threejs.org) 0.170, loaded as an ES module from the jsDelivr CDN through an import map. No other libraries. |
| Map data | [OpenStreetMap](https://www.openstreetmap.org/copyright), downloaded once through the Overpass API. |
| Walking route | The OSM foot router at `routing.openstreetmap.de` (OSRM), one request per city. |
| Data download and conversion | `tools/fetch-city.mjs` and `tools/build-city.mjs`, plain Node scripts with no dependencies. |
| Visitor location | Vercel's geolocation request headers, matched by rewrites in `vercel.json`. No server code. |
| Page | Plain HTML, CSS and one `<script type="module">`. No framework, no bundler. |

The map data is © OpenStreetMap contributors under the ODbL, which is why the page carries the
credit line in the bottom-left corner. It has to stay.

## Which city a visitor gets

The page asks, in this order:

1. **`?city=` in the address**, for example `/?city=krakow`. Useful for testing and for sharing a
   particular city. The ids are the keys in `tools/cities.mjs`.
   A city picked in the switcher comes next. It lasts until the tab is closed, so an old pick
   never hides where the visitor is now.
2. **`/where.json`.** This file does not exist. `vercel.json` rewrites the request to one of the
   small files in `where/`, depending on the geolocation headers Vercel adds to every request:
   a visitor whose IP is placed in Agaete or neighbouring Gáldar gets Agaete, the rest of the Canary Islands gets Las
   Palmas, the rest of Spain gets Madrid, and each other country gets its city (Poland gets
   Kraków). Everyone else gets "unknown". The first matching rule wins, so order matters.
   Within the UK, a visitor whose IP is placed in one of the listed cities or towns gets it;
   otherwise Scotland gets Edinburgh, Wales gets Cardiff, Northern Ireland gets Belfast and the
   rest gets London.
   Within Poland, a named town comes first, then the voivodeship (Silesia gets Katowice, Lower
   Silesia gets Wrocław, and so on), and the rest gets Kraków.
3. **The browser's time zone**, if step 2 gave no answer (including local preview, where
   `/where.json` is a 404). Each city's national time zone maps to it; Canary time maps to Las
   Palmas. Canary time also overrides any IP answer other than Agaete, because IP lookups for
   the islands wander: the same connection can be placed in Gáldar one hour and on the mainland
   the next. The page remembers (in the browser's local storage) the last Canary city it showed,
   whether detected or picked with `?city=`, and shows that again whenever the clock says
   Canaries.

`/whereami` is a diagnostic: it redirects to `/where.json` with the country, region and town Vercel
detected in the address. The page shows the city those lead to.
4. **London.**

Only the country (or town, for Agaete) decides the city, and nothing about the visitor is stored.

### The switcher

IP location is only dependable down to the country, so the page has a switcher in the bottom-right
corner. It lists every city, and has a "Use my location" button that asks the browser for the
visitor's position and picks the nearest city within 150 km. The position is only compared with the
city list in the page and is never sent anywhere. "Choose for me" clears the choice.

The headline says "Your area" and never names the city, so a wrong guess does not read as a mistake.

The list of cities in `index.html` (`CITY_LIST`: id, name, latitude, longitude) is generated from
`tools/cities.mjs`.

## Step 1: getting a city (offline, once per city)

Each city is one entry in `tools/cities.mjs`: its bounding box, the waypoints of the walk, the
landmarks to label, the height range to assume for buildings with no recorded height, how high the
fog reaches, and a scale for the camera and markers (Agaete is a small town, so everything sits
closer).

```
node tools/fetch-city.mjs <id> <raw folder>   # downloads to <raw folder>/<id>/
node tools/build-city.mjs <id> <raw folder>   # writes cities/<id>.json
```

`fetch-city.mjs` makes two Overpass requests (everything, then inland water cut to the box) and one
routing request. The raw downloads are large and are not kept in the repo. The public Overpass
server is often busy; the script retries, and skips files it already has.

What `build-city.mjs` does:

- **Projects** latitude and longitude to metres from the centre of the box (a flat approximation,
  fine at this size), with x east and z south. The ground is flat: hills are not modelled.
- **Buildings.** Reads every `building` and `building:part` outline with its `height`,
  `min_height`, `building:levels`, `roof:shape`, `roof:height` and colour tags. Multi-part outlines
  (relations) are stitched into rings, with courtyards kept as holes.
- **Simple 3D Buildings rule.** Where a building has detailed parts covering more than half of its
  outline, the outline is dropped and only the parts are drawn. This is what gives St Paul's its
  dome and Tower Bridge its towers and walkways instead of one flat block.
- **Rivers and lakes** come from `natural=water`. Long rivers are relations that the box cuts
  through; the script joins the bank segments and closes each polygon at the edge of the box.
- **The sea** comes from `natural=coastline`, which is a line, not an area. OSM draws coastlines
  with land on the left and water on the right, so the script cuts them to the box and closes each
  piece of sea by walking the box edge clockwise to where the next coastline enters.
- **Beaches, parks and woods** become flat coloured areas.
- **Roads** keep a width per class (primary 15 m down to paths at 3.5 m) and a bridge flag.
  Tunnels are dropped. `man_made=bridge` and pier outlines become decks.
- **Detail mode.** A city marked `detail: true` in `tools/cities.mjs` gets a second download
  (`detail.json`) with the minor ways a big city would drown in: service roads, footpaths, tracks,
  ground-level railways, streams and ditches, plus meadows, fields, pitches and cemeteries. Paths
  are drawn narrow in a gravel colour, streams as thin water, fields as pale green without trees.
  It is meant for small towns: Pszczyna, Agaete, Solihull, Bielsko-Biała, Cambridge and Oxford
  use it.
- **Simplifies** every outline (Douglas-Peucker, 0.4 to 1 m tolerance), snaps to a quarter-metre
  grid and delta-encodes the coordinates as integers.

The cities as built:

| City | Area | Buildings | Without a recorded height | Walk | File |
| --- | --- | --- | --- | --- | --- |
| London | Westminster to Tower Bridge | 11,165 | 3,613 | 5.9 km | 1.2 MB |
| Berlin | Reichstag to Alexanderplatz | 6,951 | 831 | 3.7 km | 0.7 MB |
| Kraków | Barbican to the Bernatek Footbridge | 7,134 | 2,367 | 4.0 km | 0.7 MB |
| Las Palmas | Las Canteras beach and the port | 7,768 | 7,302 | 6.2 km | 0.6 MB |
| Agaete | The town and Puerto de las Nieves | 2,133 | 380 | 2.2 km | 0.2 MB |
| Paris | Eiffel Tower to Notre-Dame | 17,651 | 5,576 | 5.8 km | 1.7 MB |
| Rome | Colosseum to St Peter's | 10,011 | 7,477 | 4.8 km | 1.0 MB |
| Madrid | Royal Palace to El Retiro | 9,140 | 4,443 | 3.9 km | 0.9 MB |
| Amsterdam | Centraal Station to the Concertgebouw | 22,474 | 2,903 | 4.7 km | 1.6 MB |
| Vienna | State Opera to the Votivkirche | 4,058 | 415 | 3.5 km | 0.6 MB |
| Prague | Powder Tower to the Castle | 4,232 | 732 | 2.9 km | 0.5 MB |
| Lisbon | Praça do Comércio to the National Pantheon | 7,214 | 4,886 | 3.2 km | 0.5 MB |
| Budapest | St Stephen's Basilica to Matthias Church | 3,157 | 1,321 | 4.4 km | 0.4 MB |
| Edinburgh | Scott Monument, the Castle, the Royal Mile to Holyrood | 5,911 | 3,391 | 3.4 km | 0.5 MB |
| Manchester | Piccadilly Gardens to the National Football Museum | 3,277 | 1,611 | 4.2 km | 0.3 MB |
| Birmingham | The Bull Ring to Brindleyplace | 1,520 | 751 | 2.5 km | 0.2 MB |
| Glasgow | The Cathedral to the SEC Armadillo | 4,491 | 2,936 | 4.6 km | 0.4 MB |
| Liverpool | St George's Hall, the waterfront, Liverpool Cathedral | 4,186 | 3,308 | 4.3 km | 0.4 MB |
| Bristol | Temple Meads to Cabot Tower | 6,574 | 4,516 | 3.6 km | 0.5 MB |
| Leeds | The Town Hall to the Royal Armouries | 1,960 | 1,371 | 3.3 km | 0.2 MB |
| Cardiff | The National Museum to Cardiff Bay | 13,082 | 11,848 | 4.8 km | 1.0 MB |
| Belfast | Grand Opera House to Titanic Belfast | 7,889 | 6,249 | 3.0 km | 0.6 MB |
| Newcastle | St James' Park to the Baltic | 1,404 | 1,147 | 3.8 km | 0.2 MB |
| Solihull | The station to Brueton Park | 2,494 | 2,468 | 4.1 km | 0.2 MB |
| Cambridge | The Fitzwilliam Museum to Magdalene Bridge | 1,906 | 1,338 | 4.2 km | 0.2 MB |
| Oxford | The Castle to Magdalen Tower | 2,699 | 2,220 | 3.1 km | 0.2 MB |
| Reading | The station to the Minster | 2,388 | 2,198 | 2.4 km | 0.2 MB |
| Warsaw | The Barbican to the Palace of Culture and Science | 3,947 | 490 | 3.9 km | 0.5 MB |
| Wrocław | The Opera, the Market Square, Ostrów Tumski | 4,355 | 1,286 | 2.8 km | 0.5 MB |
| Gdańsk | Upland Gate, Długa, the Crane, the Solidarity Centre | 3,192 | 919 | 4.1 km | 0.3 MB |
| Poznań | The Imperial Castle, the Old Market, the Cathedral | 3,539 | 419 | 3.2 km | 0.5 MB |
| Łódź | Manufaktura and the length of Piotrkowska | 11,119 | 5,394 | 5.2 km | 1.0 MB |
| Katowice | The Cathedral to Spodek and the Silesian Museum | 5,427 | 4,377 | 4.7 km | 0.5 MB |
| Szczecin | Harbour Gate to the Chrobry Embankment | 2,110 | 64 | 2.7 km | 0.2 MB |
| Lublin | Plac Litewski, the Old Town, the Castle | 1,589 | 1,035 | 1.7 km | 0.2 MB |
| Pszczyna | The station, the Market Square, the Castle, the bison enclosure | 2,799 | 1,825 | 4.2 km | 0.2 MB |
| Bielsko-Biała | The main station, Sułkowski Castle, the Town Hall | 3,036 | 2,337 | 3.6 km | 0.2 MB |

File sizes are before compression; the host serves them gzipped at roughly a quarter of that.
Las Palmas, Rome and Lisbon have few building heights in OpenStreetMap, so most of their
buildings use the assumed range.

## Step 2: building the city in the browser

On load the page picks a city, fetches its file and builds the scene. One scene unit is 28.87 m, chosen so
that a 50 m hex has a radius of exactly one unit.

- **One mesh for all buildings.** A small `Mesher` class appends walls and roofs for every building
  into shared typed arrays, so all of a city's buildings are a single draw call. Roofs are triangulated with
  three.js's built-in earcut (`ShapeUtils.triangulateShape`).
- **Heights.** Real where OSM has them. Buildings with no height get one from the city's typical
  range (11 to 20 m in London, 4 to 8 m in Agaete).
- **Roof shapes.** `pyramidal`, `cone`, `dome` and `onion` are modelled. Other shapes (gabled,
  hipped, skillion) become a flat roof at half the roof height.
- **Windows are not geometry.** Each wall vertex carries its distance along the footprint and its
  height. The fragment shader turns that into a grid of bays and storeys and darkens the window
  rectangles, with a different pattern for glass towers. A few windows are lit at dawn. The pattern
  fades to an average tone at a distance so it does not shimmer.
- **Colours** come from OSM colour tags where present, otherwise from a small palette of London
  stock brick, red brick and Portland stone, picked by a per-building hash.
- **Flat layers.** Water, parks and roads are flat meshes a few centimetres above the ground plane.
  Roads are ribbons, one quad per segment. Park trees are one instanced mesh scattered inside the
  park polygons.
- **The London Eye** is not a building in OSM, so it is modelled in code: a 120 m torus with
  spokes, 32 pods and an A-frame, at its real position. London only.

## Step 3: hexes and fog

The hex grid is the same pointy-top axial grid as the app, laid over the city in scene units.

- **Hex state is a texture.** A 125 × 125 texture holds one texel per hex: red for "fog lifted",
  green for "claimed", blue for the gold flash. JavaScript updates it every frame.
- **Before the first frame** the page walks along the route and records, for every hex nearby, the
  distance along the walk at which it is revealed (within 4.4 units, about 127 m) and claimed
  (within 0.92 units, so the hex you are standing in). Scrolling then only compares those distances
  with how far the walker has got, which is why scrolling backwards brings the fog back.
- **Hex overlay.** Every city material is a standard three.js material patched with
  `onBeforeCompile`. The patch finds which hex a pixel is in, reads that hex's state from the
  texture and blends in the green fill, bright outline and gold flash.
- **Fog** is 12 large transparent sheets (7 on phones) stacked from ground level to about 50 m.
  Each samples a tiling noise texture twice, drifting slowly, and reads the same hex texture with
  bilinear filtering, so it dissolves in wisps around cleared hexes. Anything taller than the
  fog pokes out, which is why the City towers and the Shard show in London's opening shot. The
  fog height is set per city (50 m in London, 10 m in Agaete).

## Step 4: scroll, camera and light

- **Scroll progress** (0 to 1 over the page) maps to distance along the route between 7% and 86%
  of the scroll. The walker eases towards that target, so it glides.
- **The route** is the router's polyline, resampled every 0.3 units and lifted to deck height where
  it is over water, then turned into a Catmull-Rom curve.
- **Camera** blends between three shots: high above the fog at the top of the page, following the
  walker from the south in the middle, and pulled back over the whole walk at the end. The first
  and last are fitted to the bounding box of the walk, so they work for any city. Phones get their
  own versions, turned to look along the longer side of the walk.
- **Time of day** follows the scroll: the sun climbs from about 24° to 46°, the light goes from
  orange to white, the fog pales and the lit windows go out.
- **Lighting** is one shadow-casting sun, a hemisphere light and a small sky gradient used as an
  environment map for reflections on glass and water. ACES tone mapping.
- **Landmark labels** are ordinary HTML elements, positioned each frame by projecting the
  landmark's 3D position to the screen. Each appears as the walk gets near it. Where two would
  overlap, the one listed first in `tools/cities.mjs` is shown.
- **Finds and badges** pop up as a card at the top of the page, then their medal flies to a tray in
  the top-left corner. A find is a landmark, collected at the nearest point of the walk. Badges use the
  app's names, tiers and goals, and only appear if the walk earns them, so Long Walk (5 km) shows only
  in cities with a long enough walk. Scrolling back up returns them. A fast scroll skips some cards and
  puts those medals straight in the tray. The icons are drawn in the page.
- **The text cards** are plain HTML over the canvas, faded in with an `IntersectionObserver`. They
  work even if WebGL or the data fails to load.

## Fallbacks and limits

- **Reduced motion:** one still frame is drawn per scroll position; nothing animates on its own. Finds
  and badges go straight to the tray.
- **No WebGL or no data:** the canvas is removed and the copy shows on a plain fog colour.
- **Must be served over HTTP.** Opened straight from disk, the browser blocks the city file.
- **Phones:** fewer fog sheets, a smaller shadow map and a lower pixel ratio. Performance on real
  phones has not been measured.
- **CDN dependency:** three.js comes from jsDelivr. Copy it into the repo before this goes live.

## Adding a city

1. Add an entry to `tools/cities.mjs`.
2. Run the two scripts above.
3. Add a row to `CITY_LIST` (and a time zone to `BY_ZONE` if it has its own) in `index.html`.
4. Add `where/<id>.json` and a rewrite in `vercel.json` for its country or town.

## The earlier prototypes

| Folder | Idea |
| --- | --- |
| `lab/` | 2D canvas: footsteps cut hex-shaped holes in a fog layer over an SVG map. |
| `lab/three/` | three.js, stylised: solid hex blocks of fog lift off a toy town. |
| `lab/three-real/` | three.js, generated street-grid town with the soft fog and hex overlay used here. |
