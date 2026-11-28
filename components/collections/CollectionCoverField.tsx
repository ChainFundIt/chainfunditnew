"use client";

import { useId } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { useFileUpload } from "@/hooks/use-upload";
import { collectionLabel } from "@/lib/collections/ui";

const MAX_COVER_BYTES = 3 * 1024 * 1024;

interface CollectionCoverFieldProps {
  value: string;
  onChange: (url: string) => void;
  id?: string;
}

export function CollectionCoverField({
  value,
  onChange,
  id,
}: CollectionCoverFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const { uploadFile, isUploading } = useFileUpload();

  const handleFile = async (file: File | undefined) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }

    if (file.size > MAX_COVER_BYTES) {
      toast.error("Image must be 3MB or smaller");
      return;
    }

    try {
      const result = await uploadFile(file, "imageUpload");
      const url = result?.url;
      if (!url) {
        toast.error("Upload succeeded but no image URL was returned");
        return;
      }
      onChange(url);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Image upload failed"
      );
    }
  };

  return (
    <div>
      <Label className={collectionLabel} htmlFor={inputId}>
        Cover image (optional)
      </Label>
      <p className="mt-1 mb-2 text-xs text-[#78716C]">
        JPG, PNG, or WebP. 3MB maximum.
      </p>

      {value ? (
        <div className="overflow-hidden rounded-2xl border border-[#E7E5E4]">
          <img
            src={value}
            alt="Cover preview"
            className="h-40 w-full object-cover"
          />
          <div className="flex gap-2 p-3">
            <label
              htmlFor={inputId}
              className={`inline-flex cursor-pointer items-center rounded-full bg-[#104109] px-4 py-2 text-sm font-semibold text-white ${
                isUploading ? "pointer-events-none opacity-70" : ""
              }`}
            >
              {isUploading ? "Uploading..." : "Replace image"}
            </label>
            <button
              type="button"
              onClick={() => onChange("")}
              disabled={isUploading}
              className="inline-flex items-center gap-1 rounded-full border border-[#E7E5E4] px-4 py-2 text-sm font-semibold text-[#1C1917] disabled:opacity-70"
            >
              <X className="h-4 w-4" />
              Remove
            </button>
          </div>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#D6D3D1] bg-[#FAFAF9] px-4 py-8 text-center ${
            isUploading ? "pointer-events-none opacity-70" : "hover:border-[#104109]"
          }`}
        >
          <ImagePlus className="h-6 w-6 text-[#104109]" />
          <span className="text-sm font-semibold text-[#104109]">
            {isUploading ? "Uploading..." : "Upload cover image"}
          </span>
        </label>
      )}

      <input
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="sr-only"
        disabled={isUploading}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          void handleFile(file);
        }}
      />
    </div>
  );
}
