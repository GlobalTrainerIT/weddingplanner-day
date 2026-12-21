import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ROUTE_SEO, SITE_URL_EXPORT, DEFAULT_OG, faqJsonLd } from '../src/lib/seo.ts';
import { BLOG_POST_DATES } from '../src/lib/blogPostDates.ts';
import { BLOG_CONTENT_BATCH0 } from '../src/lib/blogContentBatch0.ts';
import { BLOG_CONTENT_BATCH1 } from '../src/lib/blogContentBatch1.ts';
import { BLOG_CONTENT_BATCH2 } from '../src/lib/blogContentBatch2.ts';
import { BLOG_CONTENT_BATCH3 } from '../src/lib/blogContentBatch3.ts';
import { PUBLISHED_BLOG_POSTS } from '../src/lib/blogIndex.ts';

const BLOG = { ...BLOG_CONTENT_BATCH0, ...BLOG_CONTENT_BATCH1, ...BLOG_CONTENT_BATCH2, ...BLOG_CONTENT_BATCH3 };

const GA_ID = process.env.VITE_GA_MEASUREMENT_ID;
const GSC_TOKEN = process.env.VITE_GOOGLE_SITE_VERIFICATION;
const PINTEREST_VERIFY = process.env.VITE_PINTEREST_DOMAIN_VERIFY;

const TODAY = new Date().toISOString().slice(0, 10);

const distDir = join(process.cwd(), 'dist');
const template = readFileSync(join(distDir, 'index.html'), 'utf-8');

function injectTags(html, seo, pathname) {
  const title = seo.title || 'Vow — Wedding Planning App';
  const description = seo.description || 'Plan your entire wedding in one beautiful place.';
  const canonical = `${SITE_URL_EXPORT}${seo.canonical || pathname}`;
  const ogImage = seo.ogImage ? `${SITE_URL_EXPORT}${seo.ogImage}` : `${SITE_URL_EXPORT}${DEFAULT_OG}`;
  const ogType = seo.ogType || 'website';

  let out = html;

  // Replace title
  out = out.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);

  // Replace meta description
  out = out.replace(/<meta\s+name="description"\s+content="[^"]*"/, `<meta name="description" content="${description}"`);

  // Replace canonical
  out = out.replace(/<link\s+rel="canonical"\s+href="[^"]*"/, `<link rel="canonical" href="${canonical}"`);

  // Replace OG tags
  out = out.replace(/<meta\s+property="og:title"\s+content="[^"]*"/, `<meta property="og:title" content="${title}"`);
  out = out.replace(/<meta\s+property="og:description"\s+content="[^"]*"/, `<meta property="og:description" content="${description}"`);
  out = out.replace(/<meta\s+property="og:url"\s+content="[^"]*"/, `<meta property="og:url" content="${canonical}"`);
  out = out.replace(/<meta\s+property="og:image"\s+content="[^"]*"/, `<meta property="og:image" content="${ogImage}"`);
  out = out.replace(/<meta\s+property="og:type"\s+content="[^"]*"/, `<meta property="og:type" content="${ogType}"`);

  // Replace Twitter tags
  out = out.replace(/<meta\s+name="twitter:title"\s+content="[^"]*"/, `<meta name="twitter:title" content="${title}"`);
  out = out.replace(/<meta\s+name="twitter:description"\s+content="[^"]*"/, `<meta name="twitter:description" content="${description}"`);
  out = out.replace(/<meta\s+name="twitter:image"\s+content="[^"]*"/, `<meta name="twitter:image" content="${ogImage}"`);

  // Remove existing JSON-LD scripts in <head>
  out = out.replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, '');

  // Add noindex if needed
  if (seo.noindex) {
    out = out.replace('</head>', `  <meta name="robots" content="noindex, nofollow" />\n  </head>`);
  }

  // Inject env-driven head tags for crawlers
  const envHeadTags = [];
  if (GSC_TOKEN) {
    envHeadTags.push(`  <meta name="google-site-verification" content="${GSC_TOKEN}" />`);
  }
  if (PINTEREST_VERIFY) {
    envHeadTags.push(`  <meta name="p:domain_verify" content="${PINTEREST_VERIFY}" />`);
  }
  if (GA_ID) {
    envHeadTags.push(`  <script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>`);
    envHeadTags.push(`  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}',{send_page_view:false});</script>`);
  }
  if (envHeadTags.length > 0) {
    out = out.replace('</head>', `${envHeadTags.join('\n')}\n  </head>`);
  }

  // Build JSON-LD blocks
  const jsonLdBlocks = [];
  if (seo.jsonLd) {
    const blocks = Array.isArray(seo.jsonLd) ? seo.jsonLd : [seo.jsonLd];
    jsonLdBlocks.push(...blocks);
  }
  if (pathname === '/') {
    jsonLdBlocks.push(faqJsonLd);
  }
  const jsonLdHtml = jsonLdBlocks
    .map(b => `  <script type="application/ld+json">\n  ${JSON.stringify(b, null, 2)}\n  </script>`)
    .join('\n');

  if (jsonLdHtml) {
    out = out.replace('</head>', `${jsonLdHtml}\n  </head>`);
  }

  return out;
}


