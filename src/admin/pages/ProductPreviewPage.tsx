import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import BlockRenderer from '@/components/product/BlockRenderer';
import type { ProductDetail } from '@/data/contentBlocks';
import type { Locale } from '../types';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAdminStore } from '../store/AdminStore';
import { localeLabels, locales, localeDir, localizedValue } from '../components/ui/Inputs';
import { cn } from '../utils/helpers';

function localizedProduct(p: ProductDetail, locale: Locale): ProductDetail {
  if (locale === 'en') return p;
  return {
    ...p,
    name: locale === 'fa' ? p.nameFa ?? p.name : p.name,
    contentBlocks: p.contentBlocks.map((b) => ({ ...b })),
  };
}

export default function ProductPreviewPage() {
  const { productId } = useParams();
  const store = useAdminStore();
  const product = store.products.find((p) => p.id === productId);
  const [locale, setLocale] = useState<Locale>('en');
  const [unsaved, setUnsaved] = useState(false);

  const view = useMemo(() => (product ? localizedProduct(product, locale) : undefined), [product, locale]);

  if (!product) {
    return (
      <div>
        <PageHeader title="Product Not Found" breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Products', to: '/admin/products' }, { label: 'Preview' }]} />
        <Link to="/admin/products" className="btn-secondary">Back to Products</Link>
      </div>
    );
  }

  const sortedBlocks = [...view!.contentBlocks].filter((b) => b.visibility !== false).sort((a, b) => a.order - b.order);

  return (
    <div>
      <PageHeader
        title="Product Preview"
        description="Preview using the public product rendering conventions."
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Products', to: '/admin/products' }, { label: product.name, to: `/admin/products/${product.id}` }, { label: 'Preview' }]}
        actions={
          <>
            <StatusBadge tone={product.status === 'published' ? 'success' : 'warning'}>{product.status}</StatusBadge>
            <button onClick={() => setUnsaved((u) => !u)} className="btn-secondary text-xs">
              {unsaved ? 'Marked Unsaved' : 'Mark Unsaved'}
            </button>
            <div className="flex gap-1 rounded-button border border-border-blue bg-white p-1">
              {locales.map((l) => (
                <button
                  key={l}
                  onClick={() => setLocale(l)}
                  className={cn(
                    'rounded-button px-2.5 py-1 text-xs font-medium',
                    locale === l ? 'bg-navy-deep text-white' : 'text-navy-sub hover:text-navy-deep'
                  )}
                >
                  {localeLabels[l]}
                </button>
              ))}
            </div>
          </>
        }
      />

      {unsaved && (
        <div className="mb-4 rounded-button border border-amber-300/60 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          Showing preview with unsaved changes (demo). Saved data is unchanged.
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="border-b border-border-blue bg-navy-light/20 px-4 py-2 text-[11px] text-navy-sub">
          Preview is not the admin UI. Surrounding admin controls remain English. Direction: {localeDir[locale].toUpperCase()}.
        </div>
        <div dir={localeDir[locale]} className="p-4 md:p-8">
          <div className="mx-auto max-w-3xl">
            <div className="mb-6">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-navy-sub">{view!.materialFamily} · {view!.productType}</span>
              <h1 className="mt-1 font-serif text-3xl text-navy-deep md:text-4xl">{localizedValue({ en: view!.name, fa: view!.name, ar: view!.name }, locale)}</h1>
              <p className="mt-2 text-slate-gray">{view!.shortDescription}</p>
            </div>
            {view!.heroImage && (
              <img src={view!.heroImage} alt={view!.name} className="mb-8 w-full rounded-card border border-border-blue object-cover" />
            )}
            {sortedBlocks.length === 0 ? (
              <p className="rounded-card border border-dashed border-border-blue p-6 text-center text-sm text-slate-gray">
                No content blocks to preview.
              </p>
            ) : (
              sortedBlocks.map((block) => <BlockRenderer key={block.id} block={block} />)
            )}
          </div>
        </div>
      </div>
    </div>
  );
}