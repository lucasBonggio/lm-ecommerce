"use client";

import { useState } from "react";
import { CategoriaOption, ProductoAdmin, ProductoFormValues } from "../types";
import { ImagenProducto } from "@defaultxd/generated/prisma/client";
import { CampoImagenes } from "./CampoImagenes";

interface ProductoModalProps {
  open: boolean;
  producto: ProductoAdmin | null;
  categorias: CategoriaOption[];
  onClose: () => void;
  onSaved: () => void;
}

function getInitialValues(
  producto: ProductoAdmin | null,
  categorias: CategoriaOption[],
): ProductoFormValues {
  if (producto) {
    return {
      nombre: producto.nombre,
      categoriaId: producto.categoriaId,
      marca: producto.marca,
      descripcion: producto.descripcion,
      especificaciones: producto.especificaciones ?? "",
      garantia: String(producto.garantia),
      precio: String(producto.precio),
      stock: String(producto.stock),
      activo: producto.activo,
    };
  }

  return {
    nombre: "",
    categoriaId: categorias[0]?.id ?? 0,
    marca: "",
    descripcion: "",
    especificaciones: "",
    garantia: "12",
    precio: "",
    stock: "0",
    activo: true,
  };
}

export function ModalProductos({
  open,
  producto,
  categorias,
  onClose,
  onSaved,
}: ProductoModalProps) {
  if (!open) return null;

  return (
    <ProductoModalForm
      key={`${producto?.id ?? "nuevo"}-${producto?.imagenes?.length ?? 0}`}      
      open={open}
      producto={producto}
      categorias={categorias}
      onClose={onClose}
      onSaved={onSaved}
    />
  );
}

function ProductoModalForm({
  open,
  producto,
  categorias,
  onClose,
  onSaved,
}: ProductoModalProps) {
  const [values, setValues] = useState<ProductoFormValues>(() =>
    getInitialValues(producto, categorias),
  );
  const [imagenes, setImagenes] = useState<File[]>([]);
  const [imagenesGuardadas, setImagenesGurdadas] = useState<ImagenProducto[]>(
    () =>  producto?.imagenes ?? []
  );

  const [eliminandoImagenId, setEliminandoImagenId] = useState<number | null>(
    null,
  );
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const updateField = <K extends keyof ProductoFormValues>(
    field: K,
    value: ProductoFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setGuardando(true);

    const payload = {
      nombre: values.nombre.trim(),
      categoriaId: Number(values.categoriaId),
      marca: values.marca.trim(),
      descripcion: values.descripcion.trim(),
      especificaciones: values.especificaciones.trim() || undefined,
      garantia: Number(values.garantia),
      precio: Number(values.precio),
      stock: Number(values.stock),
      activo: values.activo,
    };

    try {
      const url = producto
        ? `/api/admin/productos/${producto.id}`
        : "/api/admin/productos";
      const method = producto ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "No se pudo guardar el producto.");
        return;
      }

      const productoIdGuardado = data.id ?? data.data?.id ?? producto?.id;

      if (imagenes.length > 0 && productoIdGuardado) {
        const formData = new FormData();
        imagenes.forEach((archivo) => formData.append("imagenes", archivo));

        const resImg = await fetch(
          `/api/admin/productos/${productoIdGuardado}/imagen/`,
          {
            method: "POST",
            body: formData,
          },
        );

        if (!resImg.ok) {
          const errImg = await resImg.json().catch(() => ({}));
          setError(
            errImg.error
              ? `Producto guardado, pero falló la subida de imágenes: ${errImg.error}`
              : "Producto guardado, pero ocurrió un error al subir las imágenes.",
          );
          onSaved();
          return;
        }
      }

      onSaved();
      onClose();
    } catch {
      setError("Error de conexión con el servidor.");
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminarImagen = async (idImagen: number) => {
    if (!producto) return;
    setError("");
    setEliminandoImagenId(idImagen);

    try {
      const res = await fetch(`/api/admin/productos/${producto?.id}/imagen/${idImagen}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json();

      if (!data.ok) {
        setError(data.error || "No se pudo eliminar la imagen.");
        return;
      }

      setImagenesGurdadas((prev) => prev.filter((img) => img.id !== idImagen));
      onSaved();
    } catch {
      setError("Error de conexión con el servidor.");
    } finally {
      setEliminandoImagenId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[1px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-producto-titulo"
    >
      <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2
              id="modal-producto-titulo"
              className="text-lg font-semibold text-slate-900"
            >
              {producto ? "Editar producto" : "Nuevo producto"}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {producto
                ? `ID #${producto.id} · ${producto.slug}`
                : "Completá los datos principales para publicar en el catálogo."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="w-8 h-8 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center text-xl leading-none transition-colors cursor-pointer"
          >
            &times;
          </button>
        </div>

        {/* Body */}
        <form
          id="form-producto"
          onSubmit={handleSubmit}
          className="p-6 space-y-5 overflow-y-auto flex-1"
        >
          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-800 mb-1">
                Nombre del producto *
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={values.nombre}
                onChange={(e) => updateField("nombre", e.target.value)}
                placeholder="Ej. Auriculares inalámbricos Studio Pro"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1">
                Categoría *
              </label>
              <select
                value={values.categoriaId}
                onChange={(e) =>
                  updateField("categoriaId", Number(e.target.value))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
              >
                {categorias.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1">
                Marca *
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={values.marca}
                onChange={(e) => updateField("marca", e.target.value)}
                placeholder="Ej. Sony, Logitech..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1">
                Precio ($) *
              </label>
              <input
                type="number"
                required
                min={1}
                step="any"
                value={values.precio}
                onChange={(e) => updateField("precio", e.target.value)}
                placeholder="0"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1">
                Stock (unidades) *
              </label>
              <input
                type="number"
                required
                min={0}
                value={values.stock}
                onChange={(e) => updateField("stock", e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1">
                Garantía (días)
              </label>
              <input
                type="number"
                required
                min={0}
                value={values.garantia}
                onChange={(e) => updateField("garantia", e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1">
              Descripción *
            </label>
            <textarea
              required
              minLength={9}
              rows={3}
              value={values.descripcion}
              onChange={(e) => updateField("descripcion", e.target.value)}
              placeholder="Describí características clave, uso recomendado y puntos fuertes del producto..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1">
              Especificaciones técnicas
              <span className="text-xs font-normal text-slate-400 ml-1.5">
                (opcional)
              </span>
            </label>
            <input
              type="text"
              value={values.especificaciones}
              onChange={(e) => updateField("especificaciones", e.target.value)}
              placeholder="Ej. Medidas, voltaje, material, conectividad..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
            />
          </div>

          <CampoImagenes
            existingImages={producto ? imagenesGuardadas : []}
            onDeleteExisting={producto ? handleEliminarImagen : undefined}
            deletingImageId={eliminandoImagenId}
            files={imagenes}
            onChange={setImagenes}
          />

          <label className="flex items-center gap-2.5 pt-1 text-sm font-medium text-slate-800 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={values.activo}
              onChange={(e) => updateField("activo", e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
            />
            Visible en la tienda al guardar
          </label>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            disabled={guardando}
            className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="form-producto"
            disabled={guardando}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {guardando
              ? "Guardando..."
              : producto
                ? "Guardar cambios"
                : "Crear producto"}
          </button>
        </div>
      </div>
    </div>
  );
}
