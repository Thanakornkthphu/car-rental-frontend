"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Button } from "@/core/components/button.component";
import { getApiErrorMessage } from "@/core/utils/api-error.util";
import { uploadCarImage } from "@/features/cars/car-image-client.service";

interface CarImageEditorProps {
  images: string[];
  cover: string | null;
  onChange: (images: string[], cover: string | null) => void;
  onUploadingChange: (uploading: boolean) => void;
}

const MAX_CAR_IMAGES = 10;

export function CarImageEditor({ images, cover, onChange, onUploadingChange }: CarImageEditorProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;
    if (files.length + images.length > MAX_CAR_IMAGES || files.some(file => file.size > 5 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type))) {
      setError("Choose up to 10 JPEG, PNG or WebP images, each smaller than 5 MB.");
      return;
    }
    setUploading(true);
    onUploadingChange(true);
    setError(null);
    const uploaded: string[] = [];
    try {
      for (const file of files) uploaded.push(await uploadCarImage(file));
    } catch (error) {
      setError(getApiErrorMessage(error, "Unable to upload the image. Please try again."));
    } finally {
      if (uploaded.length) onChange([...images, ...uploaded], cover ?? uploaded[0]);
      setUploading(false);
      onUploadingChange(false);
    }
  }

  return (
    <fieldset className="flex min-w-0 flex-col gap-3" disabled={uploading}>
      <legend className="mb-2 text-sm font-medium">Car images</legend>
      <div
        data-testid="admin-car-images-dropzone"
        className="flex min-h-48 flex-col items-center justify-center gap-2 border-2 border-dashed border-border px-4 py-6 text-center"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          if (!uploading && inputRef.current) {
            const files = new DataTransfer();
            for (const file of event.dataTransfer.files) files.items.add(file);
            inputRef.current.files = files.files;
            void handleUpload({ target: inputRef.current } as React.ChangeEvent<HTMLInputElement>);
          }
        }}
      >
        <input ref={inputRef} id="admin-car-images-input" aria-label="Add photos (up to 10, maximum 5 MB each)" data-testid="admin-car-images-input" type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={handleUpload} />
        <span className="text-base font-medium">Drag your files here</span>
        <span className="text-sm text-muted-foreground">or</span>
        <Button type="button" testId="admin-car-images-browse-button" onClick={() => inputRef.current?.click()}>Browse</Button>
      </div>
      {uploading && <p role="status" className="text-sm text-muted-foreground">Uploading photos…</p>}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((url, index) => (
          <div key={url} className="flex min-w-0 flex-col gap-2 rounded-button border border-border p-2">
            <Image src={url} alt={`Car photo ${index + 1}`} width={160} height={100} className="h-24 w-full rounded-button object-cover" />
            <Button type="button" testId={`admin-car-cover-${index}`} variant={cover === url ? "primary" : "outline"} size="sm" aria-pressed={cover === url} onClick={() => onChange(images, url)}>{cover === url ? "Cover photo" : "Set as cover"}</Button>
            <Button type="button" testId={`admin-car-remove-image-${index}`} variant="ghost" size="sm" onClick={() => {
              // shortcut: Removed photos stay in Cloudinary; add asset cleanup when storage reclamation is needed.
              const remaining = images.filter(image => image !== url);
              onChange(remaining, cover === url ? remaining[0] ?? null : cover);
            }}>Remove photo {index + 1}</Button>
          </div>
        ))}
      </div>
    </fieldset>
  );
}
