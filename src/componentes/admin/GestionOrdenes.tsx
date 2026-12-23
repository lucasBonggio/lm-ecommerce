"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ESTADOS_ORDEN,
  formatearEstado,
  getEstadoBadgeClass,
  type OrdenAdmin,
} from "./types";
import { OrdenDetalleModal } from "./tabla/ModalOrdenDetalle";

interface GestionOrdenesProps {
  ordenesIniciales: OrdenAdmin[];
}

export function GestionOrdenes({ ordenesIniciales }: GestionOrdenesProps) {
  const router = useRouter();

  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState<string>("TODOS");
  const [ordenDetalleId, setOrdenDetalleId] = useState<number | null>(null);
  const [actualizandoId, setActualizandoId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const ordenSeleccionada = useMemo(
    () => ordenesIniciales.find((o) => o.id === ordenDetalleId) ?? null,
    [ordenesIniciales, ordenDetalleId],
  );

  const metrics = useMemo(() => {
    const totalOrdenes = ordenesIniciales.length;
    const enCurso = ordenesIniciales.filter((o) =>
      ["PAGADO", "PREPARANDO", "LISTO_PARA_ENTREGA"].includes(o.estado),
    ).length;
    const facturacionActiva = ordenesIniciales
      .filter((o) => !["CANCELADO", "DEVUELTO"].includes(o.estado))
      .reduce((acc, o) => acc + o.total, 0);

    return { totalOrdenes, enCurso, facturacionActiva };
  }, [ordenesIniciales]);

  const ordenesFiltradas = useMemo(() => {
    const query = busqueda.trim().toLowerCase();

    return ordenesIniciales.filter((orden) => {
      const coincideEstado =
        filtroEstado === "TODOS" || orden.estado === filtroEstado;
      if (!coincideEstado) return false;
      if (!query) return true;

      return (
        orden.numeroOrden.toLowerCase().includes(query) ||
        orden.nombreCliente.toLowerCase().includes(query) ||
        orden.telefonoCliente.toLowerCase().includes(query)
      );
    });
  }, [ordenesIniciales, busqueda, filtroEstado]);

  const cambiarEstado = async (orden: OrdenAdmin, nuevoEstado: string) => {
    if (nuevoEstado === orden.estado) return;

    setError("");
    setActualizandoId(orden.id);

    try {
      const res = await fetch(`/api/orden/${orden.numeroOrden}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: nuevoEstado }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(
          data.error ||
            `No se pudo cambiar la orden #${orden.numeroOrden} a ${formatearEstado(nuevoEstado)}.`,
        );
        return;
      }

      router.refresh();
    } catch {
      setError("Error de conexión al actualizar el estado de la orden.");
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
            Total órdenes
          </p>
          <p className="text-2xl font-semibold text-slate-900 mt-1 tabular-nums">
            {metrics.totalOrdenes}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            En preparación / entrega
          </p>
          <p className="text-2xl font-semibold text-blue-700 mt-1 tabular-nums">
            {metrics.enCurso}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Facturación activa
          </p>
          <p className="text-2xl font-semibold text-emerald-700 mt-1 tabular-nums">
            ${metrics.facturacionActiva.toLocaleString("es-AR")}
          </p>
        </div>
      </div>

      {/* Barra de búsqueda y filtro por estado */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-4 rounded-xl border border-slate-200">
        <input
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por # de orden, cliente o teléfono..."
          aria-label="Buscar órdenes"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
        />

        <select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
          aria-label="Filtrar por estado"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900"
        >
          <option value="TODOS">Todos los estados</option>
          {ESTADOS_ORDEN.map((est) => (
            <option key={est} value={est}>
              {formatearEstado(est)}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Tabla de órdenes */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                <th className="py-3 px-4">Orden</th>
                <th className="py-3 px-4">Cliente</th>
                <th className="py-3 px-4">Envío</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4 text-right">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {ordenesFiltradas.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 px-4 text-center text-slate-500"
                  >
                    {ordenesIniciales.length === 0
                      ? "Todavía no hay órdenes registradas."
                      : "No hay órdenes que coincidan con los filtros."}
                  </td>
                </tr>
              ) : (
                ordenesFiltradas.map((orden) => {
                  const actualizandoEsta = actualizandoId === orden.id;

                  return (
                    <tr
                      key={orden.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                        {orden.numeroOrden}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-slate-900">
                          {orden.nombreCliente}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {orden.telefonoCliente}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        <span className="font-medium text-slate-800 block">
                          {orden.metodoEnvio === "ENTREGA"
                            ? "Envío a domicilio"
                            : "Retiro en local"}
                        </span>
                        <span className="text-slate-500 truncate max-w-45 block mt-0.5">
                          {orden.direccionCliente}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                        ${orden.total.toLocaleString("es-AR")}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getEstadoBadgeClass(
                              orden.estado,
                            )}`}
                          >
                            {formatearEstado(orden.estado)}
                          </span>
                          <select
                            value={orden.estado}
                            disabled={actualizandoEsta}
                            aria-label={`Cambiar estado de la orden ${orden.numeroOrden}`}
                            onChange={(e) =>
                              cambiarEstado(orden, e.target.value)
                            }
                            className="rounded-lg border border-slate-300 px-2 py-1 text-xs font-medium bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900 disabled:opacity-50 cursor-pointer"
                          >
                            {ESTADOS_ORDEN.map((est) => (
                              <option key={est} value={est}>
                                {formatearEstado(est)}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setOrdenDetalleId(orden.id)}
                          className="text-xs font-medium text-slate-700 hover:text-slate-950 underline underline-offset-4 cursor-pointer"
                        >
                          Ver ítems ({orden.items.length})
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <OrdenDetalleModal
        orden={ordenSeleccionada}
        onClose={() => setOrdenDetalleId(null)}
      />
    </div>
  );
}