// ---- Per-page crawler content -------------------------------------------
// index.html ships the home page's text inside <noscript> for crawlers that
// don't run JavaScript (Bing, AI search bots, link previews). Without this
// step every page carried the HOME text, so the blog articles were invisible
// to them. Each page now gets its own text: full articles for blog posts, the
// post list for /blog, and the page summary plus internal links elsewhere.
const escHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pageName = (title) => title.split(/ \| | — /)[0];

function paragraphs(body) {
  // Article bodies are trusted first-party copy that may contain <a>/<strong>.
  return body
    .split(/\n\n+/)
    .map((block) => {
      const lines = block.split('\n');
      if (lines.every((l) => /^\d+\.\s/.test(l))) {
        return `<ol>${lines.map((l) => `<li>${l.replace(/^\d+\.\s/, '')}</li>`).join('')}</ol>`;
      }
      if (lines.every((l) => /^[-•]\s/.test(l))) {
        return `<ul>${lines.map((l) => `<li>${l.replace(/^[-•]\s/, '')}</li>`).join('')}</ul>`;
      }
      return `<p>${lines.join('<br>')}</p>`;
    })
    .join('\n');
}

const publishedPosts = PUBLISHED_BLOG_POSTS.filter((p) => p.dateISO <= TODAY);
const recentLinks = publishedPosts
  .slice(-8)
  .reverse()
  .map((p) => `<li><a href="/blog/${p.slug}">${escHtml(p.title)}</a></li>`)
  .join('');
const toolLinks = Object.entries(ROUTE_SEO)
  .filter(([path]) => path.startsWith('/tools/') || path.startsWith('/features/'))
  .map(([path, seo]) => `<li><a href="${path}">${escHtml(pageName(seo.title))}</a></li>`)
  .join('');
const footerLinks =
  '<p><a href="/">Vow wedding planner</a> · <a href="/blog">Wedding planning blog</a> · <a href="/privacy">Privacy Policy</a> · <a href="/terms">Terms of Service</a></p>';

