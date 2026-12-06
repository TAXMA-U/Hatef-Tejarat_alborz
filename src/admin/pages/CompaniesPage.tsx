import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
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
import type { Company } from '../types';
import { slugify } from '../utils/helpers';

type Editor = { id?: string; name: string; slug: string; country: string; website: string; email: string; phone: string; contactPerson: string; address: string; description: string; logo: string; status: 'active' | 'inactive' };

const emptyEditor = (): Editor => ({ name: '', slug: '', country: '', website: '', email: '', phone: '', contactPerson: '', address: '', description: '', logo: '', status: 'active' });

export default function CompaniesPage() {
  const store = useAdminStore();
  const { session } = useAdminAuth();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [editor, setEditor] = useState<Editor | null>(null);
  const [detail, setDetail] = useState<Company | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Company | null>(null);
  const [error, setError] = useState('');

  const canEdit = session && can(session.roleId, 'companies', 'edit');
  const canDelete = session && can(session.roleId, 'companies', 'delete');

  const productCount = (id: string) => store.products.filter((p) => p.companyId === id).length;

  const rows = useMemo(() => {
    const q = search.toLowerCase();
    return store.companies.filter((c) => !q || c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q));
  }, [store.companies, search]);

  const openNew = () => { setEditor(emptyEditor()); setError(''); };
  const openEdit = (c: Company) => { setEditor({ id: c.id, name: c.name, slug: c.slug, country: c.country, website: c.website ?? '', email: c.email ?? '', phone: c.phone ?? '', contactPerson: c.contactPerson ?? '', address: c.address ?? '', description: c.description ?? '', logo: c.logo ?? '', status: c.status }); setError(''); setDetail(null); };

  const save = () => {
    if (!editor) return;
    if (!editor.name.trim()) return setError('Company name is required.');
    if (!editor.slug.trim()) return setError('Slug is required.');
    if (store.companies.some((c) => c.slug === editor.slug && c.id !== editor.id)) return setError('Slug must be unique.');
    const record: Company = { id: editor.id ?? newId('com'), name: editor.name, slug: editor.slug, country: editor.country, website: editor.website, email: editor.email, phone: editor.phone, contactPerson: editor.contactPerson, address: editor.address, description: editor.description, logo: editor.logo || undefined, status: editor.status };
    store.setCompanies((prev) => (editor.id ? prev.map((c) => (c.id === editor.id ? record : c)) : [record, ...prev]));
    store.addLog({ adminId: session!.adminId, action: editor.id ? 'update' : 'create', module: 'companies', targetType: 'company', targetId: record.id, targetLabel: record.name, result: 'success' });
    toast('Company saved.', 'success');
    setEditor(null);
  };

  const doDelete = () => {
    if (!deleteTarget) return;
    store.setCompanies((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    store.addLog({ adminId: session!.adminId, action: 'delete', module: 'companies', targetType: 'company', targetId: deleteTarget.id, targetLabel: deleteTarget.name, result: 'success' });
    toast('Company deleted.', 'success');
    setDeleteTarget(null);
  };

  const columns: Column<Company>[] = [
    { key: 'name', header: 'Company', sortable: true, sortValue: (c) => c.name, render: (c) => (
      <div className="flex items-center gap-2">
        {c.logo ? <img src={c.logo} alt="" className="h-8 w-8 rounded object-cover" /> : <span className="flex h-8 w-8 items-center justify-center rounded bg-navy-light text-navy-deep"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M15 21V9h4a2 2 0 0 1 2 2v10" /></svg></span>}
        <button onClick={() => setDetail(c)} className="text-sm font-medium text-navy-deep hover:text-navy-mid">{c.name}</button>
      </div>
    ) },
    { key: 'country', header: 'Country', sortable: true, sortValue: (c) => c.country, render: (c) => <span className="text-xs text-navy-sub">{c.country || '—'}</span> },
    { key: 'email', header: 'Email', render: (c) => <span className="text-xs text-navy-sub">{c.email || '—'}</span> },
    { key: 'count', header: 'Products', sortable: true, sortValue: (c) => productCount(c.id), render: (c) => <span className="text-sm text-navy-deep">{productCount(c.id)}</span> },
    { key: 'status', header: 'Status', sortable: true, sortValue: (c) => c.status, render: (c) => <StatusBadge tone={statusTone(c.status)}>{c.status}</StatusBadge> },
    { key: 'actions', header: 'Actions', render: (c) => (
      <div className="flex gap-1">
        {canEdit && <button onClick={() => openEdit(c)} className="rounded px-2 py-1 text-xs font-medium text-navy-sub hover:bg-navy-light">Edit</button>}
        {canDelete && <button onClick={() => setDeleteTarget(c)} className="rounded px-2 py-1 text-xs font-medium text-red-500 hover:bg-red-50">Delete</button>}
      </div>
    ) },
  ];

  const associated = detail ? store.products.filter((p) => p.companyId === detail.id) : [];

  return (
    <div>
      <PageHeader title="Subsidiary Companies" description="Manage companies associated with products." breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Companies' }]} actions={canEdit ? <button onClick={openNew} className="btn-primary">Add Company</button> : undefined} />
      <FilterBar onClear={() => setSearch('')}><SearchInput value={search} onChange={setSearch} placeholder="Search companies..." className="w-full sm:w-64" /></FilterBar>
      <DataTable columns={columns} rows={rows} rowKey={(c) => c.id} emptyTitle="No companies found" emptyAction={canEdit ? <button onClick={openNew} className="btn-primary">Add Company</button> : undefined} />

      <Modal open={editor !== null} onClose={() => setEditor(null)} title={editor?.id ? 'Edit Company' : 'New Company'} footer={<><button onClick={() => setEditor(null)} className="btn-secondary">Cancel</button><button onClick={save} className="btn-primary">Save</button></>}>
        {editor && (
          <div className="space-y-3">
            <FormField label="Company Name" required><TextField value={editor.name} onChange={(e) => setEditor({ ...editor, name: e.target.value, slug: editor.slug || slugify(e.target.value) })} /></FormField>
            <FormField label="Slug" required><TextField value={editor.slug} onChange={(e) => setEditor({ ...editor, slug: slugify(e.target.value) })} /></FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Country"><TextField value={editor.country} onChange={(e) => setEditor({ ...editor, country: e.target.value })} /></FormField>
              <FormField label="Contact Person"><TextField value={editor.contactPerson} onChange={(e) => setEditor({ ...editor, contactPerson: e.target.value })} /></FormField>
            </div>
            <FormField label="Website"><TextField value={editor.website} onChange={(e) => setEditor({ ...editor, website: e.target.value })} /></FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Email"><TextField type="email" value={editor.email} onChange={(e) => setEditor({ ...editor, email: e.target.value })} /></FormField>
              <FormField label="Phone"><TextField value={editor.phone} onChange={(e) => setEditor({ ...editor, phone: e.target.value })} /></FormField>
            </div>
            <FormField label="Address"><TextField value={editor.address} onChange={(e) => setEditor({ ...editor, address: e.target.value })} /></FormField>
            <FormField label="Logo URL"><TextField value={editor.logo} onChange={(e) => setEditor({ ...editor, logo: e.target.value })} /></FormField>
            <FormField label="Description"><TextArea value={editor.description} onChange={(e) => setEditor({ ...editor, description: e.target.value })} /></FormField>
            <FormField label="Status"><select className="input-field" value={editor.status} onChange={(e) => setEditor({ ...editor, status: e.target.value as Editor['status'] })}><option value="active">Active</option><option value="inactive">Inactive</option></select></FormField>
            {error && <p className="text-xs font-medium text-red-600">{error}</p>}
          </div>
        )}
      </Modal>

      <Modal open={detail !== null} onClose={() => setDetail(null)} title={detail?.name ?? 'Company'} footer={<><button onClick={() => setDetail(null)} className="btn-secondary">Close</button>{canEdit && detail && <button onClick={() => openEdit(detail)} className="btn-primary">Edit</button>}</>}>
        {detail && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-2">
              <Info label="Country" value={detail.country} />
              <Info label="Status" value={detail.status} />
              <Info label="Email" value={detail.email ?? '—'} />
              <Info label="Phone" value={detail.phone ?? '—'} />
              <Info label="Website" value={detail.website ?? '—'} />
              <Info label="Contact" value={detail.contactPerson ?? '—'} />
            </div>
            {detail.description && <p className="text-slate-gray">{detail.description}</p>}
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-navy-deep">Associated Products ({associated.length})</h4>
              {associated.length === 0 ? <p className="text-xs text-slate-gray">No products associated.</p> : (
                <ul className="space-y-1">
                  {associated.map((p) => (
                    <li key={p.id}><Link to={`/admin/products/${p.id}`} onClick={() => setDetail(null)} className="text-navy-mid hover:text-navy-deep">{p.name}</Link></li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog open={deleteTarget !== null} title="Delete Company" destructive confirmLabel="Delete" requireText="DELETE" message={deleteTarget && productCount(deleteTarget.id) > 0 ? `&ldquo;${deleteTarget.name}&rdquo; has ${productCount(deleteTarget.id)} associated product(s). Deleting will leave them without a company.` : `Delete &ldquo;${deleteTarget?.name}&rdquo;?`} onConfirm={doDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div><p className="text-[10px] uppercase tracking-wider text-navy-sub">{label}</p><p className="font-medium text-navy-deep">{value || '—'}</p></div>;
}