import { useMemo, useState } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { FormField } from '../components/ui/FormField';
import { TextField, TextArea, LocalizedField, emptyLocalized } from '../components/ui/Inputs';
import { Select } from '../components/ui/Select';
import { useToast } from '../components/ui/Toast';
import { useAdminStore, newId } from '../store/AdminStore';
import { useAdminAuth } from '../auth/AdminAuth';
import { can } from '../rbac';
import type { CategoryRecord } from '../types';
import {
  flattenCategories,
  findCategory,
  descendantIds,
  updateCategory,
  removeCategory,
  insertCategory,
  productCountForCategory,
} from '../utils/categoryTree';
import { cn } from '../utils/helpers';

type EditorState = { id?: string; parentId: string; name: CategoryRecord['name']; slug: string; description: string; visibility: 'visible' | 'hidden'; status: 'active' | 'planned_empty'; image: string; sortOrder: number };

const emptyEditor = (parentId = '', sortOrder = 1): EditorState => ({
  parentId,
  name: emptyLocalized(),
  slug: '',
  description: '',
  visibility: 'visible',
  status: 'active',
  image: '',
  sortOrder,
});

export default function CategoriesPage() {
  const store = useAdminStore();
  const { session } = useAdminAuth();
  const { toast } = useToast();
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryRecord | null>(null);
  const [error, setError] = useState('');

  const canEdit = session && can(session.roleId, 'categories', 'edit');
  const canDelete = session && can(session.roleId, 'categories', 'delete');

  const flat = useMemo(() => flattenCategories(store.categories), [store.categories]);

  const toggleExpand = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const openNew = (parentId?: string) => {
    const parent = parentId ? findCategory(store.categories, parentId) : undefined;
    setEditor(emptyEditor(parentId ?? '', (parent?.children?.length ?? store.categories.length) + 1));
    setError('');
  };

  const openEdit = (c: CategoryRecord) => {
    setEditor({ id: c.id, parentId: c.parentId ?? '', name: c.name, slug: c.slug, description: c.description?.en ?? '', visibility: c.visibility, status: c.status, image: c.image ?? '', sortOrder: c.sortOrder });
    setError('');
  };

  const save = () => {
    if (!editor) return;
    if (!editor.name.en.trim()) return setError('English name is required.');
    if (!editor.slug.trim()) return setError('Slug is required.');
    if (flat.some((c) => c.slug === editor.slug && c.id !== editor.id)) return setError('Slug must be unique.');
    if (editor.id && editor.parentId) {
      const self = findCategory(store.categories, editor.id);
      if (self && (editor.parentId === editor.id || descendantIds(self).includes(editor.parentId))) {
        return setError('A category cannot be the parent of itself or its descendant.');
      }
    }
    const node: CategoryRecord = {
      id: editor.id ?? newId('cat'),
      name: editor.name,
      slug: editor.slug,
      parentId: editor.parentId || undefined,
      level: 1,
      sortOrder: editor.sortOrder,
      status: editor.status,
      visibility: editor.visibility,
      description: { en: editor.description, fa: editor.description, ar: editor.description },
      image: editor.image || undefined,
    };
    if (editor.id) {
      const existing = findCategory(store.categories, editor.id)!;
      const merged: CategoryRecord = { ...existing, ...node, level: existing.level, children: existing.children };
      let next = removeCategory(store.categories, editor.id);
      next = insertCategory(next, editor.parentId || undefined, merged);
      store.setCategories(() => next);
      store.addLog({ adminId: session!.adminId, action: 'update', module: 'categories', targetType: 'category', targetId: node.id, targetLabel: node.name.en, result: 'success' });
      toast('Category updated.', 'success');
    } else {
      const next = insertCategory(store.categories, editor.parentId || undefined, { ...node, level: (editor.parentId ? findCategory(store.categories, editor.parentId)!.level : 0) + 1 });
      store.setCategories(() => next);
      store.addLog({ adminId: session!.adminId, action: 'create', module: 'categories', targetType: 'category', targetId: node.id, targetLabel: node.name.en, result: 'success' });
      toast('Category created.', 'success');
    }
    setEditor(null);
  };

  const doDelete = () => {
    if (!deleteTarget) return;
    store.setCategories((prev) => removeCategory(prev, deleteTarget.id));
    store.addLog({ adminId: session!.adminId, action: 'delete', module: 'categories', targetType: 'category', targetId: deleteTarget.id, targetLabel: deleteTarget.name.en, result: 'success' });
    toast('Category deleted.', 'success');
    setDeleteTarget(null);
  };

  const parentOptions = useMemo(() => {
    if (!editor?.id) return flat.map((c) => ({ value: c.id, label: `${'— '.repeat(c.level - 1)}${c.name.en}` }));
    const self = findCategory(store.categories, editor.id);
    const blocked = new Set([editor.id, ...(self ? descendantIds(self) : [])]);
    return flat.filter((c) => !blocked.has(c.id)).map((c) => ({ value: c.id, label: `${'— '.repeat(c.level - 1)}${c.name.en}` }));
  }, [editor, flat, store.categories]);

  const renderNode = (c: CategoryRecord, depth = 0) => {
    const count = productCountForCategory(store.products, c.id);
    const hasChildren = Boolean(c.children?.length);
    const isExpanded = expanded.has(c.id);
    return (
      <li key={c.id}>
        <div className="flex items-center gap-2 rounded-button px-2 py-1.5 hover:bg-navy-light/30" style={{ paddingLeft: depth * 20 + 8 }}>
          <button
            onClick={() => hasChildren && toggleExpand(c.id)}
            aria-label={isExpanded ? 'Collapse' : 'Expand'}
            className={cn('flex h-5 w-5 items-center justify-center rounded text-navy-sub', !hasChildren && 'invisible')}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cn('transition-transform', isExpanded && 'rotate-90')}>
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
          <span className="flex h-7 w-7 items-center justify-center rounded bg-navy-light text-navy-deep">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7h18M3 12h18M3 17h18" /></svg>
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-navy-deep">{c.name.en}</p>
            <p className="truncate text-[11px] text-slate-gray">/{c.slug} · {count} product(s)</p>
          </div>
          <StatusBadge tone={c.status === 'active' ? 'success' : 'warning'}>{c.status.replace('_', ' ')}</StatusBadge>
          {canEdit && (
            <div className="flex items-center gap-1">
              <button onClick={() => openNew(c.id)} title="Add subcategory" className="flex h-7 w-7 items-center justify-center rounded text-navy-sub hover:bg-navy-light hover:text-navy-deep">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
              </button>
              <button onClick={() => openEdit(c)} className="rounded px-2 py-1 text-[11px] font-medium text-navy-sub hover:bg-navy-light">Edit</button>
              {canDelete && <button onClick={() => setDeleteTarget(c)} className="rounded px-2 py-1 text-[11px] font-medium text-red-500 hover:bg-red-50">Delete</button>}
            </div>
          )}
        </div>
        {hasChildren && isExpanded && <ul>{c.children!.map((child) => renderNode(child, depth + 1))}</ul>}
      </li>
    );
  };

  const targetCount = deleteTarget ? productCountForCategory(store.products, deleteTarget.id) : 0;
  const targetHasChildren = Boolean(deleteTarget?.children?.length);

  return (
    <div>
      <PageHeader
        title="Categories"
        description={`${flat.length} categories across multiple nesting levels.`}
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Categories' }]}
        actions={canEdit ? <button onClick={() => openNew()} className="btn-primary">Add Category</button> : undefined}
      />

      <div className="card p-2">
        {store.categories.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-gray">No categories yet.</p>
        ) : (
          <ul className="space-y-0.5">{store.categories.map((c) => renderNode(c))}</ul>
        )}
      </div>

      <Modal
        open={editor !== null}
        onClose={() => setEditor(null)}
        title={editor?.id ? 'Edit Category' : 'New Category'}
        footer={
          <>
            <button onClick={() => setEditor(null)} className="btn-secondary">Cancel</button>
            <button onClick={save} className="btn-primary">Save</button>
          </>
        }
      >
        {editor && (
          <div className="space-y-3">
            <LocalizedField label="Name" value={editor.name} onChange={(v) => setEditor({ ...editor, name: v })} required />
            <FormField label="Slug" required><TextField value={editor.slug} onChange={(e) => setEditor({ ...editor, slug: e.target.value })} /></FormField>
            <FormField label="Description"><TextArea value={editor.description} onChange={(e) => setEditor({ ...editor, description: e.target.value })} /></FormField>
            <FormField label="Parent Category">
              <Select value={editor.parentId} onChange={(v) => setEditor({ ...editor, parentId: v })} options={parentOptions} placeholder="None (top level)" />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Status">
                <Select value={editor.status} onChange={(v) => setEditor({ ...editor, status: v as EditorState['status'] })} options={[{ value: 'active', label: 'Active' }, { value: 'planned_empty', label: 'Planned / Empty' }]} />
              </FormField>
              <FormField label="Visibility">
                <Select value={editor.visibility} onChange={(v) => setEditor({ ...editor, visibility: v as EditorState['visibility'] })} options={[{ value: 'visible', label: 'Visible' }, { value: 'hidden', label: 'Hidden' }]} />
              </FormField>
            </div>
            <FormField label="Display Order"><TextField type="number" value={String(editor.sortOrder)} onChange={(e) => setEditor({ ...editor, sortOrder: Number(e.target.value) })} /></FormField>
            <FormField label="Image URL"><TextField value={editor.image} onChange={(e) => setEditor({ ...editor, image: e.target.value })} /></FormField>
            {error && <p className="text-xs font-medium text-red-600">{error}</p>}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Category"
        destructive
        confirmLabel="Delete"
        requireText="DELETE"
        message={
          <div className="space-y-2">
            <p>Delete &ldquo;{deleteTarget?.name.en}&rdquo;?</p>
            {targetHasChildren && <p className="text-amber-700">This category has child categories that will also be removed.</p>}
            {targetCount > 0 && <p className="text-amber-700">{targetCount} product(s) are assigned. Reassign them before deleting.</p>}
            {!targetHasChildren && targetCount === 0 && <p>No products or children are affected.</p>}
          </div>
        }
        onConfirm={doDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}