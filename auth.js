// Admin login and safe file serving, shared by index.js and server.js.
// The password comes from ADMIN_PASSWORD (hosting settings) or data/admin.json (npm run set-password).
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const FILE = path.join(ROOT, 'data', 'admin.json');
const HOURS = 12;
const WINDOW = 15 * 60 * 1000;
const COOKIE = 'tops_admin';

const hash = (password, salt) => crypto.scryptSync(password, salt, 64).toString('hex');
const same = (a, b) => { const x = crypto.createHash('sha256').update(String(a)).digest(), y = crypto.createHash('sha256').update(String(b)).digest(); return crypto.timingSafeEqual(x, y); };

let envAccount;
function account() {
	if (process.env.ADMIN_PASSWORD) {
		// Fixed salt so that sessions survive a restart; the hash is never stored.
		envAccount = envAccount || { username: process.env.ADMIN_USERNAME || 'topssystems', salt: 'tops-env', hash: hash(process.env.ADMIN_PASSWORD, 'tops-env') };
		return envAccount;
	}
	try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return null; }
}
function setPassword(username, password) {
	const salt = crypto.randomBytes(16).toString('hex');
	fs.mkdirSync(path.dirname(FILE), { recursive: true });
	fs.writeFileSync(FILE, JSON.stringify({ username, salt, hash: hash(password, salt) }, null, 2));
}

// The session is a signed expiry time. Changing the password ends every session.
const sign = (acc, until) => crypto.createHmac('sha256', 'session:' + acc.hash).update(String(until)).digest('hex');
function isAdmin(req) {
	const acc = account();
	const m = new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d+)\\.([0-9a-f]{64})(?:;|$)`).exec(req.headers.cookie || '');
	return Boolean(acc && m && Number(m[1]) > Date.now() && same(m[2], sign(acc, m[1])));
}
// Refuses changes sent from other websites.
function sameSite(req) {
	if (!req.headers.origin) return true;
	try { return new URL(req.headers.origin).host === (req.headers['x-forwarded-host'] || req.headers.host); } catch { return false; }
}
const cookie = (req, value, seconds) => `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${seconds}${/https/.test(req.headers['x-forwarded-proto'] || '') || req.socket.encrypted ? '; Secure' : ''}`;

// 10 wrong tries per visitor, 100 in total, every 15 minutes.
let fails = [];
function login(req, body) {
	const acc = account();
	if (!acc) return { status: 503, error: 'No admin password has been set on the server yet.' };
	const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',').pop().trim();
	fails = fails.filter(f => f.at > Date.now() - WINDOW);
	if (fails.length >= 100 || fails.filter(f => f.ip === ip).length >= 10) return { status: 429, error: 'Too many tries. Wait 15 minutes and try again.' };
	const { username, password } = body || {};
	const good = typeof password === 'string' && password.length <= 200 && same(hash(password, acc.salt), acc.hash);
	if (!good || !same(String(username).trim().toLowerCase(), acc.username.toLowerCase())) { fails.push({ ip, at: Date.now() }); return { status: 401, error: 'Wrong username or password.' }; }
	fails = fails.filter(f => f.ip !== ip);
	const until = Date.now() + HOURS * 3600 * 1000;
	return { status: 200, cookie: cookie(req, `${until}.${sign(acc, until)}`, HOURS * 3600) };
}
const logoutCookie = req => cookie(req, '', 0);

// Only the pages and /static are public. Everything else in the folder is private.
function publicFile(pathname) {
	let p;
	try { p = decodeURIComponent(pathname); } catch { return null; }
	if (p === '/') p = '/index.html';
	// Search engines look for these at the top of the site
	if (['/robots.txt', '/sitemap.xml', '/favicon.ico'].includes(p)) p = '/static' + p;
	if (p.includes('\0')) return null;
	const file = path.join(ROOT, p);
	const rel = path.relative(ROOT, file).split(path.sep);
	if (rel.some(part => part.startsWith('.'))) return null;
	return (rel.length === 1 && /^[\w-]+\.html$/.test(rel[0])) || (rel.length > 1 && rel[0] === 'static') ? file : null;
}
const IMAGE = /^\.(jpe?g|png|webp|gif)$/i;

module.exports = { isAdmin, sameSite, login, logoutCookie, publicFile, setPassword, account, IMAGE };
