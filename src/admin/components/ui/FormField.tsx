import type { ReactNode } from 'react';
import { cn } from '../../utils/helpers';

type FormFieldProps = {
  label: string;
  htmlFor?: string;
  error?: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
  className?: string;
};

export function FormField({ label, htmlFor, error, required, hint, children, className }: FormFieldProps) {
  return (
    <div className={cn('space-y-1', className)}>
      <label htmlFor={htmlFor} className="block text-xs font-semibold text-navy-deep">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-[11px] font-medium text-red-600">{error}</p>
      ) : hint ? (
        <p className="text-[11px] text-slate-gray">{hint}</p>
      ) : null}
    </div>
  );
}

export function FormSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="card p-5">
      <div className="mb-4">
        <h3 className="font-serif text-lg text-navy-deep">{title}</h3>
        {description && <p className="mt-0.5 text-xs text-slate-gray">{description}</p>}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export default FormField;