import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminStore } from '../store/AdminStore';
import { useAdminAuth } from '../auth/AdminAuth';
import { can } from '../rbac';
import type { PermissionModule } from '../types';
import { cn, titleCase } from '../utils/helpers';

type SearchResult = {
  id: string;
  group: string;
  label: string;
  meta: string;
  to: string;
  module: PermissionModule;
};

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const store = useAdminStore();
  const { session } = useAdminAuth();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
        setTimeout(() => inputRef.current?.focus(), 30);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const results = useMemo<SearchResult[]>(() => {
    if (!session || query.trim().length < 1) return [];
    const q = query.toLowerCase();
    const out: SearchResult[] = [];
    const push = (r: SearchResult) => {
      if (can(session.roleId, r.module, 'view')) out.push(r);
    };
    store.products.forEach((p) => {
      if (p.name.toLowerCase().includes(q) || p.productCode?.toLowerCase().includes(q))
        push({ id: p.id, group: 'Products', label: p.name, meta: p.productCode ?? p.slug, to: `/admin/products/${p.id}`, module: 'products' });
    });
    store.categories.forEach(function walk(c) {
      if (c.name.en.toLowerCase().includes(q))
        push({ id: c.id, group: 'Categories', label: c.name.en, meta: `Level ${c.level}`, to: `/admin/categories`, module: 'categories' });
      c.children?.forEach(walk);
    });
    store.users.forEach((u) => {
      if (u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
        push({ id: u.id, group: 'Users', label: u.fullName, meta: u.email, to: `/admin/users/${u.id}`, module: 'users' });
    });
    store.requests.forEach((r) => {
      if (r.id.toLowerCase().includes(q))
        push({ id: r.id, group: 'Quote Requests', label: r.id, meta: titleCase(r.status), to: `/admin/requests/${r.id}`, module: 'requests' });
    });
    store.tickets.forEach((t) => {
      if (t.subject.toLowerCase().includes(q) || t.id.toLowerCase().includes(q))
        push({ id: t.id, group: 'Support Tickets', label: t.subject, meta: t.id, to: `/admin/tickets/${t.id}`, module: 'tickets' });
    });
    store.companies.forEach((c) => {
      if (c.name.toLowerCase().includes(q))
        push({ id: c.id, group: 'Companies', label: c.name, meta: c.country, to: `/admin/companies`, module: 'companies' });
    });
    return out.slice(0, 12);
  }, [query, session, store]);

  useEffect(() => setActive(0), [query]);

  const grouped = useMemo(() => {
    const map = new Map<string, SearchResult[]>();
    results.forEach((r) => {
      map.set(r.group, [...(map.get(r.group) ?? []), r]);
    });
    return Array.from(map.entries());
  }, [results]);

  const go = (r: SearchResult) => {
    navigate(r.to);
    setOpen(false);
    setQuery('');
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(results.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault();
      go(results[active]);
    }
  };

  let flatIndex = -1;

  return (
    <div className="relative w-full max-w-md">
      <div className="relative">
        <svg className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-sub" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search anything... (Ctrl+K)"
          className="input-field pl-9"
          aria-label="Global search"
        />
      </div>
      {open && query.trim().length > 0 && (
        <div className="absolute z-50 mt-1 max-h-96 w-full overflow-y-auto rounded-card border border-border-blue bg-white shadow-card">
          {results.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-slate-gray">No results for &ldquo;{query}&rdquo;</div>
          ) : (
            grouped.map(([group, items]) => (
              <div key={group} className="border-b border-border-blue/60 last:border-0">
                <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-navy-sub">{group}</p>
                <ul>
                  {items.map((r) => {
                    flatIndex += 1;
                    const idx = flatIndex;
                    return (
                      <li key={r.id}>
                        <button
                          onMouseEnter={() => setActive(idx)}
                          onClick={() => go(r)}
                          className={cn(
                            'flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition-colors',
                            idx === active ? 'bg-navy-light/50' : 'hover:bg-navy-light/30'
                          )}
                        >
                          <span className="truncate font-medium text-navy-deep">{r.label}</span>
                          <span className="shrink-0 text-[10px] text-slate-gray">{r.meta}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default GlobalSearch;