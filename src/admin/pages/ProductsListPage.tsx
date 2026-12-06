import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/ui/PageHeader';
import { DataTable, type Column } from '../components/ui/DataTable';
import { SearchInput } from '../components/ui/SearchInput';
import { FilterBar } from '../components/ui/FilterBar';
import { Select } from '../components/ui/Select';
import { StatusBadge, statusTone } from '../components/ui/StatusBadge';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useToast } from '../components/ui/Toast';
import { useAdminStore } from '../store/AdminStore';
import { useAdminAuth } from '../auth/AdminAuth';
import { can } from '../rbac';
import type { AdminProduct } from '../types';
import { downloadCsv, formatDate, titleCase } from '../utils/helpers';

export default function ProductsListPage() {
  const store = useAdminStore();
  const { session, can: canDo } = useAdminAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [company, setCompany] = useState('');
  const [label, setLabel] = useState('');
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [confirmDelete, setConfirmDelete] = useState<string[] | null>(null);

  const categoryOptions = useMemo(() => {
    const seen = new Set<string>();
    store.products.forEach((p) => p.categoryIds.forEach((c) => seen.add(c)));
    return Array.from(seen).map((c) => ({ value: c, label: c.replace(/-/g, ' ') }));
  }, [store.products]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return store.products.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.productCode?.toLowerCase().includes(q)) return false;
      if (category && !p.categoryIds.includes(category)) return false;
      if (company && p.companyId !== company) return false;
      if (label && !p.labelIds.includes(label)) return false;
      if (status && p.status !== status) return false;
      return true;
    });
  }, [store.products, search, category, company, label, status]);

  const clearFilters = () => {
    setSearch('');
    setCategory('');
    setCompany('');
    setLabel('');
    setStatus('');
  };

  const canEdit = session && can(session.roleId, 'products', 'edit');
  const canDelete = session && can(session.roleId, 'products', 'delete');
  const canExport = session && can(session.roleId, 'products', 'export');

  const setStatusFor = (ids: string[], next: AdminProduct['status']) => {
    store.setProducts((prev) => prev.map((p) => (ids.includes(p.id) ? { ...p, status: next, updatedAt: new Date().toISOString() } : p)));
    store.addLog({ adminId: session!.adminId, action: 'update', module: 'products', targetType: 'product', targetId: ids.join(','), targetLabel: `${ids.length} products`, result: 'success', after: { status: next } });
    toast(`${ids.length} product(s) ${next}.`, 'success');
    setSelected([]);
  };

  const duplicate = (id: string) => {
    const src = store.products.find((p) => p.id === id);
    if (!src) return;
    const copy: AdminProduct = {
      ...src,
      id: `prod-${Math.random().toString(36).slice(2, 8)}`,
      slug: `${src.slug}-copy`,
      name: `${src.name} (Copy)`,
      productCode: src.productCode ? `${src.productCode}-COPY` : undefined,
      status: 'draft',
      updatedAt: new Date().toISOString(),
      featured: false,
    };
    store.setProducts((prev) => [copy, ...prev]);
    toast('Product duplicated as draft.', 'success');
  };

  const confirmDeleteNow = () => {
    if (!confirmDelete) return;
    store.setProducts((prev) => prev.filter((p) => !confirmDelete.includes(p.id)));
    store.addLog({ adminId: session!.adminId, action: 'delete', module: 'products', targetType: 'product', targetId: confirmDelete.join(','), targetLabel: `${confirmDelete.length} products`, result: 'success' });
    toast(`${confirmDelete.length} product(s) deleted.`, 'success');
    setSelected((s) => s.filter((id) => !confirmDelete.includes(id)));
    setConfirmDelete(null);
  };

  const exportCsv = (rows: AdminProduct[]) => {
    downloadCsv(
      'products.csv',
      ['ID', 'Name', 'Code', 'Status', 'Category', 'Company', 'Updated'],
      rows.map((p) => [p.id, p.name, p.productCode ?? '', p.status, p.categoryIds.join(';'), p.companyId ?? '', p.updatedAt])
    );
    toast(`Exported ${rows.length} products.`, 'success');
  };

  const columns: Column<AdminProduct>[] = [
    {
      key: 'image',
      header: '',
      render: (p) => (
        <img src={p.heroImage} alt={p.name} className="h-10 w-10 rounded-lg border border-border-blue object-cover" loading="lazy" />
      ),
    },
    {
      key: 'name',
      header: 'Product',
      sortable: true,
      sortValue: (p) => p.name,
      render: (p) => (
        <div className="min-w-0">
          <Link to={`/admin/products/${p.id}`} className="font-medium text-navy-deep hover:text-navy-mid">
            {p.name}
          </Link>
          <p className="text-[11px] text-slate-gray">{p.productCode ?? p.slug}</p>
        </div>
      ),
    },
    { key: 'category', header: 'Category', render: (p) => <span className="text-xs text-navy-sub">{p.categoryIds[0]?.replace(/-/g, ' ') ?? '—'}</span> },
    { key: 'company', header: 'Company', render: (p) => <span className="text-xs text-navy-sub">{store.companies.find((c) => c.id === p.companyId)?.name ?? '—'}</span> },
    {
      key: 'labels',
      header: 'Labels',
      render: (p) => (
        <div className="flex flex-wrap gap-1">
          {p.labelIds.slice(0, 2).map((id) => {
            const l = store.labels.find((x) => x.id === id);
            return l ? (
              <span key={id} className="rounded-full px-2 py-0.5 text-[10px] font-medium text-white" style={{ backgroundColor: l.color }}>
                {l.name}
              </span>
            ) : null;
          })}
        </div>
      ),
    },
    { key: 'status', header: 'Status', sortable: true, sortValue: (p) => p.status, render: (p) => <StatusBadge tone={statusTone(p.status)}>{p.status}</StatusBadge> },
    { key: 'updated', header: 'Updated', sortable: true, sortValue: (p) => p.updatedAt, render: (p) => <span className="text-xs text-slate-gray">{formatDate(p.updatedAt)}</span> },
    {
      key: 'actions',
      header: 'Actions',
      render: (p) => (
        <div className="flex items-center gap-1">
          <Link to={`/admin/products/${p.id}/preview`} title="Preview" className="flex h-8 w-8 items-center justify-center rounded-button text-navy-sub hover:bg-navy-light hover:text-navy-deep">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
          </Link>
          {canEdit && (
            <button onClick={() => duplicate(p.id)} title="Duplicate" className="flex h-8 w-8 items-center justify-center rounded-button text-navy-sub hover:bg-navy-light hover:text-navy-deep">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
            </button>
          )}
          {canDelete && (
            <button onClick={() => setConfirmDelete([p.id])} title="Delete" className="flex h-8 w-8 items-center justify-center rounded-button text-red-500 hover:bg-red-50">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Products"
        description={`${store.products.length} products in the catalog.`}
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Products' }]}
        actions={
          <>
            {canExport && (
              <button onClick={() => exportCsv(filtered)} className="btn-secondary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                Export CSV
              </button>
            )}
            {canDo('products', 'create') && (
              <button onClick={() => navigate('/admin/products/new')} className="btn-primary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                Add Product
              </button>
            )}
          </>
        }
      />

      <FilterBar onClear={clearFilters}>
        <SearchInput value={search} onChange={setSearch} placeholder="Search name or product ID..." className="w-full sm:w-64" />
        <Select value={category} onChange={setCategory} options={categoryOptions} placeholder="All categories" />
        <Select value={company} onChange={setCompany} options={store.companies.map((c) => ({ value: c.id, label: c.name }))} placeholder="All companies" />
        <Select value={label} onChange={setLabel} options={store.labels.map((l) => ({ value: l.id, label: l.name }))} placeholder="All labels" />
        <Select value={status} onChange={setStatus} options={['draft', 'published', 'archived'].map((s) => ({ value: s, label: titleCase(s) }))} placeholder="All statuses" />
      </FilterBar>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(p) => p.id}
        selectable={Boolean(canEdit || canDelete)}
        selected={selected}
        onSelectedChange={setSelected}
        emptyTitle="No products found"
        emptyDescription="Try adjusting filters or add a new product."
        emptyAction={canDo('products', 'create') ? <button onClick={() => navigate('/admin/products/new')} className="btn-primary">Add Product</button> : undefined}
        bulkActions={(ids) => (
          <>
            {canEdit && (
              <>
                <button onClick={() => setStatusFor(ids, 'published')} className="rounded-button bg-white px-2.5 py-1 text-xs font-semibold text-navy-deep border border-border-blue hover:bg-navy-light">Publish</button>
                <button onClick={() => setStatusFor(ids, 'draft')} className="rounded-button bg-white px-2.5 py-1 text-xs font-semibold text-navy-deep border border-border-blue hover:bg-navy-light">Unpublish</button>
                <button onClick={() => setStatusFor(ids, 'archived')} className="rounded-button bg-white px-2.5 py-1 text-xs font-semibold text-navy-deep border border-border-blue hover:bg-navy-light">Archive</button>
              </>
            )}
            {canDelete && (
              <button onClick={() => setConfirmDelete(ids)} className="rounded-button bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700">Delete</button>
            )}
          </>
        )}
      />

      <ConfirmDialog
        open={confirmDelete !== null}
        title="Delete products"
        destructive
        confirmLabel="Delete"
        requireText="DELETE"
        message={`This will remove ${confirmDelete?.length ?? 0} product(s) from the mock catalog. This action cannot be undone.`}
        onConfirm={confirmDeleteNow}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}