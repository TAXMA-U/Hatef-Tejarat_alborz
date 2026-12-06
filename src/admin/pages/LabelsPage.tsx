import { useMemo, useState } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { DataTable, type Column } from '../components/ui/DataTable';
import { StatusBadge, statusTone } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { FormField } from '../components/ui/FormField';
import { TextField, TextArea } from '../components/ui/Inputs';
import { SearchInput } from '../components/ui/SearchInput';
import { FilterBar } from '../components/ui/FilterBar';
import { useToast } from '../components/ui/Toast';
import { useAdminStore, newId } from '../store/AdminStore';
import { useAdminAuth } from '../auth/AdminAuth';
import { can } from '../rbac';
import type { ProductLabel } from '../types';
import { slugify } from '../utils/helpers';

type Editor = { id?: string; name: string; slug: string; color: string; description: string; status: 'active' | 'archived' };

export default function LabelsPage() {
  const store = useAdminStore();
  const { session } = useAdminAuth();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [editor, setEditor] = useState<Editor | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProductLabel | null>(null);
  const [error, setError] = useState('');

  const canEdit = session && can(session.roleId, 'labels', 'edit');
  const canDelete = session && can(session.roleId, 'labels', 'delete');

  const productCount = (id: string) => store.products.filter((p) => p.labelIds.includes(id)).length;

  const rows = useMemo(() => {
    const q = search.toLowerCase();
    return store.labels.filter((l) => !q || l.name.toLowerCase().includes(q) || l.slug.includes(q));
  }, [store.labels, search]);

  const openNew = () => { setEditor({ name: '', slug: '', color: '#1C5FA8', description: '', status: 'active' }); setError(''); };
  const openEdit = (l: ProductLabel) => { setEditor({ id: l.id, name: l.name, slug: l.slug, color: l.color, description: l.description ?? '', status: l.status }); setError(''); };

  const save = () => {
    if (!editor) return;
    if (!editor.name.trim()) return setError('Name is required.');
    if (!editor.slug.trim()) return setError('Slug is required.');
    if (store.labels.some((l) => l.slug === editor.slug && l.id !== editor.id)) return setError('Slug must be unique.');
    const record: ProductLabel = { id: editor.id ?? newId('lbl'), name: editor.name, slug: editor.slug, color: editor.color, description: editor.description, status: editor.status };
    store.setLabels((prev) => (editor.id ? prev.map((l) => (l.id === editor.id ? record : l)) : [record, ...prev]));
    store.addLog({ adminId: session!.adminId, action: editor.id ? 'update' : 'create', module: 'labels', targetType: 'label', targetId: record.id, targetLabel: record.name, result: 'success' });
    toast('Label saved.', 'success');
    setEditor(null);
  };

  const doDelete = () => {
    if (!deleteTarget) return;
    store.setLabels((prev) => prev.filter((l) => l.id !== deleteTarget.id));
    store.setProducts((prev) => prev.map((p) => ({ ...p, labelIds: p.labelIds.filter((id) => id !== deleteTarget.id) })));
    store.addLog({ adminId: session!.adminId, action: 'delete', module: 'labels', targetType: 'label', targetId: deleteTarget.id, targetLabel: deleteTarget.name, result: 'success' });
    toast('Label deleted and unassigned from products.', 'success');
    setDeleteTarget(null);
  };

  const columns: Column<ProductLabel>[] = [
    { key: 'name', header: 'Name', sortable: true, sortValue: (l) => l.name, render: (l) => (
      <div className="flex items-center gap-2">
        <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: l.color }} />
        <Link2Label label={l.name} />
      </div>
    ) },
    { key: 'slug', header: 'Slug', render: (l) => <span className="text-xs text-navy-sub">{l.slug}</span> },
    { key: 'color', header: 'Color', render: (l) => <span className="font-mono text-[11px] text-navy-sub">{l.color}</span> },
    { key: 'count', header: 'Products', sortable: true, sortValue: (l) => productCount(l.id), render: (l) => <span className="text-sm text-navy-deep">{productCount(l.id)}</span> },
    { key: 'status', header: 'Status', sortable: true, sortValue: (l) => l.status, render: (l) => <StatusBadge tone={statusTone(l.status)}>{l.status}</StatusBadge> },
    { key: 'actions', header: 'Actions', render: (l) => (
      <div className="flex gap-1">
        {canEdit && <button onClick={() => openEdit(l)} className="rounded px-2 py-1 text-xs font-medium text-navy-sub hover:bg-navy-light">Edit</button>}
        {canDelete && <button onClick={() => setDeleteTarget(l)} className="rounded px-2 py-1 text-xs font-medium text-red-500 hover:bg-red-50">Delete</button>}
      </div>
    ) },
  ];

  return (
    <div>
      <PageHeader
        title="Product Labels"
        description="Manage labels assigned to products."
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Labels' }]}
        actions={canEdit ? <button onClick={openNew} className="btn-primary">Add Label</button> : undefined}
      />
      <FilterBar onClear={() => setSearch('')}>
        <SearchInput value={search} onChange={setSearch} placeholder="Search labels..." className="w-full sm:w-64" />
      </FilterBar>
      <DataTable columns={columns} rows={rows} rowKey={(l) => l.id} emptyTitle="No labels found" emptyAction={canEdit ? <button onClick={openNew} className="btn-primary">Add Label</button> : undefined} />

      <Modal open={editor !== null} onClose={() => setEditor(null)} title={editor?.id ? 'Edit Label' : 'New Label'} size="sm" footer={<><button onClick={() => setEditor(null)} className="btn-secondary">Cancel</button><button onClick={save} className="btn-primary">Save</button></>}>
        {editor && (
          <div className="space-y-3">
            <FormField label="Name" required><TextField value={editor.name} onChange={(e) => setEditor({ ...editor, name: e.target.value, slug: editor.slug || slugify(e.target.value) })} /></FormField>
            <FormField label="Slug" required><TextField value={editor.slug} onChange={(e) => setEditor({ ...editor, slug: slugify(e.target.value) })} /></FormField>
            <FormField label="Color"><div className="flex items-center gap-2"><input type="color" value={editor.color} onChange={(e) => setEditor({ ...editor, color: e.target.value })} className="h-10 w-12 cursor-pointer rounded border border-border-blue" /><TextField value={editor.color} onChange={(e) => setEditor({ ...editor, color: e.target.value })} /></div></FormField>
            <FormField label="Description"><TextArea value={editor.description} onChange={(e) => setEditor({ ...editor, description: e.target.value })} /></FormField>
            <FormField label="Status"><select className="input-field" value={editor.status} onChange={(e) => setEditor({ ...editor, status: e.target.value as Editor['status'] })}><option value="active">Active</option><option value="archived">Archived</option></select></FormField>
            {error && <p className="text-xs font-medium text-red-600">{error}</p>}
          </div>
        )}
      </Modal>

      <ConfirmDialog open={deleteTarget !== null} title="Delete Label" destructive confirmLabel="Delete" requireText="DELETE" message={`Delete &ldquo;${deleteTarget?.name}&rdquo;? It will be unassigned from ${deleteTarget ? productCount(deleteTarget.id) : 0} product(s).`} onConfirm={doDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}

function Link2Label({ label }: { label: string }) {
  return <span className="text-sm font-medium text-navy-deep">{label}</span>;
}