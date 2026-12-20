/* Juegos que muestra la tienda.
 * - Con catálogo (catalogId): packs y precios reales de assets/catalog.json; la compra va a /api/create-order.
 * - Sin catálogo (quote): no tienen precio en el sistema; se cotizan por WhatsApp (no se crea orden en el servidor).
 * Este archivo solo tiene datos de presentación: nombre, logo, banner y los campos de ID que pide cada juego.
 */
const IMG = 'assets/img/juegos/';

/* Reglas de ID iguales a las del frontend anterior (script.js · VERIFY) */
export const ID_RULES = {
  mlbb: { id: [5, 12], server: [2, 6], needServer: true, idLabel: 'USER ID', serverLabel: 'SERVER / ZONE ID', idPh: 'Ej. 123456789', serverPh: 'Ej. 2001', hint: 'ID + Server (Zone ID). Ambos numéricos, como aparecen en el perfil del juego.' },
  freefire: { id: [5, 12], server: null, idLabel: 'ID DE JUGADOR', idPh: 'Ej. 123456789', hint: 'ID numérico (Player ID).' },
  cod: { id: [5, 20], server: null, idLabel: 'PLAYER UID', idPh: 'Ej. 1234567890', hint: 'UID numérico.' },
  bloodstrike: { id: [5, 20], server: null, idLabel: 'USER ID', idPh: 'Ej. 12345678', hint: 'ID numérico (User ID).' },
  fcmobile: { id: [5, 30], server: null, idLabel: 'UID (EA/FC)', idPh: 'Tu UID', hint: 'Solo UID. Carga manual por WhatsApp.' },
  pubg: { id: [5, 20], server: null, idLabel: 'CHARACTER ID', idPh: 'Ej. 5123456789', hint: 'ID numérico de personaje.' },
  stumbleguys: { id: [3, 30], server: null, idLabel: 'ID DE JUGADOR', idPh: 'Tu ID', hint: 'ID de jugador.' },
  hok: { id: [5, 20], server: null, idLabel: 'PLAYER ID / UID', idPh: 'Ej. 987654321', hint: 'UID numérico.' },
  arenabreakout: { id: [5, 20], server: null, idLabel: 'PLAYER ID', idPh: 'Ej. 123456789', hint: 'ID numérico.' },
  deltaforce: { id: [5, 30], server: null, idLabel: 'PLAYER ID', idPh: 'Tu ID', hint: 'ID de jugador.' },
  magicchess: { id: [5, 12], server: [2, 6], needServer: true, idLabel: 'USER ID', serverLabel: 'SERVER ID', idPh: 'Ej. 12345678', serverPh: 'Ej. 1234', hint: 'ID + Server. Ambos numéricos.' },
  pubg: { id: [5, 20], server: null, idLabel: 'CHARACTER ID', idPh: 'Ej. 5123456789', hint: 'ID numérico de personaje.' },
  genshin: { id: [5, 30], server: null, numeric:false, idLabel: 'UID / UID+SERVER', idPh: 'Ej. 600000000 (America)', hint: 'UID del jugador (indicá servidor si aplica).' },
  hsr: { id: [5, 30], server: null, numeric:false, idLabel: 'UID / UID+SERVER', idPh: 'Ej. 800000000 (America)', hint: 'UID del jugador (indicá servidor si aplica).' },
  zenless: { id: [5, 30], server: null, numeric:false, idLabel: 'UID / UID+SERVER', idPh: 'Ej. 100000000 (America)', hint: 'UID del jugador (indicá servidor si aplica).' },
  wutheringwaves: { id: [5, 30], server: null, numeric:false, idLabel: 'UID / UID+SERVER', idPh: 'Ej. 500000000 (America)', hint: 'UID del jugador (indicá servidor si aplica).' },
  loveanddeepspace: { id: [5, 30], server: null, numeric:false, idLabel: 'PLAYER ID / SERVER', idPh: 'Ej. 12345678 (America)', hint: 'ID del jugador (indicá servidor si aplica).' },
  wildrift: { id: [3, 40], server: null, numeric:false, idLabel: 'RIOT ID (Nombre#TAG)', idPh: 'Ej. Jugador#LAS', hint: 'Riot ID completo (nombre#tag).' },
  valorant: { id: [3, 40], server: null, numeric:false, idLabel: 'RIOT ID (Nombre#TAG)', idPh: 'Ej. Jugador#LAS', hint: 'Riot ID completo (nombre#tag).' },
  lol: { id: [3, 40], server: null, numeric:false, idLabel: 'RIOT ID (Nombre#TAG)', idPh: 'Ej. Jugador#LAS', hint: 'Riot ID completo (nombre#tag).' },
  roblox: { id: [3, 60], server: null, numeric:false, idLabel: 'USUARIO / EMAIL', idPh: 'Tu usuario o email', hint: 'Usuario o email de Roblox.' },
  discord: { id: [5, 80], server: null, numeric:false, idLabel: 'EMAIL DE DISCORD', idPh: 'tu@email.com', hint: 'Email de la cuenta Discord.' },
  minecraft: { id: [3, 60], server: null, numeric:false, idLabel: 'GAMERTAG / EMAIL', idPh: 'Tu gamertag o email', hint: 'Gamertag o email de Minecraft.' },
  marvelrivals: { id: [5, 30], server: null, idLabel: 'UID DEL JUGADOR', idPh: 'Ej. 123456789', hint: 'UID del jugador.' },
};

