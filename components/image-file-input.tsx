"use client";

import { ImagePlus, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";

import { cn } from "@/lib/utils";

export function ImageFileInput({
  name,
  label,
  hint,
}: {
  name: string;
  label: string;
  hint?: string;
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor={id}
          className="text-sm leading-none font-medium"
        >
          {label}
        </label>
        {preview ? (
          <button
            type="button"
            onClick={() => {
              if (inputRef.current) {
                inputRef.current.value = "";
              }
              setPreview(null);
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <X className="size-3" />
            Remove
          </button>
        ) : null}
      </div>

      <label
        htmlFor={id}
        className={cn(
          "group relative mt-2 flex cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-input bg-white/50 transition-colors hover:border-primary/50 hover:bg-white/80",
          preview ? "aspect-[4/3]" : "h-36",
        )}
      >
        {preview ? (
          <Image
            src={preview}
            alt="Selected photo preview"
            fill
            unoptimized
            className="object-cover"
          />
        ) : (
          <span className="flex flex-col items-center gap-2 px-5 text-center">
            <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-hover:bg-accent group-hover:text-foreground">
              <ImagePlus className="size-4" />
            </span>
            <span className="text-sm font-medium">Choose a photo</span>
            <span className="text-xs text-muted-foreground">
              {hint ?? "JPEG, PNG or WebP · up to 8 MB"}
            </span>
          </span>
        )}
      </label>

      <input
        ref={inputRef}
        id={id}
        name={name}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        required
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (preview) {
            URL.revokeObjectURL(preview);
          }
          setPreview(file ? URL.createObjectURL(file) : null);
        }}
      />
    </div>
  );
}
