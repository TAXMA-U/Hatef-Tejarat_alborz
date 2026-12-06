import type { AdminProduct } from '@/admin/types';

export type ResolvedProduct = Pick<AdminProduct, 'id' | 'productCode' | 'name' | 'slug' | 'shortDescription'>;

export function resolveProductByCode(products: AdminProduct[], rawCode: string): ResolvedProduct | null {
  const code = rawCode.trim().toLowerCase();
  if (!code) return null;
  const match = products.find((p) => p.productCode && p.productCode.toLowerCase() === code);
  return match ? toResolved(match) : null;
}

export function resolveProductById(products: AdminProduct[], id: string): ResolvedProduct | null {
  const match = products.find((p) => p.id === id);
  return match ? toResolved(match) : null;
}

export function productSummaryLine(p: ResolvedProduct): string {
  const code = p.productCode ?? '—';
  return `${p.name} (${code})`;
}

function toResolved(p: AdminProduct): ResolvedProduct {
  return {
    id: p.id,
    productCode: p.productCode,
    name: p.name,
    slug: p.slug,
    shortDescription: p.shortDescription,
  };
}