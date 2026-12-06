import { useState } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { FormField, FormSection } from '../components/ui/FormField';
import { TextField, LocalizedField, Toggle, localizedValue, localeDir } from '../components/ui/Inputs';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import { useAdminStore } from '../store/AdminStore';
import { useAdminAuth } from '../auth/AdminAuth';
import { can } from '../rbac';
import { cn } from '../utils/helpers';
import type { Locale } from '../types';

const localeNames: Record<Locale, string> = { en: 'English', fa: 'Persian', ar: 'Arabic' };

export default function LandingPageManagerPage() {
  const store = useAdminStore();
  const { session } = useAdminAuth();
  const { toast } = useToast();
  const landing = store.landing;
  const [preview, setPreview] = useState(false);
  const [previewLocale, setPreviewLocale] = useState<Locale>('en');

  const canEdit = session && can(session.roleId, 'website', 'edit');

  const updateHero = (patch: Partial<typeof landing.hero>) => store.setLanding((prev) => ({ ...prev, hero: { ...prev.hero, ...patch }, draft: true }));
  const toggleSection = (id: string) => store.setLanding((prev) => ({ ...prev, sections: prev.sections.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s)), draft: true }));
  const moveSection = (index: number, dir: -1 | 1) => store.setLanding((prev) => {
    const sections = [...prev.sections];
    const swap = index + dir;
    if (swap < 0 || swap >= sections.length) return prev;
    [sections[index], sections[swap]] = [sections[swap], sections[index]];
    return { ...prev, sections, draft: true };
  });

  const toggleFeaturedCategory = (id: string) => store.setLanding((prev) => ({ ...prev, featuredCategoryIds: prev.featuredCategoryIds.includes(id) ? prev.featuredCategoryIds.filter((x) => x !== id) : [...prev.featuredCategoryIds, id], draft: true }));
  const toggleFeaturedProduct = (id: string) => store.setLanding((prev) => ({ ...prev, featuredProductIds: prev.featuredProductIds.includes(id) ? prev.featuredProductIds.filter((x) => x !== id) : [...prev.featuredProductIds, id], draft: true }));
  const moveFeatured = (kind: 'category' | 'product', index: number, dir: -1 | 1) => store.setLanding((prev) => {
    const key = kind === 'category' ? 'featuredCategoryIds' : 'featuredProductIds';
    const arr = [...prev[key]];
    const swap = index + dir;
    if (swap < 0 || swap >= arr.length) return prev;
    [arr[index], arr[swap]] = [arr[swap], arr[index]];
    return { ...prev, [key]: arr, draft: true };
  });

  return (
    <div>
      <PageHeader
        title="Landing Page Manager"
        description="Edit homepage content in English, Persian, and Arabic. Admin controls stay English."
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Website' }, { label: 'Landing Page' }]}
        actions={
          <>
            <StatusBadge tone={landing.draft ? 'warning' : 'success'}>{landing.draft ? 'Draft' : 'Published'}</StatusBadge>
            <button onClick={() => setPreview(true)} className="btn-secondary">Preview</button>
            {canEdit && <button onClick={() => { store.setLanding((prev) => ({ ...prev, draft: false })); store.addLog({ adminId: session!.adminId, action: 'publish', module: 'website', targetType: 'landing_page', targetId: 'landing', targetLabel: 'Landing Page', result: 'success' }); toast('Landing page published (mock).', 'success'); }} className="btn-primary">Publish</button>}
          </>
        }
      />

      <fieldset disabled={!canEdit} className="space-y-4">
        <FormSection title="Hero">
          <LocalizedField label="Hero Title" value={landing.hero.title} onChange={(v) => updateHero({ title: v })} />
          <LocalizedField label="Hero Description" value={landing.hero.description} onChange={(v) => updateHero({ description: v })} multiline />
          <FormField label="Hero Image URL"><TextField value={landing.hero.image} onChange={(e) => updateHero({ image: e.target.value })} /></FormField>
          <LocalizedField label="CTA Label" value={landing.hero.ctaLabel} onChange={(v) => updateHero({ ctaLabel: v })} />
          <FormField label="CTA Link"><TextField value={landing.hero.ctaLink} onChange={(e) => updateHero({ ctaLink: e.target.value })} /></FormField>
        </FormSection>

        <FormSection title="Homepage Sections" description="Toggle visibility and reorder.">
          <ul className="space-y-1">
            {landing.sections.map((s, i) => (
              <li key={s.id} className="flex items-center gap-2 rounded-button border border-border-blue p-2">
                <span className="flex-1 text-sm text-navy-deep">{s.name}</span>
                <StatusBadge tone={s.visible ? 'success' : 'neutral'}>{s.visible ? 'Visible' : 'Hidden'}</StatusBadge>
                <button type="button" onClick={() => moveSection(i, -1)} disabled={i === 0} className="rounded px-2 py-1 text-xs text-navy-sub hover:bg-navy-light disabled:opacity-30">↑</button>
                <button type="button" onClick={() => moveSection(i, 1)} disabled={i === landing.sections.length - 1} className="rounded px-2 py-1 text-xs text-navy-sub hover:bg-navy-light disabled:opacity-30">↓</button>
                <button type="button" onClick={() => toggleSection(s.id)} className="rounded px-2 py-1 text-xs font-medium text-navy-mid hover:bg-navy-light">{s.visible ? 'Hide' : 'Show'}</button>
              </li>
            ))}
          </ul>
        </FormSection>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <FormSection title="Featured Categories">
            {store.categories.filter((c) => c.level <= 2).map((c) => (
              <div key={c.id} className="flex items-center gap-2">
                <input type="checkbox" checked={landing.featuredCategoryIds.includes(c.id)} onChange={() => toggleFeaturedCategory(c.id)} className="h-4 w-4 rounded border-border-blue text-navy-deep" />
                <span className="flex-1 text-sm text-navy-deep">{c.name.en}</span>
              </div>
            ))}
            <div className="mt-2 flex flex-wrap gap-1">
              {landing.featuredCategoryIds.map((id, i) => (
                <span key={id} className="inline-flex items-center gap-1 rounded-full bg-navy-light px-2 py-0.5 text-xs text-navy-deep">
                  {store.categories.find((c) => c.id === id)?.name.en ?? id}
                  <button type="button" onClick={() => moveFeatured('category', i, -1)} className="text-navy-sub">↑</button>
                  <button type="button" onClick={() => moveFeatured('category', i, 1)} className="text-navy-sub">↓</button>
                </span>
              ))}
            </div>
          </FormSection>

          <FormSection title="Featured Products">
            {store.products.filter((p) => p.featured || landing.featuredProductIds.includes(p.id)).slice(0, 12).map((p) => (
              <div key={p.id} className="flex items-center gap-2">
                <input type="checkbox" checked={landing.featuredProductIds.includes(p.id)} onChange={() => toggleFeaturedProduct(p.id)} className="h-4 w-4 rounded border-border-blue text-navy-deep" />
                <span className="flex-1 text-sm text-navy-deep">{p.name}</span>
              </div>
            ))}
            <div className="mt-2 flex flex-wrap gap-1">
              {landing.featuredProductIds.map((id, i) => (
                <span key={id} className="inline-flex items-center gap-1 rounded-full bg-navy-light px-2 py-0.5 text-xs text-navy-deep">
                  {store.products.find((p) => p.id === id)?.name ?? id}
                  <button type="button" onClick={() => moveFeatured('product', i, -1)} className="text-navy-sub">↑</button>
                  <button type="button" onClick={() => moveFeatured('product', i, 1)} className="text-navy-sub">↓</button>
                </span>
              ))}
            </div>
          </FormSection>
        </div>
      </fieldset>

      <Modal open={preview} onClose={() => setPreview(false)} title="Homepage Preview" size="lg" footer={<><div className="mr-auto flex gap-1">{(['en', 'fa', 'ar'] as Locale[]).map((l) => <button key={l} onClick={() => setPreviewLocale(l)} className={cn('rounded-button px-2 py-1 text-xs', previewLocale === l ? 'bg-navy-deep text-white' : 'text-navy-sub')}>{localeNames[l]}</button>)}</div><button onClick={() => setPreview(false)} className="btn-secondary">Close</button></>}>
        <div dir={localeDir[previewLocale]} className="space-y-4">
          <div className="rounded-card bg-navy-deep p-6 text-center text-white">
            <h2 className="font-serif text-2xl">{localizedValue(landing.hero.title, previewLocale)}</h2>
            <p className="mt-2 text-sm text-white/70">{localizedValue(landing.hero.description, previewLocale)}</p>
            <span className="mt-3 inline-block rounded-button bg-white px-4 py-2 text-sm font-semibold text-navy-deep">{localizedValue(landing.hero.ctaLabel, previewLocale)}</span>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-navy-deep">Featured Categories</h3>
            <div className="flex flex-wrap gap-2">{landing.featuredCategoryIds.map((id) => <span key={id} className="rounded-card border border-border-blue px-3 py-1 text-sm text-navy-deep">{store.categories.find((c) => c.id === id)?.name.en ?? id}</span>)}</div>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-navy-deep">Featured Products</h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{landing.featuredProductIds.map((id) => { const p = store.products.find((x) => x.id === id); return p ? <div key={id} className="rounded-card border border-border-blue p-2 text-center text-xs text-navy-deep">{p.name}</div> : null; })}</div>
          </div>
          <p className="text-[11px] text-slate-gray">Preview only. Admin UI remains English.</p>
        </div>
      </Modal>
    </div>
  );
}