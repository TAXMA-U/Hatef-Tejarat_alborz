import { useRef, useState } from 'react';
import { cn, formatFileSize } from '../../utils/helpers';

export type UploadedFile = { name: string; size: number; type: string; previewUrl?: string };

type FileUploadProps = {
  label?: string;
  accept?: string;
  maxSizeMB?: number;
  multiple?: boolean;
  files: UploadedFile[];
  onChange: (files: UploadedFile[]) => void;
  onError?: (message: string) => void;
};

export function FileUpload({
  label = 'Upload files',
  accept,
  maxSizeMB = 5,
  multiple = true,
  files,
  onChange,
  onError,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    const incoming: UploadedFile[] = [];
    Array.from(fileList).forEach((file) => {
      if (file.size > maxSizeMB * 1024 * 1024) {
        onError?.(`${file.name} exceeds ${maxSizeMB}MB limit.`);
        return;
      }
      if (accept) {
        const pattern = new RegExp(accept.split(',').map((a) => a.trim().replace(/\*/g, '.*')).join('|'));
        if (!pattern.test(file.type) && !pattern.test(file.name)) {
          onError?.(`${file.name} is not an accepted file type.`);
          return;
        }
      }
      const isImage = file.type.startsWith('image/');
      incoming.push({
        name: file.name,
        size: file.size,
        type: file.type,
        previewUrl: isImage ? URL.createObjectURL(file) : undefined,
      });
    });
    onChange(multiple ? [...files, ...incoming] : incoming.slice(0, 1));
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="space-y-2">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center rounded-card border-2 border-dashed px-4 py-6 text-center transition-colors',
          dragging ? 'border-navy-deep bg-navy-light/40' : 'border-border-blue bg-white hover:border-navy-mid'
        )}
      >
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mb-2 text-navy-mid">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
        <span className="text-sm font-medium text-navy-deep">{label}</span>
        <span className="mt-0.5 text-xs text-slate-gray">
          Mock upload · up to {maxSizeMB}MB{accept ? ` · ${accept}` : ''}
        </span>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
      {files.length > 0 && (
        <ul className="space-y-1.5">
          {files.map((f, i) => (
            <li key={i} className="flex items-center gap-2 rounded-button border border-border-blue bg-white px-3 py-2">
              {f.previewUrl ? (
                <img src={f.previewUrl} alt={f.name} className="h-8 w-8 rounded object-cover" />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded bg-navy-light text-navy-deep">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  </svg>
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-navy-deep">{f.name}</p>
                <p className="text-[10px] text-slate-gray">{formatFileSize(f.size)}</p>
              </div>
              <button
                type="button"
                aria-label={`Remove ${f.name}`}
                onClick={() => onChange(files.filter((_, idx) => idx !== i))}
                className="text-slate-gray transition-colors hover:text-red-600"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default FileUpload;