import { useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { Save } from 'lucide-react';
import { categories, developmentStatuses, validateCatalogue } from '../catalogue/schema';
import type { Project, ProjectMedia } from '../catalogue/schema';
import { labAction, ProjectDetail } from './Lab';

type CatalogueHandle = {
  name: string;
  getFile(): Promise<File>;
  createWritable(options?: { mode: 'exclusive' }): Promise<{
    write(value: string): Promise<void>;
    close(): Promise<void>;
    abort(): Promise<void>;
  }>;
};

const filePicker = (window as Window & {
  showOpenFilePicker?: (options: { multiple: boolean; types: { description: string; accept: Record<string, string[]> }[] }) => Promise<CatalogueHandle[]>;
}).showOpenFilePicker;
const inputClass = 'w-full min-h-11 rounded-lg border border-white/20 bg-[#151515] px-3 py-2 text-white focus:border-neon-pink';
const focusPanel = 'space-y-4 rounded-2xl border border-white/10 bg-[#101010] p-4 sm:p-6';

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block space-y-1.5 text-sm text-gray-300"><span>{label}</span>{children}</label>;
}

function MediaFields({ item, onChange, onRemove }: { item: ProjectMedia; onChange: (item: ProjectMedia) => void; onRemove: () => void }) {
  function changeType(type: ProjectMedia['type']) {
    const caption = item.caption;
    switch (type) {
      case 'comparison': return onChange({ type, before: { src: '', alt: '' }, after: { src: '', alt: '' }, caption });
      case 'video': return onChange({ type, src: '', caption });
      case 'image': return onChange({ type, src: '', alt: '', caption });
    }
  }
  return <fieldset className="space-y-3 rounded-xl border border-white/15 p-3">
    <legend className="px-1 text-sm text-gray-300">Media item</legend>
    <Field label="Format">
      <select className={inputClass} value={item.type} onChange={event => changeType(event.target.value as ProjectMedia['type'])}>
        <option value="image">Image</option><option value="video">Video</option><option value="comparison">Comparison</option>
      </select>
    </Field>
    {item.type === 'comparison' ? (['before', 'after'] as const).map(side => (
      <div key={side} className="grid gap-3 sm:grid-cols-2">
        <Field label={`Image path (${side})`}><input className={inputClass} value={item[side].src}
          onChange={event => onChange({ ...item, [side]: { ...item[side], src: event.target.value } })} /></Field>
        <Field label={`Image description (${side})`}><input className={inputClass} value={item[side].alt}
          onChange={event => onChange({ ...item, [side]: { ...item[side], alt: event.target.value } })} /></Field>
      </div>
    )) : (
      <>
        <Field label={item.type === 'video' ? 'Video file URL or path' : 'Image URL or path'}><input className={inputClass} value={item.src}
          onChange={event => onChange({ ...item, src: event.target.value })} /></Field>
        {item.type === 'image' && <Field label="Image description"><input className={inputClass} value={item.alt}
          onChange={event => onChange({ ...item, alt: event.target.value })} /></Field>}
        {item.type === 'video' && <>
          <Field label="Video poster path"><input className={inputClass} value={item.poster ?? ''}
            onChange={event => onChange({ ...item, poster: event.target.value || undefined })} /></Field>
          <Field label="Caption track (.vtt)"><input className={inputClass} value={item.captions ?? ''}
            onChange={event => onChange({ ...item, captions: event.target.value || undefined })} /></Field>
        </>}
      </>
    )}
    <Field label="Caption"><input className={inputClass} value={item.caption ?? ''}
      onChange={event => onChange({ ...item, caption: event.target.value || undefined })} /></Field>
    <button type="button" className={labAction} onClick={onRemove}>Remove media</button>
  </fieldset>;
}

const newImage: ProjectMedia = { type: 'image', src: '', alt: '' };
const textFields = [
  ['summary', 'Short summary'], ['overview', 'Overview'], ['experiment', 'The experiment'], ['approach', 'Development and approach'],
  ['statusNote', 'Current status detail'], ['portfolioSummary', 'Portfolio summary'], ['portfolioNarrative', 'Portfolio narrative'],
  ['editorialNote', 'Private editorial note'],
] as const;

