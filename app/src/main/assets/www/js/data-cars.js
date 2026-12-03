/* Каталог марок и моделей: по модели определяется тип кузова для 3D-модели. */
(function (g) {
  'use strict';
  const AH = (g.AH = g.AH || {});

  AH.BODIES = {
    sedan: 'Седан', liftback: 'Лифтбек', hatch: 'Хэтчбек', wagon: 'Универсал',
    crossover: 'Кроссовер', suv: 'Внедорожник', coupe: 'Купе', pickup: 'Пикап', van: 'Минивэн / фургон'
  };

  AH.COLORS = [
    { n: 'Белый', h: '#f1f1ef' }, { n: 'Чёрный', h: '#0e0e10' }, { n: 'Серебристый', h: '#b9bdc3' },
    { n: 'Серый', h: '#6d7279' }, { n: 'Графит', h: '#33363b' }, { n: 'Красный', h: '#c8102e' },
    { n: 'Бордовый', h: '#6d1224' }, { n: 'Оранжевый', h: '#ff6a00' }, { n: 'Жёлтый', h: '#f2c10d' },
    { n: 'Зелёный', h: '#1f7a4a' }, { n: 'Голубой', h: '#4aa3df' }, { n: 'Синий', h: '#1b4fa0' },
    { n: 'Тёмно-синий', h: '#14264d' }, { n: 'Коричневый', h: '#6b4423' }, { n: 'Бежевый', h: '#d2b48c' },
    { n: 'Фиолетовый', h: '#5b2a86' }
  ];

  /* марка: [решётка, фары, 'Модель:кузов|...'] */
  const RAW = {
    'Audi': ['hex', 'slim', 'A1:hatch|A3:hatch|A3 Sedan:sedan|A4:sedan|A4 Avant:wagon|A5:coupe|A6:sedan|A6 Avant:wagon|A7:liftback|A8:sedan|Q2:crossover|Q3:crossover|Q5:crossover|Q7:suv|Q8:suv|TT:coupe|e-tron:suv|RS6:wagon|80:sedan|100:sedan'],
    'BMW': ['kidney', 'slim', '1 Series:hatch|2 Series:coupe|3 Series:sedan|4 Series:coupe|5 Series:sedan|7 Series:sedan|X1:crossover|X2:crossover|X3:crossover|X4:crossover|X5:suv|X6:suv|X7:suv|Z4:coupe|M3:sedan|M5:sedan|i3:hatch|i4:liftback|iX:suv'],
    'BYD': ['blank', 'slim', 'Han:sedan|Seal:sedan|Tang:suv|Song Plus:crossover|Atto 3:crossover|Dolphin:hatch|Qin:sedan|Yuan Plus:crossover'],
    'Changan': ['trap', 'slim', 'CS35 Plus:crossover|CS55 Plus:crossover|CS75 Plus:crossover|UNI-K:crossover|UNI-T:crossover|UNI-V:liftback|Eado:sedan|Alsvin:sedan|Hunter:pickup'],
    'Chery': ['trap', 'slim', 'Tiggo 2:crossover|Tiggo 4:crossover|Tiggo 7 Pro:crossover|Tiggo 8 Pro:suv|Arrizo 8:sedan|Omoda C5:crossover|Bonus:hatch'],
    'Chevrolet': ['trap', 'wide', 'Aveo:sedan|Cruze:sedan|Lacetti:sedan|Cobalt:sedan|Spark:hatch|Niva:suv|Captiva:crossover|Tahoe:suv|Camaro:coupe|Malibu:sedan|Trailblazer:suv|Silverado:pickup'],
    'Citroen': ['trap', 'slim', 'C1:hatch|C3:hatch|C4:hatch|C4 Sedan:sedan|C5:sedan|C5 Aircross:crossover|C-Elysee:sedan|Berlingo:van|Jumpy:van|DS3:hatch'],
    'Daewoo': ['trap', 'wide', 'Nexia:sedan|Matiz:hatch|Lanos:sedan|Gentra:sedan|Espero:sedan|Nubira:sedan'],
    'Datsun': ['trap', 'slim', 'on-DO:sedan|mi-DO:hatch'],
    'Dodge': ['slats', 'wide', 'Charger:sedan|Challenger:coupe|Durango:suv|Caliber:hatch|RAM:pickup|Journey:crossover'],
    'Exeed': ['trap', 'slim', 'TXL:crossover|VX:suv|LX:crossover|RX:suv'],
    'Fiat': ['trap', 'round', '500:hatch|Panda:hatch|Punto:hatch|Tipo:sedan|Doblo:van|Ducato:van'],
    'Ford': ['trap', 'wide', 'Fiesta:hatch|Focus:hatch|Focus Sedan:sedan|Mondeo:sedan|Kuga:crossover|EcoSport:crossover|Explorer:suv|Edge:crossover|Mustang:coupe|Ranger:pickup|F-150:pickup|Transit:van|S-Max:van|Galaxy:van'],
    'GAZ': ['trap', 'wide', 'Volga:sedan|Siber:sedan|Gazelle:van|Gazelle Next:van|Sobol:van'],
    'Geely': ['trap', 'slim', 'Atlas:crossover|Atlas Pro:crossover|Coolray:crossover|Tugella:crossover|Monjaro:suv|Emgrand:sedan|Okavango:suv|Preface:liftback|Geometry C:hatch'],
    'Genesis': ['hex', 'slim', 'G70:sedan|G80:sedan|G90:sedan|GV60:crossover|GV70:crossover|GV80:suv'],
    'Haval': ['trap', 'slim', 'Jolion:crossover|F7:crossover|F7x:crossover|H6:crossover|Dargo:crossover|H9:suv|M6:crossover'],
    'Honda': ['trap', 'slim', 'Civic:sedan|Civic Hatchback:hatch|Accord:sedan|CR-V:crossover|HR-V:crossover|Pilot:suv|Fit:hatch|Jazz:hatch|Insight:sedan|Odyssey:van|Legend:sedan|Stepwgn:van'],
    'Hyundai': ['trap', 'slim', 'Solaris:sedan|Accent:sedan|Elantra:sedan|Sonata:sedan|Getz:hatch|i20:hatch|i30:hatch|Creta:crossover|Tucson:crossover|Kona:crossover|Santa Fe:suv|Palisade:suv|Ioniq 5:crossover|Starex:van|Staria:van'],
    'Infiniti': ['hex', 'slim', 'Q50:sedan|Q60:coupe|QX50:crossover|QX60:suv|QX70:crossover|QX80:suv|FX35:crossover|G37:coupe|M37:sedan'],
    'Jeep': ['slots', 'round', 'Wrangler:suv|Grand Cherokee:suv|Cherokee:crossover|Compass:crossover|Renegade:crossover|Gladiator:pickup'],
    'Kia': ['trap', 'slim', 'Picanto:hatch|Rio:sedan|Rio X:crossover|Ceed:hatch|Cerato:sedan|K3:sedan|K5:sedan|Optima:sedan|Stinger:liftback|Soul:crossover|Seltos:crossover|Sportage:crossover|Sorento:suv|Mohave:suv|Telluride:suv|Carnival:van|EV6:crossover'],
    'Lada': ['trap', 'wide', 'Granta:sedan|Granta Liftback:liftback|Granta Cross:hatch|Vesta:sedan|Vesta SW:wagon|Vesta SW Cross:wagon|Largus:wagon|Kalina:hatch|Kalina Sedan:sedan|Priora:sedan|Priora Hatchback:hatch|Niva Legend:suv|Niva Travel:crossover|4x4:suv|XRAY:hatch|Samara:hatch|2106:sedan|2107:sedan|2109:hatch|2110:sedan|2114:hatch'],
    'Land Rover': ['trap', 'wide', 'Defender:suv|Discovery:suv|Discovery Sport:crossover|Freelander:crossover|Range Rover:suv|Range Rover Sport:suv|Range Rover Velar:crossover|Range Rover Evoque:crossover'],
    'Lexus': ['hex', 'slim', 'IS:sedan|ES:sedan|GS:sedan|LS:sedan|RC:coupe|LC:coupe|CT:hatch|UX:crossover|NX:crossover|RX:crossover|GX:suv|LX:suv'],
    'Mazda': ['trap', 'slim', '2:hatch|3:hatch|3 Sedan:sedan|6:sedan|CX-3:crossover|CX-30:crossover|CX-5:crossover|CX-7:crossover|CX-9:suv|MX-5:coupe|RX-8:coupe|BT-50:pickup'],
    'Mercedes-Benz': ['slats', 'wide', 'A-Class:hatch|B-Class:hatch|C-Class:sedan|CLA:coupe|CLS:coupe|E-Class:sedan|S-Class:sedan|GLA:crossover|GLB:crossover|GLC:crossover|GLE:suv|GLS:suv|G-Class:suv|V-Class:van|Vito:van|Sprinter:van|AMG GT:coupe|SL:coupe|X-Class:pickup'],
    'Mini': ['hex', 'round', 'Cooper:hatch|Clubman:wagon|Countryman:crossover|Cabrio:hatch'],
    'Mitsubishi': ['trap', 'slim', 'Lancer:sedan|Galant:sedan|Carisma:sedan|Colt:hatch|ASX:crossover|Outlander:crossover|Eclipse Cross:crossover|Pajero:suv|Pajero Sport:suv|L200:pickup'],
    'Moskvich': ['trap', 'slim', '3:crossover|6:sedan|412:sedan|2141:hatch'],
    'Nissan': ['trap', 'slim', 'Almera:sedan|Primera:sedan|Sentra:sedan|Teana:sedan|Tiida:hatch|Note:hatch|Micra:hatch|Leaf:hatch|Juke:crossover|Qashqai:crossover|X-Trail:crossover|Murano:crossover|Terrano:crossover|Pathfinder:suv|Patrol:suv|Navara:pickup|GT-R:coupe|370Z:coupe'],
    'Omoda': ['trap', 'slim', 'C5:crossover|S5:sedan'],
    'Opel': ['trap', 'slim', 'Corsa:hatch|Astra:hatch|Astra Sedan:sedan|Astra Sports Tourer:wagon|Vectra:sedan|Insignia:liftback|Mokka:crossover|Crossland:crossover|Grandland:crossover|Antara:crossover|Zafira:van|Meriva:van|Vivaro:van'],
    'Peugeot': ['trap', 'slim', '108:hatch|208:hatch|301:sedan|308:hatch|408:sedan|508:liftback|2008:crossover|3008:crossover|5008:suv|Partner:van|Expert:van|Boxer:van'],
    'Porsche': ['blank', 'round', '911:coupe|718 Cayman:coupe|718 Boxster:coupe|Panamera:liftback|Macan:crossover|Cayenne:suv|Taycan:sedan'],
    'Renault': ['trap', 'slim', 'Logan:sedan|Symbol:sedan|Fluence:sedan|Sandero:hatch|Sandero Stepway:crossover|Clio:hatch|Megane:hatch|Duster:crossover|Kaptur:crossover|Captur:crossover|Arkana:crossover|Koleos:crossover|Scenic:van|Kangoo:van|Master:van|Trafic:van'],
    'Seat': ['trap', 'slim', 'Ibiza:hatch|Leon:hatch|Toledo:sedan|Arona:crossover|Ateca:crossover|Tarraco:suv|Alhambra:van'],
    'Skoda': ['hex', 'slim', 'Fabia:hatch|Rapid:liftback|Octavia:liftback|Octavia Combi:wagon|Superb:liftback|Superb Combi:wagon|Scala:hatch|Kamiq:crossover|Karoq:crossover|Kodiaq:suv|Yeti:crossover|Enyaq:crossover|Roomster:van'],
    'Subaru': ['trap', 'slim', 'Impreza:hatch|Impreza Sedan:sedan|Legacy:sedan|Outback:wagon|Levorg:wagon|Forester:crossover|XV:crossover|Crosstrek:crossover|WRX:sedan|BRZ:coupe|Tribeca:suv'],
    'Suzuki': ['trap', 'slim', 'Swift:hatch|Baleno:hatch|Ignis:hatch|Liana:sedan|Kizashi:sedan|SX4:crossover|Vitara:crossover|Grand Vitara:crossover|Jimny:suv|Ertiga:van'],
    'Tank': ['trap', 'slim', '300:suv|500:suv|700:suv'],
    'Tesla': ['blank', 'slim', 'Model 3:sedan|Model S:liftback|Model X:suv|Model Y:crossover|Cybertruck:pickup|Roadster:coupe'],
    'Toyota': ['trap', 'slim', 'Camry:sedan|Corolla:sedan|Avensis:sedan|Corolla Cross:crossover|Yaris:hatch|Auris:hatch|Prius:hatch|RAV4:crossover|C-HR:crossover|Venza:crossover|Highlander:suv|Land Cruiser:suv|Land Cruiser Prado:suv|Fortuner:suv|Sequoia:suv|Hilux:pickup|Tundra:pickup|Alphard:van|Sienna:van|Supra:coupe|GR86:coupe'],
    'UAZ': ['slots', 'round', 'Patriot:suv|Hunter:suv|Pickup:pickup|Profi:van|Buhanka:van|Simbir:suv'],
    'Volkswagen': ['trap', 'slim', 'Polo:sedan|Polo Liftback:liftback|Golf:hatch|Up!:hatch|Beetle:hatch|Scirocco:coupe|Jetta:sedan|Passat:sedan|Passat Variant:wagon|Arteon:liftback|T-Cross:crossover|T-Roc:crossover|Taos:crossover|Tiguan:crossover|Touareg:suv|Teramont:suv|Atlas:suv|Touran:van|Caddy:van|Multivan:van|Transporter:van|Amarok:pickup|ID.3:hatch|ID.4:crossover'],
    'Volvo': ['trap', 'slim', 'S40:sedan|S60:sedan|S80:sedan|S90:sedan|V40:hatch|V50:wagon|V60:wagon|V70:wagon|V90:wagon|C30:hatch|XC40:crossover|XC60:crossover|XC70:wagon|XC90:suv|EX30:crossover|EX90:suv']
  };

  const ALIAS = {
    'тойота': 'Toyota', 'бмв': 'BMW', 'мерседес': 'Mercedes-Benz', 'mercedes': 'Mercedes-Benz', 'ауди': 'Audi',
    'фольксваген': 'Volkswagen', 'vw': 'Volkswagen', 'киа': 'Kia', 'хендай': 'Hyundai', 'хёндэ': 'Hyundai',
    'хундай': 'Hyundai', 'ниссан': 'Nissan', 'мазда': 'Mazda', 'форд': 'Ford', 'хонда': 'Honda', 'рено': 'Renault',
    'шкода': 'Skoda', 'лада': 'Lada', 'ваз': 'Lada', 'vaz': 'Lada', 'уаз': 'UAZ', 'газ': 'GAZ', 'шевроле': 'Chevrolet',
    'опель': 'Opel', 'вольво': 'Volvo', 'лексус': 'Lexus', 'митсубиси': 'Mitsubishi', 'субару': 'Subaru',
    'сузуки': 'Suzuki', 'джили': 'Geely', 'чери': 'Chery', 'хавейл': 'Haval', 'хавал': 'Haval', 'пежо': 'Peugeot',
    'ситроен': 'Citroen', 'тесла': 'Tesla', 'порше': 'Porsche', 'ленд ровер': 'Land Rover', 'джип': 'Jeep',
    'мини': 'Mini', 'москвич': 'Moskvich', 'инфинити': 'Infiniti', 'дэу': 'Daewoo', 'датсун': 'Datsun',
    'сеат': 'Seat', 'фиат': 'Fiat', 'додж': 'Dodge', 'танк': 'Tank', 'чанган': 'Changan', 'бид': 'BYD'
  };

  const DB = {};
  Object.keys(RAW).forEach(function (b) {
    const r = RAW[b], models = {};
    r[2].split('|').forEach(function (p) {
      const i = p.lastIndexOf(':');
      models[p.slice(0, i)] = p.slice(i + 1);
    });
    DB[b] = { grille: r[0], lights: r[1], models: models };
  });

  const low = function (s) { return String(s || '').trim().toLowerCase(); };

  /** Приводит введённую марку к названию из каталога (или null). */
  AH.canonBrand = function (name) {
    const k = low(name);
    if (!k) return null;
    if (ALIAS[k]) return ALIAS[k];
    const names = Object.keys(DB);
    for (let i = 0; i < names.length; i++) if (low(names[i]) === k) return names[i];
    return null;
  };
  AH.brandList = function () { return Object.keys(DB).sort(); };
  AH.modelsFor = function (brand) {
    const b = AH.canonBrand(brand);
    return b ? Object.keys(DB[b].models) : [];
  };
  /** Тип кузова по марке и модели; null, если модель неизвестна. */
  AH.bodyFor = function (brand, model) {
    const b = AH.canonBrand(brand), m = low(model);
    if (!b || !m) return null;
    const ms = DB[b].models, keys = Object.keys(ms);
    for (let i = 0; i < keys.length; i++) if (low(keys[i]) === m) return ms[keys[i]];
    let best = null;
    for (let i = 0; i < keys.length; i++) {
      const k = low(keys[i]);
      if (m.indexOf(k) === 0 && (!best || k.length > low(best).length)) best = keys[i];
    }
    return best ? ms[best] : null;
  };
  AH.brandStyle = function (brand) {
    const b = AH.canonBrand(brand);
    return b ? { grille: DB[b].grille, lights: DB[b].lights } : { grille: 'trap', lights: 'slim' };
  };
  AH.guessColor = function (text) {
    const k = low(text);
    for (let i = 0; i < AH.COLORS.length; i++) if (low(AH.COLORS[i].n) === k) return AH.COLORS[i];
    for (let i = 0; i < AH.COLORS.length; i++) if (k && low(AH.COLORS[i].n).indexOf(k) === 0) return AH.COLORS[i];
    return null;
  };
})(window);
