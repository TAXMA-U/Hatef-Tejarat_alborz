import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { ProductDetail, ContentBlock, ProductVariant } from '@/data/contentBlocks';
import type { AdminProduct, LocalizedText, ProductStatus } from '../types';
import { PageHeader } from '../components/ui/PageHeader';
import { FormField, FormSection } from '../components/ui/FormField';
import { TextField, TextArea, Toggle, LocalizedField, emptyLocalized, localizedValue } from '../components/ui/Inputs';
import { Select, MultiSelect } from '../components/ui/Select';
import { FileUpload, type UploadedFile } from '../components/ui/FileUpload';
import { ContentBlockBuilder } from '../components/product/ContentBlockBuilder';
import { useToast } from '../components/ui/Toast';
import { useAdminStore, newId } from '../store/AdminStore';
import { useAdminAuth } from '../auth/AdminAuth';
import { can } from '../rbac';
import { slugify } from '../utils/helpers';

type FormState = {
  name: LocalizedText;
  slug: string;
  productCode: string;
  shortDescription: LocalizedText;
  description: LocalizedText;
  productType: string;
  materialFamily: string;
  brandOrOrigin: string;
  manufacturer: string;
  countryOfOrigin: string;
  categoryIds: string[];
  labelIds: string[];
  heroImage: string;
  gallery: UploadedFile[];
  variants: ProductVariant[];
  contentBlocks: ContentBlock[];
  companyEnabled: boolean;
  companyId: string;
  availability: AdminProduct['availability'];
  madeToOrder: boolean;
  featured: boolean;
  metaTitle: LocalizedText;
  metaDescription: LocalizedText;
  keywords: string;
  canonicalUrl: string;
};

const sections = [
  { id: 'basic', label: 'Basic Information' },
  { id: 'categories', label: 'Categories & Labels' },
  { id: 'media', label: 'Media' },
  { id: 'variants', label: 'Variants' },
  { id: 'content', label: 'Content Builder' },
  { id: 'company', label: 'Company & Availability' },
  { id: 'seo', label: 'SEO & Publishing' },
];

function emptyForm(): FormState {
  return {
    name: emptyLocalized(),
    slug: '',
    productCode: '',
    shortDescription: emptyLocalized(),
    description: emptyLocalized(),
    productType: '',
    materialFamily: '',
    brandOrOrigin: '',
    manufacturer: '',
    countryOfOrigin: '',
    categoryIds: [],
    labelIds: [],
    heroImage: '',
    gallery: [],
    variants: [],
    contentBlocks: [],
    companyEnabled: false,
    companyId: '',
    availability: 'in_stock',
    madeToOrder: false,
    featured: false,
    metaTitle: emptyLocalized(),
    metaDescription: emptyLocalized(),
    keywords: '',
    canonicalUrl: '',
  };
}

function fromProduct(p: AdminProduct): FormState {
  return {
    name: p.nameFa ? { en: p.name, fa: p.nameFa, ar: p.name } : { en: p.name, fa: '', ar: '' },
    slug: p.slug,
    productCode: p.productCode ?? '',
    shortDescription: { en: p.shortDescription, fa: '', ar: '' },
    description: { en: p.description ?? '', fa: '', ar: '' },
    productType: p.productType,
    materialFamily: p.materialFamily,
    brandOrOrigin: p.brandOrOrigin ?? '',
    manufacturer: p.manufacturer ?? '',
    countryOfOrigin: p.countryOfOrigin ?? '',
    categoryIds: p.categoryIds,
    labelIds: p.labelIds,
    heroImage: p.heroImage,
    gallery: (p.gallery ?? []).map((src) => ({ name: src.split('/').pop() ?? 'image', size: 0, type: 'image', previewUrl: src })),
    variants: p.variants ?? [],
    contentBlocks: p.contentBlocks,
    companyEnabled: Boolean(p.companyId),
    companyId: p.companyId ?? '',
    availability: p.availability,
    madeToOrder: p.madeToOrder,
    featured: p.featured,
    metaTitle: p.seo?.metaTitle ?? emptyLocalized(),
    metaDescription: p.seo?.metaDescription ?? emptyLocalized(),
    keywords: p.seo?.keywords ?? '',
    canonicalUrl: p.seo?.canonicalUrl ?? '',
  };
}

