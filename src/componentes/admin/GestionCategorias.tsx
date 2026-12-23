"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export interface CategoriaAdmin {
  id: number;
  nombre: string;
  slug: string;
  activo: boolean;
  _count: { productos: number };
}

interface GestionCategoriasProps {
  categoriasIniciales: CategoriaAdmin[];
}

export function GestionCategorias({
  categoriasIniciales,
}: GestionCategoriasProps) {
  const router = useRouter();

  const [nombre, setNombre] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nombreEditado, setNombreEditado] = useState("");
  const [guardandoEdicionId, setGuardandoEdicionId] = useState<number | null>(
    null,
  );
  const [actualizandoEstadoId, setActualizandoEstadoId] = useState<
    number | null
  >(null);
  const [creando, setCreando] = useState(false);
  const [error, setError] = useState("");

  const metrics = useMemo(() => {
    const total = categoriasIniciales.length;
    const activas = categoriasIniciales.filter((c) => c.activo).length;
    const productosVinculados = categoriasIniciales.reduce(
      (acc, c) => acc + c._count.productos,
      0,
    );
    return { total, activas, productosVinculados };
  }, [categoriasIniciales]);

  const categoriasFiltradas = useMemo(() => {
    const query = busqueda.trim().toLowerCase();
    if (!query) return categoriasIniciales;

    return categoriasIniciales.filter(
      (cat) =>
        cat.nombre.toLowerCase().includes(query) ||
        cat.slug.toLowerCase().includes(query),
    );
  }, [categoriasIniciales, busqueda]);

  const handleCrear = async (e: React.FormEvent) => {
    e.preventDefault();
    const nombreLimpio = nombre.trim();
    if (!nombreLimpio) return;

    setError("");
    setCreando(true);

    try {
      const res = await fetch("/api/admin/categorias", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre: nombreLimpio, activo: true }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || "No se pudo crear la categoría.");
        return;
      }

      setNombre("");
      router.refresh();
    } catch {
      setError("Error de conexión al crear la categoría.");
    } finally {
      setCreando(false);
    }
  };

  const iniciarEdicion = (cat: CategoriaAdmin) => {
    setError("");
    setEditandoId(cat.id);
    setNombreEditado(cat.nombre);
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    setNombreEditado("");
  };

  const handleGuardarEdicion = async (id: number) => {
    const nombreLimpio = nombreEditado.trim();
    if (!nombreLimpio) return;

    setError("");
    setGuardandoEdicionId(id);

    try {
      const res = await fetch(`/api/admin/categorias/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre: nombreLimpio }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || "No se pudo actualizar la categoría.");
        return;
      }

      setEditandoId(null);
      setNombreEditado("");
      router.refresh();
    } catch {
      setError("Error de conexión al actualizar la categoría.");
    } finally {
      setGuardandoEdicionId(null);
    }
  };

  const toggleEstado = async (cat: CategoriaAdmin) => {
    setError("");
    setActualizandoEstadoId(cat.id);

    try {
      const res = await fetch(`/api/admin/categorias/${cat.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activo: !cat.activo }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || "No se pudo cambiar el estado de la categoría.");
        return;
      }

      router.refresh();
    } catch {
      setError("Error de conexión al cambiar el estado.");
    } finally {
      setActualizandoEstadoId(null);
    }
  };

  return (
    <div className="space-y-5 text-slate-900">
      {/* Métricas rápidas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Total categorías
          </p>
          <p className="text-2xl font-semibold text-slate-900 mt-1">
            {metrics.total}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Activas
          </p>
          <p className="text-2xl font-semibold text-emerald-700 mt-1">
            {metrics.activas}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Productos vinculados
          </p>
          <p className="text-2xl font-semibold text-slate-900 mt-1">
            {metrics.productosVinculados}
          </p>
        </div>
      </div>

      {/* Creación rápida + filtro */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200">
        <form
          onSubmit={handleCrear}
          className="flex flex-col sm:flex-row gap-2.5 flex-1"
        >
          <input
            type="text"
            required
            minLength={2}
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Nueva categoría (ej. Electrodomésticos, Audio...)"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
          />
          <button
            type="submit"
            disabled={creando}
            className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
          >
            {creando ? "Creando..." : "+ Crear categoría"}
          </button>
        </form>

        <input
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Filtrar por nombre o slug..."
          aria-label="Filtrar categorías"
          className="w-full lg:w-64 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
        />
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Tabla de categorías */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                <th className="py-3 px-4">Nombre</th>
                <th className="py-3 px-4">Slug</th>
                <th className="py-3 px-4">Productos</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {categoriasFiltradas.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 px-4 text-center text-slate-500"
                  >
                    {categoriasIniciales.length === 0
                      ? "Todavía no hay categorías creadas."
                      : "No hay categorías que coincidan con la búsqueda."}
                  </td>
                </tr>
              ) : (
                categoriasFiltradas.map((cat) => {
                  const estaEditando = editandoId === cat.id;
                  const guardandoEsta = guardandoEdicionId === cat.id;
                  const actualizandoEsta = actualizandoEstadoId === cat.id;

                  return (
                    <tr
                      key={cat.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-medium text-slate-900">
                        {estaEditando ? (
                          <input
                            type="text"
                            value={nombreEditado}
                            disabled={guardandoEsta}
                            onChange={(e) => setNombreEditado(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleGuardarEdicion(cat.id);
                              } else if (e.key === "Escape") {
                                cancelarEdicion();
                              }
                            }}
                            className="w-full max-w-xs rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
                          />
                        ) : (
                          cat.nombre
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-500">
                        /{cat.slug}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-slate-700">
                        {cat._count.productos}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            cat.activo
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-slate-100 text-slate-600 border border-slate-200"
                          }`}
                        >
                          {cat.activo ? "Activa" : "Pausada"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-3">
                          {estaEditando ? (
                            <>
                              <button
                                type="button"
                                disabled={guardandoEsta}
                                onClick={() => handleGuardarEdicion(cat.id)}
                                className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 disabled:opacity-50 cursor-pointer"
                              >
                                {guardandoEsta ? "Guardando..." : "Guardar"}
                              </button>
                              <button
                                type="button"
                                disabled={guardandoEsta}
                                onClick={cancelarEdicion}
                                className="text-xs font-medium text-slate-500 hover:text-slate-800 disabled:opacity-50 cursor-pointer"
                              >
                                Cancelar
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => iniciarEdicion(cat)}
                                className="text-xs font-medium text-slate-700 hover:text-slate-950 underline underline-offset-4 cursor-pointer"
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                disabled={actualizandoEsta}
                                onClick={() => toggleEstado(cat)}
                                className="text-xs font-medium text-slate-500 hover:text-slate-900 disabled:opacity-50 cursor-pointer"
                              >
                                {actualizandoEsta
                                  ? "..."
                                  : cat.activo
                                    ? "Pausar"
                                    : "Activar"}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}