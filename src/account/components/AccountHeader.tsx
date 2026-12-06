import type { ReactNode } from 'react';
import { useLocale } from '@/i18n/LocaleContext';

export function AccountHeader({
  title,
  titleFa,
  titleAr,
  description,
  descriptionFa,
  descriptionAr,
  actions,
}: {
  title: string;
  titleFa?: string;
  titleAr?: string;
  description?: string;
  descriptionFa?: string;
  descriptionAr?: string;
  actions?: ReactNode;
}) {
  const { t } = useLocale();
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-serif text-2xl text-navy-deep md:text-3xl">{t(title, titleFa, titleAr)}</h1>
        {description && <p className="mt-1 text-sm text-slate-gray">{t(description, descriptionFa, descriptionAr)}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function AccountCard({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className ? `card p-5 ${className}` : 'card p-5'}>{children}</div>;
}