import { isMediaPath, isArchivedProject, publishedProjects } from '../catalogue/schema';
import type { ImageAsset, Project, ProjectMedia } from '../catalogue/schema';

export const projectFeedPath = 'api/v1/projects.json';

export function buildProjectFeed(records: Project[], studioOrigin: string) {
  function publicUrl(value: string) {
    if (isMediaPath(value)) return new URL(value, studioOrigin).href;
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password ||
      /(?:^|\.)(?:localhost|local)\.?$|^(?:127\.|0\.|\[::1\]$)/i.test(url.hostname)) {
      throw new Error('Project feed URLs must refer to public HTTPS resources.');
    }
    return value;
  }

  function image({ src, alt }: ImageAsset): ImageAsset {
    return { src: publicUrl(src), alt };
  }

  function media(item: ProjectMedia): ProjectMedia {
    const { type, caption } = item;
    switch (type) {
      case 'image':
        return { type, ...image(item), caption };
      case 'video':
        return {
          type, src: publicUrl(item.src), caption,
          poster: item.poster ? publicUrl(item.poster) : undefined,
          captions: item.captions ? publicUrl(item.captions) : undefined,
        };
      case 'comparison':
        return { type, before: image(item.before), after: image(item.after), caption };
    }
  }

  const projects = publishedProjects(records)
    .filter(project => project.showInPortfolio === true)
    .map(project => ({
      id: project.id,
      slug: project.slug,
      title: project.title,
      summary: project.summary,
      overview: project.overview,
      experiment: project.experiment,
      approach: project.approach,
      category: project.category,
      tags: project.tags,
      technologies: project.technologies,
      developmentStatus: project.developmentStatus,
      archive: isArchivedProject(project),
      cover: project.cover ? media(project.cover) : undefined,
      media: project.media?.map(media),
      links: project.links?.map(({ label, url, primary }) => ({ label, url: publicUrl(url), primary })),
      canonicalUrl: new URL(`/lab/${project.slug}/`, studioOrigin).href,
      featured: project.featured,
      displayOrder: project.displayOrder,
      portfolioSummary: project.portfolioSummary,
      portfolioNarrative: project.portfolioNarrative,
      lastUpdated: project.lastUpdated,
    }));

  return {
    schemaVersion: 1,
    studioId: 'neon-shaman-studios',
    projectCount: projects.length,
    projects,
  };
}
