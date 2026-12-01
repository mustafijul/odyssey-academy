// Tiny static-site builder: wraps every page in src/pages with the shared layout
// and writes the result to /site. No dependencies — run with `node scripts/build.mjs`.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, cpSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const out = join(root, 'site');
const SITE = 'https://odysseyacademybd.com';
const FONTS = 'https://fonts.googleapis.com/css2?family=Amiri&family=Inter:wght@400;500;600&family=Outfit:wght@500;600;700&display=swap';

const NAV = [
  ['/', 'Home'],
  ['/about', 'Why Odyssey'],
  ['/curriculum', 'Curriculum'],
  ['/team', 'Our Team'],
  ['/admissions', 'Admissions'],
  ['/life', 'Life at Odyssey'],
  ['/contact', 'Contact'],
];

const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICONS = {
  phone: icon('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>'),
  mail: icon('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'),
  pin: icon('<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>'),
  clock: icon('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
  arrow: icon('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  up: icon('<path d="M12 19V5M5 12l7-7 7 7"/>'),
  cap: icon('<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>'),
  book: icon('<path d="M2 5s3-2 10 0v15c-7-2-10 0-10 0V5Z"/><path d="M22 5s-3-2-10 0v15c7-2 10 0 10 0V5Z"/>'),
  heart: icon('<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>'),
  users: icon('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>'),
  flask: icon('<path d="M9 3h6M10 3v6L4 19a2 2 0 0 0 1.7 3h12.6A2 2 0 0 0 20 19l-6-10V3"/><path d="M7 15h10"/>'),
  calc: icon('<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h8"/>'),
  pen: icon('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
  globe: icon('<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z"/>'),
  moon: icon('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
  star: icon('<path d="m12 2 3 7h7l-5.5 4.5 2 7.5L12 16.5 5.5 21l2-7.5L2 9h7z"/>'),
  seed: icon('<path d="M12 22V12"/><path d="M12 12C12 7 8 4 3 4c0 5 4 8 9 8zM12 12c0-4 3-7 8-7 0 4-3 7-8 7z"/>'),
  phoneApp: icon('<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>'),
  whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.6.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7.5-.1 1.5-.6 1.7-1.2s.2-1.1.1-1.2-.2-.2-.4-.3z"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8V6c0-.9.6-1 1-1h3V1h-4c-3.3 0-4 2.4-4 4v3H7v4h3v11h4V12h3.4l.6-4z"/></svg>',
  instagram: icon('<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>'),
};

const header = (path) => `
<a class="skip" href="#main">Skip to content</a>
<div class="progress" aria-hidden="true"></div>
<div class="topbar">
  <div class="wrap">
    <div class="group">
      <a href="tel:+8801911401168">${ICONS.phone.replace('<svg', '<svg width="14" height="14"')} +880 1911 401168</a>
      <a href="mailto:odysseyacademy.info@gmail.com" class="hide-sm">${ICONS.mail.replace('<svg', '<svg width="14" height="14"')} odysseyacademy.info@gmail.com</a>
      <span class="hide-sm">${ICONS.clock.replace('<svg', '<svg width="14" height="14"')} Sun–Thu 8:00–2:30 · Sat 9:00–2:30</span>
    </div>
    <a class="flag" href="/admissions">Admissions open for 2027 →</a>
  </div>
</div>
<header class="header">
  <div class="wrap">
    <a class="brand" href="/" aria-label="Odyssey Academy home">
      <img src="https://odysseyacademybd.com/wp-content/uploads/2026/08/cropped-Logo.jpg" alt="" width="46" height="46">
      <span><b>Odyssey Academy</b><small>English-medium · Sylhet</small></span>
    </a>
    <nav class="nav" id="nav" aria-label="Main">
      ${NAV.map(([href, label]) => `<a href="${href}"${href === path ? ' aria-current="page"' : ''}>${label}</a>`).join('\n      ')}
    </nav>
    <a class="btn btn-sm" href="/admissions#enquiry">Apply for 2027</a>
    <button class="menu-btn" aria-label="Open menu" aria-controls="nav" aria-expanded="false"><span></span></button>
  </div>
</header>
<div class="scrim" aria-hidden="true"></div>`;

const footer = `
<footer class="footer">
  <div class="wrap">
    <div class="cols">
      <div>
        <a class="brand" href="/"><img src="https://odysseyacademybd.com/wp-content/uploads/2026/08/cropped-Logo.jpg" alt="" width="46" height="46"><span><b>Odyssey Academy</b><small>English-medium · Sylhet</small></span></a>
        <p class="about">Nurturing knowledgeable, confident and compassionate Muslims through the British curriculum, the Qur’an and Tarbiyyah.</p>
      </div>
      <div><h4>Explore</h4><ul>
        <li><a href="/about">Why Odyssey</a></li><li><a href="/curriculum">Curriculum</a></li><li><a href="/team">Our Team</a></li><li><a href="/life">Life at Odyssey</a></li>
      </ul></div>
      <div><h4>Admissions</h4><ul>
        <li><a href="/admissions">Admission process</a></li><li><a href="/admissions#enquiry">Enquiry form</a></li><li><a href="/admissions#prospectus">Prospectus</a></li><li><a href="/admissions#faq">FAQ</a></li>
      </ul></div>
      <div><h4>Visit us</h4><ul>
        <li>Shibganj, Sylhet, Bangladesh</li>
        <li><a href="tel:+8801911401168">+880 1911 401168</a></li>
        <li><a href="tel:+8801708355776">+880 1708 355776</a></li>
        <li><a href="mailto:odysseyacademy.info@gmail.com" style="overflow-wrap:anywhere">odysseyacademy.info@gmail.com</a></li>
      </ul></div>
    </div>
    <div class="bottom">
      <span>© <span data-year>2026</span> Odyssey Academy. All rights reserved.</span>
      <span class="credit">Developed by <b>Mustafijul Islam Tamim</b></span>
      <div class="socials">
        <a href="https://www.facebook.com/odysseyacademy.info" aria-label="Facebook" target="_blank" rel="noopener">${ICONS.facebook}</a>
        <a href="https://www.instagram.com/odysseyacademybd" aria-label="Instagram" target="_blank" rel="noopener">${ICONS.instagram}</a>
        <a href="https://wa.me/8801911401168" aria-label="WhatsApp" target="_blank" rel="noopener">${ICONS.whatsapp}</a>
      </div>
    </div>
  </div>
</footer>
<button class="to-top" aria-label="Back to top">${ICONS.up}</button>
<a class="wa-float" href="https://wa.me/8801911401168" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp">${ICONS.whatsapp}<span class="tip">Chat with us</span></a>`;

// ---- Gallery (photos live in src/assets/img/gallery, 206px + 412px WebP) ----
export const GALLERY = [
  { file: 'science-project', cat: 'projects', caption: 'Science project: Save our environment', alt: 'Students presenting their “Save our environment” science model' },
  { file: 'class-celebration', cat: 'classroom', caption: 'Class celebration', alt: 'Young students wearing paper crowns at a class celebration' },
  { file: 'classroom', cat: 'classroom', caption: 'In the classroom', alt: 'Teacher with young students in a classroom' },
  { file: 'award-1', cat: 'awards', caption: 'Award ceremony', alt: 'Student receiving a certificate from teachers' },
  { file: 'award-2', cat: 'awards', caption: 'Award ceremony', alt: 'Student receiving a certificate' },
  { file: 'award-3', cat: 'awards', caption: 'Award ceremony', alt: 'Student receiving a certificate with teachers' },
  { file: 'award-4', cat: 'awards', caption: 'Award ceremony', alt: 'Student holding a certificate with a guardian and teacher' },
  { file: 'award-5', cat: 'awards', caption: 'Award ceremony', alt: 'Student holding a certificate with a guardian and teacher' },
  { file: 'award-6', cat: 'awards', caption: 'Award ceremony', alt: 'Student holding a certificate with a guardian and teacher' },
];
const pic = (g, { cls = '', eager = false, sizes = '(max-width: 640px) 50vw, 240px' } = {}) =>
  `<img${cls ? ` class="${cls}"` : ''} src="/assets/img/gallery/${g.file}-412.webp" srcset="/assets/img/gallery/${g.file}-206.webp 206w, /assets/img/gallery/${g.file}-412.webp 412w" sizes="${sizes}" width="412" height="412" alt="${g.alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
const tile = (g) => `<a href="/assets/img/gallery/${g.file}-412.webp" data-lightbox data-cat="${g.cat}" data-caption="${g.caption}">${pic(g)}</a>`;
const galleryAll = () => `<div class="gallery" data-gallery>${GALLERY.map(tile).join('')}</div>`;
const galleryHome = () => `<div class="gallery">${GALLERY.slice(0, 5).map(tile).join('')}<a class="more" href="/life#gallery">View full gallery →</a></div>`;
const heroPic = (file, cls) => pic(GALLERY.find((g) => g.file === file), { cls, eager: true, sizes: '300px' });

// ---- cache-busting: /assets/x.css?v=<hash> so assets can be cached for a year ----
const ver = (f) => createHash('md5').update(readFileSync(join(src, 'assets', f))).digest('hex').slice(0, 8);

const layout = ({ title, desc, path, body }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE}${path === '/' ? '/' : path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Odyssey Academy">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${SITE}/assets/img/og.jpg">
<meta name="theme-color" content="#1F6FB5">
<link rel="icon" href="https://odysseyacademybd.com/wp-content/uploads/2026/08/cropped-Logo.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="${FONTS}">
<link rel="stylesheet" href="${FONTS}" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="${FONTS}"></noscript>
<link rel="stylesheet" href="/assets/css/style.css?v=${ver('css/style.css')}">
<script>document.documentElement.classList.add('js')</script>
<script src="/assets/js/main.js?v=${ver('js/main.js')}" defer></script>
</head>
<body>
${header(path)}
<main id="main">
${body}
</main>
${footer}
</body>
</html>
`;

// Pages: front matter in the first HTML comment — <!-- title: … | desc: … | path: … -->
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(src, 'assets'), join(out, 'assets'), { recursive: true });

const pages = readdirSync(join(src, 'pages')).filter((f) => f.endsWith('.html'));
const urls = [];
for (const file of pages) {
  const raw = readFileSync(join(src, 'pages', file), 'utf8');
  const m = raw.match(/^<!--([\s\S]*?)-->/);
  const meta = Object.fromEntries((m ? m[1] : '').split('|').map((p) => p.split(':').map((s) => s.trim())).filter((p) => p[0]).map(([k, ...v]) => [k, v.join(':')]));
  const body = raw.replace(/^<!--[\s\S]*?-->\s*/, '').replace(/\{\{icon:(\w+)\}\}/g, (_, n) => ICONS[n] || '')
    .replace(/\{\{gallery:all\}\}/g, galleryAll)
    .replace(/\{\{gallery:home\}\}/g, galleryHome)
    .replace(/\{\{hero:([\w-]+):([\w-]*)\}\}/g, (_, f, c) => heroPic(f, c));
  const html = layout({ title: meta.title, desc: meta.desc, path: meta.path, body });
  writeFileSync(join(out, file), html);
  if (file !== '404.html') urls.push(meta.path);
  console.log('built', file);
}
writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
