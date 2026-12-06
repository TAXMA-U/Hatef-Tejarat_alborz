import { useMemo, useRef, useState } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { SearchInput } from '../components/ui/SearchInput';
import { FilterBar } from '../components/ui/FilterBar';
import { Select } from '../components/ui/Select';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { FormField } from '../components/ui/FormField';
import { TextField } from '../components/ui/Inputs';
import { EmptyState } from '../components/ui/EmptyState';
import { useToast } from '../components/ui/Toast';
import { useAdminStore, newId } from '../store/AdminStore';
import { useAdminAuth } from '../auth/AdminAuth';
import { can } from '../rbac';
import type { MediaAsset } from '../types';
import { cn, formatDate, formatFileSize } from '../utils/helpers';

export default function MediaLibraryPage() {
  const store = useAdminStore();
  const { session } = useAdminAuth();
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [preview, setPreview] = useState<MediaAsset | null>(null);
  const [rename, setRename] = useState<MediaAsset | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null);
  const [uploading, setUploading] = useState(false);

  const canEdit = session && can(session.roleId, 'media', 'edit');
  const canDelete = session && can(session.roleId, 'media', 'delete');
  const canCreate = session && can(session.roleId, 'media', 'create');

  const rows = useMemo(() => {
    const q = search.toLowerCase();
    return store.media.filter((m) => (!q || m.name.toLowerCase().includes(q)) && (!type || m.type === type));
  }, [store.media, search, type]);

  const simulateUpload = (files: FileList | null) => {
    if (!files) return;
    setUploading(true);
    const accepted: MediaAsset[] = [];
    Array.from(files).forEach((f) => {
      if (f.size > 10 * 1024 * 1024) return toast(`${f.name} exceeds 10MB.`, 'error');
      const kind: MediaAsset['type'] = f.type.startsWith('image/') ? 'image' : f.type === 'application/pdf' ? 'document' : 'drawing';
      accepted.push({ id: newId('med'), name: f.name, type: kind, mimeType: f.type || 'application/octet-stream', size: f.size, url: URL.createObjectURL(f), uploadedAt: new Date().toISOString(), usage: [] });
    });
    setTimeout(() => {
      store.setMedia((prev) => [...accepted, ...prev]);
      setUploading(false);
      toast(`${accepted.length} mock file(s) uploaded. Not stored remotely.`, 'success');
    }, 800);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div>
      <PageHeader
        title="Media Library"
        description="Mock asset store. Files are not stored remotely."
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Media Library' }]}
        actions={canCreate ? <button onClick={() => inputRef.current?.click()} disabled={uploading} className="btn-primary">{uploading ? 'Uploading...' : 'Upload (mock)'}</button> : undefined}
      />
      <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => simulateUpload(e.target.files)} accept="image/*,application/pdf" />
      <FilterBar onClear={() => { setSearch(''); setType(''); }}>
        <SearchInput value={search} onChange={setSearch} placeholder="Search filename..." className="w-full sm:w-64" />
        <Select value={type} onChange={setType} options={[{ value: 'image', label: 'Images' }, { value: 'document', label: 'Documents' }, { value: 'drawing', label: 'Drawings' }]} placeholder="All types" />
      </FilterBar>

      {rows.length === 0 ? (
        <EmptyState title="No media" description="Upload mock files to build the library." action={canCreate ? <button onClick={() => inputRef.current?.click()} className="btn-primary">Upload</button> : undefined} />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {rows.map((m) => (
            <div key={m.id} className="card overflow-hidden">
              <button onClick={() => setPreview(m)} className="block aspect-square w-full bg-pale-blue-gray">
                {m.type === 'image' ? <img src={m.url} alt={m.name} className="h-full w-full object-cover" loading="lazy" /> : (
                  <span className="flex h-full w-full items-center justify-center text-navy-sub">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                  </span>
                )}
              </button>
              <div className="p-2">
                <p className="truncate text-xs font-medium text-navy-deep">{m.name}</p>
                <p className="text-[10px] text-slate-gray">{formatFileSize(m.size)}{m.dimensions ? ` · ${m.dimensions}` : ''}</p>
                <div className="mt-1 flex items-center justify-between">
                  <StatusBadge tone="info">{m.type}</StatusBadge>
                  <div className="flex gap-1">
                    {canEdit && <button onClick={() => { setRename(m); setRenameValue(m.name); }} className="text-[11px] font-medium text-navy-mid">Rename</button>}
                    {canDelete && <button onClick={() => setDeleteTarget(m)} className="text-[11px] font-medium text-red-500">Delete</button>}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={preview !== null} onClose={() => setPreview(null)} title={preview?.name ?? 'Asset'} footer={<button onClick={() => setPreview(null)} className="btn-secondary">Close</button>}>
        {preview && (
          <div className="space-y-3">
            {preview.type === 'image' ? <img src={preview.url} alt={preview.name} className="w-full rounded-card border border-border-blue" /> : <div className="rounded-card bg-pale-blue-gray p-8 text-center text-sm text-slate-gray">Preview not available for this file type (mock).</div>}
            <dl className="grid grid-cols-2 gap-2 text-xs">
              <Meta label="Type" value={preview.mimeType} />
              <Meta label="Size" value={formatFileSize(preview.size)} />
              <Meta label="Dimensions" value={preview.dimensions ?? '—'} />
              <Meta label="Uploaded" value={formatDate(preview.uploadedAt)} />
            </dl>
            <div>
              <p className="mb-1 text-[10px] uppercase tracking-wider text-navy-sub">Usage</p>
              {preview.usage.length === 0 ? <p className="text-xs text-slate-gray">Not referenced anywhere.</p> : <ul className="text-xs text-navy-deep">{preview.usage.map((u) => <li key={u}>{u}</li>)}</ul>}
            </div>
          </div>
        )}
      </Modal>

      <Modal open={rename !== null} onClose={() => setRename(null)} title="Rename Asset" size="sm" footer={<><button onClick={() => setRename(null)} className="btn-secondary">Cancel</button><button onClick={() => { if (!renameValue.trim()) return toast('Name required.', 'error'); store.setMedia((prev) => prev.map((m) => (m.id === rename!.id ? { ...m, name: renameValue.trim() } : m))); toast('Asset renamed.', 'success'); setRename(null); }} className="btn-primary">Save</button></>}>
        <FormField label="Filename"><TextField value={renameValue} onChange={(e) => setRenameValue(e.target.value)} /></FormField>
      </Modal>

      <ConfirmDialog open={deleteTarget !== null} title="Delete Asset" destructive confirmLabel="Delete" requireText="DELETE" message={deleteTarget && deleteTarget.usage.length > 0 ? `&ldquo;${deleteTarget.name}&rdquo; is used in: ${deleteTarget.usage.join(', ')}. Deleting may break references.` : `Delete &ldquo;${deleteTarget?.name}&rdquo;?`} onConfirm={() => { store.setMedia((prev) => prev.filter((m) => m.id !== deleteTarget!.id)); toast('Asset deleted.', 'success'); setDeleteTarget(null); }} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-[10px] uppercase tracking-wider text-navy-sub">{label}</dt><dd className="text-navy-deep">{value}</dd></div>;
}