export default function ProductEditorPage() {
  const { productId } = useParams();
  const isNew = !productId || productId === 'new';
  const store = useAdminStore();
  const { session } = useAdminAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const existing = useMemo(() => store.products.find((p) => p.id === productId), [store.products, productId]);
  const [form, setForm] = useState<FormState>(() => (existing ? fromProduct(existing) : emptyForm()));
  const [section, setSection] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));

  const categoryOptions = useMemo(() => {
    const flat: { value: string; label: string }[] = [];
    const walk = (cats: typeof store.categories) => {
      cats.forEach((c) => {
        flat.push({ value: c.id, label: `${'— '.repeat(c.level - 1)}${c.name.en}` });
        if (c.children) walk(c.children);
      });
    };
    walk(store.categories);
    return flat;
  }, [store.categories]);

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!localizedValue(form.name).trim()) e.name = 'Product name (English) is required.';
    if (!form.slug.trim()) e.slug = 'Slug is required.';
    else if (store.products.some((p) => p.slug === form.slug && p.id !== productId)) e.slug = 'Slug must be unique.';
    if (!localizedValue(form.shortDescription).trim()) e.shortDescription = 'Short description is required.';
    if (form.companyEnabled && !form.companyId) e.companyId = 'Select a company.';
    const invalidBlock = form.contentBlocks.find((b) => !b.title && !('message' in (b.content as object)));
    if (invalidBlock) e.contentBlocks = 'Each content block needs a title or message.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const persist = (status: ProductStatus) => {
    if (!validate()) {
      toast('Please fix validation errors before saving.', 'error');
      return;
    }
    const base: ProductDetail = {
      id: existing?.id ?? newId('prod'),
      slug: form.slug,
      name: localizedValue(form.name),
      nameFa: form.name.fa || undefined,
      shortDescription: localizedValue(form.shortDescription),
      description: localizedValue(form.description) || undefined,
      materialFamily: form.materialFamily,
      categoryPath: existing?.categoryPath ?? [],
      categoryIds: form.categoryIds,
      productType: form.productType,
      brandOrOrigin: form.brandOrOrigin || undefined,
      manufacturer: form.manufacturer || undefined,
      countryOfOrigin: form.countryOfOrigin || undefined,
      productCode: form.productCode || undefined,
      heroImage: form.heroImage || existing?.heroImage || '',
      gallery: form.gallery.map((g) => g.previewUrl ?? '').filter(Boolean),
      variants: form.variants,
      contentBlocks: form.contentBlocks,
      relatedProductIds: existing?.relatedProductIds ?? [],
      inStock: form.availability === 'in_stock',
      hasImage: Boolean(form.heroImage),
    };
    const record: AdminProduct = {
      ...base,
      status,
      updatedAt: new Date().toISOString(),
      companyId: form.companyEnabled ? form.companyId : undefined,
      labelIds: form.labelIds,
      featured: form.featured,
      madeToOrder: form.madeToOrder,
      availability: form.availability,
      seo: { metaTitle: form.metaTitle, metaDescription: form.metaDescription, keywords: form.keywords, canonicalUrl: form.canonicalUrl },
    };
    store.setProducts((prev) => (existing ? prev.map((p) => (p.id === existing.id ? record : p)) : [record, ...prev]));
    store.addLog({ adminId: session!.adminId, action: existing ? 'update' : 'create', module: 'products', targetType: 'product', targetId: record.id, targetLabel: record.name, result: 'success' });
    toast(`Product ${status}.`, 'success');
    navigate('/admin/products');
  };

  if (!isNew && !existing) {
    return (
      <div>
        <PageHeader title="Product Not Found" breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Products', to: '/admin/products' }, { label: 'Not Found' }]} />
        <Link to="/admin/products" className="btn-secondary">Back to Products</Link>
      </div>
    );
  }

  const canEdit = session && can(session.roleId, 'products', isNew ? 'create' : 'edit');

  if (!canEdit) {
    return (
      <div>
        <PageHeader title="Access Restricted" breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Products', to: '/admin/products' }]} />
        <p className="text-sm text-slate-gray">Your role cannot edit products.</p>
      </div>
    );
  }

  const current = sections[section];

  return (
    <div>
      <PageHeader
        title={isNew ? 'Create Product' : 'Edit Product'}
        description={isNew ? 'Add a new product to the catalog.' : `Editing ${existing?.name}`}
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Products', to: '/admin/products' }, { label: isNew ? 'New' : existing?.name ?? 'Edit' }]}
        actions={
          <>
            {!isNew && existing && (
              <Link to={`/admin/products/${existing.id}/preview`} className="btn-secondary">Preview</Link>
            )}
            <button onClick={() => persist('draft')} className="btn-secondary">Save as Draft</button>
            <button onClick={() => persist('published')} className="btn-primary">Publish</button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap gap-1 rounded-card border border-border-blue bg-white p-1">
        {sections.map((s, i) => (
          <button
            key={s.id}
            onClick={() => setSection(i)}
            className={
              section === i
                ? 'rounded-button bg-navy-deep px-3 py-1.5 text-xs font-semibold text-white'
                : 'rounded-button px-3 py-1.5 text-xs font-medium text-navy-sub transition-colors hover:text-navy-deep'
            }
          >
            {i + 1}. {s.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {current.id === 'basic' && (
          <FormSection title="Basic Information" description="Core product identity and descriptions per language.">
            <LocalizedField label="Product Name" value={form.name} onChange={(v) => set('name', v)} required error={errors.name} />
            <FormField label="Slug" error={errors.slug} required hint="Used in the public product URL.">
              <div className="flex gap-2">
                <TextField value={form.slug} onChange={(e) => set('slug', slugify(e.target.value))} placeholder="product-slug" />
                <button type="button" onClick={() => set('slug', slugify(localizedValue(form.name)))} className="btn-secondary shrink-0 text-xs">Generate</button>
              </div>
            </FormField>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Product ID / Code"><TextField value={form.productCode} onChange={(e) => set('productCode', e.target.value)} placeholder="HTA-XX-001" /></FormField>
              <FormField label="Product Type / Material Family"><TextField value={form.productType} onChange={(e) => set('productType', e.target.value)} placeholder="e.g. Busbar" /></FormField>
            </div>
            <FormField label="Material Family"><TextField value={form.materialFamily} onChange={(e) => set('materialFamily', e.target.value)} placeholder="e.g. Copper" /></FormField>
            <LocalizedField label="Short Description" value={form.shortDescription} onChange={(v) => set('shortDescription', v)} required error={errors.shortDescription} multiline />
            <LocalizedField label="Main Description" value={form.description} onChange={(v) => set('description', v)} multiline />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField label="Brand / Origin"><TextField value={form.brandOrOrigin} onChange={(e) => set('brandOrOrigin', e.target.value)} /></FormField>
              <FormField label="Manufacturer"><TextField value={form.manufacturer} onChange={(e) => set('manufacturer', e.target.value)} /></FormField>
              <FormField label="Country of Origin"><TextField value={form.countryOfOrigin} onChange={(e) => set('countryOfOrigin', e.target.value)} /></FormField>
            </div>
          </FormSection>
        )}

        {current.id === 'categories' && (
          <FormSection title="Categories & Labels" description="Assign the product to categories and labels.">
            <FormField label="Primary Category">
              <MultiSelect
                values={form.categoryIds}
                onChange={(v) => set('categoryIds', v)}
                options={categoryOptions}
                placeholder="Select categories"
              />
            </FormField>
            <FormField label="Product Labels">
              <MultiSelect
                values={form.labelIds}
                onChange={(v) => set('labelIds', v)}
                options={store.labels.map((l) => ({ value: l.id, label: l.name }))}
                placeholder="Select labels"
              />
            </FormField>
          </FormSection>
        )}

        {current.id === 'media' && (
          <FormSection title="Media" description="Mock uploads with preview. Files are not stored remotely.">
            <FormField label="Main Image URL"><TextField value={form.heroImage} onChange={(e) => set('heroImage', e.target.value)} placeholder="/images/products/..." /></FormField>
            {form.heroImage && <img src={form.heroImage} alt="Main preview" className="h-32 w-32 rounded-card border border-border-blue object-cover" />}
            <FormField label="Product Gallery">
              <FileUpload
                accept="image/*"
                files={form.gallery}
                onChange={(files) => set('gallery', files)}
                onError={(m) => toast(m, 'error')}
              />
            </FormField>
            <FormField label="Technical Drawings / Documents (mock)">
              <FileUpload
                accept="application/pdf,image/*"
                files={[]}
                onChange={(files) => toast(`${files.length} file(s) staged (mock).`, 'info')}
                onError={(m) => toast(m, 'error')}
              />
            </FormField>
          </FormSection>
        )}

        {current.id === 'variants' && (
          <FormSection title="Variants" description="Configurable variants with unique codes.">
            {form.variants.map((v, i) => (
              <div key={v.id} className="rounded-card border border-border-blue p-3">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <TextField value={v.name} placeholder="Variant name" onChange={(e) => set('variants', form.variants.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)))} />
                  <TextField value={v.sku ?? ''} placeholder="SKU / code" onChange={(e) => set('variants', form.variants.map((x, idx) => (idx === i ? { ...x, sku: e.target.value } : x)))} />
                  <button type="button" onClick={() => set('variants', form.variants.filter((_, idx) => idx !== i))} className="text-left text-red-500">Remove</button>
                </div>
                <div className="mt-2 space-y-1">
                  {Object.entries(v.attributes ?? {}).map(([k, val]) => (
                    <div key={k} className="flex items-center gap-2 text-xs">
                      <span className="w-24 text-navy-sub">{k}:</span>
                      <span className="text-navy-deep">{String(val)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => set('variants', [...form.variants, { id: newId('var'), name: '', sku: '', attributes: {} }])}
              className="btn-secondary text-xs"
            >
              + Add Variant
            </button>
            {form.variants.length > 1 && new Set(form.variants.map((v) => v.sku)).size !== form.variants.length && (
              <p className="text-xs font-medium text-red-600">Variant codes must be unique.</p>
            )}
          </FormSection>
        )}

        {current.id === 'content' && (
          <FormSection title="Dynamic Content Builder" description="Compose the product page using the same block model as the public site.">
            {errors.contentBlocks && <p className="text-xs font-medium text-red-600">{errors.contentBlocks}</p>}
            <ContentBlockBuilder blocks={form.contentBlocks} onChange={(blocks) => set('contentBlocks', blocks)} />
          </FormSection>
        )}

        {current.id === 'company' && (
          <FormSection title="Company & Availability" description="Associate with a subsidiary and set availability.">
            <Toggle checked={form.companyEnabled} onChange={(v) => set('companyEnabled', v)} label="Associated with a subsidiary company" description="Require selecting a company when enabled." />
            {form.companyEnabled && (
              <FormField label="Company" error={errors.companyId} required>
                <Select value={form.companyId} onChange={(v) => set('companyId', v)} options={store.companies.map((c) => ({ value: c.id, label: c.name }))} placeholder="Select a company" />
              </FormField>
            )}
            <FormField label="Availability">
              <Select
                value={form.availability}
                onChange={(v) => set('availability', v as AdminProduct['availability'])}
                options={[
                  { value: 'in_stock', label: 'In Stock' },
                  { value: 'out_of_stock', label: 'Out of Stock' },
                  { value: 'made_to_order', label: 'Made to Order' },
                ]}
              />
            </FormField>
            <Toggle checked={form.madeToOrder} onChange={(v) => set('madeToOrder', v)} label="Made-to-order flag" />
            <Toggle checked={form.featured} onChange={(v) => set('featured', v)} label="Featured product" description="Showcase on the landing page." />
          </FormSection>
        )}

        {current.id === 'seo' && (
          <FormSection title="SEO & Publishing" description="Metadata per language and publishing controls.">
            <LocalizedField label="Meta Title" value={form.metaTitle} onChange={(v) => set('metaTitle', v)} />
            <LocalizedField label="Meta Description" value={form.metaDescription} onChange={(v) => set('metaDescription', v)} multiline />
            <FormField label="SEO Keywords"><TextField value={form.keywords} onChange={(e) => set('keywords', e.target.value)} placeholder="comma, separated, keywords" /></FormField>
            <FormField label="Canonical URL"><TextField value={form.canonicalUrl} onChange={(e) => set('canonicalUrl', e.target.value)} placeholder="https://..." /></FormField>
            <div className="rounded-button border border-border-blue bg-navy-light/20 p-3 text-xs text-navy-sub">
              Translation completion: EN {localizedValue(form.name) ? '✓' : '—'} · FA {form.name.fa ? '✓' : '—'} · AR {form.name.ar ? '✓' : '—'}
            </div>
            <div className="flex gap-2">
              <button onClick={() => persist('draft')} className="btn-secondary">Save as Draft</button>
              <button onClick={() => persist('published')} className="btn-primary">Publish</button>
              {existing && existing.status === 'published' && (
                <button onClick={() => persist('archived')} className="btn-secondary">Unpublish / Archive</button>
              )}
            </div>
          </FormSection>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <button onClick={() => setSection((s) => Math.max(0, s - 1))} disabled={section === 0} className="btn-secondary disabled:opacity-40">Previous</button>
        <span className="text-xs text-navy-sub">Step {section + 1} of {sections.length}</span>
        <button onClick={() => setSection((s) => Math.min(sections.length - 1, s + 1))} disabled={section === sections.length - 1} className="btn-primary disabled:opacity-40">Next</button>
      </div>
    </div>
  );
}