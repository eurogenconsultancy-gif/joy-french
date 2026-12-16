/* Joy Map — map, navigation, transit and offline maps (France focused). */
{
'use strict';

/* ---------- services (all free, no API key) ---------- */
const API = {
  geoFR: 'https://data.geopf.fr/geocodage',            // official French address base (IGN / BAN)
  photon: 'https://photon.komoot.io',                  // OpenStreetMap places, worldwide
  osrm: { car: 'https://routing.openstreetmap.de/routed-car/route/v1/driving/',
          bike: 'https://routing.openstreetmap.de/routed-bike/route/v1/driving/',
          walk: 'https://routing.openstreetmap.de/routed-foot/route/v1/driving/' },
  transit: 'https://api.transitous.org/api/v5/plan',   // public transport (GTFS from transport.data.gouv.fr)
  overpass: 'https://overpass-api.de/api/interpreter'  // speed limits from OpenStreetMap
};
const IGN = layer => `https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=${layer}&STYLE=normal&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=`;
const raster = (url, attr, max) => ({ version: 8,
  sources: { r: { type: 'raster', tiles: [url], tileSize: 256, maxzoom: max, attribution: attr } },
  layers: [{ id: 'r', type: 'raster', source: 'r' }] });
const STY = {
  std:   { k: 'layerStd',   s: 'https://tiles.openfreemap.org/styles/liberty' },
  light: { k: 'layerLight', s: 'https://tiles.openfreemap.org/styles/positron' },
  night: { k: 'layerNight', s: 'https://tiles.openfreemap.org/styles/dark' },
  ign:   { k: 'layerIgn',   s: raster(IGN('GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2') + 'image/png', '© IGN Géoplateforme', 19) },
  sat:   { k: 'layerSat',   s: raster(IGN('ORTHOIMAGERY.ORTHOPHOTOS') + 'image/jpeg', '© IGN Géoplateforme', 19) }
};
const TILE_CACHE = 'bs-tiles-v1';

/* ---------- translations ---------- */
const TXT = {
bn: { search:'জায়গা বা ঠিকানা খুঁজুন', myLoc:'আমার অবস্থান', directions:'দিকনির্দেশ', save:'সংরক্ষণ', saved:'সংরক্ষিত জায়গা', unsave:'সরান', share:'শেয়ার', start:'শুরু করুন', preview:'প্রিভিউ',
  car:'গাড়ি', bike:'সাইকেল', walk:'হাঁটা', transit:'বাস/ট্রেন', leaveNow:'এখনই রওনা', depAt:'ছাড়ার সময়', routes:'রুট', steps:'ধাপসমূহ', noRoute:'কোনো রুট পাওয়া যায়নি', routeErr:'রুট আনা যায়নি — ইন্টারনেট দেখুন',
  offline:'অফলাইন', offlineMaps:'অফলাইন ম্যাপ', offlineInfo:'এখন স্ক্রিনে যে এলাকা দেখা যাচ্ছে সেটা ফোনে সেভ হবে। ইন্টারনেট ছাড়াও ম্যাপ, GPS অবস্থান আর সেভ করা রুট চলবে।', downloadArea:'এই এলাকা ডাউনলোড করুন', clear:'সব অফলাইন ডেটা মুছুন', areas:'ডাউনলোড করা এলাকা', storage:'ব্যবহৃত জায়গা', tiles:'টাইল', downloading:'ডাউনলোড হচ্ছে', done:'সম্পন্ন', areaBig:'এলাকা বড় — কিছু জুম লেভেল বাদ দেওয়া হলো', zoomIn:'আরো জুম করে ছোট এলাকা বাছুন',
  layers:'ম্যাপের ধরন', layerStd:'সাধারণ', layerLight:'হালকা', layerNight:'রাত', layerIgn:'IGN ফ্রান্স', layerSat:'স্যাটেলাইট',
  report:'রিপোর্ট করুন', reportInfo:'আপনার বর্তমান অবস্থানে চিহ্ন বসবে। নেভিগেশনের সময় কাছে এলে সতর্ক করবে।', police:'পুলিশ', accident:'দুর্ঘটনা', jam:'যানজট', hazard:'বিপদ', works:'রাস্তার কাজ', closed:'রাস্তা বন্ধ', reported:'রিপোর্ট যোগ হয়েছে', ahead:'সামনে',
  settings:'সেটিংস', language:'ভাষা', voice:'ভয়েস নির্দেশনা', avoidTolls:'টোল (péage) এড়িয়ে চলুন', avoidMotorways:'হাইওয়ে এড়িয়ে চলুন', home:'বাসা', work:'কাজ', recent:'সাম্প্রতিক', setHome:'বাসা হিসেবে সেট করুন', setWork:'কাজ হিসেবে সেট করুন', notSet:'সেট করা নেই',
  arrived:'আপনি গন্তব্যে পৌঁছে গেছেন', rerouting:'নতুন রুট খোঁজা হচ্ছে…', exit:'থামুন', recenter:'আবার কেন্দ্রে', resume:'শেষ রুট আবার শুরু করুন', copy:'কপি', copied:'কপি হয়েছে',
  locating:'অবস্থান খোঁজা হচ্ছে…', locErr:'অবস্থান পাওয়া যায়নি — লোকেশন পারমিশন চালু করুন', needLoc:'আগে আপনার অবস্থান চালু করুন', noResults:'কিছু পাওয়া যায়নি', offlineSearch:'অফলাইন — শুধু সংরক্ষিত জায়গা দেখানো হচ্ছে',
  transitOff:'বাস/ট্রেনের সময়সূচি দেখতে ইন্টারনেট লাগবে', transitErr:'গণপরিবহন সার্ভিস এখন পাওয়া যাচ্ছে না', transfers:'বদল', walkMin:'হাঁটা', dir:'দিকে', stops:'স্টপ', live:'লাইভ',
  pinned:'চিহ্নিত জায়গা', tollWarn:'টোল এড়ানোর অপশন এই সার্ভারে চলেনি — সাধারণ রুট দেখানো হলো', gpsOff:'GPS সিগন্যাল দুর্বল', away:'দূরে', about:'ম্যাপ © OpenStreetMap, IGN · রুট OSRM · গণপরিবহন Transitous', offRoute:'অফলাইন — লাইন ধরে চলুন', fastest:'দ্রুততম', via:'হয়ে' },
fr: { search:'Rechercher un lieu, une adresse', myLoc:'Ma position', directions:'Itinéraire', save:'Enregistrer', saved:'Lieux enregistrés', unsave:'Retirer', share:'Partager', start:'Démarrer', preview:'Aperçu',
  car:'Voiture', bike:'Vélo', walk:'À pied', transit:'Transports', leaveNow:'Partir maintenant', depAt:'Départ à', routes:'Itinéraires', steps:'Étapes', noRoute:'Aucun itinéraire trouvé', routeErr:'Itinéraire indisponible — vérifiez la connexion',
  offline:'Hors ligne', offlineMaps:'Cartes hors ligne', offlineInfo:'La zone visible à l’écran sera enregistrée sur le téléphone. Sans internet, la carte, la position GPS et l’itinéraire enregistré restent disponibles.', downloadArea:'Télécharger cette zone', clear:'Effacer les données hors ligne', areas:'Zones téléchargées', storage:'Espace utilisé', tiles:'tuiles', downloading:'Téléchargement', done:'Terminé', areaBig:'Zone grande — certains niveaux de zoom ignorés', zoomIn:'Zoomez pour choisir une zone plus petite',
  layers:'Type de carte', layerStd:'Standard', layerLight:'Clair', layerNight:'Nuit', layerIgn:'Plan IGN', layerSat:'Satellite',
  report:'Signaler', reportInfo:'Le signalement est placé à votre position. Une alerte vous prévient en approchant pendant la navigation.', police:'Police', accident:'Accident', jam:'Bouchon', hazard:'Danger', works:'Travaux', closed:'Route fermée', reported:'Signalement ajouté', ahead:'devant',
  settings:'Réglages', language:'Langue', voice:'Guidage vocal', avoidTolls:'Éviter les péages', avoidMotorways:'Éviter les autoroutes', home:'Domicile', work:'Travail', recent:'Récents', setHome:'Définir comme domicile', setWork:'Définir comme travail', notSet:'Non défini',
  arrived:'Vous êtes arrivé', rerouting:'Recalcul de l’itinéraire…', exit:'Arrêter', recenter:'Recentrer', resume:'Reprendre le dernier itinéraire', copy:'Copier', copied:'Copié',
  locating:'Localisation…', locErr:'Position introuvable — autorisez la localisation', needLoc:'Activez d’abord votre position', noResults:'Aucun résultat', offlineSearch:'Hors ligne — lieux enregistrés uniquement',
  transitOff:'Les horaires nécessitent internet', transitErr:'Service de transports indisponible', transfers:'corresp.', walkMin:'marche', dir:'direction', stops:'arrêts', live:'temps réel',
  pinned:'Lieu épinglé', tollWarn:'Option péage non prise en charge — itinéraire standard affiché', gpsOff:'Signal GPS faible', away:'', about:'Carte © OpenStreetMap, IGN · Itinéraires OSRM · Transports Transitous', offRoute:'Hors ligne — suivez la ligne', fastest:'Le plus rapide', via:'par' },
en: { search:'Search places, addresses', myLoc:'My location', directions:'Directions', save:'Save', saved:'Saved places', unsave:'Remove', share:'Share', start:'Start', preview:'Preview',
  car:'Drive', bike:'Bike', walk:'Walk', transit:'Transit', leaveNow:'Leave now', depAt:'Depart at', routes:'Routes', steps:'Steps', noRoute:'No route found', routeErr:'Could not get a route — check your connection',
  offline:'Offline', offlineMaps:'Offline maps', offlineInfo:'The area on screen is saved to the phone. Without internet the map, GPS position and saved route keep working.', downloadArea:'Download this area', clear:'Delete all offline data', areas:'Downloaded areas', storage:'Storage used', tiles:'tiles', downloading:'Downloading', done:'Done', areaBig:'Large area — some zoom levels skipped', zoomIn:'Zoom in to pick a smaller area',
  layers:'Map type', layerStd:'Standard', layerLight:'Light', layerNight:'Night', layerIgn:'IGN France', layerSat:'Satellite',
  report:'Report', reportInfo:'The report is placed at your position. You get an alert when you approach it while navigating.', police:'Police', accident:'Crash', jam:'Traffic jam', hazard:'Hazard', works:'Roadworks', closed:'Road closed', reported:'Report added', ahead:'ahead',
  settings:'Settings', language:'Language', voice:'Voice guidance', avoidTolls:'Avoid tolls', avoidMotorways:'Avoid motorways', home:'Home', work:'Work', recent:'Recent', setHome:'Set as home', setWork:'Set as work', notSet:'Not set',
  arrived:'You have arrived', rerouting:'Rerouting…', exit:'Exit', recenter:'Re-centre', resume:'Resume last route', copy:'Copy', copied:'Copied',
  locating:'Finding your location…', locErr:'Location unavailable — allow location access', needLoc:'Turn on your location first', noResults:'No results', offlineSearch:'Offline — showing saved places only',
  transitOff:'Timetables need an internet connection', transitErr:'Transit service unavailable right now', transfers:'transfers', walkMin:'walk', dir:'towards', stops:'stops', live:'live',
  pinned:'Dropped pin', tollWarn:'Toll avoidance not supported here — showing the standard route', gpsOff:'Weak GPS signal', away:'away', about:'Map © OpenStreetMap, IGN · Routing OSRM · Transit Transitous', offRoute:'Offline — follow the line', fastest:'Fastest', via:'via' }
};
const VOICE_LANG = { bn: 'bn-BD', fr: 'fr-FR', en: 'en-GB' };
const INS = {
  en: { depart:'Head out', arrive:'You have arrived', mod:{ left:'Turn left', right:'Turn right', 'slight left':'Bear left', 'slight right':'Bear right', 'sharp left':'Turn sharp left', 'sharp right':'Turn sharp right', straight:'Continue straight', uturn:'Make a U-turn' },
        keep:{ left:'Keep left', right:'Keep right', straight:'Keep straight' }, round:n=>`At the roundabout, take the ${n===1?'1st':n===2?'2nd':n===3?'3rd':n+'th'} exit`, exitRound:'Exit the roundabout', ramp:'Take the ramp', offramp:'Take the exit', merge:'Merge',
        onto:(b,n)=>`${b} onto ${n}`, inDist:(d,t)=>`In ${d}, ${lc(t)}`, m:'metres', km:'kilometres', then:'Then' },
  fr: { depart:'Partez', arrive:'Vous êtes arrivé', mod:{ left:'Tournez à gauche', right:'Tournez à droite', 'slight left':'Serrez à gauche', 'slight right':'Serrez à droite', 'sharp left':'Tournez franchement à gauche', 'sharp right':'Tournez franchement à droite', straight:'Continuez tout droit', uturn:'Faites demi-tour' },
        keep:{ left:'Restez à gauche', right:'Restez à droite', straight:'Continuez tout droit' }, round:n=>`Au rond-point, prenez la ${n===1?'1re':n+'e'} sortie`, exitRound:'Sortez du rond-point', ramp:'Prenez la bretelle', offramp:'Prenez la sortie', merge:'Insérez-vous',
        onto:(b,n)=>`${b} sur ${n}`, inDist:(d,t)=>`Dans ${d}, ${lc(t)}`, m:'mètres', km:'kilomètres', then:'Puis' },
  bn: { depart:'রওনা দিন', arrive:'আপনি গন্তব্যে পৌঁছে গেছেন', mod:{ left:'বামে ঘুরুন', right:'ডানে ঘুরুন', 'slight left':'হালকা বামে যান', 'slight right':'হালকা ডানে যান', 'sharp left':'তীক্ষ্ণ বামে ঘুরুন', 'sharp right':'তীক্ষ্ণ ডানে ঘুরুন', straight:'সোজা চলুন', uturn:'ইউ-টার্ন নিন' },
        keep:{ left:'বাম দিকে থাকুন', right:'ডান দিকে থাকুন', straight:'সোজা থাকুন' }, round:n=>`গোলচত্বরে ${n} নম্বর এক্সিট নিন`, exitRound:'গোলচত্বর থেকে বের হন', ramp:'র‍্যাম্পে উঠুন', offramp:'এক্সিট নিন', merge:'মূল রাস্তায় মিশে যান',
        onto:(b,n)=>`${b} — ${n}`, inDist:(d,t)=>`${d} পরে ${t}`, m:'মিটার', km:'কিলোমিটার', then:'তারপর' }
};
function lc(s) { return s.charAt(0).toLowerCase() + s.slice(1); }

/* ---------- storage ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('bs.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('bs.' + k, JSON.stringify(v)); } catch {} }
};
const navLang = (navigator.language || '').slice(0, 2);
const S = {
  lang: store.get('lang', ['bn', 'fr', 'en'].includes(navLang) ? navLang : 'bn'),
  voice: store.get('voice', true), avoidTolls: store.get('avoidTolls', false), avoidMotorways: store.get('avoidMotorways', false),
  styleKey: store.get('style', 'std'), saved: store.get('saved', []), recent: store.get('recent', []),
  reports: store.get('reports', []).filter(r => Date.now() - r.t < (r.type === 'works' || r.type === 'closed' ? 864e5 : 3 * 36e5)),
  areas: store.get('areas', []),
  pos: null, follow: 0, heading: null, from: null, to: null, mode: store.get('mode', 'car'), depTime: '',
  routes: [], sel: 0, transit: [], tSel: -1, place: null, searchTarget: 'main', nav: null, online: navigator.onLine
};
const t = k => (TXT[S.lang] && TXT[S.lang][k]) || TXT.en[k] || k;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- small icons ---------- */
const P = {
  car: '<path d="M5 16V11l2-5h10l2 5v5M5 16h14M5 16v2m14-2v2M7.5 13h.01M16.5 13h.01"/>',
  bike: '<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h5l3 7M10 9l2 7h-2M14 6h2"/>',
  walk: '<circle cx="13" cy="4.5" r="1.8"/><path d="M10 21l2-6 3 3v3M12 15l-1-5 4 1 2 3M11 10l-3 2v3"/>',
  transit: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M8 21l2-4m6 4l-2-4M8.5 14h.01M15.5 14h.01"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  star: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9L12 3z"/>',
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4v-9z"/>',
  work: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/>',
  share: '<path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6"/>',
  dir: '<path d="M12 2l10 10-10 10L2 12 12 2z"/><path d="M9 14v-3h5m-2-2l2 2-2 2"/>',
  swap: '<path d="M7 4v16m0 0l-3-3m3 3l3-3M17 20V4m0 0l-3 3m3-3l3 3"/>',
  play: '<path d="M7 4l13 8-13 8V4z"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  vol: '<path d="M4 9h4l5-4v14l-5-4H4V9zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/>',
  mute: '<path d="M4 9h4l5-4v14l-5-4H4V9zM17 9l5 6m0-6l-5 6"/>',
  flag: '<path d="M5 21V4m0 0h11l-2 4 2 4H5"/>',
  round: '<path d="M12 21v-6"/><circle cx="12" cy="10" r="5"/><path d="M15.5 6.5L17 3m-1.5 3.5L19 7"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M4.2 4.2l2.1 2.1m11.4 11.4l2.1 2.1M2 12h3m14 0h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  police: '<path d="M12 3l8 3v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z"/>',
  accident: '<path d="M4 15l3-7h10l3 7v3H4v-3zM12 3v2M5 4l1.5 1.5M19 4l-1.5 1.5"/>',
  jam: '<rect x="3" y="10" width="7" height="6" rx="1"/><rect x="14" y="10" width="7" height="6" rx="1"/><path d="M5 19h1m10 0h1"/>',
  hazard: '<path d="M12 3l10 18H2L12 3zM12 10v5m0 3v.5"/>',
  works: '<path d="M4 20h16M7 20l5-14 5 14M9 14h6"/>',
  closed: '<circle cx="12" cy="12" r="9"/><path d="M7 12h10"/>',
  dl: '<path d="M12 4v11m-5-5l5 5 5-5M5 20h14"/>'
};
const ico = (n, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}">${P[n] || ''}</svg>`;
const REP = { police: '#2557d6', accident: '#e0243a', jam: '#e88a00', hazard: '#ff5a1f', works: '#9a6a00', closed: '#555' };

/* ---------- formatting & geo ---------- */
const R = 6371008.8, rad = d => d * Math.PI / 180;
function hav(a, b) { // [lon,lat]
  const dLat = rad(b[1] - a[1]), dLon = rad(b[0] - a[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}
function bearing(a, b) {
  const y = Math.sin(rad(b[0] - a[0])) * Math.cos(rad(b[1]));
  const x = Math.cos(rad(a[1])) * Math.sin(rad(b[1])) - Math.sin(rad(a[1])) * Math.cos(rad(b[1])) * Math.cos(rad(b[0] - a[0]));
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}
function fmtDist(m) { return m < 1000 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${(m / 1000).toFixed(m < 10000 ? 1 : 0)} km`; }
function sayDist(m) { const L = INS[S.lang]; return m < 1000 ? `${Math.round(m / 50) * 50 || 50} ${L.m}` : `${(m / 1000).toFixed(1).replace('.0', '')} ${L.km}`; }
function fmtDur(s) { const m = Math.max(1, Math.round(s / 60)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; }
function fmtTime(d) { return new Date(d).toLocaleTimeString(S.lang === 'bn' ? 'en-GB' : S.lang, { hour: '2-digit', minute: '2-digit' }); }
function decodePoly(str, prec) {
  const f = 10 ** prec, out = []; let i = 0, lat = 0, lon = 0;
  while (i < str.length) {
    for (const k of [0, 1]) {
      let b, s = 0, r = 0;
      do { b = str.charCodeAt(i++) - 63; r += (b & 31) * 2 ** s; s += 5; } while (b >= 32);
      const v = r % 2 ? -(r + 1) / 2 : r / 2;
      if (k === 0) lat += v; else lon += v;
    }
    out.push([lon / f, lat / f]);
  }
  return out;
}
const here = () => S.pos && [S.pos.lon, S.pos.lat];

/* ---------- toast ---------- */
let toastT;
function toast(msg, ms = 2600) {
  const el = $('toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms);
}

/* ---------- network ---------- */
async function getJSON(url, ms = 12000, opts = {}) {
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), ms);
  try {
    const r = await fetch(url, { ...opts, signal: ac.signal });
    if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
    return await r.json();
  } finally { clearTimeout(tm); }
}
function setNet() {
  S.online = navigator.onLine;
  const n = $('net'); n.hidden = S.online; n.textContent = t('offline');
}
addEventListener('online', () => { setNet(); toast('✓ online'); });
addEventListener('offline', () => { setNet(); toast(t('offline')); });

/* ---------- map ---------- */
const startView = store.get('view', { c: [2.35, 48.857], z: 12 });
const map = new maplibregl.Map({
  container: 'map', style: STY[S.styleKey]?.s || STY.std.s, center: startView.c, zoom: startView.z,
  attributionControl: { compact: true }, maxPitch: 70, dragRotate: true
});
map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');
map.on('moveend', () => store.set('view', { c: map.getCenter().toArray(), z: map.getZoom() }));
map.on('dragstart', () => { if (S.follow) { S.follow = 0; locBtnState(); } if (S.nav) { S.nav.free = true; $('recenter').hidden = false; } });
map.on('error', e => {
  const msg = String(e?.error?.message || '');
  if (S.styleKey === 'night' && /styles\/dark|404/.test(msg) && !map._fellBack) { map._fellBack = true; setStyle('light'); }
});
map.on('style.load', addOverlays);

function addOverlays() {
  const src = (id) => { if (!map.getSource(id)) map.addSource(id, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } }); };
  ['acc', 'alt', 'route', 'transit'].forEach(src);
  const add = l => { if (!map.getLayer(l.id)) map.addLayer(l); };
  add({ id: 'acc', type: 'fill', source: 'acc', paint: { 'fill-color': '#0b5cff', 'fill-opacity': 0.12 } });
  add({ id: 'alt-line', type: 'line', source: 'alt', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#8a9bb0', 'line-width': 7, 'line-opacity': .85 } });
  add({ id: 'route-case', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#0636a8', 'line-width': 11 } });
  add({ id: 'route-line', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['coalesce', ['get', 'color'], '#2f7bff'], 'line-width': 7 } });
  add({ id: 'transit-walk', type: 'line', source: 'transit', filter: ['==', ['get', 'walk'], true], layout: { 'line-cap': 'round' }, paint: { 'line-color': '#5b6876', 'line-width': 4, 'line-dasharray': [0.5, 2] } });
  add({ id: 'transit-line', type: 'line', source: 'transit', filter: ['!=', ['get', 'walk'], true], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': 6 } });
  redrawRoutes(); updateAcc();
}
const setData = (id, features) => { const s = map.getSource(id); if (s) s.setData({ type: 'FeatureCollection', features }); };
map.on('click', 'alt-line', e => { const i = e.features?.[0]?.properties?.i; if (i != null && !S.nav) { S.sel = +i; redrawRoutes(); renderDirections(); } });
map.on('mouseenter', 'alt-line', () => map.getCanvas().style.cursor = 'pointer');
map.on('mouseleave', 'alt-line', () => map.getCanvas().style.cursor = '');

function setStyle(k) {
  if (!STY[k]) return; S.styleKey = k; store.set('style', k); map.setStyle(STY[k].s, { diff: false });
}

/* long press = drop a pin */
{
  let lp, sx, sy;
  const cv = map.getCanvasContainer();
  cv.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) return clearTimeout(lp);
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    lp = setTimeout(() => { const r = cv.getBoundingClientRect(); dropPin(map.unproject([sx - r.left, sy - r.top])); }, 600);
  }, { passive: true });
  cv.addEventListener('touchmove', e => { const p = e.touches[0]; if (Math.hypot(p.clientX - sx, p.clientY - sy) > 10) clearTimeout(lp); }, { passive: true });
  ['touchend', 'touchcancel'].forEach(ev => cv.addEventListener(ev, () => clearTimeout(lp)));
  map.on('contextmenu', e => dropPin(e.lngLat));
}
async function dropPin(ll) {
  if (S.nav) return;
  const p = { name: t('pinned'), addr: `${ll.lat.toFixed(5)}, ${ll.lng.toFixed(5)}`, lat: ll.lat, lon: ll.lng };
  showPlace(p, false);
  if (!S.online) return;
  try {
    const r = await reverse(ll.lat, ll.lng);
    if (r && S.place === p) { p.name = r.name; p.addr = r.addr; showPlace(p, false); }
  } catch {}
}

/* ---------- markers ---------- */
const meEl = document.createElement('div'); meEl.className = 'me'; meEl.innerHTML = '<div class="cone"></div><div class="dot"></div>';
const meMk = new maplibregl.Marker({ element: meEl, rotationAlignment: 'map', pitchAlignment: 'map' });
const pinEl = document.createElement('div'); pinEl.className = 'pin';
pinEl.innerHTML = '<svg viewBox="0 0 30 40"><path fill="#e0243a" d="M15 0C6.7 0 0 6.6 0 14.8 0 25.9 15 40 15 40s15-14.1 15-25.2C30 6.6 23.3 0 15 0z"/><circle cx="15" cy="14.5" r="5.5" fill="#fff"/></svg>';
const pinMk = new maplibregl.Marker({ element: pinEl, anchor: 'bottom' });
const startEl = document.createElement('div'); startEl.className = 'rmk'; startEl.style.background = '#0b5cff'; startEl.style.width = startEl.style.height = '18px';
const startMk = new maplibregl.Marker({ element: startEl });
let repMks = [];
function drawReports() {
  repMks.forEach(m => m.remove());
  repMks = S.reports.map(r => {
    const el = document.createElement('div'); el.className = 'rmk'; el.style.background = REP[r.type]; el.innerHTML = ico(r.type);
    el.title = t(r.type);
    el.addEventListener('click', ev => { ev.stopPropagation(); reportSheet(r); });
    return new maplibregl.Marker({ element: el }).setLngLat([r.lon, r.lat]).addTo(map);
  });
}

/* ---------- location ---------- */
let watchId = null, lastFix = null;
function startGPS(center) {
  if (!('geolocation' in navigator)) return toast(t('locErr'));
  if (watchId == null) {
    toast(t('locating'), 1500);
    watchId = navigator.geolocation.watchPosition(onPos, err => {
      toast(t('locErr'), 4000); console.warn(err);
      if (err.code === 1) { navigator.geolocation.clearWatch(watchId); watchId = null; }
    }, { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 });
  }
  if (center) S.follow = 1;
  locBtnState();
  if (S.pos && center) map.easeTo({ center: here(), zoom: Math.max(map.getZoom(), 15.5) });
}
function onPos(g) {
  if (S.nav?.sim && !g.sim) return; // ignore real GPS while previewing
  const c = g.coords;
  let speed = c.speed, hd = c.heading;
  const p = { lat: c.latitude, lon: c.longitude, acc: c.accuracy || 30, ts: g.timestamp || Date.now() };
  if (lastFix && (speed == null || isNaN(speed))) {
    const dt = (p.ts - lastFix.ts) / 1000, d = hav([lastFix.lon, lastFix.lat], [p.lon, p.lat]);
    speed = dt > 0 ? d / dt : 0;
  }
  if ((hd == null || isNaN(hd)) && lastFix && hav([lastFix.lon, lastFix.lat], [p.lon, p.lat]) > 4) hd = bearing([lastFix.lon, lastFix.lat], [p.lon, p.lat]);
  p.speed = Math.max(0, speed || 0); p.heading = (p.speed > 1.2 && hd != null && !isNaN(hd)) ? hd : null;
  const first = !S.pos;
  S.pos = p; lastFix = p;
  meMk.setLngLat([p.lon, p.lat]); if (!meMk._map) meMk.addTo(map);
  const h = p.heading ?? S.heading;
  meEl.classList.toggle('hd', h != null);
  if (h != null) meMk.setRotation(h);
  updateAcc();
  if (S.nav) navUpdate();
  else if (S.follow) map.easeTo({ center: [p.lon, p.lat], bearing: S.follow === 2 && h != null ? h : map.getBearing(), duration: 600 });
  if (first && S.follow) map.easeTo({ center: [p.lon, p.lat], zoom: Math.max(map.getZoom(), 15.5) });
}
function updateAcc() {
  if (!S.pos || S.nav) return setData('acc', []);
  const { lat, lon, acc } = S.pos, n = 40, ring = [];
  for (let i = 0; i <= n; i++) {
    const a = i / n * 2 * Math.PI;
    ring.push([lon + (acc * Math.sin(a)) / (111320 * Math.cos(rad(lat))), lat + (acc * Math.cos(a)) / 110540]);
  }
  setData('acc', [{ type: 'Feature', geometry: { type: 'Polygon', coordinates: [ring] } }]);
}
function locBtnState() {
  const b = $('locBtn'); b.classList.toggle('on', !!S.follow); b.classList.toggle('head', S.follow === 2);
}
/* compass for heading cone when standing still */
function startCompass() {
  const handler = e => {
    let h = null;
    if (e.webkitCompassHeading != null) h = e.webkitCompassHeading;
    else if (e.absolute && e.alpha != null) h = 360 - e.alpha;
    if (h == null) return;
    S.heading = (h + (screen.orientation?.angle || 0)) % 360;
    if (S.pos && S.pos.heading == null && !S.nav) { meEl.classList.add('hd'); meMk.setRotation(S.heading); if (S.follow === 2) map.setBearing(S.heading); }
  };
  const go = () => { addEventListener('deviceorientationabsolute', handler); addEventListener('deviceorientation', handler); };
  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
    DeviceOrientationEvent.requestPermission().then(s => s === 'granted' && go()).catch(() => {});
  } else go();
}
let compassOn = false;

/* ---------- search ---------- */
const q = $('q');
let searchSeq = 0, searchT;
q.addEventListener('focus', () => { if (!q.value) showQuick(); });
q.addEventListener('input', () => {
  $('qClear').hidden = !q.value;
  clearTimeout(searchT);
  if (!q.value.trim()) return showQuick();
  searchT = setTimeout(() => runSearch(q.value.trim()), 280);
});
q.addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(searchT); runSearch(q.value.trim(), true); } if (e.key === 'Escape') closeSearch(); });

function placeRow(p, i, icon) {
  const d = S.pos ? fmtDist(hav(here(), [p.lon, p.lat])) : '';
  return `<button class="row" data-act="pick" data-i="${i}"><span class="ic">${ico(icon || 'pin')}</span><span class="grow"><b>${esc(p.name)}</b><small>${esc(p.addr || '')}</small></span><span class="d">${d}</span></button>`;
}
let shown = [];
function showList(items, note) {
  shown = items.map(x => x.p);
  const el = $('results');
  el.innerHTML = (note ? `<div class="note">${esc(note)}</div>` : '') + items.map((x, i) => placeRow(x.p, i, x.icon)).join('');
  el.hidden = !items.length && !note;
}
function showQuick() {
  const items = [];
  if (S.searchTarget !== 'main') items.push({ p: { name: t('myLoc'), addr: '', me: true }, icon: 'pin' });
  const home = S.saved.find(s => s.kind === 'home'), work = S.saved.find(s => s.kind === 'work');
  if (home) items.push({ p: home, icon: 'home' });
  if (work) items.push({ p: work, icon: 'work' });
  S.saved.filter(s => !s.kind).slice(0, 6).forEach(p => items.push({ p, icon: 'star' }));
  S.recent.slice(0, 8).forEach(p => items.push({ p, icon: 'clock' }));
  showList(items);
}
function localMatch(s) {
  const n = s.toLowerCase();
  const all = [...S.saved, ...S.recent];
  const seen = new Set();
  return all.filter(p => (p.name + ' ' + (p.addr || '')).toLowerCase().includes(n) && !seen.has(p.lat + ',' + p.lon) && seen.add(p.lat + ',' + p.lon))
    .map(p => ({ p, icon: p.kind || (S.saved.includes(p) ? 'star' : 'clock') }));
}
async function runSearch(s, pickFirst) {
  if (!s) return;
  const seq = ++searchSeq;
  const cm = s.match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*[, ]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/);
  if (cm) { const p = { name: `${cm[1]}, ${cm[2]}`, addr: '', lat: +cm[1], lon: +cm[2] }; showList([{ p }]); if (pickFirst) pick(p); return; }
  const local = localMatch(s);
  if (!S.online) { showList(local, local.length ? t('offlineSearch') : t('offlineSearch')); return; }
  const c = S.pos ? { lat: S.pos.lat, lon: S.pos.lon } : { lat: map.getCenter().lat, lon: map.getCenter().lng };
  const [fr, ph] = await Promise.allSettled([searchFR(s, c), searchPhoton(s, c)]);
  if (seq !== searchSeq) return;
  const out = [...local];
  const add = p => { if (!out.some(o => hav([o.p.lon, o.p.lat], [p.lon, p.lat]) < 40 && o.p.name === p.name)) out.push({ p, icon: p.icon }); };
  const a = fr.status === 'fulfilled' ? fr.value : [], b = ph.status === 'fulfilled' ? ph.value : [];
  // Prefer official French addresses when the query looks like an address (has a number); POIs otherwise.
  const addrLike = /\d/.test(s);
  (addrLike ? [...a, ...b] : interleave(b, a)).forEach(add);
  showList(out.slice(0, 12), out.length ? '' : t('noResults'));
  if (pickFirst && out[0]) pick(out[0].p);
}
function interleave(x, y) { const o = []; for (let i = 0; i < Math.max(x.length, y.length); i++) { if (x[i]) o.push(x[i]); if (y[i]) o.push(y[i]); } return o; }
async function searchFR(s, c) {
  if (s.length < 3) return [];
  const j = await getJSON(`${API.geoFR}/search?q=${encodeURIComponent(s)}&limit=6&lat=${c.lat}&lon=${c.lon}`, 8000);
  return (j.features || []).map(f => ({
    name: f.properties.name || f.properties.label, addr: [f.properties.postcode, f.properties.city, f.properties.context?.split(',').slice(-1)[0]?.trim()].filter(Boolean).join(' · '),
    lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0], icon: 'home'
  }));
}
async function searchPhoton(s, c) {
  const lang = S.lang === 'bn' ? 'en' : S.lang;
  const j = await getJSON(`${API.photon}/api/?q=${encodeURIComponent(s)}&limit=8&lat=${c.lat}&lon=${c.lon}&lang=${lang}`, 8000);
  return (j.features || []).map(f => {
    const p = f.properties, kind = p.osm_value && p.osm_value !== 'yes' ? p.osm_value.replace(/_/g, ' ') : '';
    const street = p.street ? (p.housenumber ? p.housenumber + ' ' : '') + p.street : '';
    return { name: p.name || street || p.city, addr: [kind, street !== (p.name || '') ? street : '', p.postcode, p.city || p.county, p.country].filter(Boolean).join(' · '),
      lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0], icon: /station|stop|halt|tram|subway|bus/.test(p.osm_value || '') ? 'transit' : 'pin' };
  }).filter(p => p.name);
}
async function reverse(lat, lon) {
  try {
    const j = await getJSON(`${API.geoFR}/reverse?lat=${lat}&lon=${lon}&limit=1`, 6000);
    const f = j.features?.[0];
    if (f && hav([lon, lat], f.geometry.coordinates) < 80) return { name: f.properties.name || f.properties.label, addr: [f.properties.postcode, f.properties.city].filter(Boolean).join(' ') };
  } catch {}
  const j = await getJSON(`${API.photon}/reverse?lat=${lat}&lon=${lon}`, 6000);
  const p = j.features?.[0]?.properties;
  return p ? { name: p.name || [p.housenumber, p.street].filter(Boolean).join(' ') || p.city, addr: [p.postcode, p.city, p.country].filter(Boolean).join(' ') } : null;
}
function closeSearch() { $('results').hidden = true; q.blur(); if (S.searchTarget !== 'main') { S.searchTarget = 'main'; q.value = ''; $('qClear').hidden = true; q.placeholder = t('search'); } }
function pick(p) {
  const target = S.searchTarget;
  closeSearch();
  if (p.me) { if (target === 'from') S.from = null; computeRoute(); renderDirections(); return; }
  const clean = { name: p.name, addr: p.addr, lat: p.lat, lon: p.lon };
  S.recent = [clean, ...S.recent.filter(r => !(r.lat === p.lat && r.lon === p.lon))].slice(0, 15); store.set('recent', S.recent);
  if (target === 'from') { S.from = clean; renderDirections(); computeRoute(); return; }
  if (target === 'to') { S.to = clean; renderDirections(); computeRoute(); return; }
  q.value = p.name; $('qClear').hidden = false;
  showPlace(clean, true);
}

/* ---------- bottom sheet ---------- */
const sheet = $('sheet'), body = $('sheetBody');
let sheetView = null;
function openSheet(html, view, full) {
  body.innerHTML = html; sheet.hidden = false; sheetView = view; sheet.classList.toggle('full', !!full); document.body.classList.toggle('sheetfull', !!full);
  body.scrollTop = 0; syncSheetH();
}
function closeSheet() { sheet.classList.remove('navshow'); document.body.classList.remove('sheetfull'); sheet.hidden = true; sheetView = null; syncSheetH(); }
function syncSheetH() {
  const h = sheet.hidden || innerWidth >= 760 ? 0 : sheet.offsetHeight;
  document.documentElement.style.setProperty('--sheet-h', h + 'px');
}
new ResizeObserver(syncSheetH).observe(sheet);

function showPlace(p, fly) {
  S.place = p;
  pinMk.setLngLat([p.lon, p.lat]).addTo(map);
  if (fly) map.flyTo({ center: [p.lon, p.lat], zoom: Math.max(map.getZoom(), 16), padding: { bottom: 200 } });
  const isSaved = S.saved.some(s => s.lat === p.lat && s.lon === p.lon);
  const d = S.pos ? `${fmtDist(hav(here(), [p.lon, p.lat]))} ${t('away')}` : '';
  openSheet(`<h2>${esc(p.name)}</h2><p class="sub">${esc(p.addr || '')}${d ? ' · ' + esc(d) : ''}</p>
    <div class="btns">
      <button class="btn pri" data-act="dirTo">${ico('dir')}${t('directions')}</button>
      <button class="btn" data-act="savePlace">${ico('star')}${isSaved ? t('unsave') : t('save')}</button>
      <button class="btn" data-act="sharePlace">${ico('share')}${t('share')}</button>
    </div>
    <div class="btns"><button class="btn" data-act="setHome">${ico('home')}${t('setHome')}</button><button class="btn" data-act="setWork">${ico('work')}${t('setWork')}</button></div>
    <p class="sub">${p.lat.toFixed(6)}, ${p.lon.toFixed(6)}</p>`, 'place');
}

/* ---------- directions ---------- */
const MODES = ['car', 'bike', 'walk', 'transit'];
function renderDirections() {
  const from = S.from ? S.from.name : t('myLoc'), to = S.to ? S.to.name : '…';
  let list = '';
  if (S.mode === 'transit') {
    if (!S.online && !S.transit.length) list = `<p class="note">${t('transitOff')}</p>`;
    list += S.transit.map((it, i) => transitCard(it, i)).join('');
    if (S.tSel >= 0 && S.transit[S.tSel]) list += transitDetail(S.transit[S.tSel]);
  } else {
    list = S.routes.map((r, i) => `<button class="opt ${i === S.sel ? 'on' : ''}" data-act="selRoute" data-i="${i}">
      <span class="grow"><span class="t ${i === 0 ? 'fast' : ''}">${fmtDur(r.duration)}</span><small>${fmtDist(r.distance)} · ${esc(routeVia(r))}</small></span>
      <small>${fmtTime(Date.now() + r.duration * 1000)}</small></button>`).join('');
    if (S.routes.length) list += `<div class="btns"><button class="btn go" data-act="startNav">${ico('play')}${t('start')}</button>
      <button class="btn" data-act="previewNav">${t('preview')}</button><button class="btn" data-act="showSteps">${ico('list')}${t('steps')}</button></div>`;
  }
  openSheet(`<div class="ft"><div class="fields">
      <button class="field" data-act="editFrom"><i></i><span>${esc(from)}</span></button>
      <button class="field" data-act="editTo"><i class="dst"></i><span>${esc(to)}</span></button></div>
      <button class="ib" data-act="swap" aria-label="Swap">${ico('swap')}</button></div>
    <div class="seg">${MODES.map(m => `<button class="${S.mode === m ? 'on' : ''}" data-act="mode" data-m="${m}">${ico(m)}<span>${t(m)}</span></button>`).join('')}</div>
    ${S.mode === 'transit' ? `<div class="set" style="border:0;min-height:44px"><span>${t('depAt')}</span><input class="dt" type="datetime-local" id="dep" value="${esc(S.depTime)}"></div>` : ''}
    <div id="dirList">${list}</div>`, 'dir');
  const dep = $('dep'); if (dep) dep.addEventListener('change', () => { S.depTime = dep.value; computeRoute(); });
}
function routeVia(r) {
  const steps = r.legs[0].steps.slice().sort((a, b) => b.distance - a.distance);
  const names = []; for (const s of steps) { const n = s.ref || s.name; if (n && !names.includes(n)) names.push(n); if (names.length === 2) break; }
  return names.length ? `${t('via')} ${names.join(', ')}` : '';
}
function openDirections(to) {
  S.to = to; S.from = null; S.routes = []; S.transit = []; S.tSel = -1;
  pinMk.setLngLat([to.lon, to.lat]).addTo(map);
  renderDirections();
  if (!S.pos) startGPS(false);
  computeRoute();
}
let routeSeq = 0;
async function computeRoute() {
  if (!S.to) return;
  const a = S.from ? [S.from.lon, S.from.lat] : here();
  if (!a) { toast(t('needLoc')); startGPS(false); waitForPos(); return; }
  const b = [S.to.lon, S.to.lat], seq = ++routeSeq;
  store.set('mode', S.mode);
  if (S.mode === 'transit') {
    S.routes = []; redrawRoutes();
    if (!S.online) { renderDirections(); return; }
    try { const its = await transitPlan(a, b); if (seq !== routeSeq) return; S.transit = its; S.tSel = its.length ? 0 : -1; if (!its.length) toast(t('noRoute')); }
    catch (e) { console.warn(e); if (seq === routeSeq) { S.transit = []; toast(t('transitErr')); } }
    if (seq === routeSeq) { drawTransit(); renderDirections(); fitTo(S.transit[S.tSel]?.coords || [a, b]); }
    return;
  }
  S.transit = []; drawTransit();
  try {
    const routes = await osrm(S.mode, a, b);
    if (seq !== routeSeq) return;
    S.routes = routes; S.sel = 0;
    if (!routes.length) toast(t('noRoute'));
    store.set('last', { to: S.to, mode: S.mode, route: routes[0] || null });
  } catch (e) {
    console.warn(e); if (seq !== routeSeq) return; S.routes = [];
    const last = store.get('last', null);
    toast(S.online ? t('routeErr') : t('offline') + ' — ' + t('routeErr'));
    if (last?.route && last.to?.lat === S.to.lat && last.to?.lon === S.to.lon && last.mode === S.mode) S.routes = [last.route];
  }
  redrawRoutes(); renderDirections();
  if (S.routes[0]) fitTo(S.routes[S.sel].geometry.coordinates.concat(S.routes.flatMap(r => [r.geometry.coordinates[0], r.geometry.coordinates.at(-1)])));
}
function waitForPos() { const iv = setInterval(() => { if (S.pos) { clearInterval(iv); if (S.to && !S.routes.length && !S.transit.length && sheetView === 'dir') computeRoute(); } }, 700); setTimeout(() => clearInterval(iv), 30000); }
async function osrm(mode, a, b) {
  const base = `${API.osrm[mode]}${a[0]},${a[1]};${b[0]},${b[1]}?overview=full&geometries=geojson&steps=true&alternatives=true&continue_straight=false`;
  const ex = mode === 'car' ? (S.avoidMotorways ? 'motorway' : S.avoidTolls ? 'toll' : '') : '';
  let j;
  try { j = await getJSON(base + (ex ? '&exclude=' + ex : ''), 15000); }
  catch (e) { if (ex && e.status) { toast(t('tollWarn'), 4000); j = await getJSON(base, 15000); } else throw e; }
  if (j.code !== 'Ok') return [];
  return j.routes.slice(0, 3);
}
function fitTo(coords) {
  if (!coords?.length) return;
  const b = coords.reduce((bb, c) => bb.extend(c), new maplibregl.LngLatBounds(coords[0], coords[0]));
  const sh = sheet.hidden ? 0 : (innerWidth >= 760 ? 0 : sheet.offsetHeight);
  map.setPadding({ top: 0, bottom: 0, left: 0, right: 0 });
  map.fitBounds(b, { padding: { top: 90, bottom: sh + 40, left: innerWidth >= 760 ? 460 : 40, right: 84 }, maxZoom: 16, duration: 700 });
}
function redrawRoutes() {
  if (!map.getSource('route')) return;
  if (S.nav) { setData('alt', []); setData('route', [{ type: 'Feature', properties: {}, geometry: S.nav.route.geometry }]); return; }
  setData('alt', S.routes.map((r, i) => ({ type: 'Feature', properties: { i }, geometry: r.geometry })).filter((f, i) => i !== S.sel));
  const r = S.routes[S.sel];
  setData('route', r ? [{ type: 'Feature', properties: {}, geometry: r.geometry }] : []);
  if (r && S.from) startMk.setLngLat([S.from.lon, S.from.lat]).addTo(map); else startMk.remove();
}

/* ---------- public transit (Transitous / MOTIS) ---------- */
async function transitPlan(a, b) {
  const time = S.depTime ? new Date(S.depTime).toISOString() : new Date().toISOString();
  const j = await getJSON(`${API.transit}?fromPlace=${a[1]},${a[0]}&toPlace=${b[1]},${b[0]}&time=${encodeURIComponent(time)}&arriveBy=false&numItineraries=5&language=${S.lang === 'bn' ? 'en' : S.lang}`, 20000);
  const its = (j.itineraries || []).concat((j.direct || []).slice(0, 1));
  return its.slice(0, 6).map(it => {
    const legs = it.legs.map(l => {
      const coords = l.legGeometry?.points ? decodePoly(l.legGeometry.points, l.legGeometry.precision || 6) : [[l.from.lon, l.from.lat], [l.to.lon, l.to.lat]];
      const walk = ['WALK', 'BIKE', 'CAR', 'FOOT'].includes(l.mode);
      const col = l.routeColor ? '#' + String(l.routeColor).replace('#', '') : (walk ? '#5b6876' : '#3a4a5c');
      const txtCol = l.routeTextColor ? '#' + String(l.routeTextColor).replace('#', '') : '#fff';
      return { mode: l.mode, walk, name: l.displayName || l.routeShortName || l.tripShortName || l.mode, color: col, text: txtCol,
        head: l.headsign || '', from: l.from?.name, to: l.to?.name, start: l.startTime, end: l.endTime, dur: l.duration || (new Date(l.endTime) - new Date(l.startTime)) / 1000,
        dist: l.distance, stops: (l.intermediateStops || []).length, rt: !!l.realTime, coords };
    });
    return { start: it.startTime, end: it.endTime, dur: it.duration, transfers: it.transfers ?? Math.max(0, legs.filter(l => !l.walk).length - 1), legs, coords: legs.flatMap(l => l.coords) };
  });
}
function transitCard(it, i) {
  const chips = it.legs.filter(l => !l.walk || l.dur > 90).map(l => l.walk
    ? `<span class="w">${ico('walk')}${Math.round(l.dur / 60)}</span>`
    : `<span class="line" style="background:${esc(l.color)};color:${esc(l.text)}">${esc(l.name)}</span>`).join('<span class="sep">›</span>');
  return `<button class="opt ${i === S.tSel ? 'on' : ''}" data-act="selTransit" data-i="${i}"><span class="grow">
    <span class="t">${fmtDur(it.dur)}</span><small>${fmtTime(it.start)} → ${fmtTime(it.end)} · ${it.transfers} ${t('transfers')}</small>
    <span class="legs">${chips}</span></span></button>`;
}
function transitDetail(it) {
  return `<h3>${t('steps')}</h3>` + it.legs.map(l => l.walk
    ? `<div class="tl walk"><b>${ico('walk')} ${t('walkMin')} ${Math.round(l.dur / 60)} min${l.dist ? ' · ' + fmtDist(l.dist) : ''}</b><small>${esc(l.to || '')}</small></div>`
    : `<div class="tl" style="--c:${esc(l.color)}"><b><span class="line" style="background:${esc(l.color)};color:${esc(l.text)}">${esc(l.name)}</span> ${esc(t('dir'))} ${esc(l.head)}</b>
       <small>${fmtTime(l.start)} ${esc(l.from || '')}${l.rt ? ' · ' + t('live') : ''}</small><br><small>${l.stops + 1} ${t('stops')} · ${Math.round(l.dur / 60)} min</small><br>
       <small>${fmtTime(l.end)} ${esc(l.to || '')}</small></div>`).join('');
}
function drawTransit() {
  const it = S.transit[S.tSel];
  setData('transit', it ? it.legs.map(l => ({ type: 'Feature', properties: { walk: l.walk, color: l.color }, geometry: { type: 'LineString', coordinates: l.coords } })) : []);
}

/* ---------- turn-by-turn instructions ---------- */
function instr(step) {
  const L = INS[S.lang], m = step.maneuver, mod = m.modifier || 'straight', name = step.ref && step.name ? `${step.name} (${step.ref})` : (step.name || step.ref || '');
  let b;
  switch (m.type) {
    case 'depart': b = L.depart; break;
    case 'arrive': return L.arrive;
    case 'roundabout': case 'rotary': b = L.round(m.exit || 1); break;
    case 'exit roundabout': case 'exit rotary': b = L.exitRound; break;
    case 'on ramp': b = L.ramp; break;
    case 'off ramp': b = L.offramp; break;
    case 'fork': b = L.keep[mod.includes('left') ? 'left' : mod.includes('right') ? 'right' : 'straight']; break;
    case 'merge': b = L.merge; break;
    case 'continue': case 'new name': b = mod === 'straight' ? L.mod.straight : L.mod[mod] || L.mod.straight; break;
    case 'roundabout turn': case 'end of road': case 'turn': default: b = L.mod[mod] || L.mod.straight;
  }
  return name ? L.onto(b, name) : b;
}
const ANG = { straight: 0, 'slight right': 45, right: 90, 'sharp right': 135, 'sharp left': -135, left: -90, 'slight left': -45 };
function manIcon(step) {
  const m = step.maneuver, mod = m.modifier || 'straight';
  if (m.type === 'arrive') return ico('flag');
  if (/roundabout|rotary/.test(m.type)) return ico('round');
  if (mod === 'uturn') return '<svg viewBox="0 0 24 24"><path d="M8 21V9a4 4 0 018 0v6m-3-3l3 3 3-3"/></svg>';
  return `<svg viewBox="0 0 24 24" style="transform:rotate(${ANG[mod] || 0}deg)"><path d="M12 21V4m-6 6l6-6 6 6"/></svg>`;
}
function stepsSheet() {
  const r = S.routes[S.sel]; if (!r) return;
  openSheet(`<h2>${t('steps')}</h2><p class="sub">${fmtDur(r.duration)} · ${fmtDist(r.distance)}</p>` +
    r.legs[0].steps.map(s => `<div class="step"><span class="mi">${manIcon(s)}</span><span><b>${esc(instr(s))}</b><small>${s.distance ? fmtDist(s.distance) : ''}</small></span></div>`).join('') +
    `<div class="btns"><button class="btn full" data-act="backDir">${t('directions')}</button></div>`, 'steps', true);
}

/* ---------- navigation ---------- */
function prepRoute(route) {
  const c = route.geometry.coordinates, cum = [0];
  for (let i = 1; i < c.length; i++) cum[i] = cum[i - 1] + hav(c[i - 1], c[i]);
  const total = cum.at(-1) || 1, steps = route.legs[0].steps, k = total / (route.distance || total);
  let acc = 0; const start = steps.map(s => { const v = acc * k; acc += s.distance; return v; });
  return { route, c, cum, total, steps, start };
}
function snap(R, p, from) {
  const lat0 = rad(p[1]), kx = 111320 * Math.cos(lat0), ky = 110540;
  const best = { d: Infinity, along: 0, i: 0 };
  const test = (a, b) => {
    for (let i = Math.max(0, a); i < Math.min(R.c.length - 1, b); i++) {
      const A = R.c[i], B = R.c[i + 1];
      const ax = (A[0] - p[0]) * kx, ay = (A[1] - p[1]) * ky, bx = (B[0] - p[0]) * kx, by = (B[1] - p[1]) * ky;
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
      const u = L2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L2)) : 0;
      const d = Math.hypot(ax + u * dx, ay + u * dy);
      if (d < best.d) { best.d = d; best.i = i; best.along = R.cum[i] + u * (R.cum[i + 1] - R.cum[i]); }
    }
  };
  test(from - 10, from + 400);
  if (best.d > 120) test(0, R.c.length);
  return best;
}
let wakeLock = null;
async function keepAwake() { try { wakeLock = await navigator.wakeLock?.request('screen'); } catch {} }
document.addEventListener('visibilitychange', () => { if (S.nav && document.visibilityState === 'visible') keepAwake(); });

function startNav(sim) {
  const route = S.routes[S.sel];
  if (!route) return;
  if (!sim && !S.pos && !S.from) { toast(t('needLoc')); startGPS(false); return; }
  S.nav = { R: prepRoute(route), route, to: S.to, mode: S.mode, idx: 0, said: {}, off: 0, lastReroute: 0, free: false, sim: !!sim, alerted: new Set(), lastLimit: null };
  document.body.classList.add('navigating');
  ['navTop', 'navBottom', 'speedBox'].forEach(id => $(id).hidden = false);
  meEl.classList.add('nav'); startMk.remove();
  $('navStopBtn').textContent = t('exit'); $('recenter').textContent = t('recenter'); voiceBtn();
  redrawRoutes(); updateAcc(); keepAwake(); unlockSpeech();
  store.set('last', { to: S.to, mode: S.mode, route });
  if (sim) simulate(); else { startGPS(false); if (S.pos) navUpdate(); }
  speak(instr(route.legs[0].steps[0]));
}
function stopNav() {
  if (!S.nav) return;
  clearInterval(S.nav.simT);
  S.nav = null;
  document.body.classList.remove('navigating');
  ['navTop', 'navBottom', 'speedBox', 'recenter'].forEach(id => $(id).hidden = true);
  meEl.classList.remove('nav'); try { wakeLock?.release(); } catch {}
  speechSynthesis?.cancel?.();
  map.easeTo({ pitch: 0, bearing: 0, duration: 500, padding: { top: 0, bottom: 0, left: 0, right: 0 } });
  redrawRoutes(); updateAcc(); renderDirections();
}
function navUpdate() {
  const N = S.nav, p = here(); if (!N || !p) return;
  const R = N.R, sn = snap(R, p, N.idx);
  N.idx = sn.i;
  const remaining = Math.max(0, R.total - sn.along);
  // off-route?
  if (sn.d > Math.max(40, (S.pos.acc || 20) * 1.5)) { if (++N.off >= 3) reroute(); } else N.off = 0;
  if (remaining < 25 || (sn.i >= R.c.length - 2 && sn.d < 40 && remaining < 60)) return arrive();
  let cur = 0; while (cur + 1 < R.start.length && R.start[cur + 1] <= sn.along + 3) cur++;
  const next = Math.min(cur + 1, R.steps.length - 1), st = R.steps[next], dNext = Math.max(0, R.start[next] - sn.along);
  $('navIcon').innerHTML = manIcon(st); $('navDist').textContent = fmtDist(dNext); $('navText').textContent = instr(st);
  const after = R.steps[next + 1];
  $('navThen').textContent = after && R.start[next + 1] - R.start[next] < 300 ? `${INS[S.lang].then}: ${instr(after)}` : '';
  // voice prompts
  const v = S.pos.speed || 0, far = v > 22 ? 1500 : v > 12 ? 600 : 250, mid = v > 12 ? 250 : 90, near = v > 12 ? 70 : 25;
  const said = N.said[next] || (N.said[next] = {});
  if (dNext <= near && !said.n) { said.n = said.m = said.f = 1; speak(instr(st)); }
  else if (dNext <= mid && dNext > near * 1.5 && !said.m) { said.m = said.f = 1; speak(INS[S.lang].inDist(sayDist(dNext), instr(st))); }
  else if (dNext <= far && dNext > mid * 1.6 && !said.f && R.start[next] - R.start[cur] > far) { said.f = 1; speak(INS[S.lang].inDist(sayDist(dNext), instr(st))); }
  // ETA
  const remS = N.route.duration * (remaining / R.total);
  $('navEta').textContent = fmtTime(Date.now() + remS * 1000);
  $('navRem').textContent = `${fmtDur(remS)} · ${fmtDist(remaining)}`;
  // speed
  const kmh = Math.round(v * 3.6), sp = $('speed');
  sp.querySelector('b').textContent = kmh;
  sp.classList.toggle('over', N.lastLimit != null && kmh > N.lastLimit + 3);
  if (N.mode === 'car') speedLimit();
  reportAlerts(sn.along);
  // camera
  if (!N.free) {
    const brg = S.pos.heading ?? bearing(R.c[sn.i], R.c[Math.min(sn.i + 1, R.c.length - 1)]);
    map.easeTo({ center: p, bearing: brg, pitch: 55, zoom: v > 25 ? 15.5 : v > 12 ? 16.3 : 17.2, duration: 900, padding: { top: 150, bottom: 160 } });
    meMk.setRotation(brg);
  } else if (S.pos.heading != null) meMk.setRotation(S.pos.heading);
}
async function reroute() {
  const N = S.nav; if (!N || N.sim || Date.now() - N.lastReroute < 12000) return;
  N.lastReroute = Date.now(); N.off = 0;
  if (!S.online) return toast(t('offRoute'));
  toast(t('rerouting')); speak(t('rerouting'));
  try {
    const rs = await osrm(N.mode, here(), [N.to.lon, N.to.lat]);
    if (!S.nav || !rs[0]) return;
    Object.assign(N, { R: prepRoute(rs[0]), route: rs[0], idx: 0, said: {} });
    S.routes = rs; S.sel = 0; redrawRoutes();
    store.set('last', { to: N.to, mode: N.mode, route: rs[0] });
  } catch { toast(t('routeErr')); }
}
function arrive() { speak(t('arrived')); toast(t('arrived'), 4000); stopNav(); }

/* speed limit from OpenStreetMap (maxspeed tag) */
let limitBusy = false, limitAt = null, limitTime = 0;
async function speedLimit() {
  if (!S.online || limitBusy || !S.pos) return;
  const p = here();
  if (limitAt && hav(limitAt, p) < 120 && Date.now() - limitTime < 60000) return;
  if (Date.now() - limitTime < 8000) return;
  limitBusy = true; limitAt = p; limitTime = Date.now();
  try {
    const ql = `[out:json][timeout:8];way(around:20,${p[1]},${p[0]})[highway][maxspeed];out tags 3;`;
    const j = await getJSON(API.overpass + '?data=' + encodeURIComponent(ql), 9000);
    const tags = (j.elements || []).map(e => e.tags.maxspeed);
    const v = tags.map(parseLimit).find(x => x);
    if (S.nav) { S.nav.lastLimit = v || null; const el = $('limit'); el.hidden = !v; el.textContent = v || ''; }
  } catch {} finally { limitBusy = false; }
}
function parseLimit(s) {
  if (!s) return null;
  const fr = { 'FR:urban': 50, 'FR:rural': 80, 'FR:motorway': 130, 'FR:zone30': 30, 'FR:walk': 6 };
  if (fr[s]) return fr[s];
  const n = parseInt(s, 10); if (!n) return null;
  return /mph/.test(s) ? Math.round(n * 1.609) : n;
}

/* simulation = preview the drive */
function simulate() {
  const N = S.nav, R = N.R; let along = 0;
  const speed = N.mode === 'car' ? 13.5 : N.mode === 'bike' ? 5 : 1.4;
  N.simT = setInterval(() => {
    along += speed * 3; // preview runs 3x faster than real time
    if (along >= R.total) along = R.total;
    let i = 0; while (i < R.cum.length - 2 && R.cum[i + 1] < along) i++;
    const A = R.c[i], B = R.c[i + 1] || A, seg = (R.cum[i + 1] - R.cum[i]) || 1, u = (along - R.cum[i]) / seg;
    const pt = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u];
    onPos({ sim: true, timestamp: Date.now(), coords: { latitude: pt[1], longitude: pt[0], accuracy: 5, speed, heading: bearing(A, B) } });
  }, 1000);
}

/* ---------- voice ---------- */
let voicesCache = [];
function loadVoices() { try { voicesCache = speechSynthesis.getVoices(); } catch {} }
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function unlockSpeech() { try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch {} }
function speak(text) {
  if (!S.voice || !('speechSynthesis' in window) || !text) return;
  try {
    const u = new SpeechSynthesisUtterance(text), lang = VOICE_LANG[S.lang];
    u.lang = lang; const v = voicesCache.find(x => x.lang?.replace('_', '-') === lang) || voicesCache.find(x => x.lang?.startsWith(S.lang));
    if (v) u.voice = v;
    u.rate = 1; speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch {}
}
function voiceBtn() { $('navVoice').innerHTML = ico(S.voice ? 'vol' : 'mute'); }

/* ---------- reports (hazards) ---------- */
const REP_TYPES = ['police', 'accident', 'jam', 'hazard', 'works', 'closed'];
function reportSheet(existing) {
  if (existing) {
    openSheet(`<h2>${t(existing.type)}</h2><p class="sub">${fmtTime(existing.t)}${S.pos ? ' · ' + fmtDist(hav(here(), [existing.lon, existing.lat])) : ''}</p>
      <div class="btns"><button class="btn" data-act="delReport" data-id="${existing.id}">${ico('trash')}${t('unsave')}</button></div>`, 'report');
    return;
  }
  openSheet(`<h2>${t('report')}</h2><p class="sub">${t('reportInfo')}</p>
    <div class="grid3">${REP_TYPES.map(k => `<button class="rep" data-act="addReport" data-k="${k}"><span class="rc" style="background:${REP[k]}">${ico(k)}</span>${t(k)}</button>`).join('')}</div>`, 'report');
}
function addReport(type) {
  const c = S.pos ? { lat: S.pos.lat, lon: S.pos.lon } : { lat: map.getCenter().lat, lon: map.getCenter().lng };
  S.reports.push({ id: Date.now().toString(36), type, t: Date.now(), ...c });
  store.set('reports', S.reports); drawReports(); toast(t('reported'));
  if (!S.nav) closeSheet(); else hideNavSheet();
}
function reportAlerts(along) {
  const N = S.nav;
  for (const r of S.reports) {
    if (N.alerted.has(r.id)) continue;
    const d = hav(here(), [r.lon, r.lat]);
    if (d > 600) continue;
    const s = snap(N.R, [r.lon, r.lat], N.idx);
    if (s.d < 40 && s.along > along && s.along - along < 500) { N.alerted.add(r.id); speak(`${t(r.type)}, ${sayDist(s.along - along)} ${t('ahead')}`); toast(`${t(r.type)} · ${fmtDist(s.along - along)}`); }
  }
}
function hideNavSheet() { sheet.classList.remove('navshow'); sheet.hidden = true; syncSheetH(); }

/* ---------- offline maps ---------- */
const lon2x = (lon, z) => Math.floor((lon + 180) / 360 * 2 ** z);
const lat2y = (lat, z) => { const r = rad(Math.max(-85.05, Math.min(85.05, lat))); return Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** z); };
async function offlineSheet() {
  let used = '';
  try { const e = await navigator.storage.estimate(); used = `${(e.usage / 1048576).toFixed(0)} MB`; } catch {}
  const last = store.get('last', null);
  openSheet(`<h2>${t('offlineMaps')}</h2><p class="sub">${t('offlineInfo')}</p>
    <button class="btn pri full" data-act="download" id="dlBtn">${ico('dl')}${t('downloadArea')}</button>
    <div id="dlProg" hidden><div class="bar2"><i id="dlBar"></i></div><p class="sub" id="dlTxt"></p></div>
    ${last?.route ? `<div class="btns"><button class="btn full" data-act="resume">${ico('play')}${t('resume')}: ${esc(last.to?.name || '')}</button></div>` : ''}
    <h3>${t('areas')}</h3>
    ${S.areas.length ? S.areas.map(a => `<div class="row"><span class="ic">${ico('pin')}</span><span class="grow"><b>${esc(a.name)}</b><small>${a.n} ${t('tiles')} · ${new Date(a.t).toLocaleDateString()}</small></span></div>`).join('') : `<p class="note">—</p>`}
    <div class="set"><span>${t('storage')}</span><b>${esc(used)}</b></div>
    <div class="btns"><button class="btn" data-act="clearOffline">${ico('trash')}${t('clear')}</button></div>`, 'offline');
  try { navigator.storage?.persist?.(); } catch {}
}
async function downloadArea() {
  if (!S.online) return toast(t('offline'));
  if (!('caches' in window)) return toast('Cache API unavailable');
  const b = map.getBounds(), z0 = Math.max(0, Math.floor(map.getZoom()) - 3);
  if (map.getZoom() < 8) return toast(t('zoomIn'), 3500);
  const style = map.getStyle(), urls = new Set();
  const styleDef = STY[S.styleKey].s;
  if (typeof styleDef === 'string') urls.add(styleDef);
  const tileSets = [];
  for (const id of Object.keys(style.sources)) {
    const src = map.getSource(id); if (!src || !(src.type === 'vector' || src.type === 'raster')) continue;
    if (style.sources[id].url) urls.add(style.sources[id].url);
    const tiles = src.tiles || style.sources[id].tiles; if (!tiles?.length) continue;
    tileSets.push({ tpl: tiles[0], min: src.minzoom || 0, max: Math.min(src.maxzoom ?? 14, src.type === 'raster' ? Math.floor(map.getZoom()) + 4 : 14) });
  }
  if (style.sprite) {
    const sp = Array.isArray(style.sprite) ? style.sprite.map(s => s.url) : [style.sprite];
    sp.forEach(s => ['.json', '.png', '@2x.json', '@2x.png'].forEach(x => urls.add(s + x)));
  }
  if (style.glyphs) {
    const stacks = new Set();
    style.layers.forEach(l => { const f = l.layout?.['text-font']; if (Array.isArray(f) && f.every(x => typeof x === 'string')) stacks.add(f.join(',')); });
    stacks.forEach(fs => ['0-255', '256-511', '8192-8447'].forEach(r => urls.add(style.glyphs.replace('{fontstack}', fs).replace('{range}', r))));
  }
  const count = zmax => tileSets.reduce((n, ts) => { for (let z = Math.max(z0, ts.min); z <= Math.min(zmax, ts.max); z++) n += (lon2x(b.getEast(), z) - lon2x(b.getWest(), z) + 1) * (lat2y(b.getSouth(), z) - lat2y(b.getNorth(), z) + 1); return n; }, 0);
  let zCap = 18; const LIMIT = 15000;
  while (zCap > z0 && count(zCap) > LIMIT) zCap--;
  if (zCap < Math.min(14, Math.floor(map.getZoom()) + 2)) toast(t('areaBig'), 3500);
  for (const ts of tileSets) for (let z = Math.max(z0, ts.min); z <= Math.min(zCap, ts.max); z++) {
    for (let x = lon2x(b.getWest(), z); x <= lon2x(b.getEast(), z); x++) for (let y = lat2y(b.getNorth(), z); y <= lat2y(b.getSouth(), z); y++)
      urls.add(ts.tpl.replace('{z}', z).replace('{x}', x).replace('{y}', y));
  }
  const list = [...urls], cache = await caches.open(TILE_CACHE);
  $('dlProg').hidden = false; $('dlBtn').disabled = true;
  let done = 0, fail = 0, i = 0;
  const upd = () => { $('dlBar').style.width = (done / list.length * 100).toFixed(1) + '%'; $('dlTxt').textContent = `${t('downloading')} ${done} / ${list.length}${fail ? ` · ✕${fail}` : ''}`; };
  const worker = async () => {
    while (i < list.length) {
      const u = list[i++];
      try { if (!(await cache.match(u))) { const r = await fetch(u, { mode: 'cors' }); if (r.ok) await cache.put(u, r); else if (r.status !== 404 && r.status !== 204) fail++; } } catch { fail++; }
      done++; if (done % 20 === 0 || done === list.length) upd();
    }
  };
  upd();
  await Promise.all(Array.from({ length: 8 }, worker));
  let name = `${b.getCenter().lat.toFixed(3)}, ${b.getCenter().lng.toFixed(3)}`;
  try { const r = await reverse(b.getCenter().lat, b.getCenter().lng); if (r) name = r.addr || r.name; } catch {}
  S.areas.unshift({ name: `${name} · ${t(STY[S.styleKey].k)}`, n: list.length, t: Date.now() }); store.set('areas', S.areas);
  toast(`${t('done')} ✓`, 3000);
  if (sheetView === 'offline') offlineSheet();
}
async function clearOffline() {
  try { await caches.delete(TILE_CACHE); } catch {}
  S.areas = []; store.set('areas', []); toast(t('done')); offlineSheet();
}

/* ---------- other sheets ---------- */
function layersSheet() {
  openSheet(`<h2>${t('layers')}</h2><div class="grid3">${Object.keys(STY).map(k => `<button class="layer ${k === S.styleKey ? 'on' : ''}" data-act="style" data-k="${k}">${t(STY[k].k)}</button>`).join('')}</div>
    <p class="sub">${t('about')}</p>`, 'layers');
}
function menuSheet() {
  const home = S.saved.find(s => s.kind === 'home'), work = S.saved.find(s => s.kind === 'work');
  const favs = S.saved.filter(s => !s.kind);
  const row = (p, icon, i, label) => p ? `<div class="row"><span class="ic">${ico(icon)}</span><button class="grow" style="border:0;background:none;text-align:start;padding:0" data-act="goSaved" data-i="${i}"><b>${esc(label || p.name)}</b><small>${esc(label ? p.name : p.addr || '')}</small></button><button class="ib" data-act="delSaved" data-i="${i}" aria-label="${t('unsave')}">${ico('trash')}</button></div>`
    : `<div class="row"><span class="ic">${ico(icon)}</span><span class="grow"><b>${esc(label)}</b><small>${t('notSet')}</small></span></div>`;
  openSheet(`<h2>${t('settings')}</h2>
    <div class="set"><label for="lang">${t('language')}</label><select id="lang"><option value="bn">বাংলা</option><option value="fr">Français</option><option value="en">English</option></select></div>
    <div class="set"><label for="sVoice">${t('voice')}</label><input type="checkbox" class="sw" id="sVoice" ${S.voice ? 'checked' : ''}></div>
    <div class="set"><label for="sToll">${t('avoidTolls')}</label><input type="checkbox" class="sw" id="sToll" ${S.avoidTolls ? 'checked' : ''}></div>
    <div class="set"><label for="sMw">${t('avoidMotorways')}</label><input type="checkbox" class="sw" id="sMw" ${S.avoidMotorways ? 'checked' : ''}></div>
    <h3>${t('saved')}</h3>
    ${row(home, 'home', S.saved.indexOf(home), t('home'))}${row(work, 'work', S.saved.indexOf(work), t('work'))}
    ${favs.map(p => row(p, 'star', S.saved.indexOf(p))).join('')}
    <h3>${t('offlineMaps')}</h3><div class="btns"><button class="btn" data-act="offline">${t('offlineMaps')}</button></div>
    <p class="sub">${t('about')}</p>`, 'menu', true);
  const lang = $('lang'); lang.value = S.lang;
  lang.addEventListener('change', () => { S.lang = lang.value; store.set('lang', S.lang); applyLang(); menuSheet(); });
  $('sVoice').addEventListener('change', e => { S.voice = e.target.checked; store.set('voice', S.voice); });
  $('sToll').addEventListener('change', e => { S.avoidTolls = e.target.checked; store.set('avoidTolls', S.avoidTolls); });
  $('sMw').addEventListener('change', e => { S.avoidMotorways = e.target.checked; store.set('avoidMotorways', S.avoidMotorways); });
}
function applyLang() {
  document.documentElement.lang = S.lang;
  q.placeholder = S.searchTarget === 'main' ? t('search') : (S.searchTarget === 'from' ? t('myLoc') : t('search'));
  setNet();
}
function savePlace(p, kind) {
  if (kind) S.saved = S.saved.filter(s => s.kind !== kind);
  const i = S.saved.findIndex(s => s.lat === p.lat && s.lon === p.lon && (s.kind || '') === (kind || ''));
  if (i >= 0 && !kind) S.saved.splice(i, 1); else S.saved.push({ name: p.name, addr: p.addr, lat: p.lat, lon: p.lon, ...(kind ? { kind } : {}) });
  store.set('saved', S.saved);
}
async function share(p) {
  const url = `${location.origin}${location.pathname}#pin=${p.lat.toFixed(6)},${p.lon.toFixed(6)}`;
  const text = `${p.name}${p.addr ? ', ' + p.addr : ''}`;
  try { if (navigator.share) { await navigator.share({ title: p.name, text, url }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); toast(t('copied')); } catch { toast(url, 6000); }
}

/* ---------- actions (event delegation) ---------- */
const ACT = {
  menu: () => menuSheet(),
  clearSearch: () => { q.value = ''; $('qClear').hidden = true; pinMk.remove(); if (sheetView === 'place') closeSheet(); showQuick(); q.focus(); },
  pick: el => { const p = shown[+el.dataset.i]; if (p) pick(p); },
  layers: () => layersSheet(),
  style: el => { setStyle(el.dataset.k); layersSheet(); },
  offline: () => offlineSheet(),
  download: () => downloadArea(),
  clearOffline: () => clearOffline(),
  resume: () => { const l = store.get('last', null); if (!l?.route) return; S.to = l.to; S.mode = l.mode; S.from = null; S.routes = [l.route]; S.sel = 0; pinMk.setLngLat([l.to.lon, l.to.lat]).addTo(map); redrawRoutes(); startNav(false); },
  report: () => reportSheet(),
  navReport: () => { sheet.classList.add('navshow'); reportSheet(); },
  addReport: el => addReport(el.dataset.k),
  delReport: el => { S.reports = S.reports.filter(r => r.id !== el.dataset.id); store.set('reports', S.reports); drawReports(); closeSheet(); },
  locate: () => {
    if (!compassOn) { compassOn = true; startCompass(); }
    if (S.follow === 1 && S.pos) { S.follow = 2; locBtnState(); return; }
    if (S.follow === 2) { S.follow = 1; map.easeTo({ bearing: 0 }); locBtnState(); return; }
    startGPS(true);
  },
  toggleSheet: () => { if (sheetView === 'place' || sheetView === 'report' || sheetView === 'layers') { closeSheet(); if (S.nav) return; } else document.body.classList.toggle('sheetfull', sheet.classList.toggle('full')); },
  dirTo: () => S.place && openDirections(S.place),
  savePlace: () => { savePlace(S.place); showPlace(S.place, false); },
  setHome: () => { savePlace(S.place, 'home'); toast(t('home') + ' ✓'); },
  setWork: () => { savePlace(S.place, 'work'); toast(t('work') + ' ✓'); },
  sharePlace: () => share(S.place),
  goSaved: el => { const p = S.saved[+el.dataset.i]; if (p) showPlace(p, true); },
  delSaved: el => { S.saved.splice(+el.dataset.i, 1); store.set('saved', S.saved); menuSheet(); },
  editFrom: () => { S.searchTarget = 'from'; q.value = ''; q.placeholder = t('myLoc') + ' …'; q.focus(); showQuick(); },
  editTo: () => { S.searchTarget = 'to'; q.value = ''; q.placeholder = t('search'); q.focus(); showQuick(); },
  swap: () => {
    const me = here(); const from = S.from || (me && { name: t('myLoc'), addr: '', lat: me[1], lon: me[0], me: true });
    if (!from || !S.to) return;
    const to = S.to; S.to = from.me ? { name: t('myLoc'), addr: '', lat: from.lat, lon: from.lon } : from; S.from = to;
    renderDirections(); computeRoute();
  },
  mode: el => { S.mode = el.dataset.m; S.routes = []; S.transit = []; S.tSel = -1; redrawRoutes(); drawTransit(); renderDirections(); computeRoute(); },
  selRoute: el => { S.sel = +el.dataset.i; redrawRoutes(); renderDirections(); },
  selTransit: el => { S.tSel = +el.dataset.i; drawTransit(); renderDirections(); fitTo(S.transit[S.tSel].coords); },
  startNav: () => startNav(!!S.from),
  previewNav: () => startNav(true),
  showSteps: () => stepsSheet(),
  backDir: () => renderDirections(),
  navStop: () => stopNav(),
  navVoice: () => { S.voice = !S.voice; store.set('voice', S.voice); voiceBtn(); },
  navOverview: () => { if (!S.nav) return; S.nav.free = true; $('recenter').hidden = false; map.easeTo({ pitch: 0, bearing: 0 }); fitTo(S.nav.R.c); },
  recenter: () => { if (S.nav) { S.nav.free = false; $('recenter').hidden = true; navUpdate(); } }
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = ACT[el.dataset.act]; if (fn) { e.preventDefault(); fn(el); }
});
document.addEventListener('click', e => { if (!e.target.closest('#top') && !$('results').hidden) { $('results').hidden = true; if (S.searchTarget !== 'main' && !e.target.closest('#sheet')) closeSearch(); } });

/* ---------- start ---------- */
applyLang(); setNet(); drawReports(); voiceBtn();
{
  const m = location.hash.match(/pin=(-?[\d.]+),(-?[\d.]+)/);
  if (m) map.once('load', () => showPlace({ name: t('pinned'), addr: '', lat: +m[1], lon: +m[2] }, true));
}
// Ask for GPS straight away only if permission was granted before (no surprise prompt).
try { navigator.permissions?.query({ name: 'geolocation' }).then(s => { if (s.state === 'granted') startGPS(!location.hash); }).catch(() => {}); } catch {}
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(e => console.warn('SW', e));
window.__bs = { S, map, ACT }; // for debugging
}
