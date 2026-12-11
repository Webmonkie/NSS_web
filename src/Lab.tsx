import { useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import projects from 'virtual:studio-projects';
import { categories, isArchivedProject } from '../catalogue/schema';
import type { Category, ImageAsset, Project, ProjectMedia } from '../catalogue/schema';

const panel = 'overflow-hidden rounded-2xl border border-white/10 bg-[#101010]';
const container = 'mx-auto max-w-7xl px-5 sm:px-8';
const heading = 'font-display font-bold tracking-tight';
export const labAction = 'inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-medium hover:border-neon-pink focus-visible:outline-2 focus-visible:outline-[#00f0ff]';
export const localEditor = import.meta.env.DEV && ['127.0.0.1', 'localhost'].includes(window.location.hostname);
const fallback = '/lab-media/lab-default-cover.jpg';

function ProjectImage({ image, thumbnail = false, onFailure }: { image: ImageAsset; thumbnail?: boolean; onFailure?: () => void }) {
  const [failed, setFailed] = useState(false);
  if (failed && (!thumbnail || image.src === fallback)) return null;
  return <img src={failed ? fallback : image.src} alt={thumbnail ? '' : image.alt}
    className={thumbnail ? 'aspect-video w-full object-cover' : 'mx-auto block h-auto max-h-[75vh] w-auto max-w-full object-contain'}
    loading={thumbnail ? 'lazy' : undefined} decoding="async" onError={() => { setFailed(true); onFailure?.(); }} />;
}

function Media({ asset }: { asset: ProjectMedia }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <figure className={panel}>
      {asset.type === 'image' && <ProjectImage key={asset.src} image={asset} onFailure={() => setFailed(true)} />}
      {asset.type === 'video' && (
        <video aria-label={asset.caption || 'Project demonstration'} className="mx-auto block max-h-[75vh] w-full" src={asset.src}
          poster={asset.poster} controls playsInline preload="metadata" onError={() => setFailed(true)}>
          {asset.captions && <track kind="captions" src={asset.captions} srcLang="en" label="English" default />}
        </video>
      )}
      {asset.type === 'comparison' && (
        <div className="grid gap-px bg-white/10 sm:grid-cols-2">
          {([['Before', asset.before], ['After', asset.after]] as const).map(([label, image]) => (
            <div key={label} className="flex flex-col items-start gap-3 bg-[#101010] p-4">
              <span className="text-sm font-medium text-gray-300">{label}</span>
              <ProjectImage key={image.src} image={image} onFailure={() => setFailed(true)} />
            </div>
          ))}
        </div>
      )}
      {asset.caption && <figcaption className="px-5 py-3 text-sm text-gray-400">{asset.caption}</figcaption>}
    </figure>
  );
}

function coverThumbnail(cover?: ProjectMedia): ImageAsset {
  if (cover?.type === 'image') return cover;
  if (cover?.type === 'comparison') return cover.after;
  return { src: (cover?.type === 'video' && cover.poster) || fallback, alt: '' };
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className={panel + ' min-w-0 hover:border-neon-pink/55 transition-colors'}>
      <a className="group block h-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#00f0ff]"
        href={`/lab/${project.slug}/`}>
        <ProjectImage key={project.slug} image={coverThumbnail(project.cover)} thumbnail />
        <div className="space-y-3 p-5 sm:p-6">
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-400">
            <span className="text-[#00f0ff]">{project.category}</span>
            <span>{project.developmentStatus}</span>
          </div>
          <h3 className={heading + ' flex items-start justify-between gap-3 text-lg'}>
            {project.title}
            <ArrowUpRight aria-hidden="true" className="mt-1 size-4 shrink-0 text-gray-400 group-hover:text-neon-pink" />
          </h3>
          <p className="text-sm leading-relaxed text-gray-300">{project.summary}</p>
          {!!project.tags.length && <p className="text-xs leading-relaxed text-gray-400">{project.tags.slice(0, 3).join(' · ')}</p>}
        </div>
      </a>
    </article>
  );
}

function ProjectGrid({ entries }: { entries: Project[] }) {
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {entries.map(project => <ProjectCard key={project.id} project={project} />)}
  </div>;
}

function featuredProjects(entries: Project[]) {
  return entries.filter(project => project.featured)
    .sort((a, b) => Number(Boolean(b.cover)) - Number(Boolean(a.cover)));
}

export function HomeLab() {
  const featured = featuredProjects(projects);
  return (
    <section id="lab" className="scroll-mt-16 border-y border-white/5 bg-[#0a0a0a] py-20">
      <div className={container}>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <h2 className={heading + ' mb-3 text-2xl sm:text-3xl'}>The Lab</h2>
            <p className="max-w-2xl leading-relaxed text-gray-300">Independent games, creative tools and digital experiments developed in-house at Neon Shaman Studios.</p>
          </div>
          <a className={labAction} href="/lab/">Browse the catalogue <ArrowRight aria-hidden="true" size={16} /></a>
        </div>
        <ProjectGrid entries={featured.slice(0, 3)} />
      </div>
    </section>
  );
}

