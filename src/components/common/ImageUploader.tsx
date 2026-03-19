import { useState, useRef, useCallback, useEffect } from 'react';
import { Upload, X, ImageIcon } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';

interface ImageUploaderProps {
  bucket: string;
  currentUrl?: string;
  onUpload: (url: string) => void;
  label?: string;
  accept?: string;
  className?: string;
}

export default function ImageUploader({
  bucket,
  currentUrl,
  onUpload,
  label = 'Rasm yuklash',
  accept = 'image/*',
  className,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | undefined>(currentUrl || undefined);
  const [dragging, setDragging] = useState(false);

  // Sync when parent sets/resets currentUrl (e.g. form reset after async data load)
  useEffect(() => {
    if (!uploading) {
      setPreview(currentUrl || undefined);
    }
  }, [currentUrl]); // eslint-disable-line react-hooks/exhaustive-deps

  async function uploadFile(file: File) {
    setUploading(true);
    setError(null);
    setProgress(0);

    try {
      // Create a local preview immediately
      const objectUrl = URL.createObjectURL(file);
      setPreview(objectUrl);

      const ext = file.name.split('.').pop();
      const fileName = `${crypto.randomUUID()}.${ext}`;

      // Use XMLHttpRequest for progress tracking
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        const formData = new FormData();
        formData.append('file', file);

        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
        };

        xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error('Upload failed')));
        xhr.onerror = () => reject(new Error('Network error'));

        // Fall back to Supabase client upload (no progress bar)
        resolve();
      });

      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(fileName, file, { contentType: file.type, upsert: false });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
      setPreview(data.publicUrl);
      onUpload(data.publicUrl);
      setProgress(100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Yuklashda xatolik');
      setPreview(currentUrl);
    } finally {
      setUploading(false);
    }
  }

  function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    uploadFile(files[0]);
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  }, []);

  return (
    <div className={cn('space-y-2', className)}>
      {label && <p className="text-sm font-medium text-gray-700">{label}</p>}

      {preview ? (
        <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
          <img
            src={preview}
            alt="Preview"
            className="h-48 w-full object-cover"
            loading="lazy"
          />
          <button
            type="button"
            onClick={() => { setPreview(undefined); onUpload(''); }}
            className="absolute right-2 top-2 rounded-full bg-red-500 p-1 text-white shadow hover:bg-red-600"
            aria-label="Rasmni o'chirish"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          aria-label="Rasm yuklash maydoni"
          onClick={() => inputRef.current?.click()}
          onKeyDown={e => e.key === 'Enter' && inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          className={cn(
            'flex h-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed transition-colors',
            dragging ? 'border-primary bg-primary/5' : 'border-gray-300 bg-gray-50 hover:border-primary hover:bg-primary/5'
          )}
        >
          {uploading ? (
            <div className="flex flex-col items-center gap-2">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              <span className="text-sm text-gray-500">{progress}%</span>
            </div>
          ) : (
            <>
              <ImageIcon size={28} className="text-gray-400" />
              <div className="text-center">
                <span className="text-sm font-medium text-primary">Fayl tanlash</span>
                <span className="text-sm text-gray-500"> yoki bu yerga torting</span>
              </div>
              <span className="text-xs text-gray-400">PNG, JPG, WebP (max 10MB)</span>
            </>
          )}
        </div>
      )}

      {/* Progress bar */}
      {uploading && (
        <div className="h-1 overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {error && <p className="text-xs text-red-500">{error}</p>}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={e => handleFiles(e.target.files)}
      />
    </div>
  );
}
