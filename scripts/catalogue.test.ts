import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isMediaPath, publishedProjects, validateCatalogue } from '../catalogue/schema';
import { readCatalogue } from './catalogue';
import { buildProjectFeed } from './project-feed';
import type { Project } from '../catalogue/schema';

const studioOrigin = 'https://neonshamanstudio.com';

test('catalogue records and local media validate', () => {
  assert.doesNotThrow(readCatalogue);
});

test('public projection omits drafts and editorial notes while retaining archive and portfolio fields', () => {
  const records = readCatalogue();
  const sample = records.find(project => project.id === 'vietnam-driving-simulator')!;
  const projections = publishedProjects([
    { ...sample, editorialNote: 'Private test note' },
    { ...sample, id: 'private', slug: 'private', publicationStatus: 'draft' },
  ]);
  assert.equal(projections.length, 1);
  assert.equal(projections[0].archive, true);
  assert.equal(projections[0].showInPortfolio, sample.showInPortfolio);
  assert.equal(Object.hasOwn(projections[0], 'editorialNote'), false);
});

test('invalid identities, published summaries and unsafe media references are rejected', () => {
  const [sample] = readCatalogue();
  assert.throws(() => validateCatalogue([sample, { ...sample }]), /must be unique/);
  assert.throws(() => validateCatalogue([{ ...sample, slug: 'editor' }]), /reserved slug/);
  assert.throws(() => validateCatalogue([{ ...sample, summary: ' ' }]), /summary/);
  assert.equal(isMediaPath('/lab-media/../projects.json'), false);
  assert.throws(() => validateCatalogue([{ ...sample, links: [{ label: 'Invalid', url: 'javascript:open()' }] }]), /HTTPS/);
});

test('cover and gallery support images, videos and before-and-after pairs', () => {
  const [sample] = readCatalogue();
  const image = { src: '/lab-media/test.webp', alt: 'Test image' };
  const media = [
    { type: 'image', ...image },
    { type: 'video', src: '/lab-media/test.mp4', captions: '/lab-media/test.vtt' },
    { type: 'comparison', before: image, after: image },
  ];
  assert.doesNotThrow(() => validateCatalogue([{ ...sample, media }]));
  assert.throws(() => validateCatalogue([{ ...sample, media: [{ type: 'comparison', before: image, after: { ...image, alt: '' } }] }]), /image descriptions/);
});

test('feed exports exactly the eligible records in display order with unique IDs', () => {
  const records = readCatalogue();
  const feed = buildProjectFeed(records, studioOrigin);
  const ids = feed.projects.map(project => project.id);
  const expected = publishedProjects(records).filter(project => project.showInPortfolio === true);
  assert.equal(feed.schemaVersion, 1);
  assert.equal(feed.studioId, 'neon-shaman-studios');
  assert.equal(feed.projectCount, ids.length);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(ids, expected.map(project => project.id));
  for (const project of feed.projects) {
    assert.equal(project.canonicalUrl, `${studioOrigin}/lab/${project.slug}/`);
  }
});

test('feed excludes opted-out and draft archive records and normalises archive status', () => {
  const [sample] = readCatalogue();
  const archive: Project = { ...sample, archive: true, publicationStatus: 'published', showInPortfolio: true };
  const feed = buildProjectFeed([
    archive,
    { ...archive, id: 'draft', publicationStatus: 'draft' },
    { ...archive, id: 'opt-out', showInPortfolio: false },
    { ...archive, id: 'archived-status', archive: false, developmentStatus: 'Archived' },
  ], studioOrigin);
  assert.deepEqual(feed.projects.map(({ id, archive }) => [id, archive]), [
    [archive.id, true], ['archived-status', true],
  ]);
});

test('feed emits only approved fields and omits unavailable optional fields', () => {
  const record = {
    id: 'example', slug: 'example', title: 'Example', summary: 'Example summary.',
    category: 'Experimental R&D', tags: [], developmentStatus: 'Prototype',
    archive: false, featured: false, displayOrder: 1, publicationStatus: 'published', showInPortfolio: true,
    portfolioSummary: 'Portfolio summary', portfolioNarrative: 'Portfolio narrative', lastUpdated: '2026-12-11',
    editorialNote: 'Private note', statusNote: 'Status detail', editorState: { savedAt: 'C:\\private\\project.json' },
  } as const;
  const source = { ...record, tags: [...record.tags] };
  validateCatalogue([source]);
  const [project] = JSON.parse(JSON.stringify(buildProjectFeed([source], studioOrigin))).projects;
  assert.deepEqual(project, {
    id: 'example', slug: 'example', title: 'Example', summary: 'Example summary.',
    category: 'Experimental R&D', tags: [], developmentStatus: 'Prototype', archive: false,
    canonicalUrl: `${studioOrigin}/lab/example/`, featured: false, displayOrder: 1,
    portfolioSummary: 'Portfolio summary', portfolioNarrative: 'Portfolio narrative', lastUpdated: '2026-12-11',
  });
});

test('feed makes all media URLs portable and drops extra nested fields', () => {
  const [sample] = readCatalogue();
  const image = { src: '/images/test.webp', alt: 'Example image', sourceFile: 'C:\\private\\test.psd' };
  const external = 'https://media.example.org/test.webp?format=original';
  const video = {
    type: 'video', src: '/lab-media/video.mp4', poster: external, captions: '/lab-media/video.vtt',
    caption: 'Demonstration', privateNote: 'private video note',
  } as const;
  const source: Project = {
    ...sample, showInPortfolio: true, publicationStatus: 'published',
    cover: { type: 'image', ...image },
    media: [video, { type: 'comparison', before: image, after: { ...image, src: external } }],
    links: [{ ...{ adminUrl: 'https://localhost/admin' }, label: 'Demo', url: 'https://example.org/demo', primary: true }],
  };
  validateCatalogue([source]);
  const [project] = JSON.parse(JSON.stringify(buildProjectFeed([source], studioOrigin))).projects;
  const publicImage = { src: studioOrigin + image.src, alt: image.alt };
  assert.deepEqual(project.cover, { type: 'image', ...publicImage });
  assert.deepEqual(project.media, [
    { type: 'video', src: studioOrigin + video.src, poster: external, captions: studioOrigin + video.captions, caption: video.caption },
    { type: 'comparison', before: publicImage, after: { src: external, alt: image.alt } },
  ]);
  assert.deepEqual(project.links, [{ label: 'Demo', url: 'https://example.org/demo', primary: true }]);
  assert.throws(() => buildProjectFeed([
    { ...source, cover: { type: 'image', src: 'https://localhost/test.webp', alt: image.alt } },
  ], studioOrigin), /public HTTPS/);
});