export default function LabEditor({ slug }: { slug: string | null }) {
  const [records, setRecords] = useState<Project[]>([]);
  const [project, setProject] = useState<Project>();
  const [handle, setHandle] = useState<CatalogueHandle>();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const snapshot = useRef('');
  const dirty = project !== undefined && project !== records.find(record => record.id === project.id);
  const fileInput = useRef<HTMLInputElement>(null);

  async function load(file: File, writable?: CatalogueHandle) {
    if (file.name !== 'projects.json') throw new Error('Choose catalogue/projects.json from this checkout.');
    const content = await file.text();
    const parsed: unknown = JSON.parse(content.replace(/^\uFEFF/, ''));
    validateCatalogue(parsed);
    snapshot.current = content;
    setHandle(writable);
    setRecords(parsed);
    setProject(parsed.find(record => record.slug === slug) ?? parsed[0]);
    setMessage(parsed.length ? 'Catalogue open.' : 'Add a project record to the source JSON to start editing.');
  }

  async function openFile() {
    if (dirty && !window.confirm('Discard unsaved changes and open another file?')) return;
    setError('');
    if (!filePicker) {
      fileInput.current?.click();
      return;
    }
    try {
      const [selected] = await filePicker.call(window, { multiple: false, types: [{ description: 'Project catalogue', accept: { 'application/json': ['.json'] } }] });
      await load(await selected.getFile(), selected);
    } catch (failure) {
      if (failure instanceof DOMException && failure.name === 'AbortError') return;
      if (failure instanceof DOMException && ['SecurityError', 'NotAllowedError'].includes(failure.name)) {
        fileInput.current?.click();
        return;
      }
      setError(failure instanceof Error ? failure.message : String(failure));
    }
  }

  function update(fields: Partial<Project>) {
    setProject(previous => previous && ({ ...previous, ...fields }));
    setMessage('');
  }

  function choose(id: string) {
    if (dirty && !window.confirm('Discard unsaved changes to this project?')) return;
    setPreview(false);
    setError('');
    setMessage('');
    setProject(records.find(record => record.id === id));
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!project || busy) return;
    setMessage('');
    setError('');
    setBusy(true);
    try {
      const date = new Date();
      const lastUpdated = [date.getFullYear(), date.getMonth() + 1, date.getDate()]
        .map(part => String(part).padStart(2, '0')).join('-');
      const savedProject = { ...project, lastUpdated };
      const updated = records.map(record => record.id === project.id ? savedProject : record);
      validateCatalogue(updated);
      const content = JSON.stringify(updated, null, 2) + '\n';
      if (handle) {
        const writer = await handle.createWritable({ mode: 'exclusive' });
        try {
          if (await (await handle.getFile()).text() !== snapshot.current) {
            throw new Error('The source file changed on disk. Reopen the latest file before saving.');
          }
          await writer.write(content);
          await writer.close();
        } catch (failure) {
          await writer.abort().catch(() => undefined);
          throw failure;
        }
        snapshot.current = content;
        setMessage('Saved to catalogue/projects.json.');
      } else {
        const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
        const download = document.createElement('a');
        download.href = url;
        download.download = 'projects.json';
        download.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        setMessage('Exported projects.json. Replace catalogue/projects.json with the download to apply your changes.');
      }
      setRecords(updated);
      setProject(savedProject);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : String(failure));
    } finally {
      setBusy(false);
    }
  }

  return <div className="mx-auto max-w-5xl space-y-6 px-5 pb-20 pt-28 sm:px-8 sm:pt-36">
    <a href="/lab/" className={labAction}>Back to The Lab</a>
    <h1 className="font-display text-3xl font-bold sm:text-5xl">Catalogue editor</h1>
    <p className="max-w-3xl leading-relaxed text-gray-300">Open <code>catalogue/projects.json</code> from the studio checkout. For new files, add your verified media to <code>public/lab-media/</code> and enter its <code>/lab-media/</code> path below.</p>
    <button type="button" className={labAction} onClick={openFile} disabled={busy}>Open projects.json</button>
    <input className="sr-only" hidden ref={fileInput} type="file" accept=".json" onChange={async event => {
      const file = event.target.files?.[0];
      event.target.value = '';
      if (!file) return;
      try { await load(file); } catch (failure) { setError(failure instanceof Error ? failure.message : String(failure)); }
    }} />
    {error && <p role="alert" className="rounded-lg bg-red-950/60 p-3 text-red-100">{error}</p>}
    {message && <p role="status" className="rounded-lg bg-white/5 p-3 text-gray-200">{message}</p>}
    {project && <form onSubmit={save} className="space-y-5">
      <fieldset disabled={busy} className="min-w-0 space-y-5">
        <div className={focusPanel}>
          <Field label="Project"><select className={inputClass} value={project.id} onChange={event => choose(event.target.value)}>
            {records.map(record => <option key={record.id} value={record.id}>{record.title}{record.publicationStatus === 'draft' ? ' (draft)' : ''}</option>)}
          </select></Field>
          <Field label="Title"><input required className={inputClass} value={project.title} onChange={event => update({ title: event.target.value })} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category"><select className={inputClass} value={project.category} onChange={event => update({ category: event.target.value as Project['category'] })}>
              {categories.map(item => <option key={item}>{item}</option>)}
            </select></Field>
            <Field label="Development status"><select className={inputClass} value={project.developmentStatus} onChange={event => update({ developmentStatus: event.target.value as Project['developmentStatus'] })}>
              {developmentStatuses.map(item => <option key={item}>{item}</option>)}
            </select></Field>
            <Field label="Publication"><select className={inputClass} value={project.publicationStatus} onChange={event => update({ publicationStatus: event.target.value as Project['publicationStatus'] })}>
              <option value="draft">Draft</option><option value="published">Published</option>
            </select></Field>
            <Field label="Display order"><input className={inputClass} type="number" required value={project.displayOrder}
              onChange={event => update({ displayOrder: event.target.value === '' ? NaN : Number(event.target.value) })} /></Field>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            {([['featured', 'Featured'], ['archive', 'Place in archive'], ['showInPortfolio', 'Show in professional portfolio']] as const).map(([key, label]) =>
              <label key={key} className="inline-flex min-h-10 items-center gap-2">
                <input type="checkbox" className="size-4 accent-neon-pink" checked={project[key]} onChange={event => update({ [key]: event.target.checked })} />{label}
              </label>)}
          </div>
          {([['tags', 'Tags (one per line)'], ['technologies', 'Technologies (one per line)']] as const).map(([key, label]) => (
            <Field key={key} label={label}><textarea key={project.id} className={inputClass} rows={3}
              defaultValue={project[key]?.join('\n') ?? ''}
              onChange={event => update({ [key]: event.target.value.split('\n').map(item => item.trim()).filter(Boolean) })} /></Field>
          ))}
        </div>
        <div className={focusPanel}>
          <h2 className="font-display text-lg font-bold">Project copy</h2>
          {textFields.map(([field, label]) => (
            <Field key={field} label={label}><textarea className={inputClass} rows={field === 'summary' ? 2 : 3} value={project[field] ?? ''}
              required={field === 'summary' && project.publicationStatus === 'published'}
              onChange={event => update({ [field]: field === 'summary' ? event.target.value : event.target.value || undefined })} /></Field>
          ))}
        </div>
        <div className={focusPanel}>
          <h2 className="font-display text-lg font-bold">Cover and gallery</h2>
          {project.cover ? <MediaFields item={project.cover} onChange={cover => update({ cover })} onRemove={() => update({ cover: undefined })} />
            : <button className={labAction} type="button" onClick={() => update({ cover: newImage })}>Add cover</button>}
          {(project.media ?? []).map((item, index) => <MediaFields key={index} item={item}
            onChange={updated => update({ media: project.media?.map((other, i) => i === index ? updated : other) })}
            onRemove={() => update({ media: project.media?.filter((_, i) => i !== index) })} />)}
          <button type="button" className={labAction} onClick={() => update({ media: [...(project.media ?? []), newImage] })}>Add gallery media</button>
        </div>
        <div className={focusPanel}>
          <h2 className="font-display text-lg font-bold">Project links</h2>
          {(project.links ?? []).map((link, index) => (
            <fieldset key={index} className="space-y-3 rounded-xl border border-white/15 p-3">
              <legend className="px-1 text-sm text-gray-300">Link</legend>
              <Field label="Label"><input className={inputClass} value={link.label}
                onChange={event => update({ links: project.links?.map((item, i) => i === index ? { ...item, label: event.target.value } : item) })} /></Field>
              <Field label="HTTPS URL"><input className={inputClass} type="url" value={link.url}
                onChange={event => update({ links: project.links?.map((item, i) => i === index ? { ...item, url: event.target.value } : item) })} /></Field>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={link.primary ?? false}
                  onChange={event => update({ links: project.links?.map((item, i) => ({ ...item, primary: i === index && event.target.checked })) })} />Primary link
              </label>
              <button type="button" className={labAction} onClick={() => update({ links: project.links?.filter((_, i) => i !== index) })}>Remove link</button>
            </fieldset>
          ))}
          <button type="button" className={labAction} onClick={() => update({ links: [...(project.links ?? []), { label: '', url: '' }] })}>Add link</button>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="submit" className={labAction + ' bg-neon-pink/40'} disabled={!dirty}><Save size={16} aria-hidden="true" /> {handle ? 'Save changes' : 'Export changes'}</button>
          <button type="button" className={labAction} aria-expanded={preview} onClick={() => {
            setError('');
            if (preview) return setPreview(false);
            try { validateCatalogue([project]); setPreview(true); } catch (failure) { setError(failure instanceof Error ? failure.message : String(failure)); }
          }}>{preview ? 'Hide preview' : 'Preview project'}</button>
        </div>
      </fieldset>
    </form>}
    {project && preview && <div className="rounded-2xl border border-white/10"><ProjectDetail project={project} preview /></div>}
  </div>;
}
