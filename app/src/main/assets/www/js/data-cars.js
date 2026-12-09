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
    'Chevrolet': ['trap', 'wide', 'Aveo:sedan|Cruze:sedan|Lacetti:sedan|Cobalt:sedan|Spark:hatch|Niva:boxy|Captiva:crossover|Tahoe:suv|Camaro:coupe|Malibu:sedan|Trailblazer:suv|Silverado:pickup'],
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
    'Jeep': ['slots', 'round', 'Wrangler:boxy|Grand Cherokee:suv|Cherokee:crossover|Compass:crossover|Renegade:crossover|Gladiator:pickup'],
    'Kia': ['trap', 'slim', 'Picanto:hatch|Rio:sedan|Rio X:crossover|Ceed:hatch|Cerato:sedan|K3:sedan|K5:sedan|Optima:sedan|Stinger:liftback|Soul:crossover|Seltos:crossover|Sportage:crossover|Sorento:suv|Mohave:suv|Telluride:suv|Carnival:van|EV6:crossover'],
    'Lada': ['trap', 'wide', 'Granta:sedan|Granta Liftback:liftback|Granta Cross:hatch|Vesta:sedan|Vesta SW:wagon|Vesta SW Cross:wagon|Largus:wagon|Kalina:hatch|Kalina Sedan:sedan|Priora:sedan|Priora Hatchback:hatch|Niva Legend:boxy|Niva Travel:crossover|4x4:boxy|XRAY:hatch|Samara:hatch|2106:sedan|2107:sedan|2109:hatch|2110:sedan|2114:hatch'],
    'Land Rover': ['trap', 'wide', 'Defender:boxy|Discovery:suv|Discovery Sport:crossover|Freelander:crossover|Range Rover:suv|Range Rover Sport:suv|Range Rover Velar:crossover|Range Rover Evoque:crossover'],
    'Lexus': ['hex', 'slim', 'IS:sedan|ES:sedan|GS:sedan|LS:sedan|RC:coupe|LC:coupe|CT:hatch|UX:crossover|NX:crossover|RX:crossover|GX:suv|LX:suv'],
    'Mazda': ['trap', 'slim', '2:hatch|3:hatch|3 Sedan:sedan|6:sedan|CX-3:crossover|CX-30:crossover|CX-5:crossover|CX-7:crossover|CX-9:suv|MX-5:coupe|RX-8:coupe|BT-50:pickup'],
    'Mercedes-Benz': ['slats', 'wide', 'A-Class:hatch|B-Class:hatch|C-Class:sedan|CLA:coupe|CLS:coupe|E-Class:sedan|S-Class:sedan|GLA:crossover|GLB:crossover|GLC:crossover|GLE:suv|GLS:suv|G-Class:boxy|V-Class:van|Vito:van|Sprinter:van|AMG GT:coupe|SL:coupe|X-Class:pickup'],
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
    'Suzuki': ['trap', 'slim', 'Swift:hatch|Baleno:hatch|Ignis:hatch|Liana:sedan|Kizashi:sedan|SX4:crossover|Vitara:crossover|Grand Vitara:crossover|Jimny:boxy|Ertiga:van'],
    'Tank': ['trap', 'slim', '300:boxy|500:suv|700:suv'],
    'Tesla': ['blank', 'slim', 'Model 3:sedan|Model S:liftback|Model X:suv|Model Y:crossover|Cybertruck:pickup|Roadster:coupe'],
    'Toyota': ['trap', 'slim', 'Camry:sedan|Corolla:sedan|Avensis:sedan|Corolla Cross:crossover|Yaris:hatch|Auris:hatch|Prius:hatch|RAV4:crossover|C-HR:crossover|Venza:crossover|Highlander:suv|Land Cruiser:suv|Land Cruiser Prado:suv|Fortuner:suv|Sequoia:suv|Hilux:pickup|Tundra:pickup|Alphard:van|Sienna:van|Supra:coupe|GR86:coupe'],
    'UAZ': ['slots', 'round', 'Patriot:boxy|Hunter:boxy|Pickup:pickup|Profi:van|Buhanka:van|Simbir:suv'],
    'Volkswagen': ['trap', 'slim', 'Polo:sedan|Polo Liftback:liftback|Golf:hatch|Up!:hatch|Beetle:hatch|Scirocco:coupe|Jetta:sedan|Passat:sedan|Passat Variant:wagon|Arteon:liftback|T-Cross:crossover|T-Roc:crossover|Taos:crossover|Tiguan:crossover|Touareg:suv|Teramont:suv|Atlas:suv|Touran:van|Caddy:van|Multivan:van|Transporter:van|Amarok:pickup|ID.3:hatch|ID.4:crossover'],
    'Volvo': ['trap', 'slim', 'S40:sedan|S60:sedan|S80:sedan|S90:sedan|V40:hatch|V50:wagon|V60:wagon|V70:wagon|V90:wagon|C30:hatch|XC40:crossover|XC60:crossover|XC70:wagon|XC90:suv|EX30:crossover|EX90:suv'],
    'Acura': ['trap', 'slim', 'ILX:sedan|TLX:sedan|RDX:crossover|MDX:suv|NSX:coupe|RLX:sedan|TSX:sedan|ZDX:crossover'],
    'Alfa Romeo': ['trap', 'slim', 'Giulia:sedan|Stelvio:crossover|Giulietta:hatch|159:sedan|147:hatch|156:sedan|MiTo:hatch|4C:coupe|Brera:coupe|Tonale:crossover'],
    'Aston Martin': ['hex', 'slim', 'DB11:coupe|DB12:coupe|Vantage:coupe|DBX:suv|DBS:coupe|Rapide:liftback|Vanquish:coupe'],
    'Bentley': ['hex', 'round', 'Continental GT:coupe|Flying Spur:sedan|Bentayga:suv|Mulsanne:sedan|Arnage:sedan'],
    'Brilliance': ['trap', 'slim', 'H530:sedan|V5:crossover|M2:sedan|H230:sedan|H320:sedan|M1:wagon'],
    'Buick': ['trap', 'slim', 'Encore:crossover|Enclave:suv|Regal:liftback|LaCrosse:sedan|Envision:crossover|Verano:sedan'],
    'Cadillac': ['trap', 'slim', 'CT4:sedan|CT5:sedan|CT6:sedan|XT4:crossover|XT5:crossover|XT6:suv|Escalade:suv|ATS:sedan|CTS:sedan|SRX:crossover|BLS:sedan|Lyriq:crossover'],
    'Chrysler': ['trap', 'slim', '300C:sedan|Pacifica:van|Voyager:van|Sebring:sedan|PT Cruiser:hatch|Town & Country:van|200:sedan'],
    'Dacia': ['trap', 'slim', 'Logan:sedan|Sandero:hatch|Duster:crossover|Jogger:wagon|Spring:hatch|Lodgy:van|Dokker:van|Solenza:sedan'],
    'Dongfeng': ['trap', 'slim', 'AX7:crossover|Fengon 580:crossover|Fengon 500:crossover|H30 Cross:crossover|S30:sedan|Aeolus:crossover|Shine Max:crossover|Nammi:hatch'],
    'DS': ['trap', 'slim', 'DS 3:crossover|DS 4:hatch|DS 5:hatch|DS 7:crossover|DS 9:sedan'],
    'FAW': ['trap', 'slim', 'Bestune T77:crossover|Bestune T99:suv|Bestune B70:sedan|Besturn X80:crossover|Vita:hatch|Oley:sedan|Jiefang:van'],
    'Ferrari': ['blank', 'slim', '488:coupe|F8 Tributo:coupe|Roma:coupe|812:coupe|SF90:coupe|Purosangue:suv|California:coupe|458:coupe|F12:coupe|GTC4Lusso:wagon|296 GTB:coupe'],
    'Foton': ['trap', 'slim', 'Tunland:pickup|Sauvana:suv|Toano:van|Gratour:van'],
    'GAC': ['trap', 'slim', 'GS8:suv|GS5:crossover|GS3:crossover|GA6:sedan|Emkoo:crossover|Aion S:sedan|Aion Y:crossover|GA4:sedan'],
    'Great Wall': ['trap', 'slim', 'Hover H3:crossover|Hover H5:suv|Hover H6:crossover|Wingle 5:pickup|Wingle 7:pickup|Poer:pickup|Safe:suv|Voleex C30:sedan|Coolbear:hatch|Florid:hatch'],
    'Hongqi': ['trap', 'slim', 'H5:sedan|H9:sedan|HS5:suv|HS7:suv|E-HS9:suv|H7:sedan'],
    'Hummer': ['slots', 'round', 'H1:boxy|H2:suv|H3:suv|EV:pickup'],
    'Iveco': ['trap', 'slim', 'Daily:van|Massif:suv|Eurocargo:van'],
    'JAC': ['trap', 'slim', 'S2:crossover|S3:crossover|S5:crossover|JS4:crossover|T6:pickup|T8:pickup|J7:liftback|J5:sedan|Sunray:van|Refine:van'],
    'Jaguar': ['hex', 'slim', 'XE:sedan|XF:sedan|XJ:sedan|S-Type:sedan|X-Type:sedan|F-Pace:crossover|E-Pace:crossover|F-Type:coupe|I-Pace:crossover|XK:coupe'],
    'Jetour': ['trap', 'slim', 'X70:crossover|X70 Plus:crossover|X90:suv|Dashing:crossover|T2:boxy|T1:crossover'],
    'Kaiyi': ['trap', 'slim', 'X3 Pro:crossover|E5:sedan|X3:crossover'],
    'Lamborghini': ['blank', 'slim', 'Huracan:coupe|Aventador:coupe|Urus:suv|Revuelto:coupe|Gallardo:coupe|Murcielago:coupe|Diablo:coupe'],
    'Lancia': ['trap', 'round', 'Ypsilon:hatch|Delta:hatch|Thesis:sedan|Musa:van|Fulvia:coupe'],
    'Li Auto': ['blank', 'slim', 'L9:suv|L8:suv|L7:suv|L6:suv|One:suv|Mega:van'],
    'Lifan': ['trap', 'slim', 'X60:crossover|X50:crossover|Solano:sedan|Smily:hatch|Breez:sedan|Myway:crossover|Cebrium:sedan|Celliya:sedan'],
    'Lincoln': ['trap', 'slim', 'Navigator:suv|Aviator:suv|Continental:sedan|Corsair:crossover|Nautilus:crossover|MKZ:sedan|MKX:crossover|Town Car:sedan'],
    'Lynk & Co': ['trap', 'slim', '01:crossover|03:sedan|05:crossover|09:suv'],
    'Maserati': ['trap', 'slim', 'Ghibli:sedan|Quattroporte:sedan|Levante:suv|GranTurismo:coupe|MC20:coupe|Grecale:crossover|GranCabrio:coupe'],
    'Maybach': ['slats', 'wide', 'S-Class Maybach:sedan|GLS Maybach:suv|57:sedan|62:sedan'],
    'McLaren': ['blank', 'slim', '720S:coupe|570S:coupe|GT:coupe|Artura:coupe|765LT:coupe|P1:coupe|600LT:coupe'],
    'Neta': ['blank', 'slim', 'V:crossover|U:crossover|S:liftback|X:crossover'],
    'Nio': ['blank', 'slim', 'ES6:crossover|ES7:suv|ES8:suv|ET5:sedan|ET7:sedan|EC6:crossover|EL6:suv'],
    'Ora': ['blank', 'round', 'Good Cat:hatch|Funky Cat:hatch|Black Cat:hatch|Ballet Cat:liftback'],
    'Polestar': ['blank', 'slim', 'Polestar 2:liftback|Polestar 3:suv|Polestar 4:crossover|Polestar 1:coupe'],
    'Ravon': ['trap', 'wide', 'Nexia R3:sedan|Gentra:sedan|R2:hatch|R4:sedan|Matiz:hatch'],
    'Rolls-Royce': ['trap', 'round', 'Ghost:sedan|Phantom:sedan|Cullinan:suv|Wraith:coupe|Dawn:coupe|Spectre:coupe|Silver Shadow:sedan'],
    'Saab': ['trap', 'slim', '9-3:sedan|9-5:sedan|9-3X:wagon|900:hatch|9000:hatch|9-4X:crossover'],
    'Skywell': ['blank', 'slim', 'ET5:crossover|HT-i:crossover'],
    'Smart': ['trap', 'round', 'Fortwo:hatch|Forfour:hatch|Roadster:coupe|#1:crossover|#3:crossover'],
    'SsangYong': ['trap', 'slim', 'Actyon:crossover|Actyon Sports:pickup|Kyron:suv|Rexton:suv|Tivoli:crossover|Korando:crossover|Musso:pickup|Stavic:van|Rodius:van|Torres:crossover'],
    'Tagaz': ['trap', 'slim', 'Tager:suv|Vega:sedan|Aquila:sedan|Road Partner:suv|Hardy:suv'],
    'Voyah': ['blank', 'slim', 'Free:crossover|Dream:van|Passion:sedan|Courage:suv'],
    'Wey': ['trap', 'slim', 'VV7:crossover|VV5:crossover|VV6:crossover|Coffee 01:suv|Coffee 02:suv'],
    'Xpeng': ['blank', 'slim', 'P7:liftback|G9:suv|G6:crossover|G3:crossover|P5:sedan|X9:van'],
    'Zeekr': ['blank', 'slim', '001:liftback|007:sedan|009:van|X:crossover|7X:crossover'],
    'Zotye': ['trap', 'slim', 'T600:crossover|Coupa:crossover|Z300:sedan|Z500:sedan|SR9:crossover']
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
    'сеат': 'Seat', 'акура': 'Acura', 'альфа ромео': 'Alfa Romeo', 'бентли': 'Bentley', 'кадиллак': 'Cadillac', 'крайслер': 'Chrysler', 'дачия': 'Dacia', 'ферpари': 'Ferrari', 'феррари': 'Ferrari', 'ягуар': 'Jaguar', 'ламборгини': 'Lamborghini', 'линкольн': 'Lincoln', 'мазерати': 'Maserati', 'майбах': 'Maybach', 'макларен': 'McLaren', 'полестар': 'Polestar', 'ролс ройс': 'Rolls-Royce', 'ролс-ройс': 'Rolls-Royce', 'смарт': 'Smart', 'сангйонг': 'SsangYong', 'санг йонг': 'SsangYong', 'тагаз': 'Tagaz', 'зикр': 'Zeekr', 'джак': 'JAC', 'грейт волл': 'Great Wall', 'гелери': 'Geely', 'лифан': 'Lifan', 'ли авто': 'Li Auto', 'нио': 'Nio', 'хунцы': 'Hongqi', 'хаммер': 'Hummer', 'ивеко': 'Iveco', 'бьюик': 'Buick', 'астон мартин': 'Aston Martin', 'сааб': 'Saab', 'ситроен': 'Citroen', 'омода': 'Omoda', 'эксид': 'Exeed', 'джетур': 'Jetour', 'сяопэн': 'Xpeng', 'фиат': 'Fiat', 'додж': 'Dodge', 'танк': 'Tank', 'чанган': 'Changan', 'бид': 'BYD'
  };

  AH._alias = ALIAS;
  const DB = {};
  Object.keys(RAW).forEach(function (b) {
    const r = RAW[b], models = {};
    r[2].split('|').forEach(function (p) {
      const i = p.lastIndexOf(':');
      models[p.slice(0, i)] = p.slice(i + 1);
    });
    DB[b] = { grille: r[0], lights: r[1], models: models };
  });

  /** Добавляет модели в каталог: 'Модель:кузов|...'; если марки нет — создаёт её. */
  AH.addModels = function (brand, list, grille, lights) {
    const b = AH.canonBrand(brand) || brand;
    DB[b] = DB[b] || { grille: grille || 'trap', lights: lights || 'slim', models: {} };
    list.split('|').forEach(function (p) {
      const i = p.lastIndexOf(':');
      if (i > 0 && !DB[b].models[p.slice(0, i)]) DB[b].models[p.slice(0, i)] = p.slice(i + 1);
    });
  };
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
