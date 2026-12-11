import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { readCatalogue } from './catalogue';
import { buildProjectFeed, projectFeedPath } from './project-feed';

const studioOrigin = 'https://neonshamanstudio.com';
const legacyHost = /\bneonshaman\.studio\b/i;
const feed = readFileSync(`dist/${projectFeedPath}`, 'utf8');
const expected = buildProjectFeed(readCatalogue(), studioOrigin);

// Validate the full public schema and field allowlist against the validated catalogue.
assert.deepStrictEqual(JSON.parse(feed), JSON.parse(JSON.stringify(expected)));
assert.ok(!legacyHost.test(feed), 'Feed references the previous studio domain');

for (const route of ['/', '/lab/', ...expected.projects.map(project => new URL(project.canonicalUrl).pathname)]) {
  const url = new URL(route, studioOrigin).href;
  const html = readFileSync(`dist${route}index.html`, 'utf8');
  assert.ok(!legacyHost.test(html), `Previous studio domain in ${route}`);
  const canonical = route === '/' ? studioOrigin : url;
  assert.ok(html.includes(`rel="canonical" href="${canonical}"`), `Wrong canonical for ${route}`);
  assert.ok(html.includes(`property="og:url" content="${canonical}"`), `Wrong Open Graph URL for ${route}`);
}

assert.ok(existsSync('dist/api/v1/.htaccess'), 'Missing public feed hosting configuration');
console.log(`Verified BEACON v1 feed with ${expected.projectCount} public projects.`);
