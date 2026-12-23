"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { CategoriaOption, ProductoAdmin } from "./types";
import { ModalProductos } from "./tabla/ModalProductos";

interface Props {
  productosIniciales: ProductoAdmin[];
  categorias: CategoriaOption[];
}

export function GestionProductos({ productosIniciales, categorias }: Props) {
  const router = useRouter();

  const [busqueda, setBusqueda] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState<string>("todas");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [productoEditando, setProductoEditando] =
    useState<ProductoAdmin | null>(null);
  const [actualizandoId, setActualizandoId] = useState<number | null>(null);
  const [mensajeError, setMensajeError] = useState("");

  const productosFiltrados = useMemo(() => {
    const query = busqueda.trim().toLowerCase();

    return productosIniciales.filter((prod) => {
      const coincideCategoria =
        filtroCategoria === "todas" ||
        String(prod.categoriaId) === filtroCategoria;

      if (!coincideCategoria) return false;
      if (!query) return true;

      return (
        prod.nombre.toLowerCase().includes(query) ||
        prod.marca.toLowerCase().includes(query) ||
        prod.categoria.nombre.toLowerCase().includes(query)
      );
    });
  }, [productosIniciales, busqueda, filtroCategoria]);

  const metrics = useMemo(() => {
    const total = productosIniciales.length;
    const activos = productosIniciales.filter((p) => p.activo).length;
    const bajoStock = productosIniciales.filter((p) => p.stock <= 3).length;
    return { total, activos, bajoStock };
  }, [productosIniciales]);

  const abrirModalCrear = () => {
    setMensajeError("");
    setProductoEditando(null);
    setModalAbierto(true);
  };

  const abrirModalEditar = (producto: ProductoAdmin) => {
    setMensajeError("");
    setProductoEditando(producto);
    setModalAbierto(true);
  };

  const toggleEstado = async (producto: ProductoAdmin) => {
    setMensajeError("");
    setActualizandoId(producto.id);

    try {
      const res = await fetch(`/api/admin/productos/${producto.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activo: !producto.activo }),
      });

      if (!res.ok) {
        setMensajeError("No se pudo actualizar el estado del producto.");
        return;
      }

      router.refresh();
    } catch {
      setMensajeError("Error de conexión al cambiar el estado.");
    } finally {
      setActualizandoId(null);
    }
  };

  return (
    <div className="space-y-5 text-slate-900">
      {/* Métricas rápidas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Total productos
          </p>
          <p className="text-2xl font-semibold text-slate-900 mt-1">
            {metrics.total}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Activos en tienda
          </p>
          <p className="text-2xl font-semibold text-emerald-700 mt-1">
            {metrics.activos}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Stock bajo (≤ 3 u.)
          </p>
          <p className="text-2xl font-semibold text-amber-700 mt-1">
            {metrics.bajoStock}
          </p>
        </div>
      </div>

      {/* Barra de filtros y acción principal */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre, marca o categoría..."
            className="w-full sm:max-w-xs rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
          />

          <select
            value={filtroCategoria}
            onChange={(e) => setFiltroCategoria(e.target.value)}
            aria-label="Filtrar por categoría"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
          >
            <option value="todas">Todas las categorías</option>
            {categorias.map((cat) => (
              <option key={cat.id} value={String(cat.id)}>
                {cat.nombre}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={abrirModalCrear}
          disabled={categorias.length === 0}
          className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          + Nuevo producto
        </button>
      </div>

      {categorias.length === 0 && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Necesitás crear al menos una categoría activa antes de cargar
          productos.
        </div>
      )}

      {mensajeError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {mensajeError}
        </div>
      )}

      {/* Tabla de productos */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                <th className="py-3 px-4">Producto</th>
                <th className="py-3 px-4">Categoría</th>
                <th className="py-3 px-4">Precio</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {productosFiltrados.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 px-4 text-center text-slate-500"
                  >
                    {productosIniciales.length === 0
                      ? "Todavía no hay productos cargados."
                      : "No hay productos que coincidan con los filtros."}
                  </td>
                </tr>
              ) : (
                productosFiltrados.map((prod) => (
                  <tr
                    key={prod.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-900">
                        {prod.nombre}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {prod.marca}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      {prod.categoria.nombre}
                    </td>
                    <td className="py-3.5 px-4 font-medium tabular-nums text-slate-900">
                      ${prod.precio.toLocaleString("es-AR")}
                    </td>
                    <td className="py-3.5 px-4 tabular-nums">
                      <span
                        className={
                          prod.stock <= 3
                            ? "font-semibold text-red-600"
                            : "text-slate-800"
                        }
                      >
                        {prod.stock} u.
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          prod.activo
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}
                      >
                        {prod.activo ? "Activo" : "Pausado"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => abrirModalEditar(prod)}
                          className="text-xs font-medium text-slate-700 hover:text-slate-950 underline underline-offset-4 cursor-pointer"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          disabled={actualizandoId === prod.id}
                          onClick={() => toggleEstado(prod)}
                          className="text-xs font-medium text-slate-500 hover:text-slate-900 disabled:opacity-50 cursor-pointer"
                        >
                          {actualizandoId === prod.id
                            ? "..."
                            : prod.activo
                              ? "Pausar"
                              : "Activar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ModalProductos
        open={modalAbierto}
        producto={productoEditando}
        categorias={categorias}
        onClose={() => setModalAbierto(false)}
        onSaved={() => router.refresh()}
      />
    </div>
  );
}