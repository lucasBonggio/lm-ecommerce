"use client";

import { useEffect } from "react";
import { OrdenAdmin, getEstadoBadgeClass, formatearEstado } from "../types";

interface OrdenDetalleModalProps {
  orden: OrdenAdmin | null;
  onClose: () => void;
}

export function OrdenDetalleModal({ orden, onClose }: OrdenDetalleModalProps) {
  useEffect(() => {
    if (!orden) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [orden, onClose]);

  if (!orden) return null;

  const costoEnvioNum = Number(orden.costoEnvio) || 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[1px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-orden-titulo"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div>
              <h2
                id="modal-orden-titulo"
                className="text-lg font-semibold text-slate-900"
              >
                Orden #{orden.numeroOrden}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {orden.metodoEnvio === "ENTREGA"
                  ? "Envío a domicilio"
                  : "Retiro en local"}
              </p>
            </div>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getEstadoBadgeClass(
                orden.estado,
              )}`}
            >
              {formatearEstado(orden.estado)}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle de orden"
            className="w-8 h-8 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center text-xl leading-none transition-colors cursor-pointer"
          >
            &times;
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1 text-sm text-slate-700">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Datos del cliente
            </p>
            <p>
              <span className="font-medium text-slate-900">Cliente:</span>{" "}
              {orden.nombreCliente}
            </p>
            <p>
              <span className="font-medium text-slate-900">Teléfono:</span>{" "}
              {orden.telefonoCliente}
            </p>
            <p>
              <span className="font-medium text-slate-900">Dirección:</span>{" "}
              {orden.direccionCliente}
            </p>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Ítems ({orden.items.length})
            </p>

            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl px-4">
              {orden.items.map((item) => (
                <div
                  key={item.id}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-medium text-slate-900">
                      {item.nombreProducto}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {item.cantidad} u. × $
                      {item.precioUnitario.toLocaleString("es-AR")}
                    </p>
                  </div>
                  <span className="font-medium tabular-nums text-slate-900">
                    $
                    {(item.precioUnitario * item.cantidad).toLocaleString(
                      "es-AR",
                    )}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-2 space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Costo de envío</span>
                <span className="tabular-nums">
                  ${costoEnvioNum.toLocaleString("es-AR")}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-slate-900 pt-2 border-t border-slate-200">
                <span>Total</span>
                <span className="tabular-nums">
                  ${orden.total.toLocaleString("es-AR")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end px-6 py-4 border-t border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