export const GAMES = [
  { id: 'mlbb', catalogId: 'mlbb', name: 'Mobile Legends', sub: 'Mobile · Bang Bang', badge: 'Mobile', icon: '💎', logo: IMG + 'mlbb.webp', sla: 'Entrega instantánea' },
  { id: 'freefire', catalogId: 'freefire', name: 'Free Fire', sub: 'Mobile · Diamantes', badge: 'Mobile', icon: '🔥', logo: IMG + 'freefire.webp', banner: 'assets/img/banners/freefire.webp', sla: 'Entrega en minutos' },
  { id: 'codm', catalogId: 'cod', name: 'COD Mobile', sub: 'Mobile · CP Oficial', badge: 'Mobile', icon: '🎖️', logo: IMG + 'codm.webp', sla: 'Entrega en minutos' },
  { id: 'bloodstrike', catalogId: 'bloodstrike', name: 'Blood Strike', sub: 'Mobile · Oro', badge: 'Mobile', icon: '🎯', logo: '', sla: 'Entrega en minutos' },
  { id: 'fcmobile', catalogId: 'fcmobile', name: 'FC Mobile', sub: 'Mobile · FC Points', badge: 'Mobile', icon: '⚽', logo: '', sla: 'Carga manual por WhatsApp', field: ['UID DEL JUGADOR', 'Ej. 123456789'] },
  { id: 'pubg', catalogId: 'pubg', name: 'PUBG Mobile', sub: 'Mobile · UC Oficial', badge: 'Mobile', icon: '🪖', logo: IMG + 'pubg.webp', banner: 'assets/img/banners/pubg.webp', sla: 'Entrega en minutos', field: ['CHARACTER ID', 'Ej. 5123456789'] },
  { id: 'hok', catalogId: 'hok', name: 'Honor of Kings', sub: 'Mobile · Tokens', badge: 'Mobile', icon: '⚔️', logo: IMG + 'hok.webp', banner: 'assets/img/banners/hok.webp', sla: 'Entrega en minutos', field: ['PLAYER ID / UID', 'Ej. 987654321'] },
  { id: 'genshin', catalogId: 'genshin', name: 'Genshin Impact', sub: 'Mobile / PC · Cristales', badge: 'Mobile', icon: '🌟', logo: IMG + 'genshin.webp', sla: 'Entrega en minutos', field: ['UID Y SERVIDOR', 'Ej. 600000000 · America'] },
  { id: 'hsr', catalogId: 'hsr', name: 'Honkai: Star Rail', sub: 'Mobile / PC · Esquirlas', badge: 'Mobile', icon: '🚂', logo: '', sla: 'Entrega en minutos', field: ['UID Y SERVIDOR', 'Ej. 800000000 · America'] },
  { id: 'zenless', catalogId: 'zenless', name: 'Zenless Zone Zero', sub: 'Mobile / PC · Monochromes', badge: 'Mobile', icon: '📺', logo: '', sla: 'Entrega en minutos', field: ['UID Y SERVIDOR', 'Ej. 100000000 · America'] },
  { id: 'wutheringwaves', catalogId: 'wutheringwaves', name: 'Wuthering Waves', sub: 'Mobile / PC · Lunitas', badge: 'Mobile', icon: '🌊', logo: '', sla: 'Entrega en minutos', field: ['UID Y SERVIDOR', 'Ej. 500000000 · America'] },
  { id: 'wildrift', catalogId: 'wildrift', name: 'Wild Rift', sub: 'Mobile · Wild Cores', badge: 'Mobile', icon: '✨', logo: IMG + 'wildrift.webp', sla: 'Entrega en minutos', field: ['RIOT ID (Nombre#TAG)', 'Ej. Jugador#LAS'] },
  { id: 'magicchess', catalogId: 'magicchess', name: 'Magic Chess Go Go', sub: 'Mobile · Diamantes', badge: 'Mobile', icon: '♟️', logo: IMG + 'magicchess.webp', sla: 'Entrega en minutos', field: ['USER ID Y SERVER ID', 'Ej. 12345678 (1234)'] },
  { id: 'arenabreakout', catalogId: 'arenabreakout', name: 'Arena Breakout', sub: 'Mobile · Bonds', badge: 'Mobile', icon: '🎒', logo: '', sla: 'Entrega en minutos', field: ['PLAYER ID', 'Ej. 123456789'] },
  { id: 'deltaforce', catalogId: 'deltaforce', name: 'Delta Force', sub: 'Mobile / PC · Delta Coins', badge: 'Mobile', icon: '🪖', logo: '', sla: 'Entrega en minutos', field: ['PLAYER ID', 'Ej. 123456789'] },
  { id: 'stumbleguys', catalogId: 'stumbleguys', name: 'Stumble Guys', sub: 'Mobile · Gemas', badge: 'Mobile', icon: '🏃', logo: IMG + 'stumble.webp', sla: 'Entrega en minutos', field: ['ID DE JUGADOR', 'Tu ID'] },
  { id: 'loveanddeepspace', catalogId: 'loveanddeepspace', name: 'Love and Deepspace', sub: 'Mobile · Crystals', badge: 'Mobile', icon: '💫', logo: '', sla: 'Entrega en minutos', field: ['PLAYER ID Y SERVIDOR', 'Ej. 12345678 · América'] },
  { id: 'marvelrivals', catalogId: 'marvelrivals', name: 'Marvel Rivals', sub: 'PC · Lattice', badge: 'PC', icon: '🦸', logo: '', sla: 'Entrega en minutos', field: ['UID DEL JUGADOR', 'Ej. 123456789'] },
  { id: 'valorant', catalogId: 'valorant', name: 'Valorant', sub: 'PC · Riot VP', badge: 'PC', icon: '🎯', logo: IMG + 'valorant.webp', sla: 'Entrega en minutos', field: ['RIOT ID (Nombre#TAG)', 'Ej. Jugador#LAS'] },
  { id: 'lol', catalogId: 'lol', name: 'League of Legends', sub: 'PC · Riot RP', badge: 'PC', icon: '🏆', logo: IMG + 'lol.webp', sla: 'Entrega en minutos', field: ['RIOT ID (Nombre#TAG)', 'Ej. Jugador#LAS'] },
  { id: 'roblox', catalogId: 'roblox', name: 'Roblox', sub: 'PC / Mobile · Robux', badge: 'PC', icon: '🧱', logo: IMG + 'roblox.webp', sla: 'Entrega en minutos', field: ['USUARIO DE ROBLOX', 'Tu usuario'] },
  { id: 'minecraft', catalogId: 'minecraft', name: 'Minecraft', sub: 'PC / Mobile · Minecoins', badge: 'PC', icon: '⛏️', logo: '', sla: 'Entrega en minutos', field: ['GAMERTAG / EMAIL', 'Tu gamertag o email'] },
  { id: 'discord', catalogId: 'discord', name: 'Discord Nitro', sub: 'Suscripción · Nitro', badge: 'PC', icon: '💬', logo: '', sla: 'Entrega en minutos', field: ['EMAIL DE DISCORD', 'tu@email.com'] },
  { id: 'dota2', quote: true, name: 'Dota 2', sub: 'PC · Steam Wallet', badge: 'PC', icon: '🛡️', logo: IMG + 'dota2.webp', banner: 'assets/img/banners/dota2.webp', coin: 'Saldo Steam', field: ['STEAM ID / FRIEND CODE', 'Ej. 194827361'] },
  { id: 'cs2', quote: true, name: 'Counter-Strike 2', sub: 'PC · Steam Wallet', badge: 'PC', icon: '🔫', logo: IMG + 'cs2.webp', coin: 'Saldo Steam', field: ['STEAM ID64 / TRADE LINK', 'Ej. 76561198000000000'] },
  { id: 'clashroyale', quote: true, name: 'Clash Royale', sub: 'Mobile', badge: 'Mobile', icon: '👑', logo: IMG + 'clashroyale.webp', coin: 'Gemas', field: ['ETIQUETA DE JUGADOR', '#ABC123'] },
  { id: 'clashofclans', quote: true, name: 'Clash of Clans', sub: 'Mobile', badge: 'Mobile', icon: '🏰', logo: IMG + 'clashofclans.webp', coin: 'Gemas', field: ['ETIQUETA DE JUGADOR', '#ABC123'] },
  { id: 'brawlstars', quote: true, name: 'Brawl Stars', sub: 'Mobile', badge: 'Mobile', icon: '⭐', logo: IMG + 'brawlstars.webp', coin: 'Gemas', field: ['ETIQUETA DE JUGADOR', '#ABC123'] },
  { id: 'rocketleague', quote: true, name: 'Rocket League', sub: 'PC', badge: 'PC', icon: '🚗', logo: IMG + 'rocketleague.webp', coin: 'Créditos', field: ['USUARIO DE EPIC', 'Tu usuario'] },
  { id: 'fortnite', quote: true, name: 'Fortnite', sub: 'PC / Consola', badge: 'PC', icon: '🪂', logo: IMG + 'fortnite.webp', coin: 'Pavos', field: ['USUARIO DE EPIC', 'Tu usuario'] }
];

export const gameById = id => (id ? GAMES.find(g => g.id === id) || null : null);
export const gameByCatalogId = cid => (cid ? GAMES.find(g => g.catalogId === cid) || null : null);
