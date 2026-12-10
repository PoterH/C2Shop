// Gera public/sitemap.xml com as quatro versões de cada página (pt-BR na raiz, /en, /es, /pt-pt),
// ligadas por hreflang. Roda sozinho no `npm run build`; os produtos vêm de src/data/products.ts.
import { readFileSync, writeFileSync } from 'node:fs';

const ORIGIN = 'https://c2tech.shop';
const LANGUAGES = [['pt-BR', ''], ['en', '/en'], ['es', '/es'], ['pt-PT', '/pt-pt']];
const PAGES = ['/', '/catalogo', '/entrega-e-pagamento', '/contato', '/sobre-nos', '/faq', '/termos', '/privacidade'];

const source = readFileSync(new URL('../src/data/products.ts', import.meta.url), 'utf8');
const slugs = [...new Set([...source.matchAll(/^\s{4}slug:\s*'([a-z0-9-]+)'/gm)].map(match => match[1]))];
const paths = [...PAGES, ...slugs.map(slug => `/produto/${slug}`)];

const url = (prefix, path) => ORIGIN + (prefix ? (path === '/' ? `${prefix}/` : prefix + path) : path);
const today = new Date().toISOString().slice(0, 10);

const entries = paths.flatMap(path => LANGUAGES.map(([, prefix]) => {
  const alternates = LANGUAGES
    .map(([hreflang, altPrefix]) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${url(altPrefix, path)}"/>`)
    .concat(`    <xhtml:link rel="alternate" hreflang="x-default" href="${url('', path)}"/>`)
    .join('\n');
  return `  <url>\n    <loc>${url(prefix, path)}</loc>\n    <lastmod>${today}</lastmod>\n${alternates}\n  </url>`;
}));

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`;
writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml);
console.log(`sitemap.xml: ${paths.length} páginas × ${LANGUAGES.length} idiomas = ${entries.length} endereços`);
