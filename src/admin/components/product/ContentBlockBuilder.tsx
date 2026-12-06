import { useState } from 'react';
import type { ContentBlock, ContentBlockType, BlockContent, TableColumn, TableRow } from '@/data/contentBlocks';
import { cn } from '../../utils/helpers';
import { TextField, TextArea } from '../ui/Inputs';
import { Select } from '../ui/Select';

const blockTypeOptions: { value: ContentBlockType; label: string }[] = [
  { value: 'richText', label: 'Rich Text' },
  { value: 'highlights', label: 'Highlights' },
  { value: 'technicalSpecifications', label: 'Technical Specifications' },
  { value: 'chemicalAnalysis', label: 'Chemical Analysis' },
  { value: 'physicalProperties', label: 'Physical Properties' },
  { value: 'mechanicalProperties', label: 'Mechanical Properties' },
  { value: 'dimensionsTable', label: 'Dimensions Table' },
  { value: 'weightTable', label: 'Weight Table' },
  { value: 'coatingSpecifications', label: 'Coating Specifications' },
  { value: 'standards', label: 'Standards' },
  { value: 'applications', label: 'Applications' },
  { value: 'manufacturingProcess', label: 'Manufacturing Process' },
  { value: 'originAndManufacturer', label: 'Origin & Manufacturer' },
  { value: 'packagingAndDelivery', label: 'Packaging & Delivery' },
  { value: 'salesProcedure', label: 'Sales Procedure' },
  { value: 'imageGallery', label: 'Image Gallery' },
  { value: 'technicalDrawing', label: 'Technical Drawing' },
  { value: 'downloadableDocuments', label: 'Downloadable Documents' },
  { value: 'variantsTable', label: 'Variants Table' },
  { value: 'notice', label: 'Notice' },
  { value: 'customTable', label: 'Custom Table' },
];

function defaultContent(type: ContentBlockType): BlockContent {
  switch (type) {
    case 'richText':
    case 'packagingAndDelivery':
      return { paragraphs: [''] };
    case 'highlights':
    case 'applications':
      return { items: [{ title: '', description: '' }] };
    case 'technicalSpecifications':
    case 'physicalProperties':
    case 'mechanicalProperties':
    case 'coatingSpecifications':
    case 'standards':
    case 'originAndManufacturer':
      return { items: [{ label: '', value: '', unit: '' }] };
    case 'chemicalAnalysis':
      return { availability: 'available', columns: [{ key: 'element', label: 'Element' }], rows: [{ element: '' }] };
    case 'dimensionsTable':
    case 'weightTable':
    case 'customTable':
    case 'variantsTable':
      return { columns: [{ key: 'col1', label: 'Column 1' }], rows: [{ col1: '' }] };
    case 'manufacturingProcess':
    case 'salesProcedure':
      return { steps: [{ title: '', description: '' }] };
    case 'imageGallery':
    case 'technicalDrawing':
      return { images: [{ src: '', caption: '' }] };
    case 'downloadableDocuments':
      return { url: '', label: '', fileType: '', fileSize: '' } as unknown as BlockContent;
    case 'notice':
      return { message: '', variant: 'info' };
    default:
      return { paragraphs: [''] };
  }
}

type Props = {
  blocks: ContentBlock[];
  onChange: (blocks: ContentBlock[]) => void;
};

