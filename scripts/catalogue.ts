import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { validateCatalogue, publishedProjects, mediaPaths, isMediaPath } from '../catalogue/schema';
import type { Project } from '../catalogue/schema';
import { buildProjectFeed, projectFeedPath } from './project-feed';

const source = path.resolve('catalogue/projects.json');
const moduleName = 'virtual:studio-projects';
const virtualId = '\0' + moduleName;

export function readCatalogue() {
  const records: unknown = JSON.parse(fs.readFileSync(source, 'utf8').replace(/^\uFEFF/, ''));
  validateCatalogue(records);
  for (const project of records) {
    const media = [...(project.cover ? [project.cover] : []), ...(project.media ?? [])];
    for (const url of media.flatMap(mediaPaths).filter(isMediaPath)) {
      const file = url.startsWith('/images/') ? '.' + url : 'public' + url;
      if (!fs.existsSync(file)) throw new Error(`${project.id}: Missing asset ${url}`);
    }
  }
  return records;
}

const labSummary = 'Independent games, creative tools, AI, software and interaction design research from Neon Shaman Studios.';

function routeHtml(html: string, url: string, title: string, description: string) {
  const escape = (value: string) => value.replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]!);
  return html.replace(/<title>[^<]*<\/title>/, () => `<title>${escape(title)}</title>`)
    .replace(/(<link rel="canonical" href=")[^"]*/, (_, prefix) => prefix + url)
    .replace(/(<meta (?:name|property)="(?:og:url)" content=")[^"]*/, (_, prefix) => prefix + url)
    .replace(/(<meta (?:name|property)="(?:og:|twitter:)?description" content=")[^"]*/g, (_, prefix) => prefix + escape(description))
    .replace(/(<meta (?:name|property)="(?:og|twitter):title" content=")[^"]*/g, (_, prefix) => prefix + escape(title))
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '');
}

export function studioCatalogue(): Plugin {
  let production = false;
  let studioOrigin: string;
  let buildRecords: Project[];

  return {
    name: 'studio-catalogue',
    configResolved(config) {
      production = config.command === 'build';
    },
    buildStart() {
      if (!production) return;
      this.addWatchFile(source);
      buildRecords = readCatalogue();
      const html = fs.readFileSync('index.html', 'utf8');
      const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
      if (!canonical || !canonical.startsWith('https://')) {
        throw new Error('The studio homepage needs an HTTPS canonical URL to generate project links.');
      }
      studioOrigin = new URL(canonical).origin;
    },
    resolveId(id) {
      if (id === moduleName) return virtualId;
    },
    load(id) {
      if (id === virtualId) {
        const records = production ? buildRecords : readCatalogue();
        return `export default ${JSON.stringify(publishedProjects(records))};`;
      }
    },
    configureServer(server) {
      server.watcher.add(source);
    },
    handleHotUpdate(ctx) {
      if (path.normalize(ctx.file) !== source) return;
      const catalogue = ctx.server.moduleGraph.getModuleById(virtualId);
      if (catalogue) return [catalogue];
    },
    generateBundle() {
      const feed = buildProjectFeed(buildRecords, studioOrigin);
      this.emitFile({ type: 'asset', fileName: projectFeedPath, source: JSON.stringify(feed, null, 2) + '\n' });
      // Preserve the existing /images URLs in static builds.
      for (const image of fs.readdirSync('images', { withFileTypes: true })) {
        if (image.isFile()) this.emitFile({
          type: 'asset', fileName: `images/${image.name}`, source: fs.readFileSync(`images/${image.name}`),
        });
      }
    },
    writeBundle({ dir = 'dist' }, bundle) {
      const entry = bundle['index.html'];
      if (entry?.type !== 'asset') throw new Error('Missing studio entry HTML.');
      const routes = [
        { route: 'lab', title: 'The Lab', summary: labSummary },
        ...publishedProjects(buildRecords).map(project => ({
          route: `lab/${project.slug}`, title: project.title, summary: project.summary,
        })),
      ];
      const html = typeof entry.source === 'string' ? entry.source : Buffer.from(entry.source).toString('utf8');
      for (const { route, title, summary } of routes) {
        const folder = path.join(dir, route);
        fs.mkdirSync(folder, { recursive: true });
        const url = new URL(`/${route}/`, studioOrigin).href;
        fs.writeFileSync(path.join(folder, 'index.html'), routeHtml(html, url, title + ' | Neon Shaman Studios', summary));
      }
    },
  };
}
