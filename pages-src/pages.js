// Writes every .html page of the site, so the menu and footer live in one place.
// Change something here, then run:  npm run build
const fs = require('fs');
const path = require('path');
const scene = require('./scene');
const copy = require('./copy');
const art = require('./art');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://topssystems.co.zw/';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// t('h2', 'home-title', 'Text') makes an element the admin can edit. img() does the same for photos.
const t = (tag, key, text, attrs = '') => `<${tag} data-edit="${key}"${attrs && ' ' + attrs}>${esc(text)}</${tag}>`;
const img = (key, file, alt, attrs = 'loading="lazy"') => `<img data-img="${key}" src="/static/images/web/${file}.jpg" alt="${esc(alt)}" ${attrs}>`;
// Page headlines: each word rises in, and on the home page each sentence lights up in turn. main.js does the same for a headline saved in the admin.
const headline = (key, text) => { let w = 0; const all = text.match(/[^.!?]+[.!?]*/g); return `<h1 data-edit="${key}" class="say" style="--n:${all.length}">${all.map((s, i) => `<span style="--s:${i}">${s.trim().split(/\s+/).map(x => `<b style="--w:${w++}">${esc(x)}</b>`).join(' ')}</span>`).join(' ')}</h1>`; };
const icon = n => `<i class="fas fa-${n}" aria-hidden="true"></i>`;
const tel = n => t('span', `phone${n}`, n === 1 ? '0772 675 634' : '0712 071 615');
const call = n => `<a data-link="tel:phone${n}" href="tel:${n === 1 ? '+263772675634' : '+263712071615'}">${tel(n)}</a>`;
const mail = `<a data-link="mailto:email" href="mailto:topssystems1@gmail.com">${t('span', 'email', 'topssystems1@gmail.com')}</a>`;

