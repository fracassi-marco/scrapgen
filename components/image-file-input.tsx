"use client";

import { ImagePlus, X } from "lucide-react";
import Image from "next/image";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type DragEvent,
} from "react";

import { useT } from "@/components/i18n-provider";
import { cn } from "@/lib/utils";

const ACCEPTED_TYPES: readonly string[] = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export function ImageFileInput({
  name,
  label,
  hint,
}: {
  name: string;
  label: string;
  hint?: string;
}) {
  const t = useT();
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  function showFile(file: File | undefined) {
    setPreview(file ? URL.createObjectURL(file) : null);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    const file = [...event.dataTransfer.files].find((candidate) =>
      ACCEPTED_TYPES.includes(candidate.type),
    );
    if (!file || !inputRef.current) {
      return;
    }
    const transfer = new DataTransfer();
    transfer.items.add(file);
    inputRef.current.files = transfer.files;
    showFile(file);
  }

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
            {t("image.remove")}
          </button>
        ) : null}
      </div>

      <label
        htmlFor={id}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "group relative mt-2 flex cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-input bg-white/50 transition-colors hover:border-primary/50 hover:bg-white/80",
          dragging && "border-primary bg-accent/60",
          preview ? "aspect-[4/3]" : "h-36",
        )}
      >
        {preview ? (
          <Image
            src={preview}
            alt={t("image.previewAlt")}
            fill
            unoptimized
            className="object-contain"
          />
        ) : (
          <span className="flex flex-col items-center gap-2 px-5 text-center">
            <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-hover:bg-accent group-hover:text-foreground">
              <ImagePlus className="size-4" />
            </span>
            <span className="text-sm font-medium">{t("image.choose")}</span>
            <span className="text-xs text-muted-foreground">
              {hint ?? t("image.hint")}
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
          showFile(file);
        }}
      />
    </div>
  );
}