export function ContentBlockBuilder({ blocks, onChange }: Props) {
  const [pickerOpen, setPickerOpen] = useState(false);

  const sorted = [...blocks].sort((a, b) => a.order - b.order);

  const update = (id: string, patch: Partial<ContentBlock>) => {
    onChange(blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const addBlock = (type: ContentBlockType) => {
    const maxOrder = blocks.reduce((m, b) => Math.max(m, b.order), 0);
    onChange([
      ...blocks,
      { id: `blk-${Math.random().toString(36).slice(2, 8)}`, type, title: '', order: maxOrder + 1, visibility: true, content: defaultContent(type) },
    ]);
    setPickerOpen(false);
  };

  const remove = (id: string) => onChange(blocks.filter((b) => b.id !== id));

  const duplicate = (id: string) => {
    const src = blocks.find((b) => b.id === id);
    if (!src) return;
    const maxOrder = blocks.reduce((m, b) => Math.max(m, b.order), 0);
    onChange([...blocks, { ...src, id: `blk-${Math.random().toString(36).slice(2, 8)}`, order: maxOrder + 1 }]);
  };

  const move = (id: string, dir: -1 | 1) => {
    const ordered = [...blocks].sort((a, b) => a.order - b.order);
    const idx = ordered.findIndex((b) => b.id === id);
    const swap = idx + dir;
    if (swap < 0 || swap >= ordered.length) return;
    [ordered[idx], ordered[swap]] = [ordered[swap], ordered[idx]];
    onChange(ordered.map((b, i) => ({ ...b, order: i + 1 })));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-lg text-navy-deep">Content Blocks</h3>
        <button type="button" onClick={() => setPickerOpen((o) => !o)} className="btn-secondary text-xs">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
          Add Block
        </button>
      </div>

      {pickerOpen && (
        <div className="grid grid-cols-2 gap-2 rounded-card border border-border-blue bg-navy-light/20 p-3 sm:grid-cols-3">
          {blockTypeOptions.map((o) => (
            <button
              key={o.value}
              type="button"
              onClick={() => addBlock(o.value)}
              className="rounded-button border border-border-blue bg-white px-2 py-2 text-left text-xs font-medium text-navy-deep transition-colors hover:border-navy-deep hover:bg-navy-light/40"
            >
              {o.label}
            </button>
          ))}
        </div>
      )}

      {sorted.length === 0 && (
        <p className="rounded-card border border-dashed border-border-blue px-4 py-6 text-center text-sm text-slate-gray">
          No content blocks yet. Add one to build the product page.
        </p>
      )}

      {sorted.map((block, i) => (
        <div key={block.id} className={cn('card p-4', block.visibility === false && 'opacity-60')}>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-navy-light px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-navy-deep">
              {blockTypeOptions.find((o) => o.value === block.type)?.label ?? block.type}
            </span>
            <div className="ml-auto flex items-center gap-1">
              <button type="button" onClick={() => move(block.id, -1)} disabled={i === 0} aria-label="Move up" className="flex h-7 w-7 items-center justify-center rounded text-navy-sub hover:bg-navy-light disabled:opacity-30">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15" /></svg>
              </button>
              <button type="button" onClick={() => move(block.id, 1)} disabled={i === sorted.length - 1} aria-label="Move down" className="flex h-7 w-7 items-center justify-center rounded text-navy-sub hover:bg-navy-light disabled:opacity-30">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
              </button>
              <button type="button" onClick={() => update(block.id, { visibility: block.visibility === false })} className="rounded px-2 py-1 text-[11px] font-medium text-navy-sub hover:bg-navy-light">
                {block.visibility === false ? 'Show' : 'Hide'}
              </button>
              <button type="button" onClick={() => duplicate(block.id)} className="rounded px-2 py-1 text-[11px] font-medium text-navy-sub hover:bg-navy-light">Duplicate</button>
              <button type="button" onClick={() => remove(block.id)} className="rounded px-2 py-1 text-[11px] font-medium text-red-500 hover:bg-red-50">Delete</button>
            </div>
          </div>
          <div className="mb-3">
            <TextField value={block.title} onChange={(e) => update(block.id, { title: e.target.value })} placeholder="Block title (optional)" />
          </div>
          <BlockContentEditor block={block} onChange={(content) => update(block.id, { content })} />
        </div>
      ))}
    </div>
  );
}

function BlockContentEditor({ block, onChange }: { block: ContentBlock; onChange: (c: BlockContent) => void }) {
  const content = block.content as Record<string, unknown>;

  if ('paragraphs' in content) {
    const paragraphs = content.paragraphs as string[];
    return (
      <div className="space-y-2">
        {paragraphs.map((p, i) => (
          <div key={i} className="flex items-start gap-2">
            <TextArea value={p} onChange={(e) => onChange({ paragraphs: paragraphs.map((x, idx) => (idx === i ? e.target.value : x)) })} />
            <button type="button" onClick={() => onChange({ paragraphs: paragraphs.filter((_, idx) => idx !== i) })} className="mt-1 text-red-500">×</button>
          </div>
        ))}
        <button type="button" onClick={() => onChange({ paragraphs: [...paragraphs, ''] })} className="text-xs font-semibold text-navy-mid">+ Add paragraph</button>
      </div>
    );
  }

  if ('items' in content && Array.isArray(content.items)) {
    const items = content.items as { title?: string; description?: string; label?: string; value?: string; unit?: string }[];
    const isSpec = 'label' in (items[0] ?? {});
    const setItem = (i: number, patch: Record<string, string>) =>
      onChange({ items: items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)) } as BlockContent);
    return (
      <div className="space-y-2">
        {items.map((it, i) => (
          <div key={i} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
            <TextField value={it.title ?? it.label ?? ''} placeholder={isSpec ? 'Label' : 'Title'} onChange={(e) => setItem(i, isSpec ? { label: e.target.value } : { title: e.target.value })} />
            <TextField className="sm:col-span-2" value={it.description ?? it.value ?? ''} placeholder={isSpec ? 'Value' : 'Description'} onChange={(e) => setItem(i, isSpec ? { value: e.target.value } : { description: e.target.value })} />
            {isSpec && <TextField value={it.unit ?? ''} placeholder="Unit" onChange={(e) => setItem(i, { unit: e.target.value })} />}
            <button type="button" onClick={() => onChange({ items: items.filter((_, idx) => idx !== i) } as BlockContent)} className="text-left text-red-500">×</button>
          </div>
        ))}
        <button type="button" onClick={() => onChange({ items: [...items, isSpec ? { label: '', value: '', unit: '' } : { title: '', description: '' }] } as BlockContent)} className="text-xs font-semibold text-navy-mid">+ Add item</button>
      </div>
    );
  }

  if ('steps' in content && Array.isArray(content.steps)) {
    const steps = content.steps as { title: string; description: string }[];
    const setStep = (i: number, patch: Record<string, string>) => onChange({ steps: steps.map((s, idx) => (idx === i ? { ...s, ...patch } : s)) } as BlockContent);
    return (
      <div className="space-y-2">
        {steps.map((s, i) => (
          <div key={i} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <TextField value={s.title} placeholder="Step title" onChange={(e) => setStep(i, { title: e.target.value })} />
            <TextField className="sm:col-span-2" value={s.description} placeholder="Description" onChange={(e) => setStep(i, { description: e.target.value })} />
            <button type="button" onClick={() => onChange({ steps: steps.filter((_, idx) => idx !== i) } as BlockContent)} className="text-left text-red-500">×</button>
          </div>
        ))}
        <button type="button" onClick={() => onChange({ steps: [...steps, { title: '', description: '' }] } as BlockContent)} className="text-xs font-semibold text-navy-mid">+ Add step</button>
      </div>
    );
  }

  if ('images' in content && Array.isArray(content.images)) {
    const images = content.images as { src: string; caption?: string }[];
    return (
      <div className="space-y-2">
        {images.map((img, i) => (
          <div key={i} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <TextField value={img.src} placeholder="Image URL (mock)" onChange={(e) => onChange({ images: images.map((x, idx) => (idx === i ? { ...x, src: e.target.value } : x)) } as BlockContent)} />
            <TextField className="sm:col-span-2" value={img.caption ?? ''} placeholder="Caption" onChange={(e) => onChange({ images: images.map((x, idx) => (idx === i ? { ...x, caption: e.target.value } : x)) } as BlockContent)} />
            <button type="button" onClick={() => onChange({ images: images.filter((_, idx) => idx !== i) } as BlockContent)} className="text-left text-red-500">×</button>
          </div>
        ))}
        <button type="button" onClick={() => onChange({ images: [...images, { src: '', caption: '' }] } as BlockContent)} className="text-xs font-semibold text-navy-mid">+ Add image</button>
      </div>
    );
  }

  if ('columns' in content && Array.isArray(content.columns)) {
    const columns = content.columns as TableColumn[];
    const rows = (content.rows as TableRow[]) ?? [];
    const setCol = (i: number, patch: Partial<TableColumn>) => onChange({ ...content, columns: columns.map((c, idx) => (idx === i ? { ...c, ...patch } : c)) } as BlockContent);
    const setCell = (ri: number, key: string, value: string) => onChange({ ...content, rows: rows.map((r, idx) => (idx === ri ? { ...r, [key]: value } : r)) } as BlockContent);
    return (
      <div className="space-y-2">
        {block.type === 'chemicalAnalysis' && (
          <Select
            value={(content.availability as string) ?? 'available'}
            onChange={(v) => onChange({ ...content, availability: v } as BlockContent)}
            options={['available', 'upon_request', 'not_provided', 'not_applicable'].map((v) => ({ value: v, label: v.replace(/_/g, ' ') }))}
          />
        )}
        <div className="flex flex-wrap gap-2">
          {columns.map((c, i) => (
            <div key={i} className="flex items-center gap-1 rounded-button border border-border-blue bg-white px-2 py-1">
              <input value={c.label} onChange={(e) => setCol(i, { label: e.target.value })} className="w-24 bg-transparent text-xs text-navy-deep outline-none" placeholder="Label" />
              <input value={c.unit ?? ''} onChange={(e) => setCol(i, { unit: e.target.value })} className="w-12 bg-transparent text-xs text-navy-sub outline-none" placeholder="Unit" />
              <button type="button" onClick={() => onChange({ ...content, columns: columns.filter((_, idx) => idx !== i) } as BlockContent)} className="text-red-500">×</button>
            </div>
          ))}
          <button type="button" onClick={() => onChange({ ...content, columns: [...columns, { key: `col${columns.length + 1}`, label: '' }] } as BlockContent)} className="text-xs font-semibold text-navy-mid">+ Column</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <tbody className="divide-y divide-border-blue/60">
              {rows.map((r, ri) => (
                <tr key={ri}>
                  {columns.map((c) => (
                    <td key={c.key} className="px-1 py-1">
                      <input value={String(r[c.key] ?? '')} onChange={(e) => setCell(ri, c.key, e.target.value)} className="w-full rounded border border-border-blue px-2 py-1 text-xs text-navy-deep outline-none focus:border-navy-deep" />
                    </td>
                  ))}
                  <td className="px-1">
                    <button type="button" onClick={() => onChange({ ...content, rows: rows.filter((_, idx) => idx !== ri) } as BlockContent)} className="text-red-500">×</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" onClick={() => onChange({ ...content, rows: [...rows, Object.fromEntries(columns.map((c) => [c.key, '']))] } as BlockContent)} className="text-xs font-semibold text-navy-mid">+ Row</button>
      </div>
    );
  }

  if ('message' in content) {
    const variants = ['info', 'warning', 'success'];
    return (
      <div className="space-y-2">
        <TextArea value={content.message as string} onChange={(e) => onChange({ ...content, message: e.target.value } as BlockContent)} placeholder="Notice message" />
        <Select value={(content.variant as string) ?? 'info'} onChange={(v) => onChange({ ...content, variant: v } as BlockContent)} options={variants.map((v) => ({ value: v, label: v }))} />
      </div>
    );
  }

  if ('url' in content) {
    return (
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <TextField value={content.label as string} placeholder="Document label" onChange={(e) => onChange({ ...content, label: e.target.value } as BlockContent)} />
        <TextField value={content.url as string} placeholder="Document URL (mock)" onChange={(e) => onChange({ ...content, url: e.target.value } as BlockContent)} />
      </div>
    );
  }

  return <p className="text-xs text-slate-gray">Unsupported block content.</p>;
}

export default ContentBlockBuilder;