function crawlerBody(pathname, seo) {
  if (pathname.startsWith('/blog/')) {
    const post = BLOG[pathname.slice(6)];
    if (post) {
      const related = (post.relatedSlugs || [])
        .filter((slug) => BLOG[slug])
        .map((slug) => `<li><a href="/blog/${slug}">${escHtml(BLOG[slug].title)}</a></li>`)
        .join('');
      return `<article>
        <h1>${escHtml(post.title)}</h1>
        <p><time datetime="${post.dateISO}">${escHtml(post.date)}</time> · ${escHtml(post.cat)} · ${escHtml(post.readTime)}</p>
        <p>${escHtml(post.excerpt)}</p>
        ${post.sections.map((s) => `<h2>${escHtml(s.heading)}</h2>\n${paragraphs(s.body)}`).join('\n')}
        <p><a href="${post.toolLink.href}">${escHtml(post.toolLink.label)}</a> · <a href="${post.featureLink.href}">${escHtml(post.featureLink.label)}</a></p>
        ${related ? `<h2>Related articles</h2><ul>${related}</ul>` : ''}
      </article>
      ${footerLinks}`;
    }
  }
  if (pathname === '/blog') {
    return `<h1>Wedding Planning Blog</h1>
      <p>${escHtml(seo.description)}</p>
      <ul>${publishedPosts
        .slice()
        .reverse()
        .map((p) => `<li><a href="/blog/${p.slug}">${escHtml(p.title)}</a> (${escHtml(p.date)}, ${escHtml(p.cat)})</li>`)
        .join('')}</ul>
      ${footerLinks}`;
  }
  return `<h1>${escHtml(pageName(seo.title))}</h1>
    <p>${escHtml(seo.description)}</p>
    <h2>Free wedding planning tools</h2><ul>${toolLinks}</ul>
    <h2>Latest from the blog</h2><ul>${recentLinks}</ul>
    ${footerLinks}`;
}

function injectBody(html, pathname, seo) {
  if (pathname === '/') return html; // index.html already carries the home text
  return html.replace(
    /(<div class="seo-landing">)[\s\S]*?(<\/div>\s*<\/noscript>)/,
    (_, open, close) => `${open}\n${crawlerBody(pathname, seo)}\n      ${close}`
  );
}

// Generate prerendered HTML for each route
for (const [pathname, seo] of Object.entries(ROUTE_SEO)) {
  if (seo.excludeFromSitemap && pathname !== '/login' && pathname !== '/signup') continue;

  // Skip future-dated blog posts
  if (pathname.startsWith('/blog/')) {
    const slug = pathname.replace('/blog/', '');
    const date = BLOG_POST_DATES[slug];
    if (date && date > TODAY) continue;
  }

  // Emit <route>.html, not <route>/index.html. Netlify answers a bare
  // path from a directory index with a 301 to the trailing-slash form,
  // so directory output makes every canonical URL this site declares
  // redirect instead of resolve. A sibling .html file is served at the
  // bare path with a 200, which is the URL in ROUTE_SEO and the sitemap.
  const outFile =
    pathname === '/'
      ? join(distDir, 'index.html')
      : join(distDir, `${pathname.slice(1)}.html`);

  const html = injectBody(injectTags(template, seo, pathname), pathname, seo);
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, html);
  console.log(`  prerendered: ${pathname}`);
}

// Generate sitemap.xml
const sitemapEntries = Object.entries(ROUTE_SEO)
  .filter(([, seo]) => !seo.excludeFromSitemap)
  .filter(([pathname]) => {
    if (pathname.startsWith('/blog/')) {
      const slug = pathname.replace('/blog/', '');
      const date = BLOG_POST_DATES[slug];
      if (date && date > TODAY) return false;
    }
    return true;
  })
  .map(([pathname, seo]) => {
    const lastmod = new Date().toISOString().slice(0, 10);
    const priority = seo.priority ?? 0.5;
    const changefreq = seo.changefreq ?? 'monthly';
    return `  <url>
    <loc>${SITE_URL_EXPORT}${pathname}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority.toFixed(1)}</priority>
  </url>`;
  })
  .join('\n');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries}
</urlset>
`;

writeFileSync(join(distDir, 'sitemap.xml'), sitemap);
writeFileSync(join(process.cwd(), 'public', 'sitemap.xml'), sitemap);
console.log('  generated: sitemap.xml');

console.log('Prerender complete.');