const services = [
  { id: 'cctv', name: 'CCTV systems', short: 'Professional camera installation and monitoring, day and night.',
    lead: 'Cameras that cover your property around the clock, with live view on your phone.',
    body: 'From high-definition cameras to advanced analytics, we install surveillance that works with the security you already have.',
    alts: ['Bullet camera on a blue wall', 'Wi-Fi camera on a plastered wall', 'Two cameras on a pole against the sky', 'Camera mounted on brick'],
    features: [['video', 'High-resolution cameras', '4K and HD cameras for crystal-clear video.'], ['moon', 'Night vision', 'Infrared cameras keep watching in low light.'], ['mobile-alt', 'Mobile access', 'Check your cameras from your smartphone.'], ['wifi', 'Remote monitoring', 'Open live feeds and recordings from anywhere.'], ['brain', 'Video analytics', 'Facial recognition, object detection and behaviour analysis.']] },
  { id: 'electric_fence', img: 'fence', name: 'Electric fences', short: 'High-security fencing that protects your whole perimeter.',
    lead: 'A perimeter that deters intruders and tells you the moment it is touched.',
    body: 'High-voltage pulses and constant monitoring keep your boundary secure 24/7, and the system links to your existing alarm.',
    alts: ['Electric fence warning sign on a post', 'Razor wire against a blue sky', 'Electric fence sign', 'Fence wire tensioners'],
    features: [['bolt', 'High-voltage protection', 'Powerful pulses that deter intruders effectively and safely.'], ['bell', 'Alarm integration', 'Instant alerts when the fence is compromised.'], ['eye', '24/7 monitoring', 'Continuous monitoring with remote status checks.'], ['shield-alt', 'Tamper detection', 'Sensors pick up attempts to cut or climb the fence.'], ['leaf', 'Low energy use', 'Energy-efficient systems with minimal environmental impact.']] },
  { id: 'gate_automation', img: 'gate', name: 'Gate automation', short: 'Sliding and swing gates that open when you want them to.',
    lead: 'Open your gate from the car, the couch or another city.',
    body: 'We automate sliding and swing gates for homes and businesses, controlled by smartphone, keypad or access card.',
    alts: ['Wooden driveway gate with climbing flowers', 'Double gate at a driveway', 'Sliding gates at two homes', 'Dark gate in front of a house with water tanks'],
    features: [['mobile-alt', 'Remote control', 'Control your gate from anywhere with your smartphone or tablet.'], ['keyboard', 'Keypad access', 'Secure number entry for authorised visitors.'], ['car', 'Vehicle detection', 'The gate opens automatically as vehicles approach.'], ['hand-paper', 'Safety features', 'Obstacle detection and emergency stop.'], ['battery-full', 'Backup power', 'A battery keeps the gate working through power cuts.']] },
  { id: 'access_control', img: 'access', name: 'Access control', short: 'Card, PIN and fingerprint entry for doors that matter.',
    lead: 'Decide exactly who gets in, where and when.',
    body: 'From biometric scanners to smart card readers, our systems let in authorised people only and fit the security you already have.',
    alts: ['Lit door keypad', 'Fingerprint and card terminal', 'Hand entering a code at a gate', 'Glowing fingerprint'],
    features: [['fingerprint', 'Biometric authentication', 'Fingerprint, facial recognition and iris scanning.'], ['credit-card', 'Smart cards', 'RFID and NFC cards for convenient, secure entry.'], ['mobile-alt', 'Mobile access', 'Manage access rights from your smartphone.'], ['clock', 'Time-based access', 'Set access times for different people and areas.'], ['shield-alt', 'Anti-tailgating', 'Sensors stop people slipping in behind someone else.']] },
  { id: 'vehicle_tracking', img: 'vehicle', name: 'Vehicle tracking', short: 'GPS tracking for one car or the whole fleet.',
    lead: 'Know where every vehicle is, right now.',
    body: 'Real-time GPS, geofencing and clear reports help you plan better routes, run your fleet efficiently and protect your vehicles.',
    alts: ['Map on a vehicle screen', 'Row of white delivery vans', 'Navigation screen on a dashboard', 'Three trucks parked in a depot'],
    features: [['map-marker-alt', 'Real-time GPS', 'Follow vehicle locations and movements with high accuracy.'], ['draw-polygon', 'Geofencing alerts', 'Get a notification when a vehicle enters or leaves an area.'], ['tachometer-alt', 'Driver behaviour', 'Track speed, braking and driving habits.'], ['mobile-alt', 'Mobile app', 'Watch your fleet from anywhere.'], ['chart-line', 'Reports', 'Detailed reports for managing routes and costs.']] },
  { id: 'video_audio_intercom', img: 'intercom', name: 'Video and audio intercoms', short: 'See and speak to visitors before you open.',
    lead: 'See who is at the gate before you let them in.',
    body: 'High-definition video and clear audio between your entrance and your phone, with remote unlocking built in.',
    alts: ['Video intercom on a brick wall', 'Close view of an intercom camera lens', 'Slim video doorbell', 'Small black doorbell on a white wall'],
    features: [['video', 'HD video', 'Identify visitors clearly before you answer.'], ['volume-up', 'Clear audio', 'Noise-cancelling microphones for two-way conversation.'], ['mobile-alt', 'Answer on your phone', 'Receive calls and control access from your smartphone.'], ['door-open', 'Remote door control', 'Unlock the door with one touch.'], ['moon', 'Night vision', 'Infrared cameras give clear video in low light.']] },
];
const starlink = { id: 'starlink', name: 'Starlink installation', lead: 'High-speed satellite internet for homes and businesses, in town or far from it.',
  body: 'We handle the complete setup: mounting the dish, configuring the system and testing it before we leave.',
  alts: ['Starlink dish on a roof', 'Starlink dish mounted on rock', 'Starlink dish with a mountain view', 'Two workers on a tiled roof'],
  features: [['satellite-dish', 'Professional dish installation', 'Secure mounting, positioned for the strongest signal.'], ['network-wired', 'Network integration', 'Connected to the network you already have.'], ['tools', 'Complete setup', 'Installation, configuration and testing of the full system.'], ['headset', 'Ongoing support', '24/7 technical support and maintenance.']] };
const mantrap = { id: 'mantrap', name: 'Mantrap systems', lead: 'One person through at a time, every time.',
  body: 'A controlled vestibule for data centres, high-security facilities and sensitive areas. It prevents tailgating and logs every entry.',
  alts: ['Row of entry gates in a lobby', 'Glass security gates', 'Revolving door', 'Glass entrance doors'],
  features: [['user-check', 'Single-person access', 'Only one authorised person enters at a time.'], ['fingerprint', 'Multi-factor authentication', 'Combines biometric, card and PIN checks.'], ['clock', 'Time-locked sequences', 'Prevents rapid entry attempts.'], ['video', 'Video surveillance', 'CCTV monitoring of the mantrap area.'], ['file-alt', 'Audit trail', 'A log of every attempt and every entry.']] };
