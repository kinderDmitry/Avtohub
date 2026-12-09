/* Габариты моделей (м): длина, ширина, высота, колёсная база — значения справочные, ±2–3% и зависят от поколения.
   Флаги: R — рейлинги, S — запаска на задней двери, P — спойлер, H — повышенный клиренс, E — электромобиль, X — «икс»-образная решётка Lada. */
(function (g) {
  'use strict';
  const AH = (g.AH = g.AH || {});

  const DIMS_RAW = {
    'Toyota': 'Camry:4.88,1.84,1.44,2.82|Corolla:4.63,1.78,1.44,2.70|Avensis:4.76,1.81,1.48,2.70|Corolla Cross:4.46,1.83,1.62,2.64|Yaris:3.94,1.75,1.50,2.55|Auris:4.33,1.76,1.47,2.60|Prius:4.58,1.76,1.47,2.70|RAV4:4.60,1.855,1.685,2.69,R|C-HR:4.36,1.80,1.56,2.64|Venza:4.80,1.91,1.69,2.69|Highlander:4.95,1.93,1.73,2.85,R|Land Cruiser:4.95,1.98,1.95,2.85,RH|Land Cruiser Prado:4.78,1.885,1.89,2.79,RS|Fortuner:4.80,1.86,1.84,2.75|Sequoia:5.20,2.03,1.95,3.10|Hilux:5.33,1.855,1.815,3.09|Tundra:5.89,2.03,1.96,3.70|Alphard:4.95,1.85,1.95,3.00|Sienna:5.18,1.99,1.78,3.06|Supra:4.38,1.85,1.29,2.47,P|GR86:4.26,1.775,1.31,2.58,P',
    'Lada': 'Granta:4.26,1.70,1.50,2.47|Granta Liftback:4.26,1.70,1.50,2.47|Granta Cross:4.25,1.76,1.55,2.47,H|Vesta:4.41,1.76,1.50,2.64,X|Vesta SW:4.41,1.76,1.51,2.64,XR|Vesta SW Cross:4.42,1.78,1.60,2.64,XRH|Largus:4.47,1.75,1.64,2.91,R|Kalina:3.89,1.70,1.50,2.47|Kalina Sedan:4.04,1.70,1.50,2.47|Priora:4.35,1.68,1.42,2.49|Priora Hatchback:4.21,1.68,1.42,2.49|Niva Legend:3.74,1.68,1.64,2.20|Niva Travel:4.06,1.74,1.65,2.45|4x4:3.74,1.68,1.64,2.20|XRAY:4.17,1.77,1.57,2.59,X|Samara:4.01,1.65,1.40,2.46|2106:4.17,1.61,1.43,2.42|2107:4.13,1.62,1.44,2.42|2109:4.01,1.65,1.40,2.46|2110:4.25,1.68,1.42,2.49|2114:4.12,1.65,1.50,2.46',
    'Hyundai': 'Solaris:4.41,1.74,1.47,2.60|Accent:4.37,1.70,1.46,2.57|Elantra:4.68,1.80,1.43,2.72|Sonata:4.90,1.86,1.45,2.84|Getz:3.81,1.69,1.49,2.46|i20:4.04,1.74,1.50,2.58|i30:4.34,1.80,1.45,2.65|Creta:4.30,1.79,1.63,2.59,R|Tucson:4.50,1.87,1.65,2.68,R|Kona:4.20,1.80,1.57,2.60|Santa Fe:4.78,1.89,1.68,2.77,R|Palisade:4.98,1.98,1.75,2.90,R|Ioniq 5:4.64,1.89,1.60,3.00,E|Starex:5.15,1.92,1.93,3.20|Staria:5.25,1.99,1.99,3.27',
    'Kia': 'Picanto:3.60,1.59,1.48,2.40|Rio:4.40,1.74,1.47,2.60|Rio X:4.39,1.78,1.50,2.60|Ceed:4.31,1.80,1.45,2.65|Cerato:4.64,1.80,1.44,2.70|K3:4.64,1.80,1.44,2.70|K5:4.90,1.86,1.45,2.85|Optima:4.85,1.86,1.47,2.80|Stinger:4.83,1.87,1.40,2.91|Soul:4.14,1.80,1.60,2.57|Seltos:4.37,1.80,1.62,2.63,R|Sportage:4.50,1.87,1.65,2.68,R|Sorento:4.81,1.90,1.70,2.80,R|Mohave:4.88,1.92,1.78,2.90,R|Telluride:5.00,1.99,1.75,2.90,R|Carnival:5.15,1.98,1.76,3.09|EV6:4.68,1.88,1.55,2.90,E',
    'Volkswagen': 'Polo:4.39,1.74,1.47,2.55|Polo Liftback:4.39,1.74,1.47,2.55|Golf:4.26,1.79,1.48,2.63|Up!:3.60,1.65,1.50,2.42|Beetle:4.28,1.81,1.49,2.54|Scirocco:4.26,1.81,1.40,2.58|Jetta:4.70,1.80,1.46,2.69|Passat:4.77,1.83,1.46,2.79|Passat Variant:4.77,1.83,1.50,2.79,R|Arteon:4.86,1.87,1.43,2.84|T-Cross:4.11,1.76,1.56,2.55|T-Roc:4.23,1.82,1.57,2.59|Taos:4.46,1.84,1.64,2.68|Tiguan:4.51,1.84,1.66,2.68,R|Touareg:4.88,1.98,1.70,2.90,R|Teramont:5.04,1.99,1.78,2.98,R|Atlas:5.04,1.98,1.78,2.98,R|Touran:4.53,1.83,1.66,2.79|Caddy:4.50,1.79,1.83,2.68|Multivan:4.90,1.90,1.97,3.00|Transporter:5.00,1.90,1.97,3.00|Amarok:5.25,1.95,1.83,3.10|ID.3:4.26,1.81,1.57,2.77,E|ID.4:4.58,1.85,1.64,2.77,E',
    'Skoda': 'Fabia:4.00,1.73,1.46,2.46|Rapid:4.48,1.71,1.46,2.60|Octavia:4.67,1.81,1.47,2.69|Octavia Combi:4.67,1.81,1.47,2.69,R|Superb:4.86,1.86,1.47,2.84|Superb Combi:4.86,1.86,1.47,2.84,R|Scala:4.36,1.79,1.47,2.65|Kamiq:4.24,1.79,1.53,2.64|Karoq:4.38,1.84,1.60,2.64,R|Kodiaq:4.70,1.88,1.66,2.79,R|Yeti:4.22,1.79,1.69,2.58|Enyaq:4.65,1.88,1.62,2.77,E|Roomster:4.21,1.68,1.60,2.62',
    'Renault': 'Logan:4.36,1.74,1.52,2.63|Symbol:4.25,1.70,1.52,2.63|Fluence:4.62,1.81,1.48,2.70|Sandero:4.07,1.73,1.52,2.59|Sandero Stepway:4.08,1.76,1.55,2.59,H|Clio:4.06,1.73,1.43,2.59|Megane:4.36,1.81,1.45,2.67|Duster:4.34,1.80,1.69,2.67,R|Kaptur:4.33,1.81,1.61,2.67|Captur:4.23,1.79,1.57,2.64|Arkana:4.55,1.82,1.57,2.72|Koleos:4.67,1.84,1.67,2.71,R|Scenic:4.41,1.81,1.65,2.70|Kangoo:4.28,1.83,1.83,2.70|Master:5.55,2.07,2.50,3.18|Trafic:5.06,1.96,1.97,3.10',
    'Nissan': 'Almera:4.65,1.70,1.52,2.70|Primera:4.64,1.76,1.48,2.68|Sentra:4.64,1.80,1.50,2.70|Teana:4.88,1.83,1.48,2.78|Tiida:4.30,1.70,1.54,2.60|Note:4.10,1.70,1.53,2.60|Micra:3.99,1.74,1.46,2.53|Leaf:4.48,1.79,1.54,2.70,E|Juke:4.14,1.80,1.57,2.53|Qashqai:4.39,1.84,1.60,2.65|X-Trail:4.64,1.82,1.72,2.71,R|Murano:4.89,1.90,1.69,2.82|Terrano:4.34,1.82,1.67,2.67|Pathfinder:5.00,1.96,1.77,2.90,R|Patrol:5.15,1.99,1.95,3.07,H|Navara:5.26,1.85,1.78,3.15|GT-R:4.71,1.90,1.37,2.78|370Z:4.25,1.85,1.32,2.55',
    'Mazda': '2:4.06,1.70,1.50,2.57|3:4.46,1.80,1.43,2.73|3 Sedan:4.66,1.80,1.44,2.73|6:4.87,1.84,1.45,2.83|CX-3:4.28,1.77,1.54,2.57|CX-30:4.40,1.80,1.54,2.66|CX-5:4.55,1.84,1.68,2.70,R|CX-7:4.68,1.87,1.65,2.75|CX-9:5.07,1.97,1.75,2.96,R|MX-5:3.92,1.74,1.23,2.31|RX-8:4.43,1.77,1.34,2.70|BT-50:5.28,1.85,1.79,3.10',
    'Ford': 'Fiesta:4.04,1.72,1.48,2.49|Focus:4.36,1.82,1.48,2.65|Focus Sedan:4.53,1.82,1.48,2.65|Mondeo:4.87,1.85,1.48,2.85|Kuga:4.52,1.84,1.69,2.69,R|EcoSport:4.09,1.77,1.65,2.52,S|Explorer:5.04,2.00,1.78,3.02,R|Edge:4.78,1.93,1.69,2.85|Mustang:4.78,1.92,1.38,2.72,P|Ranger:5.36,1.86,1.82,3.22|F-150:5.89,2.03,1.96,3.69|Transit:5.53,2.06,2.10,3.30|S-Max:4.80,1.92,1.66,2.85|Galaxy:4.85,1.92,1.75,2.85',
    'Honda': 'Civic:4.67,1.80,1.41,2.70|Civic Hatchback:4.52,1.80,1.43,2.70|Accord:4.89,1.85,1.45,2.83|CR-V:4.60,1.85,1.68,2.66,R|HR-V:4.33,1.77,1.60,2.61|Pilot:4.95,1.99,1.78,2.82,R|Fit:4.05,1.70,1.53,2.53|Jazz:4.05,1.70,1.53,2.53|Insight:4.68,1.82,1.41,2.70|Odyssey:4.83,1.82,1.69,2.85|Legend:4.99,1.85,1.45,2.85|Stepwgn:4.69,1.69,1.84,2.89',
    'BMW': '1 Series:4.32,1.80,1.43,2.67|2 Series:4.43,1.77,1.38,2.69|3 Series:4.71,1.83,1.44,2.85|4 Series:4.77,1.85,1.38,2.85|5 Series:4.94,1.87,1.47,2.97|7 Series:5.10,1.90,1.48,3.07|X1:4.44,1.82,1.60,2.69|X2:4.36,1.82,1.53,2.67|X3:4.71,1.89,1.68,2.86|X4:4.75,1.92,1.62,2.86|X5:4.92,2.00,1.74,2.98,R|X6:4.94,2.00,1.70,2.98|X7:5.15,2.00,1.84,3.11,R|Z4:4.32,1.86,1.30,2.47|M3:4.79,1.90,1.43,2.86,P|M5:4.97,1.90,1.47,2.98|i3:4.01,1.78,1.60,2.57,E|i4:4.78,1.85,1.45,2.86,E|iX:4.95,1.97,1.70,3.00,E',
    'Mercedes-Benz': 'A-Class:4.42,1.80,1.44,2.73|B-Class:4.42,1.79,1.56,2.73|C-Class:4.69,1.81,1.44,2.84|CLA:4.69,1.83,1.44,2.73|CLS:4.99,1.89,1.43,2.94|E-Class:4.92,1.85,1.46,2.94|S-Class:5.25,1.90,1.50,3.11|GLA:4.41,1.83,1.61,2.73|GLB:4.64,1.83,1.66,2.83|GLC:4.66,1.89,1.64,2.87,R|GLE:4.92,2.00,1.77,2.99,R|GLS:5.21,2.03,1.82,3.14,R|G-Class:4.82,1.93,1.97,2.89,S|V-Class:5.14,1.93,1.88,3.20|Vito:5.14,1.93,1.91,3.20|Sprinter:5.93,1.99,2.43,3.67|AMG GT:4.55,1.96,1.29,2.63|SL:4.70,1.91,1.32,2.70|X-Class:5.34,1.92,1.82,3.15',
    'Audi': 'A1:4.04,1.74,1.42,2.56|A3:4.34,1.82,1.43,2.64|A3 Sedan:4.46,1.82,1.43,2.64|A4:4.76,1.84,1.43,2.82|A4 Avant:4.76,1.84,1.44,2.82,R|A5:4.67,1.85,1.37,2.82|A6:4.94,1.89,1.46,2.92|A6 Avant:4.94,1.89,1.47,2.92,R|A7:4.97,1.91,1.42,2.93|A8:5.30,1.95,1.47,3.13|Q2:4.19,1.79,1.51,2.60|Q3:4.48,1.85,1.61,2.68|Q5:4.68,1.89,1.66,2.82,R|Q7:5.06,1.97,1.74,2.99,R|Q8:4.99,1.99,1.71,2.99|TT:4.18,1.83,1.35,2.51|e-tron:4.90,1.94,1.62,2.93,E|RS6:4.99,1.95,1.46,2.93,RP|80:4.48,1.70,1.40,2.61|100:4.79,1.81,1.43,2.69',
    'Volvo': 'S40:4.47,1.72,1.45,2.64|S60:4.76,1.85,1.43,2.87|S80:4.85,1.86,1.49,2.83|S90:4.96,1.88,1.44,2.94|V40:4.37,1.79,1.45,2.65|V50:4.52,1.77,1.45,2.64|V60:4.76,1.85,1.43,2.87,R|V70:4.82,1.84,1.55,2.82,R|V90:4.94,1.88,1.47,2.94,R|C30:4.25,1.78,1.45,2.64|XC40:4.43,1.86,1.65,2.70|XC60:4.69,1.90,1.66,2.87,R|XC70:4.84,1.88,1.67,2.82,R|XC90:4.95,1.92,1.78,2.98,R|EX30:4.23,1.84,1.56,2.65,E|EX90:5.04,1.96,1.75,2.99,E',
    'Mitsubishi': 'Lancer:4.57,1.76,1.49,2.64|Galant:4.84,1.84,1.46,2.75|Carisma:4.48,1.71,1.42,2.55|Colt:3.87,1.70,1.55,2.50|ASX:4.30,1.77,1.63,2.67|Outlander:4.70,1.82,1.71,2.67,R|Eclipse Cross:4.40,1.81,1.69,2.67|Pajero:4.90,1.88,1.88,2.78,SH|Pajero Sport:4.78,1.82,1.80,2.80,R|L200:5.30,1.82,1.78,3.00',
    'Subaru': 'Impreza:4.46,1.78,1.48,2.67|Impreza Sedan:4.62,1.78,1.47,2.67|Legacy:4.84,1.84,1.51,2.75|Outback:4.82,1.84,1.68,2.75,R|Levorg:4.69,1.78,1.49,2.65,R|Forester:4.62,1.82,1.73,2.67,R|XV:4.46,1.80,1.62,2.67,R|Crosstrek:4.48,1.80,1.62,2.67,R|WRX:4.59,1.79,1.47,2.65,P|BRZ:4.24,1.78,1.30,2.58,P|Tribeca:4.86,1.88,1.72,2.75',
    'Suzuki': 'Swift:3.84,1.73,1.50,2.45|Baleno:3.99,1.74,1.47,2.52|Ignis:3.70,1.69,1.60,2.43|Liana:4.31,1.71,1.54,2.50|Kizashi:4.65,1.82,1.48,2.70|SX4:4.13,1.76,1.62,2.50|Vitara:4.18,1.78,1.61,2.50|Grand Vitara:4.06,1.78,1.69,2.64,S|Jimny:3.65,1.65,1.72,2.25,S|Ertiga:4.39,1.73,1.69,2.74',
    'Lexus': 'IS:4.71,1.84,1.43,2.80|ES:4.98,1.87,1.44,2.87|GS:4.88,1.84,1.45,2.85|LS:5.24,1.90,1.46,3.13|RC:4.70,1.84,1.39,2.73|LC:4.77,1.92,1.35,2.87|CT:4.32,1.77,1.45,2.60|UX:4.50,1.84,1.54,2.64|NX:4.66,1.87,1.65,2.69,R|RX:4.89,1.90,1.69,2.79,R|GX:4.88,1.88,1.89,2.79,RS|LX:5.08,1.98,1.88,2.85,RH',
    'Geely': 'Atlas:4.52,1.83,1.69,2.67|Atlas Pro:4.53,1.84,1.69,2.68|Coolray:4.33,1.80,1.61,2.60|Tugella:4.60,1.88,1.69,2.74|Monjaro:4.78,1.90,1.69,2.85,R|Emgrand:4.64,1.79,1.48,2.65|Okavango:4.77,1.89,1.71,2.80|Preface:4.78,1.86,1.46,2.83|Geometry C:4.43,1.81,1.57,2.70,E',
    'Chery': 'Tiggo 2:4.20,1.76,1.65,2.51|Tiggo 4:4.31,1.84,1.65,2.61|Tiggo 7 Pro:4.50,1.84,1.70,2.67|Tiggo 8 Pro:4.72,1.86,1.70,2.71,R|Arrizo 8:4.78,1.84,1.48,2.74|Omoda C5:4.40,1.83,1.59,2.63',
    'Haval': 'Jolion:4.47,1.84,1.62,2.70|F7:4.62,1.85,1.69,2.73|F7x:4.62,1.85,1.66,2.73|H6:4.65,1.88,1.72,2.74|Dargo:4.62,1.93,1.78,2.74,R|H9:4.86,1.93,1.97,2.80,S|M6:4.52,1.84,1.70,2.60',
    'UAZ': 'Patriot:4.75,1.90,1.91,2.76,S|Hunter:4.10,1.78,2.00,2.38,S|Pickup:5.12,1.90,1.92,2.76|Profi:5.54,2.10,2.30,3.00|Buhanka:4.36,1.94,2.06,2.30|Simbir:4.78,1.90,1.95,2.76',
    'GAZ': 'Volga:4.88,1.80,1.42,2.80|Siber:4.83,1.80,1.50,2.70|Gazelle:5.50,2.07,2.20,2.90|Gazelle Next:5.55,2.05,2.20,3.00|Sobol:5.14,2.07,2.10,2.76',
    'Chevrolet': 'Aveo:4.40,1.74,1.52,2.52|Cruze:4.60,1.79,1.48,2.69|Lacetti:4.50,1.72,1.45,2.60|Cobalt:4.47,1.74,1.50,2.62|Spark:3.64,1.60,1.52,2.38|Niva:4.05,1.77,1.65,2.45,S|Captiva:4.67,1.85,1.76,2.71,R|Tahoe:5.18,2.04,1.89,2.95,R|Camaro:4.78,1.90,1.35,2.81,P|Malibu:4.86,1.85,1.46,2.74|Trailblazer:4.88,1.90,1.84,2.85,R|Silverado:5.89,2.03,1.92,3.75',
    'Opel': 'Corsa:4.06,1.73,1.49,2.51|Astra:4.42,1.81,1.50,2.69|Astra Sedan:4.66,1.81,1.50,2.69|Astra Sports Tourer:4.70,1.81,1.52,2.69,R|Vectra:4.60,1.74,1.46,2.70|Insignia:4.90,1.86,1.50,2.84|Mokka:4.28,1.78,1.65,2.56|Crossland:4.21,1.76,1.60,2.60|Grandland:4.48,1.84,1.60,2.68|Antara:4.58,1.85,1.70,2.71|Zafira:4.67,1.88,1.66,2.76|Meriva:4.29,1.76,1.62,2.64|Vivaro:4.99,1.96,1.97,3.10',
    'Peugeot': '108:3.47,1.62,1.47,2.34|208:4.06,1.75,1.43,2.54|301:4.44,1.74,1.50,2.65|308:4.25,1.80,1.46,2.62|408:4.69,1.85,1.50,2.79|508:4.75,1.86,1.40,2.80|2008:4.30,1.77,1.56,2.61|3008:4.45,1.84,1.62,2.68|5008:4.64,1.84,1.65,2.84|Partner:4.38,1.81,1.80,2.73|Expert:4.96,1.92,1.94,3.12|Boxer:5.41,2.05,2.50,3.45',
    'Citroen': 'C1:3.47,1.62,1.46,2.34|C3:3.99,1.75,1.47,2.54|C4:4.33,1.79,1.49,2.61|C4 Sedan:4.60,1.79,1.50,2.71|C5:4.78,1.86,1.46,2.82|C5 Aircross:4.50,1.85,1.69,2.73|C-Elysee:4.43,1.75,1.47,2.65|Berlingo:4.40,1.85,1.85,2.73|Jumpy:4.96,1.92,1.94,3.12|DS3:3.95,1.72,1.46,2.46',
    'Daewoo': 'Nexia:4.48,1.66,1.40,2.52|Matiz:3.50,1.50,1.50,2.34|Lanos:4.24,1.71,1.43,2.52|Gentra:4.40,1.71,1.45,2.52|Espero:4.52,1.72,1.40,2.57|Nubira:4.52,1.73,1.44,2.57',
    'Datsun': 'on-DO:4.34,1.70,1.50,2.47|mi-DO:3.95,1.70,1.50,2.47',
    'Dodge': 'Charger:5.01,1.91,1.48,3.05,P|Challenger:5.02,1.92,1.45,2.95,P|Durango:5.11,1.93,1.80,3.04,R|Caliber:4.41,1.80,1.52,2.63|RAM:5.82,2.08,1.97,3.57|Journey:4.89,1.88,1.70,2.89',
    'Exeed': 'TXL:4.78,1.89,1.69,2.75|VX:4.97,1.96,1.73,2.90|LX:4.46,1.84,1.65,2.67|RX:4.82,1.96,1.73,2.82',
    'Fiat': '500:3.57,1.63,1.49,2.30|Panda:3.65,1.64,1.55,2.30|Punto:4.06,1.69,1.49,2.51|Tipo:4.53,1.79,1.49,2.64|Doblo:4.40,1.83,1.85,2.76|Ducato:5.99,2.05,2.52,3.45',
    'Genesis': 'G70:4.69,1.85,1.40,2.84|G80:4.99,1.93,1.46,3.01|G90:5.28,1.93,1.49,3.16|GV60:4.52,1.89,1.58,2.90,E|GV70:4.72,1.91,1.64,2.87|GV80:4.95,1.97,1.72,2.95,R',
    'Infiniti': 'Q50:4.80,1.82,1.45,2.85|Q60:4.69,1.85,1.39,2.85|QX50:4.69,1.90,1.66,2.80|QX60:5.05,1.97,1.74,2.90,R|QX70:4.86,1.93,1.68,2.88|QX80:5.30,2.03,1.95,3.07,RH|FX35:4.86,1.93,1.68,2.88|G37:4.65,1.82,1.38,2.85|M37:4.90,1.85,1.51,2.90',
    'Jeep': 'Wrangler:4.88,1.89,1.84,3.01,S|Grand Cherokee:4.88,1.94,1.80,2.91,R|Cherokee:4.62,1.86,1.67,2.70|Compass:4.40,1.81,1.64,2.64|Renegade:4.24,1.80,1.67,2.57|Gladiator:5.60,1.93,1.85,3.49',
    'Land Rover': 'Defender:5.02,1.99,1.97,3.02,S|Discovery:4.97,2.07,1.89,2.92,R|Discovery Sport:4.60,1.90,1.73,2.74,R|Freelander:4.50,1.91,1.74,2.66|Range Rover:5.05,2.00,1.87,2.99,R|Range Rover Sport:4.88,1.98,1.80,2.92,R|Range Rover Velar:4.80,1.93,1.67,2.87|Range Rover Evoque:4.37,1.90,1.65,2.68',
    'Mini': 'Cooper:3.86,1.73,1.43,2.49|Clubman:4.25,1.80,1.44,2.67|Countryman:4.30,1.82,1.56,2.67,R|Cabrio:3.85,1.73,1.41,2.49',
    'Moskvich': '3:4.46,1.81,1.66,2.65|412:4.12,1.55,1.47,2.40|2141:4.35,1.70,1.40,2.58',
    'Porsche': '911:4.52,1.85,1.30,2.45,P|718 Cayman:4.38,1.80,1.30,2.48|718 Boxster:4.39,1.80,1.28,2.48|Panamera:5.05,1.94,1.42,2.95|Macan:4.70,1.93,1.62,2.81|Cayenne:4.93,1.98,1.70,2.90,R|Taycan:4.96,1.97,1.38,2.90,E',
    'Seat': 'Ibiza:4.06,1.78,1.43,2.56|Leon:4.28,1.80,1.46,2.64|Toledo:4.48,1.74,1.46,2.60|Arona:4.14,1.78,1.55,2.57|Ateca:4.36,1.84,1.60,2.64|Tarraco:4.74,1.84,1.67,2.79|Alhambra:4.85,1.90,1.74,2.92',
    'Tank': '300:4.76,1.93,1.90,2.75,S|500:5.08,1.99,1.93,2.85',
    'Tesla': 'Model 3:4.69,1.85,1.44,2.88,E|Model S:4.98,1.96,1.44,2.96,E|Model X:5.04,2.00,1.68,2.96,E|Model Y:4.75,1.92,1.62,2.89,E|Cybertruck:5.68,2.03,1.90,3.55,E|Roadster:3.95,1.87,1.13,2.35,E',
    'BYD': 'Han:4.98,1.96,1.48,2.92,E|Seal:4.80,1.88,1.46,2.92,E|Tang:4.87,1.95,1.72,2.82,E|Song Plus:4.78,1.89,1.66,2.77,E|Atto 3:4.46,1.88,1.62,2.72,E|Dolphin:4.07,1.77,1.57,2.70,E|Qin:4.76,1.84,1.50,2.72,E|Yuan Plus:4.46,1.88,1.62,2.72,E',
    'Changan': 'CS35 Plus:4.43,1.83,1.66,2.65|CS55 Plus:4.52,1.87,1.65,2.66|CS75 Plus:4.67,1.87,1.67,2.77|UNI-K:4.87,1.92,1.69,2.90|UNI-T:4.52,1.87,1.56,2.71|UNI-V:4.73,1.84,1.43,2.75|Eado:4.67,1.83,1.48,2.69|Alsvin:4.54,1.71,1.50,2.60|Hunter:5.33,1.93,1.88,3.20',
    'Omoda': 'C5:4.40,1.83,1.59,2.63|S5:4.64,1.83,1.48,2.65'
  };

  const low = function (s) { return String(s || '').trim().toLowerCase(); };
  const DIMS = {};
  Object.keys(DIMS_RAW).forEach(function (b) {
    DIMS[b] = {};
    DIMS_RAW[b].split('|').forEach(function (e) {
      const i = e.lastIndexOf(':'), name = e.slice(0, i), a = e.slice(i + 1).split(',');
      DIMS[b][low(name)] = { L: +a[0], W: +a[1], H: +a[2], wb: +a[3], f: a[4] || '' };
    });
  });
  const FLAG = function (f) {
    return { rails: f.indexOf('R') >= 0 ? true : undefined, spare: f.indexOf('S') >= 0 ? true : undefined, spoiler: f.indexOf('P') >= 0, hi: f.indexOf('H') >= 0, ev: f.indexOf('E') >= 0, xface: f.indexOf('X') >= 0 };
  };

  /** Габариты и флаги модели или null. */
  AH.dimsFor = function (brand, model) {
    const b = AH.canonBrand(brand), m = low(model);
    if (!b || !m || !DIMS[b]) return null;
    let d = DIMS[b][m];
    if (!d) {
      let best = '';
      Object.keys(DIMS[b]).forEach(function (k) { if (m.indexOf(k) === 0 && k.length > best.length) best = k; });
      d = best ? DIMS[b][best] : null;
    }
    return d ? { L: d.L, W: d.W, H: d.H, wb: d.wb, flags: FLAG(d.f) } : null;
  };

  /* Фирменные черты марок: решётка, фары, значок. */
  const STYLE = {
    'BMW': { grille: 'kidney', lights: 'slim', emblem: 'roundel' }, 'Audi': { grille: 'hex', lights: 'slim' },
    'Mercedes-Benz': { grille: 'slats', lights: 'wide', emblem: 'star' }, 'Volkswagen': { grille: 'vw', lights: 'slim', emblem: 'roundel' },
    'Skoda': { grille: 'hex', lights: 'slim' }, 'Kia': { grille: 'tiger', lights: 'slim' }, 'Hyundai': { grille: 'cascade', lights: 'slim' },
    'Lexus': { grille: 'spindle', lights: 'slim' }, 'Volvo': { grille: 'diag', lights: 'slim' }, 'Renault': { grille: 'trap', lights: 'slim', emblem: 'diamond' },
    'Subaru': { grille: 'hex', lights: 'slim' }, 'Lada': { grille: 'trap', lights: 'wide' }
  };
  AH.styleFor = function (brand, model) {
    const b = AH.canonBrand(brand), base = AH.brandStyle(brand), ov = (b && STYLE[b]) || {};
    const st = Object.assign({}, base, ov);
    const d = AH.dimsFor(brand, model);
    if (d && d.flags.xface) st.grille = 'xface';
    if (d && d.flags.ev) { st.grille = 'blank'; st.ev = true; }
    if (['Tesla', 'BYD', 'Zeekr', 'Li Auto', 'Nio', 'Xpeng', 'Polestar', 'Ora', 'Voyah', 'Neta', 'Skywell'].indexOf(b) >= 0) st.ev = true;
    return st;
  };
  AH.BODIES.boxy = 'Внедорожник (угловатый)';

  /* ---------- Подсказки при вводе ---------- */
  const POPULAR = ['Toyota', 'Lada', 'Kia', 'Hyundai', 'Volkswagen', 'Renault', 'Skoda', 'Nissan', 'BMW', 'Mercedes-Benz', 'Ford', 'Mazda'];
  const aliasOf = {};
  Object.keys(AH._alias || {}).forEach(function (k) { (aliasOf[AH._alias[k]] = aliasOf[AH._alias[k]] || []).push(k); });
  const cap = function (s) { return s.replace(/(^|\s)\S/g, function (m) { return m.toUpperCase(); }); };

  AH.suggestBrands = function (q) {
    q = low(q);
    const names = q ? AH.brandList() : POPULAR;
    const out = [];
    names.forEach(function (n) {
      const al = aliasOf[n] || [], all = [low(n)].concat(al);
      let sc = -1;
      all.forEach(function (a) { if (a.indexOf(q) === 0) sc = Math.max(sc, 2); else if (q && a.indexOf(q) > 0) sc = Math.max(sc, 1); });
      if (!q) sc = 1;
      if (sc > 0) out.push({ text: n, hint: al.length ? cap(al[0]) : '', score: sc });
    });
    out.sort(function (a, b) { return b.score - a.score || (q ? a.text.length - b.text.length : 0); });
    return out.slice(0, 7);
  };
  AH.suggestModels = function (brand, q) {
    const b = AH.canonBrand(brand);
    if (!b) return [];
    q = low(q);
    const out = [];
    AH.modelsFor(b).forEach(function (m) {
      const k = low(m);
      let sc = !q ? 1 : k.indexOf(q) === 0 ? 2 : k.indexOf(q) > 0 ? 1 : 0;
      if (sc > 0) {
        const body = AH.bodyFor(b, m), d = AH.dimsFor(b, m);
        out.push({ text: m, hint: (AH.BODIES[body] || '') + (d ? ' · ' + String(d.L).replace('.', ',') + ' м' : ''), score: sc });
      }
    });
    out.sort(function (a, b) { return b.score - a.score; });
    return out.slice(0, 8);
  };

  /* ---------- Расшифровка VIN ---------- */
  const WMI = {
    WVW: 'Volkswagen', WV1: 'Volkswagen', WV2: 'Volkswagen', WAU: 'Audi', WA1: 'Audi', TRU: 'Audi', WBA: 'BMW', WBS: 'BMW', WBY: 'BMW', X4X: 'BMW', LBV: 'BMW', WMW: 'Mini',
    WDB: 'Mercedes-Benz', WDC: 'Mercedes-Benz', WDD: 'Mercedes-Benz', WDF: 'Mercedes-Benz', W1K: 'Mercedes-Benz', W1V: 'Mercedes-Benz', W1N: 'Mercedes-Benz', LE4: 'Mercedes-Benz',
    WP0: 'Porsche', WP1: 'Porsche', WF0: 'Ford', Z6F: 'Ford', LVS: 'Ford', '1FA': 'Ford', '1FT': 'Ford', '1FM': 'Ford', VF1: 'Renault', VF6: 'Renault', X7L: 'Renault',
    VF3: 'Peugeot', VF7: 'Citroen', TMB: 'Skoda', VSS: 'Seat', ZFA: 'Fiat', YV1: 'Volvo', YV4: 'Volvo', SAL: 'Land Rover', W0L: 'Opel', W0V: 'Opel',
    JTD: 'Toyota', JTM: 'Toyota', JTE: 'Toyota', JT2: 'Toyota', SB1: 'Toyota', NMT: 'Toyota', VNK: 'Toyota', XW7: 'Toyota', '4T1': 'Toyota', '5TD': 'Toyota',
    JTH: 'Lexus', JTJ: 'Lexus', JN1: 'Nissan', JN8: 'Nissan', SJN: 'Nissan', JHM: 'Honda', '1HG': 'Honda', '2HG': 'Honda', JMZ: 'Mazda', JM1: 'Mazda',
    JF1: 'Subaru', JF2: 'Subaru', JS3: 'Suzuki', JSA: 'Suzuki', TSM: 'Suzuki', JMB: 'Mitsubishi', JA3: 'Mitsubishi', JA4: 'Mitsubishi',
    KMH: 'Hyundai', TMA: 'Hyundai', Z94: 'Hyundai', '5NP': 'Hyundai', KNA: 'Kia', KND: 'Kia', KNM: 'Kia', U5Y: 'Kia',
    XTA: 'Lada', XTT: 'UAZ', XTH: 'GAZ', X96: 'GAZ', XW8: 'Volkswagen', LFV: 'Volkswagen', LSV: 'Volkswagen', L6T: 'Geely', LB3: 'Geely', LVV: 'Chery', LGW: 'Haval', LGX: 'BYD',
    '5YJ': 'Tesla', '7SA': 'Tesla', LRW: 'Tesla', XP7: 'Tesla', '1G1': 'Chevrolet', '1GC': 'Chevrolet'
  };
  const YCH = 'ABCDEFGHJKLMNPRSTVWXY123456789';
  /** Разбирает VIN: марка по коду производителя и модельный год. Возвращает null, если VIN некорректен. */
  AH.decodeVin = function (vin) {
    vin = String(vin || '').toUpperCase().replace(/\s/g, '');
    if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) return null;
    const out = { vin: vin, brand: WMI[vin.slice(0, 3)] || null, year: null };
    const i = YCH.indexOf(vin[9]);
    if (i >= 0) {
      const limit = new Date().getFullYear() + 1;
      const c = [1980 + i, 2010 + i].filter(function (y) { return y <= limit; });
      out.year = c.length ? c[c.length - 1] : null;
    }
    return out;
  };
})(window);
