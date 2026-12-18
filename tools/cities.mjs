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
    route: [[28.101, -15.699], [28.0999, -15.7007], [28.10142, -15.71066], [28.1005, -15.7118], [28.10215, -15.7106], [28.10512, -15.71181]],
    landmarks: [
      ['Huerto de las Flores', 28.101, -15.699, 8], ['Iglesia de la Concepción', 28.1002, -15.70092, 22], ['Ermita de las Nieves', 28.10142, -15.71066, 8],
      ['Puerto de las Nieves', 28.1005, -15.7118, 6], ['Hotel El Cabo', 28.10219, -15.71043, 10], ['Dedo de Dios', 28.09639, -15.708, 30], ['Las Salinas', 28.10512, -15.71181, 4],
    ],
  },
  paris: {
    name: 'Paris', bbox: [48.848, 2.286, 48.870, 2.358], heights: [18, 25], fogTop: 45, scale: 1,
    route: [[48.8583, 2.2945], [48.8600, 2.3130], [48.8639, 2.3135], [48.8656, 2.3212], [48.8636, 2.3270], [48.8610, 2.3358],
      [48.8571, 2.3413], [48.8534, 2.3488]],
    landmarks: [
      ['Eiffel Tower', 48.85826, 2.2945, 330], ['Les Invalides', 48.85595, 2.31334, 107], ['Grand Palais', 48.86616, 2.31222, 45],
      ['Place de la Concorde', 48.86557, 2.32122, 23], ["Musée d'Orsay", 48.85992, 2.32658, 32], ['Louvre', 48.86099, 2.33584, 25],
      ['Pont Neuf', 48.8578, 2.34192, 10], ['Sainte-Chapelle', 48.85539, 2.34499, 75], ['Notre-Dame', 48.85294, 2.35005, 69],
    ],
  },
  rome: {
    name: 'Rome', bbox: [41.886, 12.449, 41.907, 12.498], heights: [15, 22], fogTop: 36, scale: 1,
    route: [[41.8902, 12.4922], [41.8925, 12.4870], [41.8958, 12.4826], [41.9009, 12.4833], [41.8990, 12.4768], [41.8989, 12.4731],
      [41.9018, 12.4664], [41.9022, 12.4574]],
    landmarks: [
      ['Colosseum', 41.89021, 12.49223, 48], ['Roman Forum', 41.89246, 12.48532, 20], ['Altare della Patria', 41.89469, 12.48307, 81],
      ['Trevi Fountain', 41.90098, 12.48328, 26], ['Pantheon', 41.89862, 12.47683, 43], ['Piazza Navona', 41.89893, 12.47312, 20],
      ["Castel Sant'Angelo", 41.90312, 12.46634, 48], ["St Peter's Basilica", 41.90216, 12.45371, 137],
    ],
  },
  madrid: {
    name: 'Madrid', bbox: [40.410, -3.720, 40.425, -3.678], heights: [17, 24], fogTop: 42, scale: 1,
    route: [[40.4180, -3.7120], [40.4160, -3.7136], [40.4154, -3.7074], [40.4169, -3.7035], [40.4186, -3.6975], [40.4193, -3.6932],
      [40.4200, -3.6887], [40.4173, -3.6835]],
    landmarks: [
      ['Royal Palace', 40.41794, -3.71431, 33], ['Almudena Cathedral', 40.41571, -3.71459, 73], ['Teatro Real', 40.41822, -3.71058, 30],
      ['Plaza Mayor', 40.41539, -3.707, 20], ['Puerta del Sol', 40.41686, -3.70388, 20], ['Metrópolis', 40.41877, -3.69739, 45],
      ['Cibeles', 40.41895, -3.6921, 70], ['Puerta de Alcalá', 40.41998, -3.68873, 20], ['Prado Museum', 40.41379, -3.69204, 25],
      ['El Retiro', 40.41731, -3.68307, 30],
    ],
  },
  amsterdam: {
    name: 'Amsterdam', bbox: [52.353, 4.872, 52.382, 4.908], heights: [13, 19], fogTop: 34, scale: 1,
    route: [[52.3780, 4.8998], [52.3731, 4.8926], [52.3745, 4.8843], [52.3690, 4.8895], [52.3671, 4.8932], [52.3604, 4.8850],
      [52.3568, 4.8795]],
    landmarks: [
      ['Centraal Station', 52.3789, 4.90058, 35], ['Royal Palace', 52.37314, 4.89134, 52], ['Nieuwe Kerk', 52.37392, 4.89169, 40],
      ['Anne Frank House', 52.37516, 4.88408, 15], ['Westerkerk', 52.37455, 4.88399, 87], ['Begijnhof', 52.3694, 4.88996, 12],
      ['Munttoren', 52.36706, 4.89321, 41], ['Rijksmuseum', 52.35984, 4.88504, 60], ['Van Gogh Museum', 52.35837, 4.88109, 20],
      ['Concertgebouw', 52.3562, 4.87904, 30],
    ],
  },
  vienna: {
    name: 'Vienna', bbox: [48.198, 16.350, 48.219, 16.380], heights: [18, 25], fogTop: 45, scale: 1,
    route: [[48.2028, 16.3688], [48.2083, 16.3725], [48.2087, 16.3698], [48.2080, 16.3668], [48.2062, 16.3640], [48.2047, 16.3610],
      [48.2081, 16.3600], [48.2105, 16.3590], [48.2150, 16.3595]],
    landmarks: [
      ['State Opera', 48.20329, 16.36919, 40], ["St Stephen's Cathedral", 48.20849, 16.37313, 136], ['Plague Column', 48.20872, 16.36979, 18],
      ['Albertina', 48.20464, 16.36826, 25], ['Hofburg', 48.20633, 16.36563, 35], ['Kunsthistorisches Museum', 48.20374, 16.36178, 60],
      ['Parliament', 48.20809, 16.35846, 30], ['Burgtheater', 48.21034, 16.36148, 32], ['Rathaus', 48.21083, 16.35657, 98],
      ['Votivkirche', 48.21541, 16.35914, 99],
    ],
  },
  prague: {
    name: 'Prague', bbox: [50.080, 14.392, 50.095, 14.434], heights: [15, 21], fogTop: 36, scale: 1,
    route: [[50.0872, 14.4277], [50.0875, 14.4212], [50.0862, 14.4137], [50.0868, 14.4068], [50.0879, 14.4035], [50.0890, 14.3985],
      [50.0906, 14.4010]],
    landmarks: [
      ['Powder Tower', 50.08724, 14.42776, 65], ['Týn Church', 50.08772, 14.42269, 80], ['Astronomical Clock', 50.08698, 14.42071, 60],
      ['Rudolfinum', 50.08994, 14.4155, 28], ['Old Town Bridge Tower', 50.08618, 14.41361, 47], ['Charles Bridge', 50.0865, 14.4114, 12],
      ['St Nicholas Church', 50.08798, 14.40322, 79], ['St Vitus Cathedral', 50.09086, 14.40057, 97], ['Prague Castle', 50.0899, 14.3982, 30],
    ],
  },
  lisbon: {
    name: 'Lisbon', bbox: [38.703, -9.148, 38.720, -9.118], heights: [13, 19], fogTop: 34, scale: 0.9,
    route: [[38.7076, -9.1365], [38.7085, -9.1368], [38.7121, -9.1392], [38.7138, -9.1393], [38.7098, -9.1330], [38.7117, -9.1302],
      [38.7147, -9.1277], [38.7150, -9.1250]],
    landmarks: [
      ['Praça do Comércio', 38.70772, -9.13652, 12], ['Rua Augusta Arch', 38.70844, -9.13682, 30], ['Santa Justa Lift', 38.71212, -9.13938, 45],
      ['Carmo Convent', 38.7121, -9.1406, 25], ['Rossio', 38.71376, -9.13934, 15], ['Lisbon Cathedral', 38.70982, -9.1328, 30],
      ['São Jorge Castle', 38.71393, -9.13348, 20], ['Santa Luzia viewpoint', 38.71174, -9.13013, 8],
      ['São Vicente de Fora', 38.71473, -9.12749, 40], ['National Pantheon', 38.71498, -9.12468, 80],
    ],
  },
  budapest: {
    name: 'Budapest', bbox: [47.491, 19.026, 47.511, 19.060], heights: [18, 25], fogTop: 45, scale: 1,
    route: [[47.5006, 19.0535], [47.5040, 19.0500], [47.5066, 19.0475], [47.5040, 19.0448], [47.4996, 19.0468], [47.4983, 19.0405],
      [47.4965, 19.0395], [47.5019, 19.0345]],
    landmarks: [
      ["St Stephen's Basilica", 47.50079, 19.05402, 96], ['Parliament', 47.50705, 19.04592, 96], ['Shoes on the Danube', 47.50397, 19.04479, 3],
      ['Academy of Sciences', 47.50126, 19.04613, 25], ['Chain Bridge', 47.49898, 19.04365, 48], ['Buda Castle', 47.49599, 19.0398, 60],
      ['Matthias Church', 47.50201, 19.03421, 78], ["Fisherman's Bastion", 47.50231, 19.0347, 25],
    ],
  },
};
