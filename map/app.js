/* Joy Map — map, navigation, Paris transport, fuel prices, offline maps (France focused). */
{
'use strict';

/* ================= services (free, no key) ================= */
const API = {
  geoFR: 'https://data.geopf.fr/geocodage',                        // official French address base (BAN / IGN)
  ign: 'https://data.geopf.fr/navigation/itineraire',              // IGN routing (France) — used to avoid motorways/tolls
  photon: 'https://photon.komoot.io',                              // OpenStreetMap places
  osrm: { car: 'https://routing.openstreetmap.de/routed-car/route/v1/driving/',
          bike: 'https://routing.openstreetmap.de/routed-bike/route/v1/driving/',
          walk: 'https://routing.openstreetmap.de/routed-foot/route/v1/driving/' },
  motis: 'https://api.transitous.org/api',                         // public transport, live departures (IDFM & all France)
  fuel: 'https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/prix-des-carburants-en-france-flux-instantane-v2/records',
  overpass: 'https://overpass-api.de/api/interpreter',              // speed limits, parkings, places (OpenStreetMap)
  meteo: 'https://api.open-meteo.com/v1/forecast'                  // weather
};
const LIBERTY = 'https://tiles.openfreemap.org/styles/liberty';
const IGN = layer => `https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=${layer}&STYLE=normal&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=`;
const raster = (url, attr) => ({ version: 8, sources: { r: { type: 'raster', tiles: [url], tileSize: 256, maxzoom: 19, attribution: attr } }, layers: [{ id: 'r', type: 'raster', source: 'r' }] });
const STY = {
  joy: { k: 'layerJoy', c: 'linear-gradient(135deg,#ffc531 0 30%,#fff 30% 45%,#9fd6ff 45%)' },
  ign: { k: 'layerIgn', c: 'linear-gradient(135deg,#f7e7c8,#cfe3b8)', s: raster(IGN('GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2') + 'image/png', '© IGN Géoplateforme') },
  sat: { k: 'layerSat', c: 'linear-gradient(135deg,#3d5a3a,#8a7a55)', s: raster(IGN('ORTHOIMAGERY.ORTHOPHOTOS') + 'image/jpeg', '© IGN Géoplateforme') }
};
const TILE_CACHE = 'bs-tiles-v1';

/* ================= translations ================= */
const TXT = {
bn: { where:'কোথায় যাবেন?', search:'জায়গা, ঠিকানা বা স্টেশন খুঁজুন', myLoc:'আমার অবস্থান', directions:'রুট', save:'সেভ', unsave:'সরান', share:'শেয়ার', start:'চলুন!', preview:'প্রিভিউ',
  car:'গাড়ি', bike:'সাইকেল', walk:'হাঁটা', transit:'বাস/মেট্রো', depAt:'ছাড়ার সময়', steps:'ধাপসমূহ', noRoute:'কোনো রুট পাওয়া যায়নি', routeErr:'রুট আনা যায়নি — ইন্টারনেট দেখুন',
  tabMap:'ম্যাপ', tabTransit:'যানবাহন', tabMe:'আমি', home:'বাসা', work:'কাজ', saved:'সংরক্ষিত', recent:'সাম্প্রতিক', fuel:'তেলের দাম', parking:'পার্কিং', stations:'স্টেশন',
  offline:'অফলাইন', offlineMaps:'অফলাইন ম্যাপ', offlineInfo:'এখন স্ক্রিনে যে এলাকা আছে সেটা ফোনে সেভ হবে। ইন্টারনেট ছাড়াও ম্যাপ, GPS আর সেভ করা রুট চলবে।', downloadArea:'এই এলাকা ডাউনলোড করুন', clear:'সব অফলাইন ডেটা মুছুন', areas:'ডাউনলোড করা এলাকা', storage:'ব্যবহৃত জায়গা', tiles:'টাইল', downloading:'ডাউনলোড হচ্ছে', done:'সম্পন্ন', areaBig:'এলাকা বড় — কিছু জুম লেভেল বাদ দেওয়া হলো', zoomIn:'আরো জুম করে ছোট এলাকা বাছুন',
  layers:'ম্যাপ', layerJoy:'Joy', layerIgn:'IGN ফ্রান্স', layerSat:'স্যাটেলাইট', theme:'রাতের মোড', tAuto:'অটো', tDay:'দিন', tNight:'রাত',
  report:'রিপোর্ট', reportInfo:'আপনার এখনকার অবস্থানে চিহ্ন বসবে। নেভিগেশনে কাছে এলে সতর্ক করবে।', police:'পুলিশ', accident:'দুর্ঘটনা', jam:'যানজট', hazard:'বিপদ', works:'রাস্তার কাজ', closed:'রাস্তা বন্ধ', reported:'ধন্যবাদ! রিপোর্ট যোগ হয়েছে', ahead:'সামনে',
  settings:'সেটিংস', language:'ভাষা', voice:'ভয়েস নির্দেশনা', avoidTolls:'টোল (péage) এড়িয়ে চলুন', avoidMotorways:'হাইওয়ে এড়িয়ে চলুন', setHome:'বাসা হিসেবে রাখুন', setWork:'কাজ হিসেবে রাখুন', notSet:'সেট করা নেই', speedAlert:'স্পিড বেশি হলে শব্দ',
  arrived:'আপনি গন্তব্যে পৌঁছে গেছেন', rerouting:'নতুন রুট খোঁজা হচ্ছে…', recenter:'আবার কেন্দ্রে', resume:'শেষ রুট আবার শুরু', copied:'কপি হয়েছে',
  locating:'অবস্থান খোঁজা হচ্ছে…', locErr:'অবস্থান পাওয়া যায়নি — লোকেশন পারমিশন চালু করুন', needLoc:'আগে আপনার অবস্থান চালু করুন', noResults:'কিছু পাওয়া যায়নি', offlineSearch:'অফলাইন — শুধু সংরক্ষিত জায়গা',
  transitOff:'বাস/মেট্রোর সময় দেখতে ইন্টারনেট লাগবে', transitErr:'যানবাহনের তথ্য এখন পাওয়া যাচ্ছে না', transfers:'বদল', walkMin:'হাঁটা', dir:'দিকে', stops:'স্টপ', live:'লাইভ',
  pinned:'চিহ্নিত জায়গা', away:'দূরে', about:'ম্যাপ © OpenStreetMap, IGN · রুট OSRM, IGN · যানবাহন Transitous (IDFM, SNCF…) · তেলের দাম: prix-carburants.gouv.fr · Open-Meteo · GBFS', offRoute:'অফলাইন — লাইন ধরে চলুন', fastest:'দ্রুততম', via:'হয়ে', noMotorway:'হাইওয়ে ছাড়া',
  nearby:'আমার আশেপাশে', favStops:'প্রিয় স্টপ', trafficInfo:'ট্রাফিক তথ্য', noAlerts:'আশেপাশের লাইনে কোনো সমস্যা নেই', now:'এখন', cancelled:'বাতিল', searchStop:'স্টপ বা স্টেশন খুঁজুন', planTrip:'যাত্রা পরিকল্পনা', goThere:'এখানে যান', refresh:'আপডেট',
  all:'সব', metro:'মেট্রো', rer:'RER/ট্রেন', tram:'ট্রাম', bus:'বাস', noDeps:'এখন কোনো যাত্রা নেই', addFav:'প্রিয়তে রাখুন', favAdded:'প্রিয় স্টপে যোগ হয়েছে', nearbyHint:'আশেপাশের স্টপ দেখতে লোকেশন চালু করুন',
  cheapest:'সবচেয়ে কম দাম', updated:'আপডেট', open24:'২৪ ঘণ্টা খোলা', fuelErr:'তেলের দাম আনা যায়নি', parkErr:'পার্কিং তথ্য এখন পাওয়া যাচ্ছে না', free:'ফ্রি', paid:'টাকা লাগে', places:'জায়গা', parkNear:'কাছের পার্কিং',
  etaShare:'আমি পৌঁছাব', tooFast:'গতি কমান!', km:'কিমি',
  tickets:'টিকিট', buyTicket:'টিকিট কিনুন', ticketTrip:'এই যাত্রার টিকিট কিনুন', ticketInfo:'টিকিট কেনা হবে অফিসিয়াল অ্যাপ বা ওয়েবসাইটে। Joy Map কোনো টাকা নেয় না, আপনার কার্ডের তথ্যও দেখে না।', officialSellers:'অফিসিয়াল টিকিট বিক্রেতা', localNets:'এই এলাকার পরিবহন', idfmDesc:'প্যারিস ও Île-de-France: মেট্রো, RER, ট্রাম, বাস, Navigo পাস', ratpDesc:'প্যারিসের মেট্রো, বাস, ট্রাম', sncfDesc:'সারা ফ্রান্সের ট্রেন: TGV, TER, Intercités, OUIGO', ticketTip:'প্যারিসে সবচেয়ে সহজ: অফিসিয়াল Île-de-France Mobilités অ্যাপ দিয়ে ফোনেই টিকিট কিনে Navigo Easy বা ফোন দিয়ে চলা যায়।' },
fr: { where:'Où allez-vous ?', search:'Lieu, adresse ou station', myLoc:'Ma position', directions:'Itinéraire', save:'Enregistrer', unsave:'Retirer', share:'Partager', start:'C’est parti !', preview:'Aperçu',
  car:'Voiture', bike:'Vélo', walk:'À pied', transit:'Transports', depAt:'Départ à', steps:'Étapes', noRoute:'Aucun itinéraire trouvé', routeErr:'Itinéraire indisponible — vérifiez la connexion',
  tabMap:'Carte', tabTransit:'Transports', tabMe:'Moi', home:'Domicile', work:'Travail', saved:'Favoris', recent:'Récents', fuel:'Carburant', parking:'Parking', stations:'stations',
  offline:'Hors ligne', offlineMaps:'Cartes hors ligne', offlineInfo:'La zone visible est enregistrée sur le téléphone. Sans internet, la carte, le GPS et l’itinéraire enregistré restent disponibles.', downloadArea:'Télécharger cette zone', clear:'Effacer les données hors ligne', areas:'Zones téléchargées', storage:'Espace utilisé', tiles:'tuiles', downloading:'Téléchargement', done:'Terminé', areaBig:'Zone grande — certains zooms ignorés', zoomIn:'Zoomez pour choisir une zone plus petite',
  layers:'Carte', layerJoy:'Joy', layerIgn:'Plan IGN', layerSat:'Satellite', theme:'Mode nuit', tAuto:'Auto', tDay:'Jour', tNight:'Nuit',
  report:'Signaler', reportInfo:'Le signalement est placé à votre position. Une alerte vous prévient en approchant.', police:'Police', accident:'Accident', jam:'Bouchon', hazard:'Danger', works:'Travaux', closed:'Route fermée', reported:'Merci ! Signalement ajouté', ahead:'devant',
  settings:'Réglages', language:'Langue', voice:'Guidage vocal', avoidTolls:'Éviter les péages', avoidMotorways:'Éviter les autoroutes', setHome:'Définir comme domicile', setWork:'Définir comme travail', notSet:'Non défini', speedAlert:'Alerte sonore de vitesse',
  arrived:'Vous êtes arrivé', rerouting:'Recalcul de l’itinéraire…', recenter:'Recentrer', resume:'Reprendre le dernier itinéraire', copied:'Copié',
  locating:'Localisation…', locErr:'Position introuvable — autorisez la localisation', needLoc:'Activez d’abord votre position', noResults:'Aucun résultat', offlineSearch:'Hors ligne — favoris uniquement',
  transitOff:'Les horaires nécessitent internet', transitErr:'Infos transports indisponibles', transfers:'corresp.', walkMin:'marche', dir:'vers', stops:'arrêts', live:'temps réel',
  pinned:'Lieu épinglé', away:'', about:'Carte © OpenStreetMap, IGN · Itinéraires OSRM, IGN · Transports Transitous (IDFM, SNCF…) · Prix : prix-carburants.gouv.fr · Open-Meteo · GBFS', offRoute:'Hors ligne — suivez la ligne', fastest:'Le plus rapide', via:'par', noMotorway:'Sans autoroute',
  nearby:'Autour de moi', favStops:'Arrêts favoris', trafficInfo:'Info trafic', noAlerts:'Trafic normal sur les lignes proches', now:'à quai', cancelled:'supprimé', searchStop:'Chercher un arrêt ou une gare', planTrip:'Itinéraire', goThere:'Y aller', refresh:'Actualiser',
  all:'Tout', metro:'Métro', rer:'RER/Train', tram:'Tram', bus:'Bus', noDeps:'Aucun départ prochainement', addFav:'Ajouter aux favoris', favAdded:'Arrêt ajouté aux favoris', nearbyHint:'Activez la localisation pour voir les arrêts proches',
  cheapest:'Le moins cher', updated:'mis à jour', open24:'24h/24', fuelErr:'Prix des carburants indisponibles', parkErr:'Parkings indisponibles pour le moment', free:'gratuit', paid:'payant', places:'places', parkNear:'Parkings proches',
  etaShare:'J’arrive à', tooFast:'Ralentissez !', km:'km',
  tickets:'Billets', buyTicket:'Acheter un billet', ticketTrip:'Acheter le billet de ce trajet', ticketInfo:'L’achat se fait sur l’application ou le site officiel. Joy Map ne prend aucun paiement et ne voit pas votre carte.', officialSellers:'Vendeurs officiels', localNets:'Réseaux de cette zone', idfmDesc:'Paris et Île-de-France : métro, RER, tram, bus, passe Navigo', ratpDesc:'Métro, bus et tram parisiens', sncfDesc:'Trains dans toute la France : TGV, TER, Intercités, OUIGO', ticketTip:'À Paris, le plus simple : l’application officielle Île-de-France Mobilités pour acheter et valider avec Navigo Easy ou votre téléphone.' },
en: { where:'Where to?', search:'Place, address or station', myLoc:'My location', directions:'Directions', save:'Save', unsave:'Remove', share:'Share', start:'Go!', preview:'Preview',
  car:'Drive', bike:'Bike', walk:'Walk', transit:'Transit', depAt:'Depart at', steps:'Steps', noRoute:'No route found', routeErr:'Could not get a route — check your connection',
  tabMap:'Map', tabTransit:'Transit', tabMe:'Me', home:'Home', work:'Work', saved:'Saved', recent:'Recent', fuel:'Fuel prices', parking:'Parking', stations:'stations',
  offline:'Offline', offlineMaps:'Offline maps', offlineInfo:'The area on screen is saved to the phone. Without internet the map, GPS and saved route keep working.', downloadArea:'Download this area', clear:'Delete all offline data', areas:'Downloaded areas', storage:'Storage used', tiles:'tiles', downloading:'Downloading', done:'Done', areaBig:'Large area — some zoom levels skipped', zoomIn:'Zoom in to pick a smaller area',
  layers:'Map', layerJoy:'Joy', layerIgn:'IGN France', layerSat:'Satellite', theme:'Night mode', tAuto:'Auto', tDay:'Day', tNight:'Night',
  report:'Report', reportInfo:'The report is placed at your position. You get an alert when you approach it.', police:'Police', accident:'Crash', jam:'Traffic jam', hazard:'Hazard', works:'Roadworks', closed:'Road closed', reported:'Thanks! Report added', ahead:'ahead',
  settings:'Settings', language:'Language', voice:'Voice guidance', avoidTolls:'Avoid tolls', avoidMotorways:'Avoid motorways', setHome:'Set as home', setWork:'Set as work', notSet:'Not set', speedAlert:'Speeding sound alert',
  arrived:'You have arrived', rerouting:'Rerouting…', recenter:'Re-centre', resume:'Resume last route', copied:'Copied',
  locating:'Finding your location…', locErr:'Location unavailable — allow location access', needLoc:'Turn on your location first', noResults:'No results', offlineSearch:'Offline — saved places only',
  transitOff:'Timetables need an internet connection', transitErr:'Transit info unavailable right now', transfers:'transfers', walkMin:'walk', dir:'to', stops:'stops', live:'live',
  pinned:'Dropped pin', away:'away', about:'Map © OpenStreetMap, IGN · Routing OSRM, IGN · Transit Transitous (IDFM, SNCF…) · Fuel: prix-carburants.gouv.fr · Open-Meteo · GBFS', offRoute:'Offline — follow the line', fastest:'Fastest', via:'via', noMotorway:'No motorways',
  nearby:'Near me', favStops:'Favourite stops', trafficInfo:'Service updates', noAlerts:'Good service on nearby lines', now:'now', cancelled:'cancelled', searchStop:'Search a stop or station', planTrip:'Plan a trip', goThere:'Go there', refresh:'Refresh',
  all:'All', metro:'Metro', rer:'RER/Train', tram:'Tram', bus:'Bus', noDeps:'No departures soon', addFav:'Add to favourites', favAdded:'Stop added to favourites', nearbyHint:'Turn on location to see nearby stops',
  cheapest:'Cheapest', updated:'updated', open24:'24/7', fuelErr:'Fuel prices unavailable', parkErr:'Parking info unavailable right now', free:'free', paid:'paid', places:'spaces', parkNear:'Nearby parking',
  etaShare:'I’ll arrive at', tooFast:'Slow down!', km:'km',
  tickets:'Tickets', buyTicket:'Buy ticket', ticketTrip:'Buy the ticket for this trip', ticketInfo:'Tickets are bought in the official app or website. Joy Map takes no payment and never sees your card.', officialSellers:'Official ticket sellers', localNets:'Transport networks here', idfmDesc:'Paris & Île-de-France: metro, RER, tram, bus, Navigo passes', ratpDesc:'Paris metro, bus and tram', sncfDesc:'Trains across France: TGV, TER, Intercités, OUIGO', ticketTip:'In Paris the easiest way: the official Île-de-France Mobilités app to buy and validate with Navigo Easy or your phone.' }
};
Object.assign(TXT.bn, { whenNow:'এখন', arrAt:'পৌঁছাব', tripDate:'তারিখ', tripTime:'সময়', leaveAt:'রওনা দিন', leavesIn:'ছাড়বে', left:'ছেড়ে গেছে', late:'দেরি', early:'আগে', onTime:'ঠিক সময়ে', sched:'সময়সূচি অনুযায়ী', platform:'প্ল্যাটফর্ম', loading:'খোঁজা হচ্ছে…', depsNow:'এখন যা যা ছাড়ছে', depsAt:'ওই সময়ে যা যা ছাড়বে' });
Object.assign(TXT.fr, { whenNow:'Maintenant', arrAt:'Arrivée à', tripDate:'Date', tripTime:'Heure', leaveAt:'Partez à', leavesIn:'départ', left:'parti', late:'de retard', early:'d’avance', onTime:'à l’heure', sched:'horaire théorique', platform:'Voie', loading:'Recherche…', depsNow:'Départs en ce moment', depsAt:'Départs à cette heure' });
Object.assign(TXT.en, { whenNow:'Now', arrAt:'Arrive by', tripDate:'Date', tripTime:'Time', leaveAt:'Leave at', leavesIn:'leaves', left:'left', late:'late', early:'early', onTime:'on time', sched:'scheduled', platform:'Platform', loading:'Searching…', depsNow:'Leaving now', depsAt:'Leaving at that time' });
Object.assign(TXT.bn, { explore:'আশেপাশে', exploreSub:'কাছের দোকান, খাবার, সেবা', stays:'থাকার জায়গা', staysSub:'হোটেল, গেস্টহাউস, Airbnb', airbnb:'Airbnb-এ খুঁজুন', booking:'Booking-এ খুঁজুন', staysInfo:'বুকিং আর টাকা দেওয়া হবে Airbnb বা Booking-এর অফিসিয়াল সাইট/অ্যাপে। Joy Map টাকা নেয় না।', checkin:'চেক-ইন', checkout:'চেক-আউট', guests:'অতিথি', hotelsNear:'কাছের হোটেল ও গেস্টহাউস', staysHere:'এখানে থাকার জায়গা',
  bikes:'সাইকেল ও স্কুটার', bikesSub:'Vélib\' ও অন্যান্য, লাইভ', bikesAvail:'সাইকেল আছে', docks:'স্টেশন', freeFloat:'রাস্তায় পার্ক করা', noBikes:'কাছে কোনো সাইকেল/স্কুটার পাওয়া যায়নি', bikeErr:'সাইকেল তথ্য এখন পাওয়া যাচ্ছে না',
  weather:'আবহাওয়া', feels:'অনুভূত', wind:'বাতাস', next12:'পরের ১২ ঘণ্টা', days5:'৫ দিনের পূর্বাভাস', rain:'বৃষ্টি', weatherErr:'আবহাওয়া এখন পাওয়া যাচ্ছে না', today:'আজ',
  sos:'জরুরি', sosSub:'ফ্রান্সের জরুরি নম্বর', sos112:'ইউরোপের জরুরি নম্বর (যেকোনো বিপদে)', sos15:'SAMU — অ্যাম্বুলেন্স / চিকিৎসা', sos17:'পুলিশ', sos18:'ফায়ার সার্ভিস (Pompiers)', sos114:'কথা বলতে না পারলে SMS', sos115:'রাতে থাকার জায়গা নেই (Samu social)', sos3624:'SOS Médecins — ডাক্তার বাসায় আসে', shareLoc:'আমার অবস্থান শেয়ার করুন', myPos:'আমার অবস্থান', nearHosp:'কাছের হাসপাতাল', nearPharm:'কাছের ফার্মেসি', sosNote:'নম্বরে চাপ দিলে ফোন কল শুরু হবে।',
  restaurant:'রেস্টুরেন্ট', cafe:'ক্যাফে', bakery:'বেকারি', supermarket:'সুপারমার্কেট', pharmacy:'ফার্মেসি', hospital:'হাসপাতাল', atm:'ATM / ব্যাংক', toilets:'টয়লেট', ev:'ইলেকট্রিক চার্জিং', halal:'হালাল খাবার', desi:'দেশি খাবার', mosque:'মসজিদ', hotel:'হোটেল', wheelchair:'হুইলচেয়ার (সিঁড়ি ছাড়া রুট)', exploreErr:'তথ্য এখন পাওয়া যাচ্ছে না', openHours:'খোলা',
  heatWarn:'খুব গরম', coldWarn:'খুব ঠান্ডা', wx:['পরিষ্কার','কিছুটা মেঘলা','মেঘলা','কুয়াশা','গুঁড়ি বৃষ্টি','বৃষ্টি','তুষার','ঝরো বৃষ্টি','বজ্রঝড়'] });
Object.assign(TXT.fr, { explore:'À proximité', exploreSub:'Commerces, restos, services', stays:'Hébergement', staysSub:'Hôtels, chambres, Airbnb', airbnb:'Chercher sur Airbnb', booking:'Chercher sur Booking', staysInfo:'La réservation et le paiement se font sur le site ou l’app officiels d’Airbnb ou Booking. Joy Map ne prend aucun paiement.', checkin:'Arrivée', checkout:'Départ', guests:'Voyageurs', hotelsNear:'Hôtels et chambres proches', staysHere:'Dormir ici',
  bikes:'Vélos et trottinettes', bikesSub:'Vélib’ et autres, en direct', bikesAvail:'vélos dispo', docks:'stations', freeFloat:'en libre-service', noBikes:'Aucun vélo ou trottinette à proximité', bikeErr:'Infos vélos indisponibles',
  weather:'Météo', feels:'ressenti', wind:'vent', next12:'Prochaines 12 h', days5:'Prévisions 5 jours', rain:'pluie', weatherErr:'Météo indisponible', today:'Auj.',
  sos:'Urgence', sosSub:'Numéros d’urgence en France', sos112:'Numéro d’urgence européen', sos15:'SAMU — urgence médicale', sos17:'Police secours', sos18:'Pompiers', sos114:'Urgence par SMS (sourds, ou si parler est dangereux)', sos115:'Hébergement d’urgence (Samu social)', sos3624:'SOS Médecins — médecin à domicile', shareLoc:'Partager ma position', myPos:'Ma position', nearHosp:'Hôpital proche', nearPharm:'Pharmacie proche', sosNote:'Touchez un numéro pour appeler.',
  restaurant:'Restaurants', cafe:'Cafés', bakery:'Boulangeries', supermarket:'Supermarchés', pharmacy:'Pharmacies', hospital:'Hôpitaux', atm:'DAB / Banques', toilets:'Toilettes', ev:'Bornes électriques', halal:'Halal', desi:'Cuisine indienne', mosque:'Mosquées', hotel:'Hôtels', wheelchair:'Fauteuil roulant (sans escaliers)', exploreErr:'Infos indisponibles pour le moment', openHours:'Horaires',
  heatWarn:'Forte chaleur', coldWarn:'Grand froid', wx:['Ciel dégagé','Partiellement nuageux','Couvert','Brouillard','Bruine','Pluie','Neige','Averses','Orage'] });
Object.assign(TXT.en, { explore:'Nearby', exploreSub:'Shops, food, services', stays:'Places to stay', staysSub:'Hotels, guesthouses, Airbnb', airbnb:'Search on Airbnb', booking:'Search on Booking', staysInfo:'Booking and payment happen on the official Airbnb or Booking site or app. Joy Map takes no payment.', checkin:'Check-in', checkout:'Check-out', guests:'Guests', hotelsNear:'Nearby hotels & guesthouses', staysHere:'Stay here',
  bikes:'Bikes & scooters', bikesSub:'Vélib’ and others, live', bikesAvail:'bikes', docks:'stations', freeFloat:'free-floating', noBikes:'No bikes or scooters nearby', bikeErr:'Bike info unavailable',
  weather:'Weather', feels:'feels like', wind:'wind', next12:'Next 12 hours', days5:'5-day forecast', rain:'rain', weatherErr:'Weather unavailable', today:'Today',
  sos:'Emergency', sosSub:'Emergency numbers in France', sos112:'European emergency number', sos15:'SAMU — medical emergency', sos17:'Police', sos18:'Fire brigade (Pompiers)', sos114:'Emergency by text (deaf, or if speaking is unsafe)', sos115:'Emergency shelter (Samu social)', sos3624:'SOS Médecins — home doctor visit', shareLoc:'Share my location', myPos:'My position', nearHosp:'Nearest hospital', nearPharm:'Nearest pharmacy', sosNote:'Tap a number to call.',
  restaurant:'Restaurants', cafe:'Cafés', bakery:'Bakeries', supermarket:'Supermarkets', pharmacy:'Pharmacies', hospital:'Hospitals', atm:'ATM / Banks', toilets:'Toilets', ev:'EV charging', halal:'Halal food', desi:'Indian / Bangladeshi', mosque:'Mosques', hotel:'Hotels', wheelchair:'Wheelchair (step-free routes)', exploreErr:'Info unavailable right now', openHours:'Hours',
  heatWarn:'Very hot', coldWarn:'Very cold', wx:['Clear','Partly cloudy','Cloudy','Fog','Drizzle','Rain','Snow','Showers','Thunderstorm'] });
Object.assign(TXT.bn, { whereFrom:'কোথা থেকে যাবেন?', needStart:'আপনার অবস্থান এখনো পাওয়া যায়নি। শুরুর জায়গা লিখে বা ম্যাপে চেপে দিলেই রুট দেখাবে।', typeStart:'শুরুর জায়গা লিখুন', tapStart:'ম্যাপে চাপুন', tapHint:'ম্যাপে শুরুর জায়গায় চাপুন', useGps:'আমার অবস্থান চালু করুন', fromHere:'এখান থেকে শুরু', pickedStart:'ম্যাপে বাছা জায়গা', retry:'আবার চেষ্টা করুন',
  noTransit:'এই পথে এখন কোনো বাস, মেট্রো বা ট্রেন পাওয়া যায়নি। অন্যভাবে যেতে পারেন:', ticketsOpt:'টিকিট কিনতে চাইলে (ঐচ্ছিক)', zoneNote:'সময়গুলো ওই জায়গার স্থানীয় সময়ে', loading:'খোঁজা হচ্ছে…' });
Object.assign(TXT.fr, { whereFrom:'D’où partez-vous ?', needStart:'Position pas encore trouvée. Saisissez le départ ou touchez la carte pour voir l’itinéraire.', typeStart:'Saisir le départ', tapStart:'Toucher la carte', tapHint:'Touchez le point de départ sur la carte', useGps:'Activer ma position', fromHere:'Partir d’ici', pickedStart:'Point choisi sur la carte', retry:'Réessayer',
  noTransit:'Aucun bus, métro ou train trouvé pour ce trajet. Autres possibilités :', ticketsOpt:'Acheter un billet (facultatif)', zoneNote:'Heures locales du lieu', loading:'Recherche…' });
Object.assign(TXT.en, { whereFrom:'Where are you starting from?', needStart:'Your location has not been found yet. Type a starting place or tap the map to see the route.', typeStart:'Type a starting place', tapStart:'Tap the map', tapHint:'Tap your starting point on the map', useGps:'Turn on my location', fromHere:'Start from here', pickedStart:'Point picked on the map', retry:'Try again',
  noTransit:'No bus, metro or train found for this trip. Other ways to get there:', ticketsOpt:'Buy a ticket (optional)', zoneNote:'Times are local to the place', loading:'Searching…' });

const VOICE_LANG = { bn: 'bn-BD', fr: 'fr-FR', en: 'en-GB' };
const INS = {
  en: { depart:'Head out', arrive:'You have arrived', mod:{ left:'Turn left', right:'Turn right', 'slight left':'Bear left', 'slight right':'Bear right', 'sharp left':'Turn sharp left', 'sharp right':'Turn sharp right', straight:'Continue straight', uturn:'Make a U-turn' },
        keep:{ left:'Keep left', right:'Keep right', straight:'Keep straight' }, round:n=>`At the roundabout, take the ${n===1?'1st':n===2?'2nd':n===3?'3rd':n+'th'} exit`, exitRound:'Exit the roundabout', ramp:'Take the ramp', offramp:'Take the exit', merge:'Merge',
        onto:(b,n)=>`${b} onto ${n}`, inDist:(d,x)=>`In ${d}, ${lc(x)}`, m:'metres', km:'kilometres', then:'Then' },
  fr: { depart:'Partez', arrive:'Vous êtes arrivé', mod:{ left:'Tournez à gauche', right:'Tournez à droite', 'slight left':'Serrez à gauche', 'slight right':'Serrez à droite', 'sharp left':'Tournez franchement à gauche', 'sharp right':'Tournez franchement à droite', straight:'Continuez tout droit', uturn:'Faites demi-tour' },
        keep:{ left:'Restez à gauche', right:'Restez à droite', straight:'Continuez tout droit' }, round:n=>`Au rond-point, prenez la ${n===1?'1re':n+'e'} sortie`, exitRound:'Sortez du rond-point', ramp:'Prenez la bretelle', offramp:'Prenez la sortie', merge:'Insérez-vous',
        onto:(b,n)=>`${b} sur ${n}`, inDist:(d,x)=>`Dans ${d}, ${lc(x)}`, m:'mètres', km:'kilomètres', then:'Puis' },
  bn: { depart:'রওনা দিন', arrive:'আপনি গন্তব্যে পৌঁছে গেছেন', mod:{ left:'বামে ঘুরুন', right:'ডানে ঘুরুন', 'slight left':'হালকা বামে যান', 'slight right':'হালকা ডানে যান', 'sharp left':'তীক্ষ্ণ বামে ঘুরুন', 'sharp right':'তীক্ষ্ণ ডানে ঘুরুন', straight:'সোজা চলুন', uturn:'ইউ-টার্ন নিন' },
        keep:{ left:'বাম দিকে থাকুন', right:'ডান দিকে থাকুন', straight:'সোজা থাকুন' }, round:n=>`গোলচত্বরে ${n} নম্বর এক্সিট নিন`, exitRound:'গোলচত্বর থেকে বের হন', ramp:'র‍্যাম্পে উঠুন', offramp:'এক্সিট নিন', merge:'মূল রাস্তায় মিশে যান',
        onto:(b,n)=>`${b} — ${n}`, inDist:(d,x)=>`${d} পরে ${x}`, m:'মিটার', km:'কিলোমিটার', then:'তারপর' }
};
function lc(s) { return s.charAt(0).toLowerCase() + s.slice(1); }

/* ================= state & storage ================= */
const store = {
  get(k, d) { try { const v = localStorage.getItem('bs.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('bs.' + k, JSON.stringify(v)); } catch {} }
};
const navLang = (navigator.language || '').slice(0, 2);
const S = {
  lang: store.get('lang', ['bn', 'fr', 'en'].includes(navLang) ? navLang : 'bn'),
  voice: store.get('voice', true), avoidTolls: store.get('avoidTolls', false), avoidMotorways: store.get('avoidMotorways', false), speedBeep: store.get('speedBeep', true), wheelchair: store.get('wheelchair', false), wxNow: null,
  styleKey: STY[store.get('style', 'joy')] ? store.get('style', 'joy') : 'joy', themeMode: store.get('themeMode', 'auto'), night: false,
  saved: store.get('saved', []), recent: store.get('recent', []), favStops: store.get('favStops', []), fuelType: store.get('fuelType', 'gazole'),
  reports: store.get('reports', []).filter(r => Date.now() - r.t < (r.type === 'works' || r.type === 'closed' ? 864e5 : 3 * 36e5)),
  areas: store.get('areas', []),
  pos: null, follow: 0, heading: null, from: null, to: null, mode: store.get('mode', 'car'), when: 'now', whenAt: 0,
  routes: [], sel: 0, transit: [], tSel: -1, place: null, searchTarget: 'main', nav: null, online: navigator.onLine, tab: 'map', modeFilter: 'all'
};
const t = k => (TXT[S.lang] && TXT[S.lang][k]) || TXT.en[k] || k;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const root = document.documentElement;

/* ================= icons ================= */
const P = {
  car: '<path d="M5 16V11l2-5h10l2 5v5M5 16h14M5 16v2m14-2v2M7.5 13h.01M16.5 13h.01"/>',
  bike: '<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h5l3 7M10 9l2 7h-2M14 6h2"/>',
  walk: '<circle cx="13" cy="4.5" r="1.8"/><path d="M10 21l2-6 3 3v3M12 15l-1-5 4 1 2 3M11 10l-3 2v3"/>',
  transit: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M8 21l2-4m6 4l-2-4M8.5 14h.01M15.5 14h.01"/>',
  bus: '<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M7 21v-3m10 3v-3M7.5 14.5h.01M16.5 14.5h.01"/>',
  train: '<rect x="5" y="3" width="14" height="14" rx="4"/><path d="M5 10h14M9 3v7m6-7v7M7 21l2-4m8 4l-2-4"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  star: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9L12 3z"/>',
  starF: '<path fill="currentColor" d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9L12 3z"/>',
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
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  map: '<path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2V6zM9 4v14m6-12v14"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  fuel: '<path d="M4 21V5a2 2 0 012-2h6a2 2 0 012 2v16M3 21h12M4 11h10M14 8h2a2 2 0 012 2v6a1.5 1.5 0 003 0V8l-3-3"/>',
  park: '<rect x="4" y="3" width="16" height="18" rx="4"/><path d="M10 17V7h3.5a3 3 0 010 6H10"/>',
  refresh: '<path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7"/>',
  alert: '<path d="M12 3l10 18H2L12 3zM12 10v4.5m0 3v.5"/>',
  ok: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
  dl: '<path d="M12 4v11m-5-5l5 5 5-5M5 20h14"/>',
  ticket: '<path d="M3 8a2 2 0 002-2h14a2 2 0 002 2v2a2 2 0 000 4v2a2 2 0 00-2 2H5a2 2 0 00-2-2v-2a2 2 0 000-4V8z"/><path d="M14 6v12" stroke-dasharray="2 2"/>',
  phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 005 5L15 12l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/>',
  police: '<path d="M12 3l8 3v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z"/>',
  accident: '<path d="M4 15l3-7h10l3 7v3H4v-3zM12 3v2M5 4l1.5 1.5M19 4l-1.5 1.5"/>',
  jam: '<rect x="3" y="10" width="7" height="6" rx="1"/><rect x="14" y="10" width="7" height="6" rx="1"/><path d="M5 19h1m10 0h1"/>',
  hazard: '<path d="M12 3l10 18H2L12 3zM12 10v5m0 3v.5"/>',
  works: '<path d="M4 20h16M7 20l5-14 5 14M9 14h6"/>',
  closed: '<circle cx="12" cy="12" r="9"/><path d="M7 12h10"/>'
};
const ico = (n, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}">${P[n] || ''}</svg>`;
const REP = { police: '#2b63e6', accident: '#e0243a', jam: '#ff8a1f', hazard: '#f2a900', works: '#9a6a00', closed: '#556070' };

/* ================= geo helpers ================= */
const R = 6371008.8, rad = d => d * Math.PI / 180;
function hav(a, b) {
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
function fmtTime(d, tz) { return new Date(d).toLocaleTimeString(S.lang === 'fr' ? 'fr-FR' : 'en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz || undefined }); }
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
const centerOrHere = () => here() || map.getCenter().toArray();
const titleCase = s => String(s || '').toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
const strip = html => { try { return new DOMParser().parseFromString(String(html || ''), 'text/html').body.textContent.trim(); } catch { return String(html || ''); } };

/* sunrise / sunset (for automatic night mode) */
function isNightAt(lat, lon, now = Date.now()) {
  const dayMs = 864e5, J1970 = 2440588, J2000 = 2451545, e = rad(23.4397), r = Math.PI / 180;
  const d = now / dayMs - 0.5 + J1970 - J2000, lw = -lon * r, phi = lat * r;
  const n = Math.round(d - 0.0009 - lw / (2 * Math.PI)), ds = 0.0009 + lw / (2 * Math.PI) + n;
  const M = r * (357.5291 + 0.98560028 * ds), C = r * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
  const L = M + C + r * 102.9372 + Math.PI, dec = Math.asin(Math.sin(e) * Math.sin(L));
  const noon = J2000 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
  const w = Math.acos((Math.sin(-0.833 * r) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec)));
  if (isNaN(w)) { const h = new Date(now).getHours(); return h < 7 || h >= 20; }
  const set = noon + w / (2 * Math.PI), rise = noon - w / (2 * Math.PI);
  const toMs = j => (j + 0.5 - J1970) * dayMs;
  return now < toMs(rise) || now > toMs(set);
}

/* ================= toast / network ================= */
let toastT;
function toast(msg, ms = 2600) { const el = $('toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms); }
async function getJSON(url, ms = 12000, opts = {}) {
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), ms);
  try {
    const r = await fetch(url, { ...opts, signal: ac.signal });
    if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
    return await r.json();
  } finally { clearTimeout(tm); }
}
function setNet() { S.online = navigator.onLine; const n = $('net'); n.hidden = S.online; n.textContent = t('offline'); }
addEventListener('online', () => { setNet(); toast('✓ online'); });
addEventListener('offline', () => { setNet(); toast(t('offline')); });

/* ================= map style (Joy day / night) ================= */
const PAL = {
  day: { bg: '#eef1f4', park: '#c6ecc0', wood: '#cdeec4', res: '#e6eaf0', land: '#dff0dc', water: '#9fd6ff', bld: '#dde3ea', bld3: '#e3e8ef', mwC: '#e08a00', mw: '#ffc531', prC: '#e2b52a', pr: '#ffe680', casing: '#cdd5df', road: '#ffffff', rail: '#c2c9d3', txt: '#33445a', halo: '#ffffff', wtxt: '#2f78c0', bnd: '#9aa7b8' },
  night: { bg: '#13223a', park: '#173d36', wood: '#183b35', res: '#172a44', land: '#18333a', water: '#0d3563', bld: '#1f3251', bld3: '#243a5e', mwC: '#9a5c00', mw: '#e5a52e', prC: '#5c6f99', pr: '#7f95c4', casing: '#0f1b2e', road: '#33496e', rail: '#3d5070', txt: '#d3e1f7', halo: '#13223a', wtxt: '#7fb4ea', bnd: '#4f6688' }
};
function rules(p) {
  return [
    [/^background$/, { 'background-color': p.bg }],
    [/^natural_earth$/, { 'raster-opacity': S.night ? 0.12 : 0.35 }],
    [/^park$/, { 'fill-color': p.park, 'fill-opacity': 0.95, 'fill-outline-color': p.park }],
    [/^park_outline$/, { 'line-color': p.park }],
    [/^landcover_(wood|grass)$/, { 'fill-color': p.wood, 'fill-opacity': 0.7 }],
    [/^landuse_residential$/, { 'fill-color': p.res, 'fill-opacity': 0.7 }],
    [/^landuse_/, { 'fill-color': p.land }],
    [/^water$/, { 'fill-color': p.water }],
    [/^waterway_(river|other|tunnel)$/, { 'line-color': p.water }],
    [/^building$/, { 'fill-color': p.bld, 'fill-outline-color': p.bld3 }],
    [/^building-3d$/, { 'fill-extrusion-color': p.bld3, 'fill-extrusion-opacity': 0.85 }],
    [/^aeroway/, { 'fill-color': p.res, 'line-color': p.road }],
    [/motorway(_link)?_casing$/, { 'line-color': p.mwC }],
    [/motorway(_link)?$/, { 'line-color': p.mw }],
    [/trunk_primary_casing$/, { 'line-color': p.prC }],
    [/trunk_primary$/, { 'line-color': p.pr }],
    [/path_pedestrian/, { 'line-color': S.night ? '#2a3d5e' : '#ffffff' }],
    [/_casing$/, { 'line-color': p.casing }],
    [/(minor|street|service_track|secondary_tertiary|_link)$/, { 'line-color': p.road }],
    [/(major_rail|transit_rail)/, { 'line-color': p.rail }],
    [/^(water_name|waterway_line_label)/, { 'text-color': p.wtxt, 'text-halo-color': p.halo }],
    [/^(label_|poi_|highway-name|airport)/, { 'text-color': p.txt, 'text-halo-color': p.halo, 'text-halo-width': 1.4 }],
    [/^boundary/, { 'line-color': p.bnd }]
  ];
}
let libertyBase = null;
async function joyStyle() {
  if (!libertyBase) libertyBase = await getJSON(LIBERTY, 15000);
  const st = JSON.parse(JSON.stringify(libertyBase)), rs = rules(PAL[S.night ? 'night' : 'day']);
  for (const l of st.layers) {
    const hit = rs.find(([re]) => re.test(l.id)); if (!hit) continue;
    l.paint = l.paint || {};
    for (const [k, v] of Object.entries(hit[1])) {
      const ok = l.type === 'symbol' ? k.startsWith('text-') : l.type === 'fill-extrusion' ? k.startsWith('fill-extrusion') : k.startsWith(l.type + '-') && !(l.type === 'fill' && k.startsWith('fill-extrusion'));
      if (ok) l.paint[k] = v;
    }
  }
  return st;
}
let styleSeq = 0;
async function applyStyle() {
  const seq = ++styleSeq;
  let st;
  try { st = S.styleKey === 'joy' ? await joyStyle() : STY[S.styleKey].s; }
  catch (e) { console.warn(e); toast(t('offline')); return; }
  if (seq !== styleSeq) return;
  map.setStyle(st, { diff: false });
}
function computeNight() {
  if (S.themeMode === 'day') return false;
  if (S.themeMode === 'night') return true;
  const c = here() || (map ? map.getCenter().toArray() : [2.35, 48.85]);
  return isNightAt(c[1], c[0]);
}
function updateTheme(force) {
  const n = computeNight();
  if (n === S.night && !force) return;
  S.night = n;
  root.dataset.theme = n ? 'night' : '';
  document.querySelector('meta[name=theme-color]').content = n ? '#172338' : '#0a6cff';
  if (map) applyStyle();
}
setInterval(() => updateTheme(false), 5 * 60000);

/* ================= map ================= */
const startView = store.get('view', { c: [2.35, 48.857], z: 12 });
S.night = S.themeMode === 'night' || (S.themeMode === 'auto' && isNightAt(startView.c[1], startView.c[0]));
root.dataset.theme = S.night ? 'night' : '';
const map = new maplibregl.Map({
  container: 'map', center: startView.c, zoom: startView.z, maxPitch: 70,
  style: { version: 8, sources: {}, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': S.night ? '#13223a' : '#eef1f4' } }] },
  attributionControl: { compact: true }
});
map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');
updateTheme(true);
map.on('moveend', () => { store.set('view', { c: map.getCenter().toArray(), z: map.getZoom() }); if (S.tab === 'transit' && !S.nav) loadStopsLayer(); });
map.on('rotate', () => { $('compass').hidden = Math.abs(map.getBearing()) < 2 || !!S.nav; $('compass').querySelector('svg').style.transform = `rotate(${-map.getBearing()}deg)`; });
map.on('dragstart', () => { if (S.follow) { S.follow = 0; locBtnState(); } if (S.nav) { S.nav.free = true; $('recenter').hidden = false; } });
map.on('style.load', addOverlays);

function addOverlays() {
  const src = id => { if (!map.getSource(id)) map.addSource(id, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } }); };
  ['acc', 'alt', 'route', 'transit', 'stops'].forEach(src);
  const add = l => { if (!map.getLayer(l.id)) map.addLayer(l); };
  add({ id: 'acc', type: 'fill', source: 'acc', paint: { 'fill-color': '#0a6cff', 'fill-opacity': 0.12 } });
  add({ id: 'stops-c', type: 'circle', source: 'stops', paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 14, 4, 18, 9], 'circle-color': ['get', 'c'], 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 } });
  add({ id: 'alt-case', type: 'line', source: 'alt', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': S.night ? '#0b1626' : '#7f8ea3', 'line-width': 11 } });
  add({ id: 'alt-line', type: 'line', source: 'alt', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': S.night ? '#5f7397' : '#b9c4d3', 'line-width': 7 } });
  add({ id: 'route-case', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#0a3fb0', 'line-width': 13 } });
  add({ id: 'route-line', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#1ab2ff', 'line-width': 8 } });
  add({ id: 'transit-walk', type: 'line', source: 'transit', filter: ['==', ['get', 'walk'], true], layout: { 'line-cap': 'round' }, paint: { 'line-color': S.night ? '#9fb2cf' : '#5f6f86', 'line-width': 5, 'line-dasharray': [0.1, 2] } });
  add({ id: 'transit-case', type: 'line', source: 'transit', filter: ['!=', ['get', 'walk'], true], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#fff', 'line-width': 10 } });
  add({ id: 'transit-line', type: 'line', source: 'transit', filter: ['!=', ['get', 'walk'], true], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': 7 } });
  redrawRoutes(); updateAcc(); drawTransit(); if (S.tab === 'transit') loadStopsLayer();
}
const setData = (id, features) => { const s = map.getSource(id); if (s) s.setData({ type: 'FeatureCollection', features }); };
map.on('click', 'alt-line', e => { const i = e.features?.[0]?.properties?.i; if (i != null && !S.nav) selRoute(+i); });
map.on('click', 'stops-c', e => { if (S.pickFrom) return; const p = e.features?.[0]?.properties; if (p) openBoard({ id: p.id, name: p.name, lat: e.features[0].geometry.coordinates[1], lon: e.features[0].geometry.coordinates[0] }); });
['alt-line', 'stops-c'].forEach(l => { map.on('mouseenter', l, () => map.getCanvas().style.cursor = 'pointer'); map.on('mouseleave', l, () => map.getCanvas().style.cursor = ''); });

/* choose the starting point of a route by tapping the map */
map.on('click', e => {
  if (!S.pickFrom || S.nav || sheetView !== 'dir') return;
  const { lat, lng: lon } = e.lngLat, from = { name: t('pickedStart'), addr: '', lat, lon };
  S.pickFrom = false; S.from = from; renderDirections(); computeRoute();
  reverse(lat, lon).then(p => { if (p?.name && S.from === from) { from.name = p.name; from.addr = p.addr; renderDirections(); } }).catch(() => {});
});

/* long press = drop pin */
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
  try { const r = await reverse(ll.lat, ll.lng); if (r && S.place === p) { p.name = r.name; p.addr = r.addr; showPlace(p, false); } } catch {}
}

/* ================= markers ================= */
const mk = (cls, html, anchor) => { const el = document.createElement('div'); el.className = cls; el.innerHTML = html || ''; return { el, m: new maplibregl.Marker({ element: el, anchor: anchor || 'center' }) }; };
const me = mk('me', '<div class="cone"></div><div class="dot"></div>'); me.m.setRotationAlignment('map').setPitchAlignment('map');
const meEl = me.el, meMk = me.m;
const pinMk = mk('pin', '<svg viewBox="0 0 34 46"><path fill="#ff5d73" d="M17 0C7.6 0 0 7.5 0 16.8 0 29.4 17 46 17 46s17-16.6 17-29.2C34 7.5 26.4 0 17 0z"/><circle cx="17" cy="16.5" r="6.5" fill="#fff"/></svg>', 'bottom').m;
const startMk = mk('startdot').m;
let repMks = [], labelMks = [], poiMks = [];
function drawReports() {
  repMks.forEach(m => m.remove());
  repMks = S.reports.map(r => {
    const { el, m } = mk('rmk', ico(r.type)); el.style.background = REP[r.type]; el.title = t(r.type);
    el.addEventListener('click', ev => { ev.stopPropagation(); reportSheet(r); });
    return m.setLngLat([r.lon, r.lat]).addTo(map);
  });
}
function clearPoi() { poiMks.forEach(m => m.remove()); poiMks = []; }

/* ================= location ================= */
let watchId = null, lastFix = null, themeChecked = false;
function startGPS(center) {
  if (!('geolocation' in navigator)) return toast(t('locErr'));
  if (watchId == null) {
    toast(t('locating'), 1500);
    watchId = navigator.geolocation.watchPosition(onPos, err => {
      if (err.code === 1) { navigator.geolocation.clearWatch(watchId); watchId = null; }
      // no satellite fix (indoors, or a computer): take the rougher network position instead
      else if (!S.pos) navigator.geolocation.getCurrentPosition(g => { if (!S.pos) onPos(g); }, () => {}, { enableHighAccuracy: false, maximumAge: 60000, timeout: 15000 });
      if (sheetView !== 'dir') toast(t('locErr'), 4000);
    }, { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 });
  }
  if (center) S.follow = 1;
  locBtnState();
  if (S.pos && center) map.easeTo({ center: here(), zoom: Math.max(map.getZoom(), 15.5) });
}
function onPos(g) {
  if (S.nav?.sim && !g.sim) return;
  const c = g.coords;
  let speed = c.speed, hd = c.heading;
  const p = { lat: c.latitude, lon: c.longitude, acc: c.accuracy || 30, ts: g.timestamp || Date.now() };
  if (lastFix && (speed == null || isNaN(speed))) { const dt = (p.ts - lastFix.ts) / 1000; speed = dt > 0 ? hav([lastFix.lon, lastFix.lat], [p.lon, p.lat]) / dt : 0; }
  if ((hd == null || isNaN(hd)) && lastFix && hav([lastFix.lon, lastFix.lat], [p.lon, p.lat]) > 4) hd = bearing([lastFix.lon, lastFix.lat], [p.lon, p.lat]);
  p.speed = Math.max(0, speed || 0); p.heading = (p.speed > 1.2 && hd != null && !isNaN(hd)) ? hd : null;
  const first = !S.pos;
  S.pos = p; lastFix = p;
  meMk.setLngLat([p.lon, p.lat]); if (!meMk._map) meMk.addTo(map);
  const h = p.heading ?? S.heading;
  meEl.classList.toggle('hd', h != null);
  if (h != null) meMk.setRotation(h);
  updateAcc();
  if (!themeChecked) { themeChecked = true; updateTheme(false); updateWx(0); }
  if (S.nav) navUpdate();
  else if (S.follow) map.easeTo({ center: [p.lon, p.lat], bearing: S.follow === 2 && h != null ? h : map.getBearing(), duration: 600 });
  if (first) { renderChips(); if (S.follow) map.easeTo({ center: [p.lon, p.lat], zoom: Math.max(map.getZoom(), 15.5) }); if (sheetView === 'transit') transitHub(); if (sheetView === 'dir' && S.to && !S.from && dirMsg === 'needStart') { S.pickFrom = false; computeRoute(); } }
}
function updateAcc() {
  if (!S.pos || S.nav) return setData('acc', []);
  const { lat, lon, acc } = S.pos, n = 40, ring = [];
  for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI; ring.push([lon + (acc * Math.sin(a)) / (111320 * Math.cos(rad(lat))), lat + (acc * Math.cos(a)) / 110540]); }
  setData('acc', [{ type: 'Feature', geometry: { type: 'Polygon', coordinates: [ring] } }]);
}
function locBtnState() { const b = $('locBtn'); b.classList.toggle('on', !!S.follow); b.classList.toggle('head', S.follow === 2); }
let compassOn = false;
function startCompass() {
  const handler = e => {
    let h = null;
    if (e.webkitCompassHeading != null) h = e.webkitCompassHeading; else if (e.absolute && e.alpha != null) h = 360 - e.alpha;
    if (h == null) return;
    S.heading = (h + (screen.orientation?.angle || 0)) % 360;
    if (S.pos && S.pos.heading == null && !S.nav) { meEl.classList.add('hd'); meMk.setRotation(S.heading); if (S.follow === 2) map.setBearing(S.heading); }
  };
  const go = () => { addEventListener('deviceorientationabsolute', handler); addEventListener('deviceorientation', handler); };
  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') DeviceOrientationEvent.requestPermission().then(s => s === 'granted' && go()).catch(() => {});
  else go();
}

/* ================= layout helpers ================= */
const sheet = $('sheet'), body = $('sheetBody');
let sheetView = null;
function syncH() {
  const mobile = innerWidth < 760;
  root.style.setProperty('--sheet-h', (sheet.hidden || !mobile ? 0 : sheet.offsetHeight) + 'px');
  root.style.setProperty('--dock-h', ($('dock').offsetParent === null || !mobile ? 0 : $('dock').offsetHeight) + 'px');
}
new ResizeObserver(syncH).observe(sheet); new ResizeObserver(syncH).observe($('dock')); addEventListener('resize', syncH);
function openSheet(html, view, full) {
  if (view !== sheetView) stopRefresh();
  body.innerHTML = html; sheet.hidden = false; sheetView = view; sheet.classList.toggle('full', !!full);
  document.body.classList.add('sheet-open'); document.body.classList.toggle('sheetfull', !!full);
  body.scrollTop = 0; syncH(); if (typeof updateWx === 'function') updateWx(400);
}
function closeSheet() {
  const was = sheetView;
  sheet.hidden = true; sheetView = null; sheet.classList.remove('navshow');
  document.body.classList.remove('sheet-open', 'sheetfull'); stopRefresh();
  if (['fuel', 'parking', 'explore', 'stays', 'bikes'].includes(was)) clearPoi();
  if (was === 'dir' || was === 'steps') clearRoute();
  if (was === 'place' || was === 'board') pinMk.remove();
  if (S.tab !== 'map') { S.tab = 'map'; renderTabs(); setData('stops', []); }
  syncH(); updateWx(300);
}
function clearRoute() { routeSeq++; S.pickFrom = false; dirMsg = ''; S.tzA = S.tzB = ''; S.routes = []; S.transit = []; S.tSel = -1; S.deps = null; S.to = null; S.from = null; redrawRoutes(); drawTransit(); pinMk.remove(); startMk.remove(); }

/* ================= dock: chips + tabs ================= */
function renderChips() {
  const home = S.saved.find(s => s.kind === 'home'), work = S.saved.find(s => s.kind === 'work');
  const d = p => p && S.pos ? `<small>${fmtDist(hav(here(), [p.lon, p.lat]))}</small>` : '';
  $('chips').innerHTML = [
    `<button class="cp" data-act="chipHome"><i style="--c:#0a6cff">${ico('home')}</i>${t('home')}${d(home)}</button>`,
    `<button class="cp" data-act="chipWork"><i style="--c:#7c4dff">${ico('work')}</i>${t('work')}${d(work)}</button>`,
    `<button class="cp" data-act="tab" data-t="transit"><i style="--c:#0fbf86">${ico('transit')}</i>${t('tabTransit')}</button>`,
    `<button class="cp" data-act="stays"><i class="em">🏠</i>${t('stays')}</button>`,
    `<button class="cp" data-act="bikes"><i class="em">🚲</i>${t('bikes')}</button>`,
    `<button class="cp" data-act="explore"><i class="em">🍽️</i>${t('explore')}</button>`,
    `<button class="cp" data-act="fuel"><i style="--c:#ff8a1f">${ico('fuel')}</i>${t('fuel')}</button>`,
    `<button class="cp" data-act="parking"><i style="--c:#2a6de0">${ico('park')}</i>${t('parking')}</button>`,
    `<button class="cp" data-act="tickets"><i style="--c:#ff5d73">${ico('ticket')}</i>${t('tickets')}</button>`,
    `<button class="cp sosc" data-act="sos"><i class="em">🆘</i>${t('sos')}</button>`,
    ...S.saved.filter(s => !s.kind).slice(0, 5).map(p => `<button class="cp" data-act="goSaved" data-i="${S.saved.indexOf(p)}"><i style="--c:#ffc531">${ico('star')}</i>${esc(p.name)}</button>`)
  ].join('');
}
function renderTabs() {
  $('tabs').innerHTML = [['map', 'map', 'tabMap'], ['transit', 'transit', 'tabTransit'], ['me', 'user', 'tabMe']]
    .map(([k, i, l]) => `<button class="${S.tab === k ? 'on' : ''}" data-act="tab" data-t="${k}">${ico(i)}${t(l)}</button>`).join('');
}
function setTab(k) {
  S.tab = k; renderTabs();
  if (k === 'map') { closeSheet(); return; }
  if (k === 'transit') { transitHub(); loadStopsLayer(); }
  if (k === 'me') menuSheet();
}

/* ================= search ================= */
const q = $('q');
let searchSeq = 0, searchT, shown = [];
function openSearch(target) {
  S.searchTarget = target || 'main';
  q.placeholder = S.searchTarget === 'stop' ? t('searchStop') : t('search');
  q.value = ''; $('qClear').hidden = true; $('search').hidden = false; showQuick();
  setTimeout(() => q.focus(), 50);
}
function closeSearch() { $('search').hidden = true; q.blur(); S.searchTarget = 'main'; }
q.addEventListener('input', () => {
  $('qClear').hidden = !q.value; clearTimeout(searchT);
  if (!q.value.trim()) return showQuick();
  searchT = setTimeout(() => runSearch(q.value.trim()), 280);
});
q.addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(searchT); runSearch(q.value.trim(), true); } if (e.key === 'Escape') closeSearch(); });
function placeRow(p, i, icon) {
  const d = S.pos && p.lat != null ? fmtDist(hav(here(), [p.lon, p.lat])) : '';
  return `<button class="row" data-act="pick" data-i="${i}"><span class="ic">${ico(icon || 'pin')}</span><span class="grow"><b>${esc(p.name)}</b><small>${esc(p.addr || '')}</small></span><span class="d">${d}</span></button>`;
}
function showList(items, note, head) {
  shown = items.map(x => x.p);
  $('results').innerHTML = (head ? `<div class="gh">${esc(head)}</div>` : '') + (note ? `<div class="note">${esc(note)}</div>` : '') + items.map((x, i) => placeRow(x.p, i, x.icon)).join('');
}
function showQuick() {
  const items = [];
  if (S.searchTarget === 'stop') { S.favStops.forEach(s => items.push({ p: { ...s, stop: true, addr: t('favStops') }, icon: 'star' })); return showList(items); }
  if (S.searchTarget === 'from') items.push({ p: { name: t('myLoc'), addr: '', me: true }, icon: 'pin' });
  const home = S.saved.find(s => s.kind === 'home'), work = S.saved.find(s => s.kind === 'work');
  if (home) items.push({ p: { ...home, addr: t('home') + ' · ' + (home.addr || '') }, icon: 'home' });
  if (work) items.push({ p: { ...work, addr: t('work') + ' · ' + (work.addr || '') }, icon: 'work' });
  S.saved.filter(s => !s.kind).slice(0, 6).forEach(p => items.push({ p, icon: 'star' }));
  S.recent.slice(0, 10).forEach(p => items.push({ p, icon: p.stop ? 'transit' : 'clock' }));
  showList(items);
}
function localMatch(s) {
  const n = s.toLowerCase(), seen = new Set();
  return [...S.saved, ...S.recent, ...S.favStops.map(x => ({ ...x, stop: true }))]
    .filter(p => (p.name + ' ' + (p.addr || '')).toLowerCase().includes(n) && !seen.has(p.lat + ',' + p.lon) && seen.add(p.lat + ',' + p.lon))
    .map(p => ({ p, icon: p.stop ? 'transit' : p.kind || 'star' }));
}
async function runSearch(s, pickFirst) {
  if (!s) return;
  const seq = ++searchSeq;
  const cm = s.match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*[, ]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/);
  if (cm) { const p = { name: `${cm[1]}, ${cm[2]}`, addr: '', lat: +cm[1], lon: +cm[2] }; showList([{ p }]); if (pickFirst) pick(p); return; }
  const local = localMatch(s);
  if (!S.online) { showList(local, t('offlineSearch')); return; }
  const c = centerOrHere(), cc = { lon: c[0], lat: c[1] }, addrLike = /\d/.test(s);
  // each source shows its results as soon as it answers; nearby + official French data rank first
  const src = S.searchTarget === 'stop' ? [[searchStops(s, cc, 10), 0]]
    : [[searchPOI(s, cc), addrLike ? 2 : 0], [searchFR(s, cc), addrLike ? 0 : 2], [searchStops(s, cc, 4), 1], [searchPhoton(s, cc), 3]];
  const got = local.map((x, i) => ({ ...x, sc: -1, n: i }));
  let pending = src.length, n = 100;
  const render = () => {
    if (seq !== searchSeq) return;
    const out = [];
    got.slice().sort((a, b) => (a.sc + (a.far ? 10 : 0)) - (b.sc + (b.far ? 10 : 0)) || a.n - b.n)
      .forEach(x => { if (!out.some(o => hav([o.p.lon, o.p.lat], [x.p.lon, x.p.lat]) < 60 && o.p.name.toLowerCase() === x.p.name.toLowerCase())) out.push(x); });
    showList(out.slice(0, 14), out.length ? '' : pending ? '…' : t('noResults'));
    if (!pending && pickFirst && out[0]) pick(out[0].p);
  };
  src.forEach(([job, sc]) => job.then(list => { list.forEach(p => got.push({ p, icon: p.icon, sc, n: n++, far: hav(c, [p.lon, p.lat]) > 80000 })); })
    .catch(() => {}).finally(() => { pending--; render(); }));
  render();
}
async function searchPOI(s, c) {
  if (s.length < 3) return [];
  const j = await getJSON(`${API.geoFR}/search?q=${encodeURIComponent(s)}&index=poi&limit=5&lat=${c.lat}&lon=${c.lon}`, 8000);
  const one = v => Array.isArray(v) ? v[0] : v;
  return (j.features || []).map(f => ({ name: one(f.properties.name) || f.properties.toponym, addr: [one(f.properties.category), one(f.properties.postcode), (f.properties.city || []).slice(-1)[0]].filter(Boolean).join(' · '),
    lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0], icon: 'pin' })).filter(p => p.name);
}
function interleave(x, y) { const o = []; for (let i = 0; i < Math.max(x.length, y.length); i++) { if (x[i]) o.push(x[i]); if (y[i]) o.push(y[i]); } return o; }
async function searchFR(s, c) {
  if (s.length < 3) return [];
  const j = await getJSON(`${API.geoFR}/search?q=${encodeURIComponent(s)}&limit=6&lat=${c.lat}&lon=${c.lon}`, 8000);
  return (j.features || []).map(f => ({ name: f.properties.name || f.properties.label, addr: [f.properties.postcode, f.properties.city].filter(Boolean).join(' '), lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0], icon: 'home' }));
}
async function searchPhoton(s, c) {
  const j = await getJSON(`${API.photon}/api/?q=${encodeURIComponent(s)}&limit=8&lat=${c.lat}&lon=${c.lon}&lang=${S.lang === 'fr' ? 'fr' : 'en'}`, 15000);
  return (j.features || []).map(f => {
    const p = f.properties, kind = p.osm_value && p.osm_value !== 'yes' ? p.osm_value.replace(/_/g, ' ') : '';
    const street = p.street ? (p.housenumber ? p.housenumber + ' ' : '') + p.street : '';
    return { name: p.name || street || p.city, addr: [kind, street !== (p.name || '') ? street : '', p.postcode, p.city || p.county, p.country].filter(Boolean).join(' · '),
      lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0], icon: /station|stop|halt|tram|subway|bus/.test(p.osm_value || '') ? 'transit' : 'pin' };
  }).filter(p => p.name);
}
async function searchStops(s, c, n) {
  if (s.length < 2) return [];
  const j = await getJSON(`${API.motis}/v1/geocode?text=${encodeURIComponent(s)}&type=STOP&place=${c.lat},${c.lon}&numResults=${n}`, 8000);
  return (j || []).map(m => ({ name: m.name, addr: [modeNames(m.modes), (m.areas || []).map(a => a.name).filter(Boolean).slice(-1)[0]].filter(Boolean).join(' · '), lat: m.lat, lon: m.lon, id: m.id, stop: true, icon: 'transit' }));
}
function modeNames(modes) { return [...new Set((modes || []).map(m => t(modeKind(m))))].join(', '); }
async function reverse(lat, lon) {
  try {
    const j = await getJSON(`${API.geoFR}/reverse?lat=${lat}&lon=${lon}&limit=1`, 6000), f = j.features?.[0];
    if (f && hav([lon, lat], f.geometry.coordinates) < 80) return { name: f.properties.name || f.properties.label, addr: [f.properties.postcode, f.properties.city].filter(Boolean).join(' ') };
  } catch {}
  const j = await getJSON(`${API.photon}/reverse?lat=${lat}&lon=${lon}`, 6000), p = j.features?.[0]?.properties;
  return p ? { name: p.name || [p.housenumber, p.street].filter(Boolean).join(' ') || p.city, addr: [p.postcode, p.city, p.country].filter(Boolean).join(' ') } : null;
}
function pick(p) {
  const target = S.searchTarget;
  closeSearch();
  if (p.me) { if (target === 'from') S.from = null; renderDirections(); computeRoute(); return; }
  const clean = { name: p.name, addr: p.addr, lat: p.lat, lon: p.lon, ...(p.stop ? { stop: true, id: p.id } : {}) };
  S.recent = [clean, ...S.recent.filter(r => !(r.lat === p.lat && r.lon === p.lon))].slice(0, 15); store.set('recent', S.recent);
  if (target === 'from') { S.from = clean; renderDirections(); computeRoute(); return; }
  if (target === 'to') { S.to = clean; renderDirections(); computeRoute(); return; }
  if (p.stop) { openBoard(clean); return; }
  showPlace(clean, true);
}

/* ================= place sheet ================= */
function showPlace(p, fly) {
  S.place = p;
  pinMk.setLngLat([p.lon, p.lat]).addTo(map);
  if (fly) map.flyTo({ center: [p.lon, p.lat], zoom: Math.max(map.getZoom(), 16), offset: [0, -120] });
  const isSaved = S.saved.some(s => s.lat === p.lat && s.lon === p.lon && !s.kind);
  const d = S.pos ? `${fmtDist(hav(here(), [p.lon, p.lat]))} ${t('away')}` : '';
  openSheet(`<h2>${esc(p.name)}</h2><p class="sub">${esc(p.addr || '')}${d ? ' · ' + esc(d) : ''}</p>
    <button class="placewx" id="placeWx" data-act="wxHere">${S.online ? '🌤️ …' : ''}</button>
    ${p.extra || ''}
    <div class="btns"><button class="btn pri" style="flex:1" data-act="dirTo">${ico('dir')}${t('directions')}</button>
      <button class="btn" data-act="savePlace">${ico(isSaved ? 'starF' : 'star')}</button><button class="btn" data-act="sharePlace">${ico('share')}</button></div>
    <div class="btns"><button class="btn full" data-act="fromHere">${ico('pin')}${t('fromHere')}</button></div>
    <div class="btns"><button class="btn" data-act="setHome">${ico('home')}${t('setHome')}</button><button class="btn" data-act="setWork">${ico('work')}${t('setWork')}</button>
    <button class="btn" data-act="parkHere">${ico('park')}${t('parking')}</button></div>
    <div class="btns"><button class="btn" data-act="staysHere">🏠 ${t('stays')}</button><button class="btn" data-act="wxHere">🌤️ ${t('weather')}</button><button class="btn" data-act="bikesHere">🚲 ${t('bikes')}</button></div>
    <div id="placeDeps"></div>
    <p class="sub">${p.lat.toFixed(6)}, ${p.lon.toFixed(6)}</p>`, 'place');
  stopRefresh(); placeDeps(p); refreshT = setInterval(() => { if (document.visibilityState === 'visible') placeDeps(p); }, 30000);
  if (S.online) wxFor([p.lon, p.lat]).then(w => { const el = $('placeWx'); if (el && S.place === p) el.innerHTML = `${wxIcon(w)} <b>${Math.round(w.temp)}°</b> · ${esc(wxName(w.code))} · ${t('feels')} ${Math.round(w.feels)}°${w.hi != null ? ` · ↑${Math.round(w.hi)}° ↓${Math.round(w.lo)}°` : ''}`; }).catch(() => {});
}

/* buses, metros and trains leaving around the place that was searched, live */
async function placeDeps(p) {
  if (!S.online) return;
  const c = [p.lon, p.lat];
  try {
    const j = await stoptimes(`center=${p.lat},${p.lon}&radius=500&exactRadius=true`, 60), el = $('placeDeps');
    if (!el || sheetView !== 'place' || S.place !== p) return;
    const html = stopCards(j.stopTimes, c, Date.now(), 4, 4);
    el.innerHTML = html ? `<h3>${t('depsNow')} · ${t('updated')} ${fmtTime(Date.now())}</h3>${html}` : '';
  } catch (e) { console.warn(e); }
}

/* ================= directions ================= */
/* trip time: 'now' follows the clock by itself; 'dep' / 'arr' keep the date and time the user picked */
const pad2 = n => String(n).padStart(2, '0');
/* dates and times are shown in the time zone of the place (tz), or the phone's own when tz is not known */
function zoned(d, tz) {
  const p = {}; for (const x of new Intl.DateTimeFormat('en-GB', { timeZone: tz || undefined, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d)) p[x.type] = x.value;
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}
const isoDate = (d, tz) => zoned(d, tz).date;
const isoTime = (d, tz) => zoned(d, tz).time;
/* the moment when the clock of zone tz shows this date and time */
function fromZone(date, time, tz) {
  const want = Date.parse(`${date}T${time}:00Z`); let at = want;
  for (let i = 0; i < 2; i++) { const z = zoned(new Date(at), tz); at += want - Date.parse(`${z.date}T${z.time}:00Z`); }
  return at;
}
const sameZone = (a, b, at = Date.now()) => { const x = zoned(new Date(at), a), y = zoned(new Date(at), b); return x.date === y.date && x.time === y.time; };
const tzCache = new Map();
async function zoneOf(c) {
  const k = c.map(x => x.toFixed(2)).join();
  if (tzCache.has(k)) return tzCache.get(k);
  let tz = '';
  try { tz = (await getJSON(`${API.motis}/v1/reverse-geocode?place=${c[1]},${c[0]}`, 8000)).find(x => x.tz)?.tz || ''; } catch {}
  if (!tz) try { tz = (await getJSON(`${API.meteo}?latitude=${c[1]}&longitude=${c[0]}&timezone=auto&current=temperature_2m`, 8000)).timezone || ''; } catch {}
  try { if (tz) zoned(new Date(), tz); } catch { tz = ''; } // a zone this browser does not know
  if (tz) tzCache.set(k, tz);
  return tz;
}
async function loadZones(a, b, seq) {
  const [A, B] = await Promise.all([zoneOf(a), zoneOf(b)]);
  if (seq !== routeSeq || sheetView !== 'dir' || (A === S.tzA && B === S.tzB)) return;
  S.tzA = A; S.tzB = B; renderDirections();
}
const tripAt = () => S.when === 'now' ? Date.now() : S.whenAt;
function fmtWhen(x, tz) {
  const d = new Date(x);
  return (isoDate(d, tz) === isoDate(new Date(), tz) ? '' : d.toLocaleDateString({ bn: 'bn-BD', fr: 'fr-FR', en: 'en-GB' }[S.lang], { weekday: 'short', day: 'numeric', month: 'short', timeZone: tz || undefined }) + ' ') + fmtTime(d, tz);
}
function resetWhen() { S.when = 'now'; S.whenAt = 0; }
let whenT;
function setWhen(kind, at) {
  clearTimeout(whenT);
  S.whenAt = at || tripAt(); S.when = kind;
  S.transit = []; S.tSel = -1; S.deps = null; drawTransit(); renderDirections();
  if (S.mode === 'transit') computeRoute(); // road routes do not depend on the time, only their clock times do
}
function whenHtml() {
  const d = new Date(tripAt());
  return `<div class="pills when">${[['now', 'whenNow'], ['dep', 'depAt'], ['arr', 'arrAt']].map(([k, l]) => `<button class="${S.when === k ? 'on' : ''}" data-act="when" data-k="${k}">${t(l)}</button>`).join('')}</div>
    <div class="whenrow"><input class="dt" type="date" id="tDate" aria-label="${t('tripDate')}" value="${isoDate(d, S.tzA)}"><input class="dt" type="time" id="tTime" aria-label="${t('tripTime')}" value="${isoTime(d, S.tzA)}"></div>${[S.tzA, S.tzB].some(z => z && !sameZone(z)) ? `<p class="sub">🕒 ${t('zoneNote')}: ${[...new Set([S.tzA, S.tzB].filter(Boolean))].map(z => `${esc(z.split('/').pop().replace(/_/g, ' '))} ${fmtTime(Date.now(), z)}`).join(' · ')}</p>` : ''}`;
}
function bindWhen() {
  const D = $('tDate'), T = $('tTime');
  const go = () => {
    clearTimeout(whenT);
    whenT = setTimeout(() => { // wait until the user has finished typing or scrolling the picker
      if (!D.isConnected || !D.value || !T.value) return;
      const at = fromZone(D.value, T.value, S.tzA);
      if (at && !(S.when !== 'now' && at === S.whenAt)) setWhen(S.when === 'now' ? 'dep' : S.when, at);
    }, 600);
  };
  [D, T].forEach(el => { el.addEventListener('input', go); el.addEventListener('blur', () => { if (!el.value) { const d = new Date(tripAt()); D.value = isoDate(d, S.tzA); T.value = isoTime(d, S.tzA); } }); });
}
function tickDir() {
  if (sheetView !== 'dir' || S.nav || document.visibilityState !== 'visible') return;
  const D = $('tDate'), T = $('tTime');
  if (S.when === 'now' && D && ![D, T].includes(document.activeElement)) { const d = new Date(); D.value = isoDate(d, S.tzA); T.value = isoTime(d, S.tzA); }
  if (S.mode === 'transit' && S.online && S.to && Date.now() - dirAt > 28000) refreshTrip(); else renderDirections();
}
const MODES = ['car', 'bike', 'walk', 'transit'];
let dirKey = '', dirMsg = '', dirAt = 0;
/* what to show while there is no route yet: always a way forward, never an empty sheet */
function dirNote() {
  const b = (act, icon, label, cls = '', extra = '') => `<button class="btn ${cls}" data-act="${act}" ${extra}>${ico(icon)}${t(label)}</button>`;
  if (dirMsg === 'needStart') return `<h3>${t('whereFrom')}</h3><p class="sub">${t('needStart')}</p>
    <div class="btns"><button class="btn pri full" data-act="editFrom">${ico('search')}${t('typeStart')}</button></div>
    <div class="btns">${b('tapStart', 'pin', 'tapStart')}${b('useGps', 'dir', 'useGps')}</div>`;
  if (dirMsg === 'noTransit') return `<p class="note">${t('noTransit')}</p><div class="btns">${['car', 'bike', 'walk'].map(m => b('mode', m, m, '', `data-m="${m}"`)).join('')}</div>`;
  if (dirMsg === 'routeErr' || dirMsg === 'transitErr') return `<p class="note">${t(dirMsg)}</p><div class="btns">${b('retryRoute', 'refresh', 'retry')}</div>`;
  return dirMsg ? `<p class="note">${t(dirMsg)}</p>` : '';
}
function renderDirections() {
  const from = S.from ? S.from.name : dirMsg === 'needStart' ? t('whereFrom') : t('myLoc'), to = S.to ? S.to.name : '…';
  let list = '';
  if (S.mode === 'transit') {
    if (!S.online && !S.transit.length) list = `<p class="note">${t('transitOff')}</p>`;
    else if (!S.transit.length) list = dirNote();
    list += S.transit.map((it, i) => transitCard(it, i) + (i === S.tSel ? transitDetail(it) : '')).join('');
    if (S.deps) {
      const cards = stopCards(S.deps.list, S.deps.c, S.deps.at, 5, 5);
      if (cards) list += `<h3>${t(S.when === 'now' ? 'depsNow' : 'depsAt')} · ${S.when === 'now' ? `${t('updated')} ${fmtTime(dirAt)}` : esc(fmtWhen(S.deps.at, S.tzA))}</h3>${cards}`;
    }
  } else {
    const at = tripAt();
    list = S.routes.length ? '' : dirNote();
    list += S.routes.map((r, i) => `<button class="opt ${i === S.sel ? 'on' : ''}" data-act="selRoute" data-i="${i}">
      <span class="grow"><span class="t ${i === 0 ? 'fast' : ''}">${fmtDur(r.duration)}</span><small>${fmtDist(r.distance)}${routeVia(r) ? ' · ' + esc(routeVia(r)) : ''}</small>
      ${i === 0 ? `<span class="tag ok">${t('fastest')}</span>` : ''}${r.ign ? `<span class="tag">${t('noMotorway')}</span>` : ''}</span>
      <small>${S.when === 'arr' ? `${t('leaveAt')} ${esc(fmtWhen(at - r.duration * 1000, S.tzA))}` : esc(fmtWhen(at + r.duration * 1000, S.tzB))}</small></button>`).join('');
    if (S.routes.length) list += `<div class="btns"><button class="btn go" data-act="startNav">${ico('play')}${t('start')}</button>
      <button class="btn" data-act="previewNav">${t('preview')}</button><button class="btn" data-act="showSteps">${ico('list')}</button></div>`;
  }
  // when only the results changed, leave the date/time fields and the scroll position alone
  const key = JSON.stringify([from, to, S.mode, S.when, S.whenAt, S.lang, S.tzA, S.tzB]);
  if (sheetView === 'dir' && !sheet.hidden && key === dirKey && $('dirList')) { $('dirList').innerHTML = list; return; }
  dirKey = key;
  openSheet(`<div class="ft"><div class="fields">
      <button class="field" data-act="editFrom"><i></i><span>${esc(from)}</span></button>
      <button class="field" data-act="editTo"><i class="dst"></i><span>${esc(to)}</span></button></div>
      <button class="ib" data-act="swap" aria-label="Swap">${ico('swap')}</button></div>
    <div class="seg">${MODES.map(m => `<button class="${S.mode === m ? 'on' : ''}" data-act="mode" data-m="${m}">${ico(m)}<span>${t(m)}</span></button>`).join('')}</div>
    ${whenHtml()}
    <div id="dirList">${list}</div>`, 'dir');
  bindWhen();
  if (!refreshT) refreshT = setInterval(tickDir, 15000);
}
function routeVia(r) {
  const steps = r.legs[0].steps.slice().sort((a, b) => b.distance - a.distance), names = [];
  for (const s of steps) { const n = s.ref || s.name; if (n && !names.includes(n)) names.push(n); if (names.length === 2) break; }
  return names.length ? `${t('via')} ${names.join(', ')}` : '';
}
function openDirections(to, mode) {
  S.to = to; S.from = null; S.routes = []; S.transit = []; S.tSel = -1; S.deps = null; resetWhen(); if (mode) S.mode = mode;
  dirMsg = ''; S.tzA = S.tzB = ''; S.pickFrom = false;
  computeRoute();
}
let routeSeq = 0;
async function computeRoute() {
  if (!S.to) return;
  const a = S.from ? [S.from.lon, S.from.lat] : here();
  const b = [S.to.lon, S.to.lat], seq = ++routeSeq;
  pinMk.setLngLat(b).addTo(map);
  // no position yet: ask for a starting place, and start by itself as soon as GPS answers (see onPos)
  if (!a) { S.routes = []; S.transit = []; S.tSel = -1; redrawRoutes(); drawTransit(); dirMsg = 'needStart'; renderDirections(); startGPS(false); return; }
  loadZones(a, b, seq);
  store.set('mode', S.mode);
  if (S.mode === 'transit') {
    S.routes = []; redrawRoutes();
    S.transit = []; S.tSel = -1; S.deps = null; dirMsg = 'loading'; dirAt = Date.now(); drawTransit(); renderDirections();
    if (!S.online) return;
    try { const its = await transitPlan(a, b); if (seq !== routeSeq) return; S.transit = its; S.tSel = its.length ? 0 : -1; dirMsg = its.length ? '' : 'noTransit'; }
    catch (e) { console.warn(e); if (seq !== routeSeq) return; S.transit = []; dirMsg = 'transitErr'; }
    drawTransit(); renderDirections(); fitTo(S.transit[S.tSel]?.coords || [a, b]);
    loadDeps(a, seq);
    return;
  }
  S.transit = []; drawTransit(); S.routes = []; dirMsg = 'loading'; redrawRoutes(); renderDirections();
  try {
    const routes = await getRoutes(S.mode, a, b);
    if (seq !== routeSeq) return;
    S.routes = routes; S.sel = 0;
    dirMsg = routes.length ? '' : 'noRoute';
    if (routes.length) store.set('last', { to: S.to, mode: S.mode, route: routes[0] });
  } catch (e) {
    console.warn(e); if (seq !== routeSeq) return; S.routes = [];
    const last = store.get('last', null);
    dirMsg = 'routeErr';
    if (last?.route && last.to?.lat === S.to.lat && last.to?.lon === S.to.lon && last.mode === S.mode) S.routes = [last.route];
  }
  redrawRoutes(); renderDirections();
  if (S.routes[0]) fitTo(S.routes.flatMap(r => r.geometry.coordinates));
}
const tripKey = it => it.legs.map(l => l.raw.tripId || l.mode).join('|');
/* quiet update while the sheet is open: newest live times, same selected trip, map does not move */
async function refreshTrip() {
  const a = S.from ? [S.from.lon, S.from.lat] : here(), seq = routeSeq; if (!a) return;
  dirAt = Date.now();
  try {
    const its = await transitPlan(a, [S.to.lon, S.to.lat]);
    if (seq !== routeSeq || sheetView !== 'dir') return;
    const cur = S.transit[S.tSel] && tripKey(S.transit[S.tSel]);
    S.transit = its; S.tSel = its.length ? Math.max(0, its.findIndex(it => tripKey(it) === cur)) : -1; dirMsg = its.length ? '' : 'noTransit';
    drawTransit(); renderDirections(); loadDeps(a, seq);
  } catch (e) { console.warn(e); }
}
/* everything that leaves near the start at the trip time (for "arrive by": when the best trip starts) */
async function loadDeps(a, seq) {
  const at = S.when === 'arr' ? (S.transit[0] ? +new Date(S.transit[0].start) : 0) : tripAt(); if (!at) return;
  try {
    const j = await stoptimes(`center=${a[1]},${a[0]}&radius=500&exactRadius=true${S.when === 'now' ? '' : '&time=' + encodeURIComponent(new Date(at).toISOString())}`, 80);
    if (seq !== routeSeq || sheetView !== 'dir') return;
    S.deps = { list: j.stopTimes, c: a, at }; renderDirections();
  } catch (e) { console.warn(e); }
}
async function getRoutes(mode, a, b) {
  if (mode === 'car' && (S.avoidTolls || S.avoidMotorways)) {
    try { const r = await ignRoute(a, b); if (r) return [r]; } catch (e) { console.warn('IGN', e); }
  }
  try { return await osrm(mode, a, b); } catch (e) { console.warn('OSRM', e); }
  // main server did not answer: French routing server for car and walking, otherwise one more try
  if (mode !== 'bike') try { const r = await ignRoute(a, b, mode); if (r) return [r]; } catch (e) { console.warn('IGN', e); }
  return osrm(mode, a, b);
}
async function osrm(mode, a, b) {
  const j = await getJSON(`${API.osrm[mode]}${a[0]},${a[1]};${b[0]},${b[1]}?overview=full&geometries=geojson&steps=true&alternatives=true&continue_straight=false`, 15000);
  return j.code === 'Ok' ? j.routes.slice(0, 3) : [];
}
/* IGN routing (France): motorways banned ≈ no tolls. Converted to the OSRM shape used everywhere else. */
async function ignRoute(a, b, plain) {
  const cons = plain ? '' : '&constraints=' + encodeURIComponent(JSON.stringify({ constraintType: 'banned', key: 'waytype', operator: '=', value: 'autoroute' }));
  const j = await getJSON(`${API.ign}?resource=bdtopo-osrm&start=${a[0]},${a[1]}&end=${b[0]},${b[1]}&profile=${plain === 'walk' ? 'pedestrian' : 'car'}&optimization=fastest&geometryFormat=geojson&getSteps=true&distanceUnit=meter&timeUnit=second${cons}`, 15000);
  if (!j.geometry) return null;
  const steps = (j.portions || []).flatMap(p => p.steps || []).map(s => ({
    distance: s.distance, duration: s.duration, name: titleCase(s.attributes?.name?.nom_1_droite || s.attributes?.name || ''),
    maneuver: { type: s.instruction?.type || 'turn', modifier: s.instruction?.modifier, exit: s.instruction?.exit, location: s.geometry?.coordinates?.[0] }
  }));
  if (!steps.length || steps.at(-1).maneuver.type !== 'arrive') steps.push({ distance: 0, duration: 0, name: '', maneuver: { type: 'arrive', location: j.geometry.coordinates.at(-1) } });
  return { distance: j.distance, duration: j.duration, geometry: j.geometry, legs: [{ steps }], ign: !plain };
}
function fitTo(coords) {
  if (!coords?.length) return;
  const b = coords.reduce((bb, c) => bb.extend(c), new maplibregl.LngLatBounds(coords[0], coords[0]));
  const desk = innerWidth >= 760, sh = sheet.hidden || desk ? 0 : sheet.offsetHeight;
  map.setPadding({ top: 0, bottom: 0, left: 0, right: 0 });
  map.fitBounds(b, { padding: { top: 80, bottom: sh + 40, left: desk ? 460 : 40, right: 80 }, maxZoom: 16, duration: 700, bearing: 0, pitch: 0 });
}
function selRoute(i) { S.sel = i; redrawRoutes(); renderDirections(); }
function redrawRoutes() {
  labelMks.forEach(m => m.remove()); labelMks = [];
  if (!map.getSource('route')) return;
  if (S.nav) { setData('alt', []); setData('route', [{ type: 'Feature', properties: {}, geometry: S.nav.route.geometry }]); return; }
  setData('alt', S.routes.map((r, i) => ({ type: 'Feature', properties: { i }, geometry: r.geometry })).filter((f, i) => i !== S.sel));
  const r = S.routes[S.sel];
  setData('route', r ? [{ type: 'Feature', properties: {}, geometry: r.geometry }] : []);
  if (r && S.from) startMk.setLngLat([S.from.lon, S.from.lat]).addTo(map); else startMk.remove();
  // duration bubbles on each route
  S.routes.forEach((rt, i) => {
    const c = rt.geometry.coordinates, at = c[Math.floor(c.length * (0.35 + 0.15 * i))] || c[0];
    const { el, m } = mk('bub' + (i === S.sel ? ' on' : ''), `${fmtDur(rt.duration)}`, 'bottom');
    el.addEventListener('click', e => { e.stopPropagation(); selRoute(i); });
    labelMks.push(m.setLngLat(at).addTo(map));
  });
}

/* ================= public transport ================= */
const RAIL = ['RAIL', 'REGIONAL_RAIL', 'SUBURBAN', 'HIGHSPEED_RAIL', 'LONG_DISTANCE', 'NIGHT_RAIL', 'REGIONAL_FAST_RAIL', 'METRO'];
function modeKind(m) { return m === 'SUBWAY' ? 'metro' : m === 'TRAM' ? 'tram' : RAIL.includes(m) ? 'rer' : (m === 'BUS' || m === 'COACH') ? 'bus' : 'transit'; }
function contrast(hex) { const h = String(hex || '').replace('#', ''); if (h.length !== 6) return '#fff'; const [r, g, b] = [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#111' : '#fff'; }
function lineBadge(x) {
  const kind = modeKind(x.mode), col = x.routeColor ? '#' + String(x.routeColor).replace('#', '') : (kind === 'bus' ? '#3a4a5c' : '#556');
  const txt = x.routeTextColor ? '#' + String(x.routeTextColor).replace('#', '') : contrast(col);
  const name = x.displayName || x.routeShortName || x.tripShortName || '';
  const cls = kind === 'metro' && name.length <= 3 ? 'm' : kind === 'rer' ? 'r' : kind === 'tram' ? 't' : '';
  return `<span class="ln ${cls}" style="background:${esc(col)};color:${esc(txt)}">${esc(name || '•')}</span>`;
}
function modeIco(m) { const k = modeKind(m); return `<span class="mi">${k === 'metro' ? 'M' : k === 'tram' ? 'T' : k === 'rer' ? ico('train') : ico('bus')}</span>`; }
/* tickets: only official sellers' links (from the timetable data, or the operator's own site) */
const SELLERS = [
  { n: 'Île-de-France Mobilités', d: 'idfmDesc', u: 'https://www.iledefrance-mobilites.fr/', c: '#0a6cff' },
  { n: 'RATP', d: 'ratpDesc', u: 'https://www.ratp.fr/', c: '#0fbf86' },
  { n: 'SNCF Connect', d: 'sncfDesc', u: 'https://www.sncf-connect.com/', c: '#7c4dff' }
];
const safeUrl = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch { return ''; } };
function ticketUrl(l) {
  const tu = l.ticketUrls || {}, ua = navigator.userAgent;
  const plat = /iPhone|iPad|iPod/.test(ua) ? tu.ios : /Android/.test(ua) ? tu.android : tu.web;
  let u = safeUrl(plat || tu.web || l.agencyFareUrl || l.agencyUrl || '');
  if (!u && /sncf|ter|tgv|ouigo|intercit/i.test((l.agencyName || '') + ' ' + (l.displayName || ''))) u = SELLERS[2].u;
  if (!u && /idf|ratp|transilien|île-de-france|ile-de-france/i.test(l.agencyName || '')) u = SELLERS[0].u;
  return u;
}
const tkLink = (u, label, cls = '') => u ? `<a class="btn ${cls}" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${ico('ticket')}${esc(label)}${ico('ext')}</a>` : '';
async function ticketsSheet() {
  const head = `<div class="hero"><span class="big" style="--c:linear-gradient(135deg,#ff5d73,#e0243a)">${ico('ticket')}</span><span><h2 style="margin:0">${t('tickets')}</h2><span class="sub">${t('officialSellers')}</span></span></div>
    <div class="alert ok">${ico('ok')}<span><b>${t('ticketInfo')}</b></span></div>`;
  const sellers = `<h3>${t('officialSellers')}</h3>` + SELLERS.map(x => `<a class="row" style="padding-inline:0" href="${x.u}" target="_blank" rel="noopener noreferrer"><span class="ic" style="background:${x.c};color:#fff">${ico('ticket')}</span><span class="grow"><b>${x.n}</b><small style="white-space:normal">${t(x.d)}</small></span><span class="d">${ico('ext')}</span></a>`).join('')
    + `<p class="sub" style="margin-top:10px">${t('ticketTip')}</p>`;
  openSheet(head + sellers, 'tickets', true);
  const c = here() || map.getCenter().toArray();
  if (!S.online) return;
  try {
    const j = await stoptimes(`center=${c[1]},${c[0]}&radius=1000&exactRadius=true`, 80);
    if (sheetView !== 'tickets') return;
    const seen = new Map(), official = new Set(SELLERS.map(x => new URL(x.u).hostname));
    for (const st of j.stopTimes) {
      const u = ticketUrl({ agencyFareUrl: st.agencyFareUrl, agencyUrl: st.agencyUrl, agencyName: st.agencyName });
      if (!u || official.has(new URL(u).hostname)) continue; // already listed above
      if (!seen.has(u)) seen.set(u, { names: new Set(), modes: new Set() });
      seen.get(u).names.add(st.agencyName || new URL(u).hostname); seen.get(u).modes.add(t(modeKind(st.mode)));
    }
    if (!seen.size) return;
    body.innerHTML = head + `<h3>${t('localNets')}</h3>` + [...seen].map(([u, x]) => `<a class="row" style="padding-inline:0" href="${esc(u)}" target="_blank" rel="noopener noreferrer"><span class="ic">${ico('transit')}</span><span class="grow"><b>${esc([...x.names].join(', '))}</b><small>${esc([...x.modes].join(', '))} · ${esc(new URL(u).hostname)}</small></span><span class="d">${ico('ext')}</span></a>`).join('') + sellers;
  } catch {}
}
async function transitPlan(a, b) {
  const time = new Date(tripAt()).toISOString(), arr = S.when === 'arr';
  const plan = wide => getJSON(`${API.motis}/v5/plan?fromPlace=${a[1]},${a[0]}&toPlace=${b[1]},${b[0]}&time=${encodeURIComponent(time)}&arriveBy=${arr}&numItineraries=5${S.wheelchair ? '&pedestrianProfile=WHEELCHAIR' : ''}&language=${S.lang === 'fr' ? 'fr' : 'en'}${wide ? '&maxPreTransitTime=3600&maxPostTransitTime=3600' : ''}`, 20000);
  let j = await plan(false);
  // nothing within a 15 minute walk: look for stops up to an hour away before giving up
  if (!j.itineraries?.length && hav(a, b) > 1500) { const w = await plan(true).catch(() => null); if (w?.itineraries?.length) j = w; }
  const trips = j.itineraries || [];
  if (arr) trips.sort((x, y) => new Date(y.startTime) - new Date(x.startTime)); // latest start that still arrives in time first
  const its = trips.concat((j.direct || []).slice(0, 1));
  return its.slice(0, 6).map(it => {
    const legs = it.legs.map(l => {
      const coords = l.legGeometry?.points ? decodePoly(l.legGeometry.points, l.legGeometry.precision || 6) : [[l.from.lon, l.from.lat], [l.to.lon, l.to.lat]];
      const walk = ['WALK', 'BIKE', 'CAR', 'FOOT'].includes(l.mode);
      const col = l.routeColor ? '#' + String(l.routeColor).replace('#', '') : (walk ? '#5f6f86' : '#3a4a5c');
      return { raw: l, mode: l.mode, walk, color: col, head: l.headsign || '', from: l.from?.name === 'START' ? t('myLoc') : l.from?.name, to: l.to?.name === 'END' ? (S.to?.name || '') : l.to?.name, start: l.startTime, end: l.endTime, tz: l.from?.tz || S.tzA, tzTo: l.to?.tz || S.tzB,
        dur: l.duration || (new Date(l.endTime) - new Date(l.startTime)) / 1000, dist: l.distance, stops: (l.intermediateStops || []).length, rt: !!l.realTime, sched: l.scheduledStartTime, track: l.from?.track || '', cx: !!(l.cancelled || l.from?.cancelled || l.to?.cancelled), coords,
        alerts: (l.alerts || []).map(a => a.headerText).filter(Boolean), tk: walk ? '' : ticketUrl(l), agency: l.agencyName || '' };
    });
    return { start: it.startTime, end: it.endTime, dur: it.duration, transfers: it.transfers ?? Math.max(0, legs.filter(l => !l.walk).length - 1), legs, coords: legs.flatMap(l => l.coords) };
  });
}
/* how late (+) or early (-) a live departure is, in minutes */
const delayMin = (real, sched) => real && sched ? Math.round((new Date(real) - new Date(sched)) / 60000) : 0;
function delayTag(d) { return d > 0 ? `<span class="tag late">+${d} min ${t('late')}</span>` : d < 0 ? `<span class="tag ok">${-d} min ${t('early')}</span>` : `<span class="tag ok">${t('onTime')}</span>`; }
function legStatus(l) {
  if (l.cx) return `<span class="tag late">${t('cancelled')}</span>`;
  return l.rt ? `<span class="tag ok lv">${t('live')}</span>${delayTag(delayMin(l.start, l.sched))}` : `<span class="tag">${t('sched')}</span>`;
}
function leaveTxt(l) {
  const m = minsTo(l.start);
  return m < 0 ? `${fmtWhen(l.start, l.tz)} · ${t('left')}` : m === 0 ? `${t('leavesIn')} ${t('whenNow')}` : m < 60 ? `${t('leavesIn')} ${m} min` : `${t('leavesIn')} ${fmtWhen(l.start, l.tz)}`;
}
function transitCard(it, i) {
  const veh = it.legs.find(l => !l.walk);
  const chips = it.legs.filter(l => !l.walk || l.dur > 90).map(l => l.walk ? `<span class="w">${ico('walk')}${Math.round(l.dur / 60)}</span>` : lineBadge(l.raw)).join('<span class="sep">›</span>');
  return `<button class="opt ${i === S.tSel ? 'on' : ''}" data-act="selTransit" data-i="${i}"><span class="grow">
    <span class="t">${fmtDur(it.dur)}</span><small>${esc(fmtWhen(it.start, it.legs[0]?.tz))} → ${esc(fmtWhen(it.end, it.legs.at(-1)?.tzTo))} · ${it.transfers} ${t('transfers')}</small>
    <span class="legs">${chips}</span>${veh ? `<span class="next">${lineBadge(veh.raw)}<b>${esc(leaveTxt(veh))}</b>${legStatus(veh)}</span>` : ''}</span></button>`;
}
function transitDetail(it) {
  // tickets are an extra: folded away under the steps, one link per seller
  const sellers = [...new Map(it.legs.filter(l => l.tk).map(l => [l.agency || l.tk, l])).values()];
  const tickets = sellers.length ? `<details class="tks" ${S.tksOpen ? 'open' : ''}><summary>${ico('ticket')}${t('ticketsOpt')}</summary>${sellers.map(l => `<div class="btns">${tkLink(l.tk, l.agency || t('buyTicket'), 'full')}</div>`).join('')}</details>` : '';
  return `<h3>${t('steps')}</h3>` + it.legs.map(l => l.walk
    ? `<div class="tl walk"><b>${ico('walk')} ${t('walkMin')} ${Math.round(l.dur / 60)} min${l.dist ? ' · ' + fmtDist(l.dist) : ''}</b><small>${esc(l.to || '')}</small></div>`
    : `<div class="tl" style="--c:${esc(l.color)}"><b>${modeIco(l.mode)} ${lineBadge(l.raw)} ${S.lang === 'bn' ? esc(l.head) + ' ' + esc(t('dir')) : esc(t('dir')) + ' ' + esc(l.head)}</b>
       <small>${l.rt && delayMin(l.start, l.sched) ? `<s>${fmtTime(l.sched, l.tz)}</s> ` : ''}${fmtTime(l.start, l.tz)} · ${esc(l.from || '')}${l.track ? ` · ${t('platform')} ${esc(l.track)}` : ''}</small><br>${legStatus(l)}<br><small>${l.stops + 1} ${t('stops')} · ${Math.round(l.dur / 60)} min</small><br>
       <small>${fmtTime(l.end, l.tzTo)} · ${esc(l.to || '')}</small>${l.alerts.map(a => `<div class="alert">${ico('alert')}<b>${esc(a)}</b></div>`).join('')}</div>`).join('') + tickets;
}
body.addEventListener('toggle', e => { if (e.target.classList?.contains('tks')) S.tksOpen = e.target.open; }, true); // stays open across live updates
function drawTransit() {
  const it = S.transit[S.tSel];
  setData('transit', it ? it.legs.map(l => ({ type: 'Feature', properties: { walk: l.walk, color: l.color }, geometry: { type: 'LineString', coordinates: l.coords } })) : []);
}

/* --- transport hub (nearby stops, live departures, service updates) --- */
let refreshT = null;
function stopRefresh() { clearInterval(refreshT); refreshT = null; }
function minsTo(iso) { return Math.round((new Date(iso) - Date.now()) / 60000); }
function minsLabel(st) {
  const p = st.place, iso = p.departure || p.scheduledDeparture;
  if (!iso) return '';
  if (st.cancelled || st.tripCancelled || p.cancelled) return `<span class="cx">${fmtTime(iso, p.tz)}</span>`;
  const m = minsTo(iso), d = st.realTime ? delayMin(p.departure, p.scheduledDeparture) : 0, txt = m < -1 ? fmtTime(iso, p.tz) : m <= 0 ? t('now') : m < 60 ? `${m} min` : fmtTime(iso, p.tz);
  return `<span class="${st.realTime ? 'live' : ''}">${esc(txt)}${d > 0 ? `<i>+${d}</i>` : ''}</span>`;
}
function groupDeps(stopTimes, filter, at = Date.now()) {
  const g = new Map();
  for (const st of stopTimes) {
    if (filter && filter !== 'all' && modeKind(st.mode) !== filter) continue;
    const iso = st.place.departure || st.place.scheduledDeparture; if (!iso || new Date(iso) - at < -90000) continue;
    const k = (st.displayName || st.routeShortName) + '|' + st.headsign;
    if (!g.has(k)) g.set(k, { st, times: [] });
    if (g.get(k).times.length < 3) g.get(k).times.push(st);
  }
  const order = { metro: 0, rer: 1, tram: 2, bus: 3, transit: 4 };
  return [...g.values()].sort((a, b) => order[modeKind(a.st.mode)] - order[modeKind(b.st.mode)] || String(a.st.displayName).localeCompare(String(b.st.displayName), 'fr', { numeric: true }));
}
function depRows(groups, max = 99) {
  return groups.slice(0, max).map(({ st, times }) => `<div class="dep">${lineBadge(st)}<span class="hs">${esc(st.headsign)}${st.place.track ? `<small>${esc(st.place.track)}</small>` : ''}</span>
    <span class="mins">${times.slice(0, 2).map(minsLabel).join('')}</span></div>`).join('');
}
/* one card per stop, nearest first, with its next departures at time `at` */
function stopCards(stopTimes, c, at, maxStops = 8, rows = 4) {
  const byStop = new Map();
  for (const st of stopTimes || []) { const k = st.place.name; if (!byStop.has(k)) byStop.set(k, { p: st.place, list: [] }); byStop.get(k).list.push(st); }
  return [...byStop.values()].map(x => ({ ...x, d: hav(c, [x.p.lon, x.p.lat]), g: groupDeps(x.list, null, at) })).filter(x => x.g.length).sort((a, b) => a.d - b.d).slice(0, maxStops)
    .map(x => `<div class="stopcard"><button class="hd" data-act="board" data-id="${esc(x.p.stopId || '')}" data-name="${esc(x.p.name)}" data-lat="${x.p.lat}" data-lon="${x.p.lon}">
        ${modeIco(x.list[0].mode)}<b>${esc(x.p.name)}</b><small>${fmtDist(x.d)}</small></button>${depRows(x.g, rows)}</div>`).join('');
}
function collectAlerts(stopTimes) {
  const seen = new Map();
  for (const st of stopTimes) for (const a of st.place.alerts || []) {
    const h = a.headerText || ''; if (!h || seen.has(h)) continue;
    seen.set(h, { h, d: strip(a.descriptionText), line: st });
  }
  return [...seen.values()];
}
function alertCards(alerts) {
  if (!alerts.length) return `<div class="alert ok">${ico('ok')}<span><b>${t('noAlerts')}</b></span></div>`;
  return alerts.slice(0, 12).map((a, i) => `<button class="alert" data-act="toggleAlert" data-i="${i}">${ico('alert')}<span><b>${esc(a.h)}</b><p hidden>${esc(a.d.slice(0, 900))}</p></span></button>`).join('');
}
async function stoptimes(params, n = 40) { return getJSON(`${API.motis}/v6/stoptimes?${params}&n=${n}&language=${S.lang === 'fr' ? 'fr' : 'en'}`, 12000); }
async function transitHub() {
  const head = `<div class="hero"><span class="big" style="--c:linear-gradient(135deg,#0fbf86,#0a8f6a)">${ico('transit')}</span><span><h2 style="margin:0">${t('tabTransit')}</h2><span class="sub">${t('live')} · Île-de-France & France</span></span></div>
    <div class="btns"><button class="btn" style="flex:1" data-act="stopSearch">${ico('search')}${t('searchStop')}</button><button class="btn pri" data-act="planTransit">${ico('dir')}${t('planTrip')}</button></div>`;
  if (!S.online) { openSheet(head + `<p class="note">${t('transitOff')}</p>`, 'transit'); return; }
  const keep = sheetView === 'transit' ? body.scrollTop : 0;
  if (sheetView !== 'transit') openSheet(head + `<p class="note">…</p>`, 'transit');
  const c = here();
  const favJobs = S.favStops.map(s => stoptimes(`stopId=${encodeURIComponent(s.id)}`, 30).then(j => ({ s, j })).catch(() => ({ s, j: null })));
  const nearJob = c ? stoptimes(`center=${c[1]},${c[0]}&radius=500&exactRadius=true`, 90).catch(() => null) : Promise.resolve(null);
  const [favs, near] = await Promise.all([Promise.all(favJobs), nearJob]);
  if (sheetView !== 'transit') return;
  let html = head, all = [];
  if (favs.length) {
    html += `<h3>${t('favStops')}</h3>` + favs.map(({ s, j }) => {
      if (j) all = all.concat(j.stopTimes);
      return `<div class="stopcard"><button class="hd" data-act="board" data-id="${esc(s.id)}" data-name="${esc(s.name)}" data-lat="${s.lat}" data-lon="${s.lon}">${ico('starF')}<b>${esc(s.name)}</b></button>${j ? depRows(groupDeps(j.stopTimes), 5) || `<p class="note">${t('noDeps')}</p>` : `<p class="note">${t('transitErr')}</p>`}</div>`;
    }).join('');
  }
  html += `<h3>${t('nearby')}</h3>`;
  if (!c) html += `<p class="note">${t('nearbyHint')}</p><div class="btns"><button class="btn" data-act="locate">${ico('pin')}${t('myLoc')}</button></div>`;
  else if (!near) html += `<p class="note">${t('transitErr')}</p>`;
  else {
    all = all.concat(near.stopTimes);
    html += stopCards(near.stopTimes, c, Date.now()) || `<p class="note">${t('noDeps')}</p>`;
  }
  hubAlerts = collectAlerts(all);
  html += `<h3>${t('trafficInfo')}</h3>${alertCards(hubAlerts)}<div class="btns"><button class="btn full" data-act="tickets">${ico('ticket')}${t('ticketsOpt')}</button></div><p class="sub" style="margin-top:12px">${t('about')}</p>`;
  body.innerHTML = html; body.scrollTop = keep;
  stopRefresh(); refreshT = setInterval(() => { if (sheetView === 'transit' && document.visibilityState === 'visible') transitHub(); }, 30000);
}
let hubAlerts = [], boardStop = null;
async function openBoard(s) {
  boardStop = s; S.tab = 'transit'; renderTabs();
  pinMk.setLngLat([s.lon, s.lat]).addTo(map);
  if (sheetView !== 'board') map.flyTo({ center: [s.lon, s.lat], zoom: Math.max(map.getZoom(), 16), offset: [0, -140] });
  const fav = S.favStops.some(f => f.id === s.id || f.name === s.name);
  const head = `<h2>${esc(s.name)}</h2><p class="sub">${S.pos ? fmtDist(hav(here(), [s.lon, s.lat])) + ' · ' : ''}<span id="bUpd"></span></p>
    <div class="btns"><button class="btn pri" style="flex:1" data-act="boardGo">${ico('dir')}${t('goThere')}</button><button class="btn" data-act="favStop" aria-label="${t('addFav')}">${ico(fav ? 'starF' : 'star')}</button><button class="btn" data-act="boardRefresh">${ico('refresh')}</button></div>
    <div class="pills">${['all', 'metro', 'rer', 'tram', 'bus'].map(k => `<button class="${S.modeFilter === k ? 'on' : ''}" data-act="modeFilter" data-k="${k}">${t(k)}</button>`).join('')}</div>`;
  const keep = sheetView === 'board' ? body.scrollTop : 0;
  if (sheetView !== 'board') openSheet(head + `<p class="note">…</p>`, 'board', true);
  if (!S.online) { body.innerHTML = head + `<p class="note">${t('transitOff')}</p>`; return; }
  try {
    const params = s.id ? `stopId=${encodeURIComponent(s.id)}&center=${s.lat},${s.lon}&radius=150` : `center=${s.lat},${s.lon}&radius=150`;
    const j = await stoptimes(params, 80);
    if (sheetView !== 'board' || boardStop !== s) return;
    const groups = groupDeps(j.stopTimes, S.modeFilter);
    hubAlerts = collectAlerts(j.stopTimes);
    body.innerHTML = head + `<div class="stopcard">${depRows(groups) || `<p class="note">${t('noDeps')}</p>`}</div><h3>${t('trafficInfo')}</h3>${alertCards(hubAlerts)}`;
    $('bUpd').textContent = `${t('updated')} ${fmtTime(Date.now())}`;
    body.scrollTop = keep;
  } catch (e) { console.warn(e); body.innerHTML = head + `<p class="note">${t('transitErr')}</p>`; }
  stopRefresh(); refreshT = setInterval(() => { if (sheetView === 'board' && document.visibilityState === 'visible') openBoard(boardStop); }, 30000);
}
let stopsT, stopsSeq = 0;
function loadStopsLayer() {
  clearTimeout(stopsT);
  stopsT = setTimeout(async () => {
    if (S.tab !== 'transit' || map.getZoom() < 14.5 || !S.online) { setData('stops', []); return; }
    const b = map.getBounds(), seq = ++stopsSeq;
    try {
      const j = await getJSON(`${API.motis}/v6/map/stops?min=${b.getSouth()},${b.getWest()}&max=${b.getNorth()},${b.getEast()}`, 10000);
      if (seq !== stopsSeq || S.tab !== 'transit') return;
      const col = { metro: '#0a6cff', rer: '#7c4dff', tram: '#0fbf86', bus: '#ff8a1f', transit: '#556070' };
      setData('stops', (j || []).slice(0, 600).map(p => {
        const k = (p.modes || []).map(modeKind).sort((a, c) => ['metro', 'rer', 'tram', 'bus', 'transit'].indexOf(a) - ['metro', 'rer', 'tram', 'bus', 'transit'].indexOf(c))[0] || 'transit';
        return { type: 'Feature', properties: { id: p.stopId, name: p.name, c: col[k] }, geometry: { type: 'Point', coordinates: [p.lon, p.lat] } };
      }));
    } catch {}
  }, 350);
}

/* ================= fuel prices (official French data) ================= */
const FUELS = [['gazole', 'Gazole'], ['e10', 'SP95-E10'], ['sp95', 'SP95'], ['sp98', 'SP98'], ['e85', 'E85'], ['gplc', 'GPLc']];
async function fuelSheet() {
  S.tab = 'map'; renderTabs();
  const ft = S.fuelType, label = FUELS.find(f => f[0] === ft)[1];
  const head = `<div class="hero"><span class="big" style="--c:linear-gradient(135deg,#ffb020,#ff7a1a)">${ico('fuel')}</span><span><h2 style="margin:0">${t('fuel')}</h2><span class="sub">${esc(label)} · ${t('cheapest')}</span></span></div>
    <div class="pills">${FUELS.map(([k, n]) => `<button class="${k === ft ? 'on' : ''}" data-act="fuelType" data-k="${k}">${n}</button>`).join('')}</div>`;
  openSheet(head + `<p class="note">…</p>`, 'fuel');
  if (!S.online) { body.innerHTML = head + `<p class="note">${t('offline')}</p>`; return; }
  const c = centerOrHere();
  try {
    const where = `within_distance(geom, geom'POINT(${c[0].toFixed(5)} ${c[1].toFixed(5)})', 10km) and ${ft}_prix is not null`;
    const url = `${API.fuel}?where=${encodeURIComponent(where)}&order_by=${ft}_prix&limit=40&select=${encodeURIComponent(`id,adresse,ville,cp,geom,${ft}_prix,${ft}_maj,horaires_automate_24_24`)}`;
    const j = await getJSON(url, 12000);
    if (sheetView !== 'fuel') return;
    const rows = (j.results || []).filter(r => r.geom).map(r => ({ ...r, price: r[ft + '_prix'], maj: r[ft + '_maj'], d: hav(c, [r.geom.lon, r.geom.lat]) }));
    const prices = rows.map(r => r.price).sort((a, b) => a - b), lo = prices[Math.floor(prices.length / 3)] ?? 0, hi = prices[Math.floor(prices.length * 2 / 3)] ?? 0;
    const color = p => p <= lo ? '#0fbf86' : p <= hi ? '#ff8a1f' : '#e0243a';
    clearPoi();
    rows.forEach((r, i) => {
      const { el, m } = mk('pp', `${r.price.toFixed(3).replace('.', ',')} €`, 'bottom'); el.style.setProperty('--c', color(r.price));
      el.addEventListener('click', e => { e.stopPropagation(); fuelPlace(r, label); });
      poiMks.push(m.setLngLat([r.geom.lon, r.geom.lat]).addTo(map));
    });
    body.innerHTML = head + (rows.length ? rows.map((r, i) => `<button class="fuel" data-act="fuelGo" data-i="${i}"><span class="price" style="--c:${color(r.price)}">${r.price.toFixed(3).replace('.', ',')} €</span>
      <span><b>${esc(titleCase(r.adresse))}</b><small>${esc(r.cp || '')} ${esc(titleCase(r.ville))} · ${fmtDist(r.d)}${r.horaires_automate_24_24 === 'Oui' ? ' · ' + t('open24') : ''}</small><small>${t('updated')} ${r.maj ? new Date(r.maj).toLocaleDateString(S.lang === 'fr' ? 'fr-FR' : 'en-GB') : ''}</small></span>
      <span class="d">${ico('dir')}</span></button>`).join('') : `<p class="note">${t('noResults')}</p>`) + `<p class="sub" style="margin-top:10px">prix-carburants.gouv.fr</p>`;
    fuelRows = rows; fuelLabel = label;
    if (rows.length) fitTo(rows.slice(0, 15).map(r => [r.geom.lon, r.geom.lat]).concat([c]));
  } catch (e) { console.warn(e); if (sheetView === 'fuel') body.innerHTML = head + `<p class="note">${t('fuelErr')}</p>`; }
}
let fuelRows = [], fuelLabel = '';
function fuelPlace(r, label) {
  showPlace({ name: titleCase(r.adresse), addr: `${r.cp || ''} ${titleCase(r.ville)}`, lat: r.geom.lat, lon: r.geom.lon,
    extra: `<div class="btns"><span class="price" style="--c:#ff8a1f">${esc(label)} ${r.price.toFixed(3).replace('.', ',')} €</span></div>` }, true);
}

/* ================= parking (OpenStreetMap) ================= */
async function parkingSheet(at) {
  S.tab = 'map'; renderTabs();
  const c = at || centerOrHere();
  const head = `<div class="hero"><span class="big" style="--c:linear-gradient(135deg,#3b82f6,#1e4fd8)">${ico('park')}</span><span><h2 style="margin:0">${t('parkNear')}</h2><span class="sub">OpenStreetMap</span></span></div>`;
  openSheet(head + `<p class="note">…</p>`, 'parking');
  if (!S.online) { body.innerHTML = head + `<p class="note">${t('offline')}</p>`; return; }
  try {
    const ql = `[out:json][timeout:20];nwr(around:900,${c[1]},${c[0]})[amenity=parking][access!~"private|no"];out center tags 40;`;
    const j = await getJSON(API.overpass + '?data=' + encodeURIComponent(ql), 22000);
    if (sheetView !== 'parking') return;
    const rows = (j.elements || []).map(e => { const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon; return { lat, lon, tg: e.tags || {}, d: hav(c, [lon, lat]) }; })
      .filter(r => r.lat != null).sort((a, b) => a.d - b.d).slice(0, 30);
    clearPoi();
    rows.forEach((r, i) => { const { el, m } = mk('pk', 'P'); el.addEventListener('click', ev => { ev.stopPropagation(); parkPlace(r); }); poiMks.push(m.setLngLat([r.lon, r.lat]).addTo(map)); });
    parkRows = rows;
    body.innerHTML = head + (rows.length ? rows.map((r, i) => `<button class="row" style="padding-inline:0" data-act="parkGo" data-i="${i}"><span class="ic">${ico('park')}</span><span class="grow"><b>${esc(r.tg.name || r.tg.operator || t('parking'))}</b>
      <small>${[r.tg.capacity ? r.tg.capacity + ' ' + t('places') : '', r.tg.fee === 'no' ? t('free') : r.tg.fee === 'yes' ? t('paid') : '', r.tg.parking === 'underground' ? '⬇' : ''].filter(Boolean).join(' · ')}</small></span><span class="d">${fmtDist(r.d)}</span></button>`).join('') : `<p class="note">${t('noResults')}</p>`);
    if (rows.length) fitTo(rows.map(r => [r.lon, r.lat]).concat([c]));
  } catch (e) { console.warn(e); if (sheetView === 'parking') body.innerHTML = head + `<p class="note">${t('parkErr')}</p>`; }
}
let parkRows = [];
function parkPlace(r) { showPlace({ name: r.tg.name || t('parking'), addr: [r.tg.capacity ? r.tg.capacity + ' ' + t('places') : '', r.tg.fee === 'no' ? t('free') : r.tg.fee === 'yes' ? t('paid') : ''].filter(Boolean).join(' · '), lat: r.lat, lon: r.lon }, true); }

/* ================= explore nearby (OpenStreetMap) ================= */
const OVERPASS = [API.overpass, 'https://overpass.private.coffee/api/interpreter'];
const CATS = {
  restaurant: { e: '🍽️', c: '#ff5d73', ov: '["amenity"~"^(restaurant|fast_food)$"]', ph: ['amenity:restaurant', 'amenity:fast_food'], q: 'restaurant' },
  halal: { e: '🥙', c: '#0fbf86', ov: '["amenity"~"^(restaurant|fast_food)$"]["diet:halal"~"yes|only"]', ph: ['amenity:restaurant', 'amenity:fast_food'], q: 'halal' },
  desi: { e: '🍛', c: '#ff8a1f', ov: '["amenity"~"^(restaurant|fast_food)$"]["cuisine"~"indian|bangladeshi|pakistani|nepalese|sri_lankan"]', ph: ['amenity:restaurant'], q: 'indien' },
  cafe: { e: '☕', c: '#9a6a3a', ov: '[amenity=cafe]', ph: ['amenity:cafe'], q: 'café' },
  bakery: { e: '🥖', c: '#e2a13a', ov: '[shop=bakery]', ph: ['shop:bakery'], q: 'boulangerie' },
  supermarket: { e: '🛒', c: '#2a9d8f', ov: '["shop"~"^(supermarket|convenience)$"]', ph: ['shop:supermarket', 'shop:convenience'], q: 'supermarché' },
  pharmacy: { e: '💊', c: '#0fbf86', ov: '[amenity=pharmacy]', ph: ['amenity:pharmacy'], q: 'pharmacie' },
  hospital: { e: '🏥', c: '#e0243a', ov: '["amenity"~"^(hospital|clinic)$"]', ph: ['amenity:hospital', 'amenity:clinic'], q: 'hôpital' },
  atm: { e: '🏧', c: '#0a6cff', ov: '["amenity"~"^(atm|bank)$"]', ph: ['amenity:atm', 'amenity:bank'], q: 'banque' },
  toilets: { e: '🚻', c: '#5b6b82', ov: '[amenity=toilets]', ph: ['amenity:toilets'], q: 'toilettes' },
  ev: { e: '🔌', c: '#14a44d', ov: '[amenity=charging_station]', ph: ['amenity:charging_station'], q: 'borne' },
  mosque: { e: '🕌', c: '#00897b', ov: '[amenity=place_of_worship][religion=muslim]', ph: ['amenity:place_of_worship'], q: 'mosquée' },
  hotel: { e: '🏨', c: '#7c4dff', ov: '["tourism"~"^(hotel|guest_house|hostel|apartment|motel)$"]', ph: ['tourism:hotel', 'tourism:guest_house', 'tourism:hostel', 'tourism:apartment'], q: 'hôtel' }
};
async function overpassNear(c, filter, radius, n) {
  const ql = `[out:json][timeout:20];nwr(around:${radius},${c[1]},${c[0]})${filter};out center tags ${n};`;
  let err;
  for (const base of OVERPASS) {
    try {
      const j = await getJSON(base + '?data=' + encodeURIComponent(ql), 15000);
      return (j.elements || []).map(e => ({ lat: e.lat ?? e.center?.lat, lon: e.lon ?? e.center?.lon, tg: e.tags || {}, id: e.type + e.id })).filter(r => r.lat != null);
    } catch (e) { err = e; }
  }
  throw err;
}
async function photonNear(c, cat, radius, n) {
  const dLat = radius / 111000, dLon = radius / (111000 * Math.cos(c[1] * Math.PI / 180));
  const bbox = [c[0] - dLon, c[1] - dLat, c[0] + dLon, c[1] + dLat].map(v => v.toFixed(5)).join(',');
  const tags = cat.ph.map(x => '&osm_tag=' + encodeURIComponent(x)).join('');
  const j = await getJSON(`${API.photon}/api/?q=${encodeURIComponent(cat.q)}&bbox=${bbox}${tags}&limit=${n}&lat=${c[1]}&lon=${c[0]}`, 15000);
  return (j.features || []).map(f => { const p = f.properties; return { lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0], id: 'p' + p.osm_id,
    tg: { name: p.name, 'addr:street': p.street, 'addr:housenumber': p.housenumber, 'addr:city': p.city, [p.osm_key]: p.osm_value } }; });
}
/* OpenStreetMap places of one kind around c: Overpass and Photon race, the first non-empty answer wins. */
async function findNear(key, c, radius = 1200, n = 40) {
  const cat = CATS[key];
  const nonEmpty = p => p.then(r => r.length ? r : Promise.reject(new Error('empty')));
  let rows;
  try { rows = await Promise.any([nonEmpty(overpassNear(c, cat.ov, radius, n)), nonEmpty(photonNear(c, cat, radius * 1.3, n))]); }
  catch (e) { if (e.errors && e.errors.every(x => x.message === 'empty')) rows = []; else throw e; }
  return rows.filter(r => r.tg.name || key === 'toilets' || key === 'atm' || key === 'ev').map(r => ({ ...r, d: hav(c, [r.lon, r.lat]) })).sort((a, b) => a.d - b.d).slice(0, 30);
}
const addrOf = tg => [[tg['addr:housenumber'], tg['addr:street']].filter(Boolean).join(' '), tg['addr:city']].filter(Boolean).join(', ');
function poiExtra(r) {
  const tg = r.tg, tel = (tg.phone || tg['contact:phone'] || '').split(';')[0].trim(), web = safeUrl(tg.website || tg['contact:website'] || '');
  const bits = [];
  if (tg.opening_hours) bits.push(`<p class="sub">🕒 ${t('openHours')}: ${esc(tg.opening_hours)}</p>`);
  if (tg.stars) bits.push(`<p class="sub">${'★'.repeat(Math.min(5, parseInt(tg.stars) || 0))}</p>`);
  const links = [tel ? `<a class="btn" href="tel:${esc(tel.replace(/[^\d+]/g, ''))}">📞 ${esc(tel)}</a>` : '', web ? `<a class="btn" href="${esc(web)}" target="_blank" rel="noopener noreferrer">🌐 ${esc(new URL(web).hostname.replace(/^www\./, ''))}${ico('ext')}</a>` : ''].filter(Boolean);
  return bits.join('') + (links.length ? `<div class="btns">${links.join('')}</div>` : '');
}
let exploreRows = [], exploreKey = '';
function poiPlace(r, key) {
  const cat = CATS[key] || {};
  showPlace({ name: r.tg.name || t(key), addr: [cat.e, addrOf(r.tg)].filter(Boolean).join(' '), lat: r.lat, lon: r.lon,
    extra: poiExtra(r) + (key === 'hotel' ? `<div class="btns">${stayLinks(r.tg.name ? r.tg.name + ' ' + (r.tg['addr:city'] || '') : '')}</div>` : '') }, true);
}
function exploreSheet() {
  S.tab = 'map'; renderTabs(); clearPoi();
  const keys = ['restaurant', 'halal', 'desi', 'cafe', 'bakery', 'supermarket', 'pharmacy', 'hospital', 'atm', 'toilets', 'ev', 'mosque', 'hotel'];
  openSheet(`<div class="hero"><span class="big" style="--c:linear-gradient(135deg,#ff5d73,#ffc531)">${ico('search')}</span><span><h2 style="margin:0">${t('explore')}</h2><span class="sub">${t('exploreSub')}</span></span></div>
    <div class="grid3 cats">${keys.map(k => `<button class="cat" data-act="cat" data-k="${k}" style="--c:${CATS[k].c}"><i>${CATS[k].e}</i>${t(k)}</button>`).join('')}</div>
    <p class="sub">OpenStreetMap</p>`, 'explore');
}
async function catSheet(key, at) {
  S.tab = 'map'; renderTabs();
  const c = at || centerOrHere(), cat = CATS[key];
  const head = `<div class="hero"><button class="big" data-act="explore" style="--c:${cat.c};border:0;font-size:28px">${cat.e}</button><span><h2 style="margin:0">${t(key)}</h2><span class="sub">${t('explore')} · OpenStreetMap</span></span></div>`;
  openSheet(head + `<p class="note">…</p>`, 'explore');
  if (!S.online) { body.innerHTML = head + `<p class="note">${t('offline')}</p>`; return; }
  try {
    const rows = await findNear(key, c, key === 'hospital' || key === 'mosque' || key === 'desi' || key === 'halal' ? 3000 : 1200);
    if (sheetView !== 'explore') return;
    clearPoi(); exploreRows = rows; exploreKey = key;
    rows.forEach(r => { const { el, m } = mk('poi', `<span>${cat.e}</span>`, 'bottom'); el.style.setProperty('--c', cat.c); el.addEventListener('click', ev => { ev.stopPropagation(); poiPlace(r, key); }); poiMks.push(m.setLngLat([r.lon, r.lat]).addTo(map)); });
    body.innerHTML = head + (rows.length ? rows.map((r, i) => `<button class="row" style="padding-inline:0" data-act="poiGo" data-i="${i}"><span class="ic" style="font-size:20px">${cat.e}</span>
      <span class="grow"><b>${esc(r.tg.name || t(key))}</b><small>${esc([addrOf(r.tg), r.tg.opening_hours === '24/7' ? '24/7' : ''].filter(Boolean).join(' · '))}</small></span><span class="d">${fmtDist(r.d)}</span></button>`).join('') : `<p class="note">${t('noResults')}</p>`);
    if (rows.length) fitTo(rows.slice(0, 12).map(r => [r.lon, r.lat]).concat([c]));
  } catch (e) { console.warn(e); if (sheetView === 'explore') body.innerHTML = head + `<p class="note">${t('exploreErr')}</p>`; }
}

/* ================= places to stay: hotels nearby + Airbnb / Booking search links ================= */
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const stay = { inD: '', outD: '', guests: 2, area: '', c: null };
function stayUrls(q) {
  const s = encodeURIComponent(q || stay.area || 'France'), dates = stay.inD && stay.outD && stay.outD > stay.inD;
  return {
    airbnb: `https://www.airbnb.fr/s/${s}/homes?adults=${stay.guests}${dates ? `&checkin=${stay.inD}&checkout=${stay.outD}` : ''}`,
    booking: `https://www.booking.com/searchresults.html?ss=${s}&group_adults=${stay.guests}&no_rooms=1${dates ? `&checkin=${stay.inD}&checkout=${stay.outD}` : ''}`
  };
}
const extA = (u, label, cls = '') => `<a class="btn ${cls}" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${label}${ico('ext')}</a>`;
function stayLinks(q) { const u = stayUrls(q); return extA(u.airbnb, '🏠 ' + esc(t('airbnb')), 'stay-a') + extA(u.booking, '🛏️ ' + esc(t('booking')), 'stay-b'); }
function renderStayLinks() { const el = $('stayLinks'); if (el) el.innerHTML = stayLinks(); const a = $('stayArea'); if (a) a.textContent = stay.area || '…'; }
async function staysSheet(at) {
  S.tab = 'map'; renderTabs();
  const c = at || centerOrHere(); stay.c = c;
  if (!stay.inD) { const d = new Date(); stay.inD = ymd(d); d.setDate(d.getDate() + 1); stay.outD = ymd(d); }
  const head = `<div class="hero"><span class="big" style="--c:linear-gradient(135deg,#ff5d73,#ff8a5c)">🏠</span><span><h2 style="margin:0">${t('stays')}</h2><span class="sub" id="stayArea">${esc(stay.area || '…')}</span></span></div>
    <div class="stayform"><label>${t('checkin')}<input type="date" id="sIn" value="${stay.inD}" min="${ymd(new Date())}"></label>
      <label>${t('checkout')}<input type="date" id="sOut" value="${stay.outD}" min="${stay.inD}"></label>
      <label>${t('guests')}<select id="sG">${[1, 2, 3, 4, 5, 6, 8].map(n => `<option ${n === stay.guests ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
    <div class="btns" id="stayLinks">${stayLinks()}</div>
    <p class="note" style="padding:0 0 6px">${t('staysInfo')}</p>
    <h3>${t('hotelsNear')}</h3><div id="stayList"><p class="note">…</p></div>`;
  openSheet(head, 'stays');
  const sync = () => { stay.inD = $('sIn').value; stay.outD = $('sOut').value; stay.guests = +$('sG').value; $('sOut').min = stay.inD; if (stay.outD <= stay.inD) { const d = new Date(stay.inD); d.setDate(d.getDate() + 1); stay.outD = $('sOut').value = ymd(d); } renderStayLinks(); };
  ['sIn', 'sOut', 'sG'].forEach(id => $(id).addEventListener('change', sync));
  if (!S.online) { $('stayList').innerHTML = `<p class="note">${t('offline')}</p>`; return; }
  reverseCity(c).then(city => { if (city && stay.c === c) { stay.area = city; renderStayLinks(); } });
  try {
    const rows = await findNear('hotel', c, 1500);
    if (sheetView !== 'stays') return;
    clearPoi(); exploreRows = rows; exploreKey = 'hotel';
    rows.forEach(r => { const { el, m } = mk('poi', '<span>🏨</span>', 'bottom'); el.style.setProperty('--c', CATS.hotel.c); el.addEventListener('click', ev => { ev.stopPropagation(); poiPlace(r, 'hotel'); }); poiMks.push(m.setLngLat([r.lon, r.lat]).addTo(map)); });
    const kind = tg => ({ hotel: t('hotel'), guest_house: 'Guest house', hostel: 'Hostel', apartment: 'Apartment', motel: 'Motel' }[tg.tourism] || '');
    $('stayList').innerHTML = rows.length ? rows.map((r, i) => `<button class="row" style="padding-inline:0" data-act="poiGo" data-i="${i}"><span class="ic" style="font-size:20px">🏨</span>
      <span class="grow"><b>${esc(r.tg.name || t('hotel'))}</b><small>${esc([kind(r.tg), r.tg.stars ? '★'.repeat(Math.min(5, parseInt(r.tg.stars) || 0)) : '', addrOf(r.tg)].filter(Boolean).join(' · '))}</small></span><span class="d">${fmtDist(r.d)}</span></button>`).join('') : `<p class="note">${t('noResults')}</p>`;
    if (rows.length) fitTo(rows.slice(0, 12).map(r => [r.lon, r.lat]).concat([c]));
  } catch (e) { console.warn(e); if (sheetView === 'stays') $('stayList').innerHTML = `<p class="note">${t('exploreErr')}</p>`; }
}
async function reverseCity(c) {
  try {
    const j = await getJSON(`${API.geoFR}/reverse?lat=${c[1]}&lon=${c[0]}&limit=1`, 6000), p = j.features?.[0]?.properties;
    if (p && p.city) return p.city.replace(/ \d+e Arrondissement$/i, '');
  } catch {}
  try { const j = await getJSON(`${API.photon}/reverse?lat=${c[1]}&lon=${c[0]}`, 8000), p = j.features?.[0]?.properties; return p ? (p.city || p.county || p.state || '') : ''; } catch { return ''; }
}

/* ================= bike & scooter sharing (Vélib' and others, live via Transitous / GBFS) ================= */
const FF = { BICYCLE: '🚲', CARGO_BICYCLE: '🚲', SCOOTER_STANDING: '🛴', SCOOTER_SEATED: '🛵', SCOOTER: '🛵', MOPED: '🛵', CAR: '🚗' };
const provColor = name => { let h = 0; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360; return `hsl(${h} 70% 42%)`; };
let bikeRows = [];
async function bikesSheet(at) {
  S.tab = 'map'; renderTabs();
  const c = at || centerOrHere();
  const head = `<div class="hero"><span class="big" style="--c:linear-gradient(135deg,#0fbf86,#0a9f6e)">🚲</span><span><h2 style="margin:0">${t('bikes')}</h2><span class="sub">${t('bikesSub')}</span></span></div>`;
  openSheet(head + `<p class="note">…</p>`, 'bikes');
  if (!S.online) { body.innerHTML = head + `<p class="note">${t('offline')}</p>`; return; }
  try {
    const dLat = 0.0075, dLon = 0.011;
    const j = await getJSON(`${API.motis}/v1/rentals?min=${(c[1] - dLat).toFixed(5)},${(c[0] - dLon).toFixed(5)}&max=${(c[1] + dLat).toFixed(5)},${(c[0] + dLon).toFixed(5)}`, 15000);
    if (sheetView !== 'bikes') return;
    const prov = Object.fromEntries((j.providers || []).map(p => [p.id, p]));
    const pname = id => { const p = prov[id]; if (!p) return id; if (/velib/i.test(id)) return 'Vélib’ Métropole'; return p.groupId || p.name || id; };
    const stations = (j.stations || []).filter(s => s.numVehiclesAvailable > 0).map(s => ({ ...s, name: /^id_|^\d+$|missing/i.test(s.name || '') ? '' : titleCase(s.name || ''), pn: pname(s.providerId), d: hav(c, [s.lon, s.lat]) })).sort((a, b) => a.d - b.d).slice(0, 25);
    const veh = (j.vehicles || []).filter(v => !v.isDisabled && !v.isReserved).map(v => ({ ...v, pn: pname(v.providerId), d: hav(c, [v.lon, v.lat]) })).sort((a, b) => a.d - b.d);
    clearPoi();
    veh.slice(0, 80).forEach(v => { const { el, m } = mk('bv', FF[v.formFactor] || '🚲'); el.style.setProperty('--c', provColor(v.pn)); el.title = v.pn; poiMks.push(m.setLngLat([v.lon, v.lat]).addTo(map)); });
    stations.forEach((s, i) => { const { el, m } = mk('bk', `${FF[s.formFactors?.[0]] || '🚲'}<b>${s.numVehiclesAvailable}</b>`, 'bottom'); el.addEventListener('click', ev => { ev.stopPropagation(); bikePlace(s); }); poiMks.push(m.setLngLat([s.lon, s.lat]).addTo(map)); });
    bikeRows = stations;
    const groups = {};
    veh.forEach(v => { const g = groups[v.pn] ||= { n: 0, d: v.d, ff: new Set(), url: safeUrl(prov[v.providerId]?.url || '') }; g.n++; g.ff.add(v.formFactor); });
    const free = Object.entries(groups).sort((a, b) => a[1].d - b[1].d);
    body.innerHTML = head + (!stations.length && !free.length ? `<p class="note">${t('noBikes')}</p>` : '')
      + (stations.length ? `<h3>${t('docks')}</h3>` + stations.map((s, i) => `<button class="row" style="padding-inline:0" data-act="bikeGo" data-i="${i}"><span class="ic bkn">${s.numVehiclesAvailable}</span>
        <span class="grow"><b>${esc(s.name || s.pn)}</b><small>${esc(s.pn)} · ${s.numVehiclesAvailable} ${t('bikesAvail')}</small></span><span class="d">${fmtDist(s.d)}</span></button>`).join('') : '')
      + (free.length ? `<h3>${t('freeFloat')}</h3>` + free.map(([n, g]) => `<div class="row" style="padding-inline:0"><span class="ic" style="background:${provColor(n)};color:#fff;font-size:18px">${[...g.ff].map(f => FF[f] || '🚲').filter((x, i, a) => a.indexOf(x) === i).join('')}</span>
        <span class="grow"><b>${esc(n)}</b><small>${g.n} · ${fmtDist(g.d)}</small></span>${g.url ? `<a class="ib" href="${esc(g.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(n)}">${ico('ext')}</a>` : ''}</div>`).join('') : '')
      + `<p class="sub" style="margin-top:10px">GBFS · Transitous</p>`;
    const pts = stations.slice(0, 10).map(s => [s.lon, s.lat]).concat(veh.slice(0, 10).map(v => [v.lon, v.lat]));
    if (pts.length) fitTo(pts.concat([c]));
  } catch (e) { console.warn(e); if (sheetView === 'bikes') body.innerHTML = head + `<p class="note">${t('bikeErr')}</p>`; }
}
function bikePlace(s) {
  showPlace({ name: s.name || s.pn, addr: `${s.pn} · ${s.numVehiclesAvailable} ${t('bikesAvail')}`, lat: s.lat, lon: s.lon,
    extra: `<div class="btns"><span class="price" style="--c:#0fbf86">🚲 ${s.numVehiclesAvailable}</span></div>` }, true);
}

/* ================= weather (Open-Meteo) ================= */
const WX = c => c === 0 ? [0, '☀️'] : c <= 2 ? [1, '⛅'] : c === 3 ? [2, '☁️'] : c <= 48 ? [3, '🌫️'] : c <= 57 ? [4, '🌦️'] : c <= 67 ? [5, '🌧️'] : c <= 77 ? [6, '❄️'] : c <= 82 ? [7, '🌦️'] : c <= 86 ? [6, '🌨️'] : [8, '⛈️'];
const wxName = c => (TXT[S.lang].wx || TXT.en.wx)[WX(c)[0]];
async function getWeather(c) {
  const u = `${API.meteo}?latitude=${c[1].toFixed(3)}&longitude=${c[0].toFixed(3)}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,is_day,precipitation,relative_humidity_2m`
    + `&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=5`;
  return getJSON(u, 10000);
}
/* live weather widget: always on screen, for the open place, the area you are looking at, or where you are */
const wxCache = {};
let wxSeq = 0, wxT, wxAt = null;
function wxTarget() {
  if (S.place && ['place', 'explore', 'stays', 'bikes'].includes(sheetView)) return { c: [S.place.lon, S.place.lat], name: S.place.name, place: true };
  if (sheetView === 'board' && boardStop) return { c: [boardStop.lon, boardStop.lat], name: boardStop.name, place: true };
  if ((sheetView === 'dir' || sheetView === 'steps') && S.to) return { c: [S.to.lon, S.to.lat], name: '→ ' + S.to.name, place: true };
  const me = here(), mc = map.getCenter().toArray();
  if (!me || (S.follow === 0 && hav(me, mc) > 4000)) return { c: mc };
  return { c: me, me: true };
}
async function wxFor(c) {
  const k = c[0].toFixed(2) + ',' + c[1].toFixed(2), hit = wxCache[k];
  if (hit && Date.now() - hit.t < 10 * 6e4) return hit;
  const u = `${API.meteo}?latitude=${c[1].toFixed(3)}&longitude=${c[0].toFixed(3)}&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,relative_humidity_2m&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`;
  const j = await getJSON(u, 10000);
  const cu = j.current, w = { t: Date.now(), c, temp: cu.temperature_2m, feels: cu.apparent_temperature, code: cu.weather_code, day: cu.is_day, wind: cu.wind_speed_10m, hum: cu.relative_humidity_2m,
    hi: j.daily?.temperature_2m_max?.[0], lo: j.daily?.temperature_2m_min?.[0], city: '' };
  wxCache[k] = w; store.set('wx', w);
  reverseCity(c).then(city => { w.city = city || ''; store.set('wx', w); if (wxAt === c) updateWx(0); }).catch(() => {});
  return w;
}
const wxIcon = w => w.day === 0 && w.code <= 1 ? '🌙' : WX(w.code)[1];
function renderWx(w, tg) {
  const el = $('wxBox'); if (!w) { el.hidden = true; return; }
  const f = Math.round(w.feels), warn = f >= 32 ? `<em class="hot">🔥 ${t('heatWarn')}</em>` : f <= -3 ? `<em class="cold">🥶 ${t('coldWarn')}</em>` : '';
  const where = tg?.place ? tg.name : (w.city || '') + (tg?.me ? ' 📍' : '');
  el.innerHTML = `<span class="wi">${wxIcon(w)}</span><span class="wt"><b>${Math.round(w.temp)}°</b><small>${t('feels')} ${f}°</small></span>${where ? `<span class="wl">${esc(where)}</span>` : ''}${warn}`;
  el.title = wxName(w.code); el.hidden = false; wxAt = w.c;
}
function updateWx(delay = 0) {
  clearTimeout(wxT);
  wxT = setTimeout(async () => {
    wxT = null;
    const tg = wxTarget(), seq = ++wxSeq;
    if (!S.online) { const w = store.get('wx', null); if (w) renderWx(w); return; }
    try { const w = await wxFor(tg.c); if (seq === wxSeq) renderWx(w, tg); } catch (e) { console.warn(e); }
  }, delay);
}
map.on('moveend', () => { if (!S.nav && !wxT) updateWx(1200); });
setInterval(() => updateWx(0), 10 * 6e4);
async function weatherSheet(at) {
  S.tab = 'map'; renderTabs();
  const c = at || here() || centerOrHere();
  const head = n => `<div class="hero"><span class="big" style="--c:linear-gradient(135deg,#1ab2ff,#0a6cff);font-size:28px">🌤️</span><span><h2 style="margin:0">${t('weather')}</h2><span class="sub">${esc(n || '…')}</span></span></div>`;
  openSheet(head() + `<p class="note">…</p>`, 'weather');
  if (!S.online) { body.innerHTML = head() + `<p class="note">${t('offline')}</p>`; return; }
  try {
    const [j, city] = await Promise.all([getWeather(c), reverseCity(c)]);
    if (sheetView !== 'weather') return;
    const cu = j.current, loc = S.lang === 'fr' ? 'fr-FR' : S.lang === 'bn' ? 'bn-BD' : 'en-GB';
    const nowI = Math.max(0, j.hourly.time.findIndex(x => x >= cu.time.slice(0, 13)));
    const hours = j.hourly.time.slice(nowI, nowI + 12).map((tm, k) => { const i = nowI + k; return `<div class="hr"><small>${k ? tm.slice(11, 16) : t('now')}</small><i>${WX(j.hourly.weather_code[i])[1]}</i><b>${Math.round(j.hourly.temperature_2m[i])}°</b><small class="pp2">${j.hourly.precipitation_probability[i] ?? 0}%</small></div>`; }).join('');
    const days = j.daily.time.map((d, i) => `<div class="day"><span>${i ? new Date(d + 'T12:00').toLocaleDateString(loc, { weekday: 'short', day: 'numeric' }) : t('today')}</span><i>${WX(j.daily.weather_code[i])[1]}</i>
      <small>💧${j.daily.precipitation_probability_max[i] ?? 0}%</small><span class="tmm"><b>${Math.round(j.daily.temperature_2m_max[i])}°</b> <small>${Math.round(j.daily.temperature_2m_min[i])}°</small></span></div>`).join('');
    body.innerHTML = head(city) + `<div class="wxnow"><i>${WX(cu.weather_code)[1]}</i><b>${Math.round(cu.temperature_2m)}°</b><span><b>${esc(wxName(cu.weather_code))}</b><small>${t('feels')} ${Math.round(cu.apparent_temperature)}° · ${t('wind')} ${Math.round(cu.wind_speed_10m)} km/h · 💧${cu.relative_humidity_2m}%</small></span></div>
      <h3>${t('next12')}</h3><div class="hours">${hours}</div><h3>${t('days5')}</h3>${days}<p class="sub" style="margin-top:10px">Open-Meteo · Météo-France</p>`;
  } catch (e) { console.warn(e); if (sheetView === 'weather') body.innerHTML = head() + `<p class="note">${t('weatherErr')}</p>`; }
}

/* ================= SOS / emergency (France) ================= */
const SOS = [['112', 'sos112', '#e0243a'], ['15', 'sos15', '#ff5d73'], ['17', 'sos17', '#0a6cff'], ['18', 'sos18', '#ff8a1f'], ['114', 'sos114', '#7c4dff'], ['3624', 'sos3624', '#0fbf86'], ['115', 'sos115', '#5b6b82']];
async function sosSheet() {
  S.tab = 'map'; renderTabs();
  const m = here();
  openSheet(`<div class="hero"><span class="big" style="--c:linear-gradient(135deg,#ff3b4f,#c4102a);font-size:26px">🆘</span><span><h2 style="margin:0">${t('sos')}</h2><span class="sub">${t('sosSub')}</span></span></div>
    ${SOS.map(([n, k, c]) => `<a class="sos" href="${n === '114' ? 'sms:114' : 'tel:' + n}" style="--c:${c}"><b>${n}</b><span>${t(k)}</span>${ico('phone')}</a>`).join('')}
    <p class="note" style="padding:6px 0">${t('sosNote')}</p>
    <h3>${t('myPos')}</h3><p class="sub" id="sosPos">${m ? `${m[1].toFixed(5)}, ${m[0].toFixed(5)}` : t('needLoc')}</p>
    <div class="btns"><button class="btn pri" style="flex:1" data-act="sosShare">${ico('share')}${t('shareLoc')}</button></div>
    <div class="btns"><button class="btn" style="flex:1" data-act="cat" data-k="hospital">🏥 ${t('nearHosp')}</button><button class="btn" style="flex:1" data-act="cat" data-k="pharmacy">💊 ${t('nearPharm')}</button></div>`, 'sos', true);
  if (!m) { startGPS(false); return; }
  if (S.online) try { const r = await reverse(m[1], m[0]); if (r && $('sosPos') && sheetView === 'sos') $('sosPos').textContent = `${r.name}, ${r.addr} — ${m[1].toFixed(5)}, ${m[0].toFixed(5)}`; } catch {}
}

/* ================= turn-by-turn ================= */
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
    case 'continue': case 'new name': b = L.mod[mod] || L.mod.straight; break;
    default: b = L.mod[mod] || L.mod.straight;
  }
  return name ? L.onto(b, name) : b;
}
const ANG = { straight: 0, 'slight right': 45, right: 90, 'sharp right': 135, 'sharp left': -135, left: -90, 'slight left': -45 };
const arrow = mod => mod === 'uturn' ? '<svg viewBox="0 0 24 24"><path d="M8 21V9a4 4 0 018 0v6m-3-3l3 3 3-3"/></svg>' : `<svg viewBox="0 0 24 24" style="transform:rotate(${ANG[mod] || 0}deg)"><path d="M12 21V4m-6 6l6-6 6 6"/></svg>`;
function manIcon(step) {
  const m = step.maneuver;
  if (m.type === 'arrive') return ico('flag');
  if (/roundabout|rotary/.test(m.type)) return ico('round');
  return arrow(m.modifier || 'straight');
}
function stepsSheet() {
  const r = S.routes[S.sel]; if (!r) return;
  openSheet(`<h2>${t('steps')}</h2><p class="sub">${fmtDur(r.duration)} · ${fmtDist(r.distance)}</p>` +
    r.legs[0].steps.map(s => `<div class="row" style="padding-inline:0"><span class="ic">${manIcon(s)}</span><span class="grow"><b style="white-space:normal">${esc(instr(s))}</b><small>${s.distance ? fmtDist(s.distance) : ''}</small></span></div>`).join('') +
    `<div class="btns"><button class="btn full" data-act="backDir">${t('directions')}</button></div>`, 'steps', true);
}

/* ================= navigation ================= */
function prepRoute(route) {
  const c = route.geometry.coordinates, cum = [0];
  for (let i = 1; i < c.length; i++) cum[i] = cum[i - 1] + hav(c[i - 1], c[i]);
  const total = cum.at(-1) || 1, steps = route.legs[0].steps, k = total / (route.distance || total);
  let acc = 0; const start = steps.map(s => { const v = acc * k; acc += s.distance; return v; });
  return { route, c, cum, total, steps, start };
}
function snap(Rt, p, from) {
  const kx = 111320 * Math.cos(rad(p[1])), ky = 110540, best = { d: Infinity, along: 0, i: 0 };
  const test = (a, b) => {
    for (let i = Math.max(0, a); i < Math.min(Rt.c.length - 1, b); i++) {
      const A = Rt.c[i], B = Rt.c[i + 1];
      const ax = (A[0] - p[0]) * kx, ay = (A[1] - p[1]) * ky, bx = (B[0] - p[0]) * kx, by = (B[1] - p[1]) * ky;
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy, u = L2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L2)) : 0;
      const d = Math.hypot(ax + u * dx, ay + u * dy);
      if (d < best.d) { best.d = d; best.i = i; best.along = Rt.cum[i] + u * (Rt.cum[i + 1] - Rt.cum[i]); }
    }
  };
  test(from - 10, from + 400);
  if (best.d > 120) test(0, Rt.c.length);
  return best;
}
let wakeLock = null;
async function keepAwake() { try { wakeLock = await navigator.wakeLock?.request('screen'); } catch {} }
document.addEventListener('visibilitychange', () => { if (S.nav && document.visibilityState === 'visible') keepAwake(); });
function startNav(sim) {
  const route = S.routes[S.sel]; if (!route) return;
  if (!sim && !S.pos) { toast(t('needLoc')); startGPS(false); return; }
  S.nav = { R: prepRoute(route), route, to: S.to, mode: S.mode, idx: 0, said: {}, off: 0, lastReroute: 0, free: false, sim: !!sim, alerted: new Set(), lastLimit: null, lastBeep: 0 };
  document.body.classList.add('navigating'); labelMks.forEach(m => m.remove()); labelMks = [];
  ['navTop', 'navBottom', 'speedBox', 'navRep'].forEach(id => $(id).hidden = false);
  $('compass').hidden = true;
  meEl.classList.add('nav'); startMk.remove();
  $('recenter').textContent = t('recenter'); voiceBtn();
  redrawRoutes(); updateAcc(); keepAwake(); unlockAudio(); updateTheme(false);
  store.set('last', { to: S.to, mode: S.mode, route });
  if (sim) simulate(); else { startGPS(false); if (S.pos) navUpdate(); }
  speak(instr(route.legs[0].steps[0]));
}
function stopNav() {
  if (!S.nav) return;
  clearInterval(S.nav.simT); S.nav = null;
  document.body.classList.remove('navigating');
  ['navTop', 'navBottom', 'speedBox', 'recenter', 'navRep'].forEach(id => $(id).hidden = true);
  meEl.classList.remove('nav'); try { wakeLock?.release(); } catch {}
  try { speechSynthesis.cancel(); } catch {}
  map.easeTo({ pitch: 0, bearing: 0, duration: 500, padding: { top: 0, bottom: 0, left: 0, right: 0 } });
  redrawRoutes(); updateAcc(); renderDirections();
}
function lanesHtml(step) {
  const lanes = step?.intersections?.[0]?.lanes;
  if (!lanes || lanes.length < 2 || !lanes.some(l => l.valid) || lanes.every(l => l.valid)) return '';
  return lanes.map(l => { const ind = (l.indications || ['straight']).find(i => i !== 'none') || 'straight'; return `<span class="${l.valid ? 'v' : ''}">${arrow(ind)}</span>`; }).join('');
}
function navUpdate() {
  const N = S.nav, p = here(); if (!N || !p) return;
  const Rt = N.R, sn = snap(Rt, p, N.idx);
  N.idx = sn.i;
  const remaining = Math.max(0, Rt.total - sn.along);
  if (sn.d > Math.max(40, (S.pos.acc || 20) * 1.5)) { if (++N.off >= 3) reroute(); } else N.off = 0;
  if (remaining < 25 || (sn.i >= Rt.c.length - 2 && sn.d < 40 && remaining < 60)) return arrive();
  let cur = 0; while (cur + 1 < Rt.start.length && Rt.start[cur + 1] <= sn.along + 3) cur++;
  const next = Math.min(cur + 1, Rt.steps.length - 1), st = Rt.steps[next], dNext = Math.max(0, Rt.start[next] - sn.along);
  $('navIcon').innerHTML = manIcon(st); $('navDist').textContent = fmtDist(dNext); $('navText').textContent = instr(st);
  const after = Rt.steps[next + 1];
  $('navThen').textContent = after && Rt.start[next + 1] - Rt.start[next] < 300 ? `${INS[S.lang].then}: ${instr(after)}` : '';
  const lh = dNext < 800 ? lanesHtml(st) : ''; $('lanes').innerHTML = lh; $('lanes').hidden = !lh;
  const v = S.pos.speed || 0, far = v > 22 ? 1500 : v > 12 ? 600 : 250, mid = v > 12 ? 250 : 90, near = v > 12 ? 70 : 25;
  const said = N.said[next] || (N.said[next] = {});
  if (dNext <= near && !said.n) { said.n = said.m = said.f = 1; speak(instr(st)); }
  else if (dNext <= mid && dNext > near * 1.5 && !said.m) { said.m = said.f = 1; speak(INS[S.lang].inDist(sayDist(dNext), instr(st))); }
  else if (dNext <= far && dNext > mid * 1.6 && !said.f && Rt.start[next] - Rt.start[cur] > far) { said.f = 1; speak(INS[S.lang].inDist(sayDist(dNext), instr(st))); }
  const remS = N.route.duration * (remaining / Rt.total);
  N.eta = Date.now() + remS * 1000;
  $('navEta').textContent = fmtTime(N.eta);
  $('navRem').textContent = `${fmtDur(remS)} · ${fmtDist(remaining)}`;
  const kmh = Math.round(v * 3.6), sp = $('speed'), over = N.lastLimit != null && kmh > N.lastLimit + 3;
  sp.querySelector('b').textContent = kmh; sp.classList.toggle('over', over);
  if (over && S.speedBeep && Date.now() - N.lastBeep > 15000) { N.lastBeep = Date.now(); beep(); }
  if (N.mode === 'car') speedLimit();
  reportAlerts(sn.along);
  if (!N.free) {
    const brg = S.pos.heading ?? bearing(Rt.c[sn.i], Rt.c[Math.min(sn.i + 1, Rt.c.length - 1)]);
    map.easeTo({ center: p, bearing: brg, pitch: 55, zoom: v > 25 ? 15.5 : v > 12 ? 16.3 : 17.2, duration: 900, padding: { top: 170, bottom: 170 } });
    meMk.setRotation(brg);
  } else if (S.pos.heading != null) meMk.setRotation(S.pos.heading);
}
async function reroute() {
  const N = S.nav; if (!N || N.sim || Date.now() - N.lastReroute < 12000) return;
  N.lastReroute = Date.now(); N.off = 0;
  if (!S.online) return toast(t('offRoute'));
  toast(t('rerouting')); speak(t('rerouting'));
  try {
    const rs = await getRoutes(N.mode, here(), [N.to.lon, N.to.lat]);
    if (!S.nav || !rs[0]) return;
    Object.assign(N, { R: prepRoute(rs[0]), route: rs[0], idx: 0, said: {} });
    S.routes = rs; S.sel = 0; redrawRoutes();
    store.set('last', { to: N.to, mode: N.mode, route: rs[0] });
  } catch { toast(t('routeErr')); }
}
function arrive() { speak(t('arrived')); toast('🏁 ' + t('arrived'), 4000); stopNav(); }

/* speed limit from OpenStreetMap */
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
    const v = (j.elements || []).map(e => parseLimit(e.tags.maxspeed)).find(x => x);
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
function simulate() {
  const N = S.nav, Rt = N.R; let along = 0;
  const speed = N.mode === 'car' ? 13.5 : N.mode === 'bike' ? 5 : 1.4;
  N.simT = setInterval(() => {
    along = Math.min(Rt.total, along + speed * 3);
    let i = 0; while (i < Rt.cum.length - 2 && Rt.cum[i + 1] < along) i++;
    const A = Rt.c[i], B = Rt.c[i + 1] || A, seg = (Rt.cum[i + 1] - Rt.cum[i]) || 1, u = (along - Rt.cum[i]) / seg;
    const pt = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u];
    onPos({ sim: true, timestamp: Date.now(), coords: { latitude: pt[1], longitude: pt[0], accuracy: 5, speed, heading: bearing(A, B) } });
  }, 1000);
}

/* ================= voice & sound ================= */
let voicesCache = [], actx = null;
function loadVoices() { try { voicesCache = speechSynthesis.getVoices(); } catch {} }
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function unlockAudio() {
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch {}
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch {}
}
function speak(text) {
  if (!S.voice || !('speechSynthesis' in window) || !text) return;
  try {
    const u = new SpeechSynthesisUtterance(text), lang = VOICE_LANG[S.lang];
    u.lang = lang; const v = voicesCache.find(x => x.lang?.replace('_', '-') === lang) || voicesCache.find(x => x.lang?.startsWith(S.lang));
    if (v) u.voice = v;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch {}
}
function beep() {
  try {
    if (!actx) return; const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = 880;
    g.gain.setValueAtTime(0.0001, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.4, actx.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + 0.5);
    o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.55);
  } catch {}
  toast(t('tooFast'), 1500);
}
function voiceBtn() { $('navVoice').innerHTML = ico(S.voice ? 'vol' : 'mute'); }

/* ================= reports ================= */
const REP_TYPES = ['police', 'accident', 'jam', 'hazard', 'works', 'closed'];
function reportSheet(existing) {
  if (S.nav) sheet.classList.add('navshow');
  if (existing) {
    openSheet(`<div class="hero"><span class="big" style="--c:${REP[existing.type]}">${ico(existing.type)}</span><span><h2 style="margin:0">${t(existing.type)}</h2><span class="sub">${fmtTime(existing.t)}${S.pos ? ' · ' + fmtDist(hav(here(), [existing.lon, existing.lat])) : ''}</span></span></div>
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
  closeSheet();
}
function reportAlerts(along) {
  const N = S.nav;
  for (const r of S.reports) {
    if (N.alerted.has(r.id) || hav(here(), [r.lon, r.lat]) > 600) continue;
    const s = snap(N.R, [r.lon, r.lat], N.idx);
    if (s.d < 40 && s.along > along && s.along - along < 500) { N.alerted.add(r.id); speak(`${t(r.type)}, ${sayDist(s.along - along)} ${t('ahead')}`); toast(`${t(r.type)} · ${fmtDist(s.along - along)}`); }
  }
}

/* ================= offline maps ================= */
const lon2x = (lon, z) => Math.floor((lon + 180) / 360 * 2 ** z);
const lat2y = (lat, z) => { const r = rad(Math.max(-85.05, Math.min(85.05, lat))); return Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** z); };
async function offlineSheet() {
  let used = '';
  try { const e = await navigator.storage.estimate(); used = `${(e.usage / 1048576).toFixed(0)} MB`; } catch {}
  const last = store.get('last', null);
  openSheet(`<div class="hero"><span class="big">${ico('dl')}</span><span><h2 style="margin:0">${t('offlineMaps')}</h2></span></div><p class="sub">${t('offlineInfo')}</p>
    <button class="btn pri full" data-act="download" id="dlBtn">${ico('dl')}${t('downloadArea')}</button>
    <div id="dlProg" hidden><div class="bar2"><i id="dlBar"></i></div><p class="sub" id="dlTxt"></p></div>
    ${last?.route ? `<div class="btns"><button class="btn full" data-act="resume">${ico('play')}${t('resume')}: ${esc(last.to?.name || '')}</button></div>` : ''}
    <h3>${t('areas')}</h3>
    ${S.areas.length ? S.areas.map(a => `<div class="row" style="padding-inline:0"><span class="ic">${ico('pin')}</span><span class="grow"><b>${esc(a.name)}</b><small>${a.n} ${t('tiles')} · ${new Date(a.t).toLocaleDateString()}</small></span></div>`).join('') : `<p class="note">—</p>`}
    <div class="set"><span>${t('storage')}</span><b>${esc(used)}</b></div>
    <div class="btns"><button class="btn" data-act="clearOffline">${ico('trash')}${t('clear')}</button></div>`, 'offline');
  try { navigator.storage?.persist?.(); } catch {}
}
async function downloadArea() {
  if (!S.online) return toast(t('offline'));
  if (!('caches' in window)) return toast('Cache API unavailable');
  if (map.getZoom() < 8) return toast(t('zoomIn'), 3500);
  const b = map.getBounds(), z0 = Math.max(0, Math.floor(map.getZoom()) - 3), style = map.getStyle(), urls = new Set();
  if (S.styleKey === 'joy') urls.add(LIBERTY);
  const tileSets = [];
  for (const id of Object.keys(style.sources)) {
    const src = map.getSource(id); if (!src || !(src.type === 'vector' || src.type === 'raster')) continue;
    if (style.sources[id].url) urls.add(style.sources[id].url);
    const tiles = src.tiles || style.sources[id].tiles; if (!tiles?.length) continue;
    tileSets.push({ tpl: tiles[0], min: src.minzoom || 0, max: Math.min(src.maxzoom ?? 14, src.type === 'raster' ? Math.floor(map.getZoom()) + 4 : 14) });
  }
  if (style.sprite) (Array.isArray(style.sprite) ? style.sprite.map(s => s.url) : [style.sprite]).forEach(s => ['.json', '.png', '@2x.json', '@2x.png'].forEach(x => urls.add(s + x)));
  if (style.glyphs) {
    const stacks = new Set();
    style.layers.forEach(l => { const f = l.layout?.['text-font']; if (Array.isArray(f) && f.every(x => typeof x === 'string')) stacks.add(f.join(',')); });
    stacks.forEach(fs => ['0-255', '256-511', '8192-8447'].forEach(r => urls.add(style.glyphs.replace('{fontstack}', fs).replace('{range}', r))));
  }
  const count = zmax => tileSets.reduce((n, ts) => { for (let z = Math.max(z0, ts.min); z <= Math.min(zmax, ts.max); z++) n += (lon2x(b.getEast(), z) - lon2x(b.getWest(), z) + 1) * (lat2y(b.getSouth(), z) - lat2y(b.getNorth(), z) + 1); return n; }, 0);
  let zCap = 18; while (zCap > z0 && count(zCap) > 15000) zCap--;
  if (zCap < Math.min(14, Math.floor(map.getZoom()) + 2)) toast(t('areaBig'), 3500);
  for (const ts of tileSets) for (let z = Math.max(z0, ts.min); z <= Math.min(zCap, ts.max); z++)
    for (let x = lon2x(b.getWest(), z); x <= lon2x(b.getEast(), z); x++) for (let y = lat2y(b.getNorth(), z); y <= lat2y(b.getSouth(), z); y++)
      urls.add(ts.tpl.replace('{z}', z).replace('{x}', x).replace('{y}', y));
  const list = [...urls], cache = await caches.open(TILE_CACHE);
  $('dlProg').hidden = false; $('dlBtn').disabled = true;
  let done = 0, fail = 0, i = 0;
  const upd = () => { const bar = $('dlBar'); if (!bar) return; bar.style.width = (done / list.length * 100).toFixed(1) + '%'; $('dlTxt').textContent = `${t('downloading')} ${done} / ${list.length}${fail ? ` · ✕${fail}` : ''}`; };
  const worker = async () => {
    while (i < list.length) {
      const u = list[i++];
      try { if (!(await cache.match(u))) { const r = await fetch(u, { mode: 'cors' }); if (r.ok) await cache.put(u, r); else if (r.status !== 404 && r.status !== 204) fail++; } } catch { fail++; }
      done++; if (done % 20 === 0 || done === list.length) upd();
    }
  };
  upd(); await Promise.all(Array.from({ length: 8 }, worker));
  let name = `${b.getCenter().lat.toFixed(3)}, ${b.getCenter().lng.toFixed(3)}`;
  try { const r = await reverse(b.getCenter().lat, b.getCenter().lng); if (r) name = r.addr || r.name; } catch {}
  S.areas.unshift({ name: `${name} · ${t(STY[S.styleKey].k)}`, n: list.length, t: Date.now() }); store.set('areas', S.areas);
  toast(`${t('done')} ✓`, 3000);
  if (sheetView === 'offline') offlineSheet();
}
async function clearOffline() { try { await caches.delete(TILE_CACHE); } catch {} S.areas = []; store.set('areas', []); toast(t('done')); offlineSheet(); }

/* ================= other sheets ================= */
function layersSheet() {
  openSheet(`<h2>${t('layers')}</h2><div class="grid3">${Object.keys(STY).map(k => `<button class="layer ${k === S.styleKey ? 'on' : ''}" data-act="style" data-k="${k}"><i style="--c:${STY[k].c}"></i>${t(STY[k].k)}</button>`).join('')}</div>
    <h3>${t('theme')}</h3><div class="seg">${[['auto', 'tAuto'], ['day', 'tDay'], ['night', 'tNight']].map(([k, l]) => `<button class="${S.themeMode === k ? 'on' : ''}" data-act="themeMode" data-k="${k}">${t(l)}</button>`).join('')}</div>
    <div class="btns"><button class="btn full" data-act="offline">${ico('dl')}${t('offlineMaps')}</button></div>
    <p class="sub">${t('about')}</p>`, 'layers');
}
function menuSheet() {
  const home = S.saved.find(s => s.kind === 'home'), work = S.saved.find(s => s.kind === 'work'), favs = S.saved.filter(s => !s.kind);
  const row = (p, icon, i, label) => p ? `<div class="row" style="padding-inline:0"><span class="ic">${ico(icon)}</span><button class="grow" style="border:0;background:none;text-align:start;padding:0" data-act="goSaved" data-i="${i}"><b>${esc(label || p.name)}</b><small>${esc(label ? p.name : p.addr || '')}</small></button><button class="ib" data-act="delSaved" data-i="${i}" aria-label="${t('unsave')}">${ico('trash')}</button></div>`
    : `<div class="row" style="padding-inline:0"><span class="ic">${ico(icon)}</span><span class="grow"><b>${esc(label)}</b><small>${t('notSet')}</small></span></div>`;
  openSheet(`<div class="hero"><span class="big" style="padding:0;overflow:hidden"><img src="icons/icon.svg" alt="" width="52" height="52"></span><span><h2 style="margin:0">Joy Map</h2><span class="sub">${t('settings')}</span></span></div>
    <div class="grid3 cats svc">${[['stays', '🏠', '#ff5d73'], ['bikes', '🚲', '#0fbf86'], ['explore', '🍽️', '#ff8a1f'], ['weather', '🌤️', '#1ab2ff'], ['tickets', '🎫', '#7c4dff'], ['sos', '🆘', '#e0243a']]
      .map(([k, e, c]) => `<button class="cat" data-act="${k}" style="--c:${c}"><i>${e}</i>${t(k)}</button>`).join('')}</div>
    <div class="set"><label for="lang">${t('language')}</label><select id="lang"><option value="bn">বাংলা</option><option value="fr">Français</option><option value="en">English</option></select></div>
    <div class="set"><label for="sVoice">${t('voice')}</label><input type="checkbox" class="sw" id="sVoice" ${S.voice ? 'checked' : ''}></div>
    <div class="set"><label for="sBeep">${t('speedAlert')}</label><input type="checkbox" class="sw" id="sBeep" ${S.speedBeep ? 'checked' : ''}></div>
    <div class="set"><label for="sToll">${t('avoidTolls')}</label><input type="checkbox" class="sw" id="sToll" ${S.avoidTolls ? 'checked' : ''}></div>
    <div class="set"><label for="sMw">${t('avoidMotorways')}</label><input type="checkbox" class="sw" id="sMw" ${S.avoidMotorways ? 'checked' : ''}></div>
    <div class="set"><label for="sWc">♿ ${t('wheelchair')}</label><input type="checkbox" class="sw" id="sWc" ${S.wheelchair ? 'checked' : ''}></div>
    <h3>${t('saved')}</h3>
    ${row(home, 'home', S.saved.indexOf(home), t('home'))}${row(work, 'work', S.saved.indexOf(work), t('work'))}
    ${favs.map(p => row(p, 'star', S.saved.indexOf(p))).join('')}
    <div class="btns"><button class="btn" data-act="offline">${ico('dl')}${t('offlineMaps')}</button><button class="btn" data-act="layers">${ico('map')}${t('layers')}</button></div>
    <p class="sub">${t('about')}</p>`, 'menu', true);
  const lang = $('lang'); lang.value = S.lang;
  lang.addEventListener('change', () => { S.lang = lang.value; store.set('lang', S.lang); applyLang(); menuSheet(); });
  const sw = (id, key) => $(id).addEventListener('change', e => { S[key] = e.target.checked; store.set(key, S[key]); });
  sw('sVoice', 'voice'); sw('sBeep', 'speedBeep'); sw('sToll', 'avoidTolls'); sw('sMw', 'avoidMotorways'); sw('sWc', 'wheelchair');
}
function applyLang() { root.lang = S.lang; $('whereTxt').textContent = t('where'); renderChips(); renderTabs(); setNet(); }
function savePlace(p, kind) {
  if (kind) S.saved = S.saved.filter(s => s.kind !== kind);
  const i = S.saved.findIndex(s => s.lat === p.lat && s.lon === p.lon && (s.kind || '') === (kind || ''));
  if (i >= 0 && !kind) S.saved.splice(i, 1); else S.saved.push({ name: p.name, addr: p.addr, lat: p.lat, lon: p.lon, ...(kind ? { kind } : {}) });
  store.set('saved', S.saved); renderChips();
}
async function share(text, url, title) {
  try { if (navigator.share) { await navigator.share({ title, text, url }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(`${text}${url ? '\n' + url : ''}`); toast(t('copied')); } catch { toast(url || text, 6000); }
}
const placeUrl = p => `${location.origin}${location.pathname}#pin=${p.lat.toFixed(6)},${p.lon.toFixed(6)}`;

/* ================= actions ================= */
const ACT = {
  tab: el => setTab(el.dataset.t),
  openSearch: () => openSearch('main'),
  closeSearch: () => closeSearch(),
  clearSearch: () => { q.value = ''; $('qClear').hidden = true; showQuick(); q.focus(); },
  pick: el => { const p = shown[+el.dataset.i]; if (p) pick(p); },
  closeSheet: () => closeSheet(),
  toggleSheet: () => document.body.classList.toggle('sheetfull', sheet.classList.toggle('full')),
  layers: () => layersSheet(),
  style: el => { S.styleKey = el.dataset.k; store.set('style', S.styleKey); applyStyle(); layersSheet(); },
  themeMode: el => { S.themeMode = el.dataset.k; store.set('themeMode', S.themeMode); updateTheme(true); layersSheet(); },
  north: () => map.easeTo({ bearing: 0, pitch: 0 }),
  offline: () => offlineSheet(),
  download: () => downloadArea(),
  clearOffline: () => clearOffline(),
  resume: () => { const l = store.get('last', null); if (!l?.route) return; S.to = l.to; S.mode = l.mode; S.from = null; S.routes = [l.route]; S.sel = 0; pinMk.setLngLat([l.to.lon, l.to.lat]).addTo(map); redrawRoutes(); startNav(false); },
  report: () => reportSheet(),
  addReport: el => addReport(el.dataset.k),
  delReport: el => { S.reports = S.reports.filter(r => r.id !== el.dataset.id); store.set('reports', S.reports); drawReports(); closeSheet(); },
  locate: () => {
    if (!compassOn) { compassOn = true; startCompass(); }
    if (S.follow === 1 && S.pos) { S.follow = 2; locBtnState(); return; }
    if (S.follow === 2) { S.follow = 1; map.easeTo({ bearing: 0 }); locBtnState(); return; }
    startGPS(true); if (sheetView === 'transit') setTimeout(transitHub, 2500);
  },
  chipHome: () => { const p = S.saved.find(s => s.kind === 'home'); p ? openDirections(p) : (toast(t('home') + ': ' + t('notSet')), openSearch('main')); },
  chipWork: () => { const p = S.saved.find(s => s.kind === 'work'); p ? openDirections(p) : (toast(t('work') + ': ' + t('notSet')), openSearch('main')); },
  fuel: () => fuelSheet(),
  tickets: () => ticketsSheet(),
  fuelType: el => { S.fuelType = el.dataset.k; store.set('fuelType', S.fuelType); fuelSheet(); },
  fuelGo: el => { const r = fuelRows[+el.dataset.i]; if (r) fuelPlace(r, fuelLabel); },
  parking: () => parkingSheet(),
  stays: () => staysSheet(),
  staysHere: () => S.place && staysSheet([S.place.lon, S.place.lat]),
  bikes: () => bikesSheet(),
  bikesHere: () => S.place && bikesSheet([S.place.lon, S.place.lat]),
  bikeGo: el => { const r = bikeRows[+el.dataset.i]; if (r) bikePlace(r); },
  explore: () => exploreSheet(),
  cat: el => catSheet(el.dataset.k),
  poiGo: el => { const r = exploreRows[+el.dataset.i]; if (r) poiPlace(r, exploreKey); },
  weather: () => weatherSheet(),
  wxBox: () => weatherSheet(wxAt || undefined),
  wxHere: () => S.place && weatherSheet([S.place.lon, S.place.lat]),
  sos: () => sosSheet(),
  sosShare: () => { const m = here(); if (!m) { startGPS(false); return toast(t('locating')); } share(`🆘 ${t('myPos')}: ${m[1].toFixed(5)}, ${m[0].toFixed(5)}`, `https://www.openstreetmap.org/?mlat=${m[1].toFixed(5)}&mlon=${m[0].toFixed(5)}#map=18/${m[1].toFixed(5)}/${m[0].toFixed(5)}`, 'Joy Map SOS'); },
  parkHere: () => S.place && parkingSheet([S.place.lon, S.place.lat]),
  parkGo: el => { const r = parkRows[+el.dataset.i]; if (r) parkPlace(r); },
  dirTo: () => S.place && openDirections(S.place),
  fromHere: () => { const p = S.place; if (!p) return; clearRoute(); resetWhen(); S.from = p; openSearch('to'); renderDirections(); },
  tapStart: () => { S.pickFrom = true; toast(t('tapHint'), 5000); },
  useGps: () => { toast(t('locating')); startGPS(false); },
  retryRoute: () => computeRoute(),
  savePlace: () => { savePlace(S.place); showPlace(S.place, false); },
  setHome: () => { savePlace(S.place, 'home'); toast(t('home') + ' ✓'); },
  setWork: () => { savePlace(S.place, 'work'); toast(t('work') + ' ✓'); },
  sharePlace: () => share(`${S.place.name}${S.place.addr ? ', ' + S.place.addr : ''}`, placeUrl(S.place), S.place.name),
  goSaved: el => { const p = S.saved[+el.dataset.i]; if (p) showPlace(p, true); },
  delSaved: el => { S.saved.splice(+el.dataset.i, 1); store.set('saved', S.saved); renderChips(); menuSheet(); },
  editFrom: () => openSearch('from'),
  editTo: () => openSearch('to'),
  swap: () => {
    const m = here(), from = S.from || (m && { name: t('myLoc'), addr: '', lat: m[1], lon: m[0], me: true });
    if (!from || !S.to) return; S.tzA = S.tzB = '';
    const to = S.to; S.to = from.me ? { name: t('myLoc'), addr: '', lat: from.lat, lon: from.lon } : from; S.from = to;
    renderDirections(); computeRoute();
  },
  mode: el => { dirMsg = ''; S.mode = el.dataset.m; S.routes = []; S.transit = []; S.tSel = -1; redrawRoutes(); drawTransit(); renderDirections(); computeRoute(); },
  when: el => { if (el.dataset.k !== S.when) setWhen(el.dataset.k); },
  selRoute: el => selRoute(+el.dataset.i),
  selTransit: el => { S.tSel = +el.dataset.i; drawTransit(); renderDirections(); fitTo(S.transit[S.tSel].coords); },
  startNav: () => startNav(!!S.from),
  previewNav: () => startNav(true),
  showSteps: () => stepsSheet(),
  backDir: () => renderDirections(),
  navStop: () => stopNav(),
  navVoice: () => { S.voice = !S.voice; store.set('voice', S.voice); voiceBtn(); },
  navShare: () => { const N = S.nav; if (N) share(`${t('etaShare')} ${fmtTime(N.eta || Date.now())} — ${N.to?.name || ''} (Joy Map)`, N.to ? placeUrl(N.to) : '', 'Joy Map'); },
  navOverview: () => { if (!S.nav) return; S.nav.free = true; $('recenter').hidden = false; map.setPadding({ top: 0, bottom: 0, left: 0, right: 0 }); fitTo(S.nav.R.c); },
  recenter: () => { if (S.nav) { S.nav.free = false; $('recenter').hidden = true; navUpdate(); } },
  stopSearch: () => openSearch('stop'),
  planTransit: () => { resetWhen(); S.mode = 'transit'; S.from = null; openSearch('to'); renderDirections(); },
  board: el => openBoard({ id: el.dataset.id, name: el.dataset.name, lat: +el.dataset.lat, lon: +el.dataset.lon }),
  boardGo: () => boardStop && openDirections({ name: boardStop.name, addr: '', lat: boardStop.lat, lon: boardStop.lon }, S.pos && hav(here(), [boardStop.lon, boardStop.lat]) < 2500 ? 'walk' : 'transit'),
  boardRefresh: () => boardStop && openBoard(boardStop),
  modeFilter: el => { S.modeFilter = el.dataset.k; openBoard(boardStop); },
  favStop: () => {
    const s = boardStop; if (!s) return;
    const i = S.favStops.findIndex(f => f.id === s.id || f.name === s.name);
    if (i >= 0) S.favStops.splice(i, 1); else { S.favStops.push({ id: s.id, name: s.name, lat: s.lat, lon: s.lon }); toast(t('favAdded')); }
    store.set('favStops', S.favStops); openBoard(s);
  },
  toggleAlert: el => { const p = el.querySelector('p'); if (p && p.textContent) p.hidden = !p.hidden; }
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = ACT[el.dataset.act]; if (fn) { e.preventDefault(); fn(el); }
});

/* ================= start ================= */
applyLang(); setNet(); drawReports(); voiceBtn(); syncH();
{ const w = store.get("wx", null); if (w) renderWx(w); } updateWx(1500);
{
  const m = location.hash.match(/pin=(-?[\d.]+),(-?[\d.]+)/);
  if (m) map.once('load', () => showPlace({ name: t('pinned'), addr: '', lat: +m[1], lon: +m[2] }, true));
}
try { navigator.permissions?.query({ name: 'geolocation' }).then(s => { if (s.state === 'granted') startGPS(!location.hash); }).catch(() => {}); } catch {}
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(e => console.warn('SW', e));
window.__bs = { S, map, ACT };
}