const projects = [
  ['residential_setup', 'Residential Security Setup', 'Complete camera installation for home security'],
  ['servillance', 'Commercial Surveillance', 'Advanced monitoring system for business premises'],
  ['outdoor_camera', 'Outdoor Camera Network', 'Weather-resistant cameras for perimeter security'],
  ['recent_projects_smarthome', 'Smart Home Integration', 'Connected cameras with mobile app control'],
  ['office_building_security', 'Office Building Security', 'Multi-floor surveillance and access control'],
  ['retail_store', 'Retail Store Protection', 'Anti-theft systems and customer monitoring'],
];
const pic = s => s.img || s.id;

// ---------- shared pieces ----------
const search = {
  cctv: ['CCTV Installation in Masvingo and Harare, Zimbabwe', 'CCTV camera installation for homes, shops and farms in Masvingo, Harare and beyond. Night vision, phone viewing and backup power. Call 0772 675 634 for a free quote.'],
  electric_fence: ['Electric Fence Installation in Masvingo and Harare, Zimbabwe', 'Electric fence installation for homes, businesses and farms in Zimbabwe, with alarm, battery backup and warning signs. Call 0772 675 634 for a free quote.'],
  gate_automation: ['Gate Automation and Gate Motors in Masvingo and Harare', 'Automatic sliding and swing gates installed in Masvingo, Harare and beyond. Gate motors, remotes, keypads and battery backup. Call 0772 675 634 for a free quote.'],
  access_control: ['Access Control and Fingerprint Locks in Zimbabwe', 'Fingerprint, card and PIN access control for offices, schools, clinics and homes in Masvingo, Harare and beyond. Call 0772 675 634 for a free quote.'],
  vehicle_tracking: ['Vehicle Tracking and GPS Car Trackers in Zimbabwe', 'GPS trackers fitted to cars, trucks and company fleets in Masvingo, Harare and beyond. See your vehicle live on your phone. Call 0772 675 634 for a free quote.'],
  video_audio_intercom: ['Video Intercom and Gate Intercom Installation, Zimbabwe', 'Video and audio intercoms for homes, flats and offices in Masvingo, Harare and beyond. See visitors before you open. Call 0772 675 634 for a free quote.'],
  starlink: ['Starlink Installation in Masvingo and Harare, Zimbabwe', 'Starlink installers in Masvingo, Harare and beyond. Dish mounting, cabling, Wi-Fi setup and testing for homes, farms and businesses. Call 0772 675 634.'],
  mantrap: ['Mantrap Door Systems in Zimbabwe', 'Mantrap security doors for banks, server rooms and high-value stores in Zimbabwe. One person through at a time. Call 0772 675 634 for a free quote.'],
};

