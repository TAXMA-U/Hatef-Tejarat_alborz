import { cn } from '../../utils/helpers';

export type SelectOption = { value: string; label: string };

type SelectProps = {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  id?: string;
  ariaLabel?: string;
};

export function Select({ value, onChange, options, placeholder, className, id, ariaLabel }: SelectProps) {
  return (
    <select
      id={id}
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn('input-field appearance-none pr-8', className)}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

type MultiSelectProps = {
  values: string[];
  onChange: (values: string[]) => void;
  options: SelectOption[];
  placeholder?: string;
};

export function MultiSelect({ values, onChange, options, placeholder }: MultiSelectProps) {
  const toggle = (v: string) => {
    onChange(values.includes(v) ? values.filter((x) => x !== v) : [...values, v]);
  };
  return (
    <div className="rounded-button border border-border-blue bg-white p-2">
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => {
          const active = values.includes(o.value);
          return (
            <button
              key={o.value}
              type="button"
              onClick={() => toggle(o.value)}
              className={cn(
                'rounded-full border px-2.5 py-1 text-xs font-medium transition-colors',
                active
                  ? 'border-navy-deep bg-navy-deep text-white'
                  : 'border-border-blue bg-white text-navy-sub hover:border-navy-deep'
              )}
            >
              {o.label}
            </button>
          );
        })}
        {options.length === 0 && placeholder && <span className="text-xs text-slate-gray">{placeholder}</span>}
      </div>
    </div>
  );
}

export default Select;