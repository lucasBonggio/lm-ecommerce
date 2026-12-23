"use client";

import { useEffect, useMemo } from "react";
import Image from "next/image";
import { ImagenProducto } from "@defaultxd/generated/prisma/client";

interface ImageUploadFieldProps {
  existingImages?: ImagenProducto[];
  onDeleteExisting?: (imagenId: number) => Promise<void> | void;
  deletingImageId?: number | null;
  files: File[];
  onChange: (nextFiles: File[]) => void;
}


export function CampoImagenes({
  existingImages = [],
  onDeleteExisting,
  deletingImageId = null,
  files,
  onChange,
}: ImageUploadFieldProps) {
  const previews = useMemo(
    () =>
      files.map((file) => ({
        file,
        url: URL.createObjectURL(file),
      })),
    [files],
  );


  useEffect(() => {
    return () => {
      previews.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, [previews]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    const incoming = Array.from(e.target.files);
    onChange([...files, ...incoming]);
    e.target.value = "";
  };

  const handleRemoveNew = (indexToRemove: number) => {
    const target = previews[indexToRemove];
    if (target) {
      URL.revokeObjectURL(target.url);
    }
    onChange(files.filter((_, idx) => idx !== indexToRemove));
  };

  function esVideo(url: string): boolean {
    return /\.(mp4|webm)$/i.test(url)
  } 

  return (
    <div className="space-y-3">
      {/* Imágenes ya cargadas en el producto */}
      {existingImages.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Imágenes actuales
            </span>
            <span className="text-xs text-slate-500">
              {existingImages.length}{" "}
              {existingImages.length === 1 ? "guardada" : "guardadas"}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {existingImages.map((img) => {
              const eliminando = deletingImageId === img.id;
              return (
                <div
                  key={img.id}
                  className="relative group rounded-lg overflow-hidden border border-slate-200 bg-slate-100 aspect-square"
                >
                  <Image
                    src={img.url}
                    alt={img.texto || "Imagen del producto"}
                    fill
                    sizes="(max-width: 640px) 25vw, 160px"
                    className="object-cover"
                  />
                  {onDeleteExisting && (
                    <button
                      type="button"
                      disabled={eliminando}
                      onClick={() => onDeleteExisting(img.id)}
                      aria-label="Eliminar imagen actual"
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-slate-900/80 text-white text-xs flex items-center justify-center hover:bg-red-600 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {eliminando ? "…" : "\u00d7"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Subir nuevas imágenes */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="block text-sm font-medium text-slate-800">
            {existingImages.length > 0
              ? "Agregar más imágenes"
              : "Imágenes del producto"}
          </span>
          <span className="text-xs text-slate-500">
            {files.length} {files.length === 1 ? "nueva" : "nuevas"}
          </span>
        </div>

        <label className="flex flex-col items-center justify-center w-full border-2 border-dashed border-slate-300 hover:border-slate-400 bg-slate-50/70 hover:bg-slate-50 rounded-xl p-4 cursor-pointer transition-colors">
          <span className="text-sm font-medium text-slate-700">
            Seleccionar imágenes
          </span>
          <span className="text-xs text-slate-500 mt-0.5">
            PNG, JPG o WEBP · Podés elegir varias a la vez
          </span>
          <input
            type="file"
            multiple
            accept="image/*, video/mp4, video/webm"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>

        {previews.length > 0 && (
          
          <div className="grid grid-cols-4 gap-2.5 pt-1">
            {previews.map((item, index) => (
              
              <div
                key={`${item.file.name}-${item.file.lastModified}-${index}`}
                className="relative group rounded-lg overflow-hidden border border-slate-200 bg-slate-100 aspect-square"
              >
                {esVideo(item.url) ? (
                  <video
                    src={`${item.url}#t=0.1`}
                    controls
                    muted
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Image
                    src={item.url}
                    alt={item.file.name}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 25vw, 160px"
                    className="object-cover"
                  />
                )}
                <button
                  type="button"
                  onClick={() => handleRemoveNew(index)}
                  aria-label={`Quitar ${item.file.name}`}
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-slate-900/80 text-white text-xs flex items-center justify-center hover:bg-red-600 transition-colors cursor-pointer"
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