const schema = JSON.stringify([{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Tops Systems', alternateName: ['Tops', 'Tops Masvingo', 'Tops Systems Masvingo', 'Tops Systems Zimbabwe', 'Tops Systems Harare', 'Tops Security', 'Tops Security Systems', 'Tops Security Masvingo', 'Tops Security Zimbabwe', 'Tops Security Company', 'topssystems.co.zw', 'topsystems.co.zw'], url: SITE }, { '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': SITE + '#business', name: 'Tops Systems', alternateName: ['Tops Masvingo', 'Tops Systems Masvingo', 'Tops Systems Zimbabwe', 'Tops Security Systems', 'Tops Security Masvingo'], description: 'Security company in Masvingo, Zimbabwe: CCTV cameras, electric fences, gate automation, access control, vehicle tracking, intercoms and Starlink installation.', slogan: 'Safe property. Fast internet. One team.', knowsAbout: ['Security company', 'Security systems', 'Home security', 'Business security', 'Farm security', 'CCTV installation', 'Electric fences', 'Gate automation', 'Access control', 'Vehicle tracking', 'Intercoms', 'Starlink installation'], url: SITE, logo: SITE + 'static/images/logo.png', image: SITE + 'static/images/og-image.png', telephone: ['+263772675634', '+263712071615'], email: 'topssystems1@gmail.com', openingHours: 'Mo-Fr 08:00-18:00', address: { '@type': 'PostalAddress', streetAddress: 'Flo Petroleum, WRMC+XMJ', addressLocality: 'Masvingo', addressCountry: 'ZW' }, areaServed: [{ '@type': 'City', name: 'Masvingo' }, { '@type': 'City', name: 'Harare' }], geo: { '@type': 'GeoCoordinates', latitude: '-20.0650273', longitude: '30.8216485' }, hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Security and connectivity services', itemListElement: [...services, starlink].map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, description: s.lead } })) } }]);

const nav = `
<a class="skip" href="#main">Skip to content</a>
<header class="nav"><div class="wrap">
  <a class="brand" href="/"><img src="/static/images/logo.png" alt="" width="46" height="46"><span><b>Tops</b> Security Systems</span></a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" aria-label="Menu"><span></span><span></span></button>
  <nav id="menu" aria-label="Main">
    <a href="/">Home</a><a href="/services.html">Services</a><a href="/starlink.html">Starlink</a><a href="/#projects">Projects</a><a href="/about.html">About</a><a href="/contact.html">Contact</a>
    <a class="btn btn-sun" href="/contact.html#quote">Get a quote</a>
    <button class="admin-open" type="button" data-admin-login aria-label="Admin login" title="Admin login">${icon('lock')}<span>Admin login</span></button>
  </nav>
</div></header>`;

const footer = `
<footer class="footer">
  <div class="wrap footer-grid">
    <div><a class="brand" href="/"><img src="/static/images/logo.png" alt="" width="46" height="46"><span><b>Tops</b> Security Systems</span></a>
      ${t('p', 'footer-about', 'Tops Systems Masvingo, Zimbabwe. Security company for camera installations, security systems and Starlink for homes and businesses.')}
      <div class="f-act"><a class="btn btn-sun" data-link="tel:phone1" href="tel:+263772675634">${icon('phone')} Call us</a><a class="btn f-wa" data-link="wa:phone1" href="https://wa.me/263772675634" target="_blank" rel="noopener"><i class="fab fa-whatsapp" aria-hidden="true"></i> WhatsApp</a></div></div>
    <div class="f-services"><h2>Services</h2><ul>${[...services, starlink].map(s => `<li data-service="${s.id}"><a href="/${s.id}.html">${s.name}</a></li>`).join('')}</ul></div>
    <div class="f-company"><h2>Company</h2><ul><li><a href="/">Home</a></li><li><a href="/about.html">About</a></li><li><a href="/#projects">Projects</a></li><li><a href="/contact.html">Contact</a></li></ul></div>
    <div class="f-contact"><h2>Contact</h2><ul><li>${icon('phone')}${call(1)}</li><li>${icon('phone')}${call(2)}</li><li>${icon('envelope')}${mail}</li><li>${icon('map-marker-alt')}${t('span', 'address', 'Flo Petroleum, WRMC+XMJ, Masvingo')}</li><li>${icon('clock')}${t('span', 'hours', 'Monday to Friday, 8am to 6pm')}</li></ul></div>
  </div>
  <div class="wrap footer-end"><p>&copy; <span data-year>2026</span> Tops Systems. All rights reserved.</p><button type="button" data-admin-login>Admin login</button></div>
</footer>
<a class="wa" data-link="wa:phone1" href="https://wa.me/263772675634" target="_blank" rel="noopener" aria-label="Chat on WhatsApp"><i class="fab fa-whatsapp" aria-hidden="true"></i></a>`;

const quote = (selected = '') => `
<form class="quote" id="quote" data-r>
  ${t('h2', 'quote-title', 'Get a free quote')}
  <div class="two"><label for="q-name">Your name<input id="q-name" name="name" autocomplete="name" required></label>
  <label for="q-place">Where is the property?<input id="q-place" name="place" placeholder="Rhodene, Masvingo" required></label></div>
  <label for="q-service">What do you need?<select id="q-service" name="service">${[...services, starlink, { name: 'Something else' }].map(s => `<option${s.name === selected ? ' selected' : ''}>${s.name}</option>`).join('')}</select></label>
  <label for="q-more">Anything we should know? (optional)<textarea id="q-more" name="more" rows="3"></textarea></label>
  <div class="row"><button class="btn btn-blue" type="submit" value="wa"><i class="fab fa-whatsapp" aria-hidden="true"></i> Send on WhatsApp</button><button class="btn btn-line" type="submit" value="mail">Send by email</button></div>
  <p class="note">Your message opens ready to send.</p>
</form>`;

const contactBlock = selected => `
<section class="contact" id="contact"><div class="wrap contact-grid">
  <div class="details">
    ${t('h2', 'contact-title', 'Talk to us', 'data-r')}
    <dl data-r><div><dt>Call</dt><dd>${call(1)}<br>${call(2)}</dd></div><div><dt>Email</dt><dd>${mail}</dd></div><div><dt>Ask for</dt><dd>${t('span', 'contact-name', 'Emmanuel Ratisai')}</dd></div><div><dt>Visit</dt><dd>${t('span', 'address', 'Flo Petroleum, WRMC+XMJ, Masvingo')}<br><a class="more" href="https://maps.app.goo.gl/KiEKUveQzFuQW6Yr9" target="_blank" rel="noopener">Open in Google Maps</a></dd></div><div><dt>Hours</dt><dd>${t('span', 'hours', 'Monday to Friday, 8am to 6pm')}</dd></div></dl>
  </div>
  ${quote(selected)}
</div></section>`;
const map = `<iframe class="map" src="https://maps.google.com/maps?q=-20.0650273,30.8216485&amp;output=embed&amp;t=satellite&amp;z=17" loading="lazy" allowfullscreen title="Map to Tops Systems in Masvingo"></iframe>`;

const tile = (s, cls, i) => `
  <a class="mo${cls}" data-service="${s.id}" href="/${s.id}.html" data-r style="--i:${i}">${img(`tile-${s.id}`, pic(s) + '-1', s.alts[0])}<span class="mo-go">${icon('arrow-right')}</span><div class="mo-text">${t('h3', `tile-${s.id}-name`, s.name)}<div class="mo-more">${t('p', `tile-${s.id}-text`, s.short || 'Dish mounting, setup and testing, in town or far from it.')}</div></div></a>`;
const homeBtn = `<a class="home-btn" href="/">${icon('arrow-left')} Home</a>`;

// Photo mosaic of every service. CCTV is the large tile; gates and Starlink are wide.
const mosaic = () => `<div class="mosaic">${['cctv', 'gate_automation', 'electric_fence', 'access_control', 'video_audio_intercom', 'vehicle_tracking', 'starlink'].map((id, i) => tile([...services, starlink].find(s => s.id === id), { cctv: ' big', gate_automation: ' wide', starlink: ' wide' }[id] || '', i % 4)).join('')}
</div>`;

const feats = s => `<ul class="feats">${s.features.map(([ic, h, p], i) => `<li data-r style="--i:${i % 3}">${icon(ic)}<div>${t('h3', `${s.id}-f${i}`, h)}${t('p', `${s.id}-f${i}-text`, p)}</div></li>`).join('')}</ul>`;

function page(file, title, desc, body, o = {}) {
  const url = SITE + (file === 'index.html' ? '' : file);
  fs.writeFileSync(path.join(ROOT, file), `<!DOCTYPE html>
<!-- Generated from pages-src/pages.js. Edit that file and run "npm run build". -->
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="google-site-verification" content="AauHZt-ZnMuaYqfJzleC9lSejo5CXVjUlEnbmJ7Hokg">
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${o.noindex ? 'noindex' : 'index, follow'}">
<meta name="theme-color" content="#0b0d0a">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/png" sizes="512x512" href="/static/images/logo.png"><link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="apple-touch-icon" href="/static/images/logo.png">
<meta property="og:site_name" content="Tops Systems"><meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}static/images/og-image.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${schema}</script>${o.schema ? `
<script type="application/ld+json">${JSON.stringify(o.schema)}</script>` : ''}
<script>document.documentElement.classList.add('js')</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,500..800&family=Figtree:wght@400..700&display=swap">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
<link rel="stylesheet" href="/static/css/style.css">
<script src="/static/js/main.js" defer></script>
<script src="/static/js/editor.js" defer></script>
</head>
<body class="${o.cls || 'inner'}">
${nav}
<main id="main">
${body}
</main>
${footer}
</body>
</html>
`);
}

// ---------- pages ----------
const why = [['tech-1', 'Expert team', 'Certified technicians with years of professional experience'], ['cctv-3', 'Advanced security', 'The latest technology for maximum protection of your property'], ['starlink-2', 'Starlink connectivity', 'High-speed satellite internet for remote and urban locations'], ['house-1', 'Complete solutions', 'Security and connectivity from start to finish, fitted to your needs']];
const whyBlock = `
<section class="why" id="about"><div class="wrap">
  ${t('h2', 'why-title', 'Why people choose us', 'data-r')}
  <div class="panels" data-r>${why.map(([f, h, p], i) => `<div class="panel${i ? '' : ' on'}" tabindex="0">${img(`why-${i}`, f, h)}<div>${t('h3', `why-${i}-name`, h)}${t('p', `why-${i}-text`, p)}</div></div>`).join('')}</div>
</div></section>`;

const securityBlock = `
<section class="story"><div class="wrap story-grid">${t('h2', 'company-title', 'A security company in Masvingo you can call', 'data-r')}<div data-r>${t('p', 'company0', 'Tops Systems is a security company based in Masvingo, Zimbabwe. We install security systems for homes, shops, offices, schools, clinics, farms and factories in Masvingo, Harare and across the country.')}${t('p', 'company1', 'As one security company for the whole property, we fit CCTV cameras, electric fences, automatic gates, access control, video intercoms, mantrap doors and vehicle tracking. We plan the security layout with you, install it neatly and show you how to use it.')}${t('p', 'company2', 'People know us as Tops, Tops Masvingo, Tops Systems Zimbabwe or Tops Security Systems. Looking for home security, business security or farm security? Call or WhatsApp 0772 675 634 for a free security assessment and quote.')}</div></div></section>`;

page('index.html', 'Tops Systems | Security Company in Masvingo and Harare, Zimbabwe', 'Tops Systems is a security company in Masvingo, Zimbabwe. CCTV cameras, electric fences, gate motors, access control, vehicle tracking and Starlink. Call 0772 675 634 for a free quote.', `
<section class="hero" id="home">
  ${img('hero-photo', 'hero', 'Technician in a yellow hard hat beside an outdoor electrical box', 'class="hero-photo" fetchpriority="high"')}
  <div class="wrap"><div class="hero-text">
    ${t('p', 'hero-line', 'Security company and Starlink installers in Masvingo', 'class="line"')}
    ${headline('hero-title', 'Safe property. Fast internet. One team.')}
    ${t('p', 'hero-text', 'CCTV, electric fences, gates and Starlink for homes and businesses in Masvingo, Harare and beyond.')}
    <div class="row"><a class="btn btn-sun" href="#services">See our services ${icon('arrow-down')}</a><a class="btn btn-ghost" data-link="tel:phone1" href="tel:+263772675634">${icon('phone')} ${tel(1)}</a></div>
  </div></div>
</section>
<section class="services" id="services"><div class="wrap">
  <div class="head" data-r>${t('h2', 'services-title', 'Protect it. Connect it.')}${t('p', 'services-text', 'Cameras, fences, gates and Starlink, installed and set up for you.')}</div>
  ${mosaic()}
</div></section>
<section class="tour"><div class="wrap head">${t('h2', 'tour-title', 'See it all at one property')}${t('p', 'tour-text', 'Choose a green dot to read about that part.')}</div>
  ${scene}
</section>
<section class="sky" id="starlink">
  <div class="sky-photo" data-r>${img('starlink-home', 'starlink-1', 'Starlink dish on a roof')}</div>
  <div class="sky-text"><div data-r>${t('h2', 'starlink-title', 'Fast internet, wherever you are')}${t('p', 'starlink-text', 'Complete Starlink setup and configuration by certified technicians.')}</div>${feats(starlink)}<a class="btn btn-sun" href="/starlink.html" data-r>About Starlink installation</a></div>
</section>
<section class="projects" id="projects"><div class="wrap">
  <div class="head" data-r>${t('h2', 'projects-title', 'Recent projects')}${t('p', 'projects-text', 'A look at the kind of work we do for homes, shops and offices.')}</div>
  <div class="project-grid" id="project-grid">${projects.map(([f, h, p]) => `
    <figure class="project" data-r><img loading="lazy" src="/static/images/web/${f}.jpg" alt="${esc(h)}"><figcaption><h3>${esc(h)}</h3><p>${esc(p)}</p></figcaption></figure>`).join('')}
  </div>
  <div class="project-more"><button class="btn btn-dark" type="button" id="more-projects" aria-controls="project-grid" hidden><span>See more projects</span> ${icon('arrow-down')}</button></div>
</div></section>
${whyBlock}
${securityBlock}
${contactBlock()}
${map}`, { cls: 'home' });

const story = s => `
<section class="story"><div class="wrap story-grid">${t('h2', `${s.id}-story`, copy[s.id].title, 'data-r')}<div data-r>${copy[s.id].story.map((x, i) => t('p', `${s.id}-story${i}`, x)).join('')}</div></div></section>`;
const uses = s => `
<section class="uses"><div class="wrap"><h2 data-r>Where it works best</h2><div class="uses-grid">${copy[s.id].uses.map(([h, x], i) => `<div data-r style="--i:${i}">${t('h3', `${s.id}-use${i}`, h)}${t('p', `${s.id}-use${i}-text`, x)}</div>`).join('')}</div></div></section>`;
const steps = (id, install) => `
<section class="steps"><div class="wrap"><h2 data-r>How it works with us</h2><ol>${[['Tell us what you need', 'Call, WhatsApp or use the form. Tell us where the property is and what worries you most.'], ['We look and advise', 'We check the property, explain your options and give you a clear quote.'], ['We install', install], ['We show you how to use it', 'Before we leave, we test everything with you and answer your questions. You can call us if you need help later.']].map(([h, x], i) => `<li data-r style="--i:${i}">${t('h3', `step${i}`, h)}${t('p', i === 2 ? `${id}-step2-text` : `step${i}-text`, x)}</li>`).join('')}</ol></div></section>`;
const faq = s => `
<section class="faq"><div class="wrap story-grid"><div data-r><h2>Common questions</h2><p>Not answered here? <a class="more" href="#quote">Ask us</a></p></div><div data-r>${copy[s.id].faq.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${t('span', `${s.id}-q${i}`, q)}${icon('plus')}</summary>${t('p', `${s.id}-a${i}`, a)}</details>`).join('')}</div></div></section>`;

const detail = s => page(s.id + '.html', `${search[s.id][0]} | Tops Systems`, search[s.id][1], `
<section class="top">
  <div class="top-text wrap">${homeBtn}${headline(`${s.id}-title`, s.name)}${t('p', `${s.id}-lead`, s.lead)}<div class="row"><a class="btn btn-sun" href="#quote">Get a free quote</a><a class="btn btn-ghost" data-link="tel:phone1" href="tel:+263772675634">${icon('phone')} ${tel(1)}</a></div></div>
  <div class="top-photo">${img(`${s.id}-p1`, pic(s) + '-1', s.alts[0], 'fetchpriority="high"')}</div>${art(s.id)}
</section>
<section class="what"><div class="wrap cards${s.features.length < 5 ? ' four' : ''}">
  <div class="card lead" data-r>${t('h2', `${s.id}-what`, 'What you get')}${t('p', `${s.id}-body`, s.body)}</div>${s.features.map(([ic, h, x], i) => `
  <div class="card" data-r style="--i:${(i + 1) % 3}">${icon(ic)}${t('h3', `${s.id}-f${i}`, h)}${t('p', `${s.id}-f${i}-text`, x)}</div>`).join('')}
</div></section>
${story(s)}
<section class="gallery"><div class="wrap">${[2, 3, 4].map((n, i) => `<div class="ph" data-r style="--i:${i}">${img(`${s.id}-p${n}`, `${pic(s)}-${n}`, s.alts[n - 1])}</div>`).join('')}</div></section>
${uses(s)}
${steps(s.id, copy[s.id].install)}
${faq(s)}
<section class="services other"><div class="wrap"><div class="head" data-r><h2>Goes well with</h2></div><div class="mosaic even">${services.concat(starlink).filter(x => x.id !== s.id).slice(0, 3).map((x, i) => tile(x, '', i)).join('')}</div></div></section>
${contactBlock(s.name)}`, { schema: [
  { '@context': 'https://schema.org', '@type': 'Service', name: s.name, description: search[s.id][1], url: `${SITE}${s.id}.html`, provider: { '@id': SITE + '#business' }, areaServed: { '@type': 'Country', name: 'Zimbabwe' } },
  { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', ''], ['Services', 'services.html'], [s.name, s.id + '.html']].map(([name, f], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + f })) },
] });
[...services, starlink, mantrap].forEach(detail);

const plain = (key, h, p, f, alt) => `<section class="top short"><div class="top-photo">${img(key + '-photo', f, alt, 'fetchpriority="high"')}</div>${art(key.replace('-page', ''))}<div class="top-text wrap">${homeBtn}${headline(key + '-title', h)}${t('p', key + '-lead', p)}</div></section>`;
page('services.html', 'Security Services and Security Systems in Zimbabwe | Tops Systems', 'Security services from a Masvingo security company: CCTV, electric fences, gate motors, access control, vehicle tracking, intercoms and Starlink, installed by one team in Masvingo, Harare and beyond.', `
${plain('services-page', 'Services', 'Security and internet for homes and businesses, installed by one team.', 'house-1', 'Modern home lit up at dusk')}
<section class="story first"><div class="wrap story-grid">${t('h2', 'services-intro', 'One team for the whole property', 'data-r')}<div data-r>${t('p', 'services-intro0', 'Security works best in layers. A fence slows people down, cameras show you what is happening, and a gate and intercom let you decide who comes in. When one team installs all of it, the parts work together.')}${t('p', 'services-intro1', 'You do not have to do everything at once. Many people start with cameras or an automatic gate and add the rest later. We plan the first job so the next one is easy.')}${t('p', 'services-intro2', 'We work on homes, shops, offices, schools, farms and building sites. Choose a service below to read how it works, where it fits and what other customers usually ask.')}</div></div></section>
<section class="services"><div class="wrap">${mosaic()}</div></section>
<section class="sky"><div class="sky-photo" data-r>${img('starlink-home', 'starlink-1', 'Starlink dish on a roof')}</div><div class="sky-text"><div data-r>${t('h2', 'starlink-title', 'Fast internet, wherever you are')}${t('p', 'starlink-text', 'Complete Starlink setup and configuration by certified technicians.')}</div>${feats(starlink)}</div></section>
${steps('services', 'We fit, wire and set up the equipment neatly, and test it before we finish.')}
${contactBlock()}`);
page('about.html', 'About Tops Systems | Security Company in Masvingo, Zimbabwe', 'Tops Systems is a security company in Masvingo, Zimbabwe, installing CCTV, electric fences, gates and Starlink for homes, businesses and farms.', `
<section class="top"><div class="top-text wrap">${homeBtn}${headline('about-title', 'Security and internet, done by one team')}${t('p', 'about-lead', 'We are based in Masvingo and install for homes and businesses there, in Harare and beyond.')}<div class="row"><a class="btn btn-sun" href="#quote">Get a free quote</a></div></div><div class="top-photo">${img('about-photo', 'tech-1', 'Technician working on an outdoor electrical box', 'fetchpriority="high"')}</div>${art('about')}</section>
${whyBlock}
${securityBlock}
<section class="services"><div class="wrap"><div class="head" data-r>${t('h2', 'services-title', 'Protect it. Connect it.')}${t('p', 'services-text', 'Cameras, fences, gates and Starlink, installed and set up for you.')}</div>${mosaic()}</div></section>
${contactBlock()}${map}`);
page('contact.html', 'Contact Tops Systems Masvingo | Security Company in Zimbabwe', 'Contact Tops Masvingo, the security company. Call or WhatsApp 0772 675 634 for a free quote on CCTV, electric fences, gates or Starlink. Visit us at Flo Petroleum, Masvingo. Monday to Friday, 8am to 6pm.', `
${plain('contact-page', 'Contact', 'Call, message or drop in. Quotes are free.', 'hero', 'Technician in a yellow hard hat')}
${contactBlock()}${map}`);
page('quote_sent.html', 'Thank you | Tops Systems', 'Your quote request has been received.', `
<section class="top short thanks"><div class="top-text wrap"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36"/><path d="M24 41l11 11 22-24"/></svg><h1>Thank you</h1><p>Your quote request has been received. We will contact you shortly.</p><div class="row"><a class="btn btn-sun" href="/">Back to home</a></div></div></section>`, { noindex: true });
console.log('Pages written.');

// The list of pages for Google. Served at /sitemap.xml
fs.writeFileSync(path.join(ROOT, 'static/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', 'services.html', ...[...services, starlink].map(s => s.id + '.html'), 'about.html', 'contact.html'].map(f => `<url><loc>${SITE}${f}</loc></url>`).join('\n')}
</urlset>
`);
