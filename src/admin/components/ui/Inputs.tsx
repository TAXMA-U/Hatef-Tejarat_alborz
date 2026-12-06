import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '../../utils/helpers';
import type { Locale, LocalizedText } from '../../types';

export function TextField({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn('input-field', className)} />;
}

export function TextArea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn('input-field min-h-[80px] resize-y', className)} />;
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-navy-deep">{label}</p>
        {description && <p className="text-xs text-slate-gray">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full transition-colors',
          checked ? 'bg-navy-deep' : 'bg-pale-blue-gray'
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-5' : 'translate-x-0.5'
          )}
        />
      </button>
    </div>
  );
}

export const localeLabels: Record<Locale, string> = { en: 'English', fa: 'Persian', ar: 'Arabic' };
export const locales: Locale[] = ['en', 'fa', 'ar'];
export const localeDir: Record<Locale, 'ltr' | 'rtl'> = { en: 'ltr', fa: 'rtl', ar: 'rtl' };

export function emptyLocalized(): LocalizedText {
  return { en: '', fa: '', ar: '' };
}

export function fillLocalized(value: string): LocalizedText {
  return { en: value, fa: value, ar: value };
}

export function localizedValue(text: LocalizedText | undefined, locale: Locale = 'en'): string {
  if (!text) return '';
  return text[locale] || text.en || '';
}

export function LocalizedField({
  label,
  value,
  onChange,
  required,
  error,
  multiline,
}: {
  label: string;
  value: LocalizedText;
  onChange: (v: LocalizedText) => void;
  required?: boolean;
  error?: string;
  multiline?: boolean;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-semibold text-navy-deep">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
        {locales.map((loc) => (
          <div key={loc}>
            <span className="mb-0.5 block text-[10px] uppercase tracking-wider text-navy-sub">{localeLabels[loc]}</span>
            {multiline ? (
              <TextArea
                dir={localeDir[loc]}
                value={value[loc] ?? ''}
                onChange={(e) => onChange({ ...value, [loc]: e.target.value })}
              />
            ) : (
              <TextField
                dir={localeDir[loc]}
                value={value[loc] ?? ''}
                onChange={(e) => onChange({ ...value, [loc]: e.target.value })}
              />
            )}
          </div>
        ))}
      </div>
      {error && <p className="text-[11px] font-medium text-red-600">{error}</p>}
    </div>
  );
}