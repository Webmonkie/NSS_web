export const categories = [
  'Games & Interactive Experiences',
  'AI & Digital Products',
  'Creative Technology & Tools',
  'Experimental R&D',
] as const;

export const developmentStatuses = [
  'Concept', 'Experimental', 'Prototype', 'In Development', 'Released', 'Archived',
] as const;

export type Category = typeof categories[number];
export type DevelopmentStatus = typeof developmentStatuses[number];
export type ImageAsset = { src: string; alt: string };
export type ProjectMedia = (
  { type: 'image' } & ImageAsset
  | { type: 'video'; src: string; poster?: string; captions?: string }
  | { type: 'comparison'; before: ImageAsset; after: ImageAsset }
) & { caption?: string };

export type Project = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  overview?: string;
  experiment?: string;
  approach?: string;
  category: Category;
  tags: string[];
  technologies?: string[];
  developmentStatus: DevelopmentStatus;
  statusNote?: string;
  publicationStatus: 'draft' | 'published';
  archive: boolean;
  cover?: ProjectMedia;
  media?: ProjectMedia[];
  links?: { label: string; url: string; primary?: boolean }[];
  featured: boolean;
  displayOrder: number;
  showInPortfolio: boolean;
  portfolioSummary?: string;
  portfolioNarrative?: string;
  lastUpdated?: string;
  editorialNote?: string;
};

const requiredText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

export const isMediaPath = (value: unknown): value is string =>
  typeof value === 'string' && /^\/(?:images|lab-media)\/[\w/-]+(?:\.[\w-]+)+$/i.test(value)
  && !value.includes('//');

function isWebUrl(value: unknown): value is string {
  if (!requiredText(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function mediaPaths(media: ProjectMedia): string[] {
  if (media.type === 'comparison') return [media.before.src, media.after.src];
  if (media.type === 'video') return [media.src, media.poster, media.captions].filter(Boolean);
  return [media.src];
}

function validImage(asset: ImageAsset, decorative = false) {
  return asset && (isMediaPath(asset.src) || isWebUrl(asset.src))
    && (decorative ? typeof asset.alt === 'string' : requiredText(asset.alt));
}

function validMedia(media: ProjectMedia, cover = false): boolean {
  if (!media || (media.caption !== undefined && !requiredText(media.caption))) return false;
  switch (media.type) {
    case 'image': return validImage(media, cover);
    case 'comparison': return validImage(media.before) && validImage(media.after);
    case 'video':
      return (isMediaPath(media.src) || isWebUrl(media.src))
        && (!media.poster || isMediaPath(media.poster) || isWebUrl(media.poster))
        && (!media.captions || isMediaPath(media.captions));
    default: return false;
  }
}

export function validateCatalogue(data: unknown): asserts data is Project[] {
  if (!Array.isArray(data)) throw new Error('The catalogue must be a JSON array.');
  const ids = new Set<string>();
  const slugs = new Set<string>();
  for (const project of data as Project[]) {
    const fail = (message: string) => { throw new Error(`${project?.id || 'Project'}: ${message}`); };
    if (!project || !requiredText(project.id) || !requiredText(project.title)) fail('ID and title are required.');
    if (typeof project.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug) || project.slug === 'editor') fail('Invalid or reserved slug.');
    if (ids.has(project.id) || slugs.has(project.slug)) fail('IDs and slugs must be unique.');
    ids.add(project.id);
    slugs.add(project.slug);
    if (!categories.includes(project.category) || !developmentStatuses.includes(project.developmentStatus)) fail('Unknown category or development status.');
    if (!['published', 'draft'].includes(project.publicationStatus)) fail('Choose a publication status.');
    if (typeof project.summary !== 'string' || (project.publicationStatus === 'published' && !requiredText(project.summary))) fail('Published projects require a summary.');
    if (![project.archive, project.featured, project.showInPortfolio].every(flag => typeof flag === 'boolean') || !Number.isSafeInteger(project.displayOrder)) fail('Check feature, archive, portfolio and ordering fields.');
    for (const list of [project.tags, project.technologies ?? []]) {
      if (!Array.isArray(list) || !list.every(requiredText)) fail('Tags and technologies must be lists of text.');
    }
    const optionalText = [project.overview, project.experiment, project.approach, project.statusNote, project.portfolioSummary, project.portfolioNarrative, project.editorialNote];
    if (optionalText.some(value => value !== undefined && !requiredText(value))) fail('Optional text fields must contain text when provided.');
    if (project.lastUpdated !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(project.lastUpdated)) fail('Use YYYY-MM-DD for the last updated date.');
    if (project.cover !== undefined && !validMedia(project.cover, true)) fail('Check cover media.');
    if (project.media !== undefined && (!Array.isArray(project.media) || !project.media.every(item => validMedia(item)))) fail('Check gallery media and image descriptions.');
    if (project.links !== undefined && (!Array.isArray(project.links) || !project.links.every(link =>
      link && requiredText(link.label) && isWebUrl(link.url) && (link.primary === undefined || typeof link.primary === 'boolean')
    ))) fail('Links require labels and HTTPS URLs.');
    if ((project.links?.filter(link => link.primary).length ?? 0) > 1) fail('Choose one primary link.');
  }
}

export function publishedProjects(records: Project[]): Project[] {
  return records.filter(project => project.publicationStatus === 'published')
    .map(({ editorialNote, ...project }) => project)
    .sort((a, b) => a.displayOrder - b.displayOrder || a.title.localeCompare(b.title));
}

export function isArchivedProject(project: Pick<Project, 'archive' | 'developmentStatus'>): boolean {
  return project.archive || project.developmentStatus === 'Archived';
}
