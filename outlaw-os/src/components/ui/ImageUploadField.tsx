import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { api } from '../../lib/api';
import { cn } from '../../lib/cn';
import { Button } from './Button';

function previewSrc(url: string) {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('/') || url.startsWith('data:')) return url;
  return `/${url}`;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  folder = 'general',
  disabled,
  className,
  hint = 'Upload a photo from your device',
}: {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  disabled?: boolean;
  className?: string;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const pick = () => {
    if (disabled || uploading) return;
    inputRef.current?.click();
  };

  const onFile = async (file: File | null) => {
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const url = await api.uploadSiteImage(file, folder);
      onChange(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className={cn('block', className)}>
      {label && <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted">{label}</span>}
      <div className="rounded-lg border border-edge bg-elevated p-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={pick}
            disabled={disabled || uploading}
            className={cn(
              'flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-edge bg-ink/40',
              !disabled && 'hover:border-edge-accent',
            )}
          >
            {value ? (
              <img src={previewSrc(value)} alt="" className="h-full w-full object-cover" />
            ) : uploading ? (
              <Loader2 size={20} className="animate-spin text-muted" />
            ) : (
              <ImagePlus size={20} className="text-dim" />
            )}
          </button>
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-sm text-smoke">{value ? 'Image ready — save the section to publish.' : hint}</p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="secondary" disabled={disabled || uploading} onClick={pick}>
                {uploading ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />}
                {uploading ? 'Uploading…' : value ? 'Replace image' : 'Upload image'}
              </Button>
              {value ? (
                <Button type="button" size="sm" variant="ghost" disabled={disabled || uploading} onClick={() => onChange('')}>
                  <Trash2 size={14} /> Remove
                </Button>
              ) : null}
            </div>
          </div>
        </div>
        {error ? <p className="mt-2 text-xs text-blood-bright">{error}</p> : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
        className="hidden"
        disabled={disabled || uploading}
        onChange={(e) => void onFile(e.target.files?.[0] || null)}
      />
    </div>
  );
}
