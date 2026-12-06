import type { CategoryRecord } from '../types';

export function flattenCategories(cats: CategoryRecord[]): CategoryRecord[] {
  const out: CategoryRecord[] = [];
  const walk = (list: CategoryRecord[]) => {
    list.forEach((c) => {
      out.push(c);
      if (c.children) walk(c.children);
    });
  };
  walk(cats);
  return out;
}

export function findCategory(cats: CategoryRecord[], id: string): CategoryRecord | undefined {
  return flattenCategories(cats).find((c) => c.id === id);
}

export function descendantIds(cat: CategoryRecord): string[] {
  const ids: string[] = [];
  const walk = (c: CategoryRecord) => {
    c.children?.forEach((child) => {
      ids.push(child.id);
      walk(child);
    });
  };
  walk(cat);
  return ids;
}

export function updateCategory(cats: CategoryRecord[], id: string, patch: Partial<CategoryRecord>): CategoryRecord[] {
  return cats.map((c) => {
    if (c.id === id) return { ...c, ...patch };
    if (c.children) return { ...c, children: updateCategory(c.children, id, patch) };
    return c;
  });
}

export function removeCategory(cats: CategoryRecord[], id: string): CategoryRecord[] {
  return cats
    .filter((c) => c.id !== id)
    .map((c) => (c.children ? { ...c, children: removeCategory(c.children, id) } : c));
}

export function insertCategory(cats: CategoryRecord[], parentId: string | undefined, node: CategoryRecord): CategoryRecord[] {
  if (!parentId) return [...cats, node];
  return cats.map((c) => {
    if (c.id === parentId) return { ...c, children: [...(c.children ?? []), node] };
    if (c.children) return { ...c, children: insertCategory(c.children, parentId, node) };
    return c;
  });
}

export function productCountForCategory(products: { categoryIds: string[] }[], id: string): number {
  return products.filter((p) => p.categoryIds.includes(id)).length;
}