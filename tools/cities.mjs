// The cities the landing page can show. bbox is [south, west, north, east].
// route: [lat, lon] waypoints; a foot router joins them along real paths.
// landmarks: label positions; h (metres) is optional, otherwise taken from the tallest building there.
// heights: [min, max] metres for buildings with no height in the map data.
// fogTop: metres; anything taller pokes out of the fog in the opening shot.
// scale: camera distance and marker size relative to London.
export const CITIES = {
  london: {
    name: 'London', bbox: [51.4975, -0.13, 51.5165, -0.07], heights: [11, 20], fogTop: 50, scale: 1,
    skip: [204068874], // the London Eye's outline: the page models the wheel itself
    eye: [51.5033, -0.11954],
    route: [[51.5008, -0.1262], [51.5009, -0.1197], [51.5036, -0.1199], [51.5068, -0.1166], [51.5082, -0.1085], [51.5084, -0.099],
      [51.5109, -0.0985], [51.5131, -0.0984], [51.5101, -0.086], [51.509, -0.0775], [51.5055, -0.0754]],
    landmarks: [
      ['Big Ben', 51.50073, -0.12462, 96], ['London Eye', 51.5033, -0.11954, 135], ['Royal Festival Hall', 51.50585, -0.11665, 30],
      ['Tate Modern', 51.5076, -0.09936, 99], ["St Paul's Cathedral", 51.51382, -0.09835, 111], ['The Monument', 51.51013, -0.08598, 62],
      ['The Shard', 51.5045, -0.0865, 310], ['Tower of London', 51.50811, -0.07595, 28], ['Tower Bridge', 51.50546, -0.07536, 65],
    ],
  },
  berlin: {
    name: 'Berlin', bbox: [52.509, 13.366, 52.527, 13.421], heights: [16, 23], fogTop: 45, scale: 1,
    route: [[52.5183, 13.3757], [52.51627, 13.3777], [52.5176, 13.3955], [52.5186, 13.3995], [52.5196, 13.4028], [52.5186, 13.4075],
      [52.5206, 13.409], [52.52116, 13.41331]],
    landmarks: [
      ['Reichstag', 52.51865, 13.3761, 47], ['Brandenburg Gate', 52.51627, 13.3777, 26], ['Holocaust Memorial', 52.51387, 13.37873, 6],
      ['Gendarmenmarkt', 52.51357, 13.3923, 30], ['State Opera', 52.5167, 13.39474, 28], ['Altes Museum', 52.51946, 13.39879, 22],
      ['Berlin Cathedral', 52.51908, 13.40109, 98], ['Humboldt Forum', 52.51703, 13.40123, 35], ['Rotes Rathaus', 52.51827, 13.40783, 74],
      ['TV Tower', 52.52083, 13.40942, 368], ['Alexanderplatz', 52.52116, 13.41331, 12],
    ],
  },
  krakow: {
    name: 'Kraków', bbox: [50.043, 19.924, 50.069, 19.956], heights: [12, 19], fogTop: 32, scale: 0.9,
    route: [[50.06547, 19.94164], [50.06486, 19.94135], [50.0616, 19.9388], [50.0603, 19.9381], [50.0556, 19.9378], [50.05302, 19.93359],
      [50.0495, 19.9365], [50.05174, 19.94462], [50.0498, 19.9448], [50.04656, 19.9475]],
    landmarks: [
      ['Barbican', 50.06547, 19.94164, 18], ["St Florian's Gate", 50.06486, 19.94135, 34], ["St Mary's Basilica", 50.06165, 19.93945, 80],
      ['Cloth Hall', 50.0617, 19.93735, 20], ['Town Hall Tower', 50.06149, 19.93641, 70], ['Wawel Castle', 50.05441, 19.93602, 30],
      ['Wawel Cathedral', 50.05465, 19.93546, 60], ['Wawel Dragon', 50.05302, 19.93359, 8], ['Skałka', 50.04823, 19.93763, 40],
      ['Plac Nowy', 50.05174, 19.94462, 10], ['Corpus Christi Basilica', 50.04976, 19.94483, 70], ['Bernatek Footbridge', 50.04656, 19.9475, 15],
    ],
  },
  laspalmas: {
    name: 'Las Palmas', bbox: [28.124, -15.456, 28.153, -15.418], heights: [9, 19], fogTop: 38, scale: 1,
    route: [[28.13021, -15.44901], [28.1335, -15.442], [28.1395, -15.4367], [28.144, -15.4335], [28.1482, -15.4322], [28.14766, -15.42911],
      [28.14864, -15.4248], [28.14054, -15.43076], [28.14123, -15.42966]],
    landmarks: [
      ['Auditorio Alfredo Kraus', 28.13021, -15.44901, 30], ['Playa de Las Canteras', 28.13955, -15.43663, 6], ['La Puntilla', 28.14876, -15.43255, 6],
      ['Mercado del Puerto', 28.14766, -15.42911, 12], ['Castillo de la Luz', 28.14864, -15.4248, 14], ['Poema del Mar', 28.1446, -15.42822, 16],
      ['Parque de Santa Catalina', 28.14054, -15.43076, 8], ['Museo Elder', 28.14123, -15.42966, 20],
    ],
  },
  agaete: {
    name: 'Agaete', bbox: [28.092, -15.719, 28.108, -15.693], heights: [4, 8], fogTop: 10, scale: 0.55,
    route: [[28.101, -15.699], [28.0999, -15.7007], [28.10142, -15.71066], [28.1005, -15.7118], [28.10512, -15.71181]],
    landmarks: [
      ['Huerto de las Flores', 28.101, -15.699, 8], ['Iglesia de la Concepción', 28.1002, -15.70092, 22], ['Ermita de las Nieves', 28.10142, -15.71066, 8],
      ['Puerto de las Nieves', 28.1005, -15.7118, 6], ['Dedo de Dios', 28.09639, -15.708, 30], ['Las Salinas', 28.10512, -15.71181, 4],
    ],
  },
};
