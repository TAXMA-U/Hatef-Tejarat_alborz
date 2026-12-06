import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Locale = 'en' | 'fa' | 'ar';

export const localeDir: Record<Locale, 'ltr' | 'rtl'> = { en: 'ltr', fa: 'rtl', ar: 'rtl' };

const LOCALE_KEY = 'hatef-public-locale';

type LocaleContextValue = {
  locale: Locale;
  dir: 'ltr' | 'rtl';
  setLocale: (l: Locale) => void;
  t: (en: string, fa?: string, ar?: string) => string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

function loadLocale(): Locale {
  const stored = localStorage.getItem(LOCALE_KEY);
  if (stored === 'fa' || stored === 'ar' || stored === 'en') return stored;
  return 'en';
}

const copy: Record<Locale, { en: string; fa: string; ar: string }> = {
  en: { en: 'English', fa: 'English', ar: 'English' },
  fa: { en: 'Persian', fa: 'فارسی', ar: 'Persian' },
  ar: { en: 'Arabic', fa: 'Arabic', ar: 'العربية' },
};

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => loadLocale());

  useEffect(() => {
    localStorage.setItem(LOCALE_KEY, locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = localeDir[locale];
  }, [locale]);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      dir: localeDir[locale],
      setLocale: (l) => setLocaleState(l),
      t: (en, fa, ar) => (locale === 'fa' ? fa ?? en : locale === 'ar' ? ar ?? en : en),
    }),
    [locale]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used within LocaleProvider');
  return ctx;
}

export const localeDisplay = copy;

export function LanguageSwitcher({ compact }: { compact?: boolean }) {
  const { locale, setLocale } = useLocale();
  return (
    <div className="flex items-center gap-0.5 rounded-full border border-border-blue bg-white/70 p-0.5" role="group" aria-label="Language">
      {(['en', 'fa', 'ar'] as Locale[]).map((l) => (
        <button
          key={l}
          onClick={() => setLocale(l)}
          aria-pressed={locale === l}
          className={
            locale === l
              ? 'rounded-full bg-navy-deep px-2 py-0.5 text-[11px] font-semibold text-white'
              : 'rounded-full px-2 py-0.5 text-[11px] font-medium text-navy-sub transition-colors hover:text-navy-deep'
          }
        >
          {compact ? l.toUpperCase() : copy[l][locale]}
        </button>
      ))}
    </div>
  );
}