export function LabIndex() {
  const [archive, setArchive] = useState(false);
  const [category, setCategory] = useState<Category | 'All categories'>('All categories');
  const entries = projects.filter(project => isArchivedProject(project) === archive &&
    (category === 'All categories' || category === project.category));
  const featured = featuredProjects(entries);
  const other = entries.filter(project => !project.featured);
  return (
    <div className={container + ' pb-20 pt-28 sm:pt-36'}>
      <div className="mb-10 max-w-3xl">
        <p className="mb-3 font-mono text-sm text-[#00f0ff]">Neon Shaman Studios</p>
        <h1 className={heading + ' mb-5 text-4xl sm:text-6xl'}>The Lab</h1>
        <p className="text-base leading-relaxed text-gray-300 sm:text-lg">
          The studio’s independent research and development catalogue spans games, AI, software and moving image. It brings together projects in development, prototypes and experiments in interaction design and procedural systems.
        </p>
      </div>
      <div className="mb-8 flex flex-wrap items-end gap-4 border-b border-white/10 pb-6">
        <div role="group" aria-label="Project collection" className="flex flex-wrap gap-2">
          {['Current work', 'Archive'].map((label, index) => (
            <button key={label} type="button" onClick={() => setArchive(Boolean(index))} aria-pressed={archive === Boolean(index)}
              className={labAction + ' aria-pressed:border-neon-pink aria-pressed:bg-neon-pink/15'}>{label}</button>
          ))}
        </div>
        <label className="grid max-w-full gap-1 text-sm text-gray-300">
          Category
          <select value={category} onChange={event => setCategory(event.target.value as typeof category)}
            className="min-h-11 max-w-full rounded-xl border border-white/20 bg-[#121212] px-3 text-white">
            {['All categories', ...categories].map(item => <option key={item}>{item}</option>)}
          </select>
        </label>
        {localEditor && <a className={labAction + ' sm:ml-auto'} href="/lab/editor/">Edit catalogue</a>}
      </div>
      <p className="sr-only" aria-live="polite">{entries.length} projects</p>
      {!entries.length && <p className="text-gray-300">No projects in this category.</p>}
      {!!featured.length && !archive && (
        <section className="mb-10">
          <h2 className={heading + ' mb-5 text-xl'}>Featured projects</h2>
          <ProjectGrid entries={featured} />
        </section>
      )}
      {!!(archive ? entries : other).length && (
        <section>
          <h2 className={heading + ' mb-5 text-xl'}>{archive ? 'Studio archive' : featured.length ? 'More projects' : 'Projects'}</h2>
          <ProjectGrid entries={archive ? entries : other} />
        </section>
      )}
    </div>
  );
}

function CopySection({ title, body }: { title: string; body?: string }) {
  if (!body) return null;
  return <section>
    <h2 className={heading + ' mb-3 text-xl'}>{title}</h2>
    <p className="whitespace-pre-line leading-relaxed text-gray-300">{body}</p>
  </section>;
}

export function ProjectDetail({ project, preview = false }: { project: Project; preview?: boolean }) {
  const primary = project.links?.find(link => link.primary);
  const otherLinks = project.links?.filter(link => !link.primary);
  return (
    <article className={container + ' space-y-8 break-words pb-20 pt-28 sm:space-y-10 sm:pt-36'}>
      <header className="max-w-4xl space-y-4">
        <div className="flex flex-wrap gap-3">
          <a className={labAction} href="/lab/"><ArrowLeft aria-hidden="true" size={16} /> The Lab</a>
          {localEditor && !preview && <a className={labAction} href={`/lab/editor/?project=${project.slug}`}>Edit project</a>}
        </div>
        <p className="text-sm font-medium text-[#00f0ff]">{project.category} · {project.developmentStatus}</p>
        <h1 className={heading + ' text-4xl sm:text-6xl'}>{project.title}</h1>
        <p className="max-w-3xl text-lg leading-relaxed text-gray-300 sm:text-xl">{project.summary}</p>
        {!!project.tags.length && (
          <ul aria-label="Tags" className="flex flex-wrap gap-2">
            {project.tags.map((tag, index) => <li className="rounded-full border border-white/15 px-3 py-1 text-xs text-gray-300" key={index}>{tag}</li>)}
          </ul>
        )}
        {primary && <a className={labAction} href={primary.url}>{primary.label} <ArrowUpRight aria-hidden="true" size={16} /></a>}
      </header>
      {project.cover && <Media key={JSON.stringify(project.cover)} asset={project.cover} />}
      <div className="max-w-3xl space-y-8">
        <CopySection title="Overview" body={project.overview} />
        <CopySection title="The Experiment" body={project.experiment} />
        <CopySection title="Development & Approach" body={project.approach} />
      </div>
      {!!project.media?.length && (
        <section className="[&:not(:has(figure))]:hidden">
          <h2 className={heading + ' mb-4 text-xl'}>Media & Demonstrations</h2>
          <div className="grid gap-4">{project.media.map((item, index) => <Media key={index + JSON.stringify(item)} asset={item} />)}</div>
        </section>
      )}
      <div className="max-w-3xl space-y-8">
        <CopySection title="Technologies" body={project.technologies?.join(' · ')} />
        <CopySection title="Current Status" body={project.statusNote} />
        {!!otherLinks?.length && (
          <section>
            <h2 className={heading + ' mb-3 text-xl'}>External Links</h2>
            <ul className="flex flex-wrap gap-3">{otherLinks.map((link, index) => (
              <li key={index}><a className={labAction} href={link.url}>{link.label} <ArrowUpRight aria-hidden="true" size={16} /></a></li>
            ))}</ul>
          </section>
        )}
      </div>
    </article>
  );
}

export function LabMissing() {
  return <section className={container + ' min-h-[60vh] space-y-5 pb-24 pt-32'}>
    <h1 className={heading + ' text-3xl'}>Project unavailable</h1>
    <a className={labAction} href="/lab/"><ArrowLeft aria-hidden="true" size={16} /> Browse The Lab</a>
  </section>;
}
