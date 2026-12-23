import { ImagenProducto } from "@defaultxd/generated/prisma/browser";


export interface CategoriaOption {
  id: number;
  nombre: string;
}

export interface ProductoAdmin {
  id: number;
  nombre: string;
  categoriaId: number;
  marca: string;
  slug: string;
  descripcion: string;
  especificaciones: string | null;
  garantia: number;
  precio: number;
  stock: number;
  activo: boolean;
  categoria: {
    id: number;
    nombre: string;
  };
  imagenes?: ImagenProducto[];
}

export interface ProductoFormValues {
  nombre: string;
  categoriaId: number;
  marca: string;
  descripcion: string;
  especificaciones: string;
  garantia: string;
  precio: string;
  stock: string;
  activo: boolean;
}

export interface OrdenItemAdmin {
  id: number;
  nombreProducto: string;
  precioUnitario: number;
  cantidad: number;
}

export interface OrdenAdmin {
  id: number;
  numeroOrden: string;
  estado: string;
  metodoEnvio: string;
  costoEnvio: string;
  direccionCliente: string;
  telefonoCliente: string;
  nombreCliente: string;
  total: number;
  items: OrdenItemAdmin[];
}

export const ESTADOS_ORDEN = [
  "PAGO_PENDIENTE",
  "PAGADO",
  "PREPARANDO",
  "LISTO_PARA_ENTREGA",
  "CANCELADO",
  "DEVUELTO",
] as const;

export type EstadoOrden = (typeof ESTADOS_ORDEN)[number];

export function formatearEstado(estado: string): string {
  return estado.replaceAll("_", " ");
}

export function getEstadoBadgeClass(estado: string): string {
  switch (estado) {
    case "PAGADO":
    case "LISTO_PARA_ENTREGA":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "PREPARANDO":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "PAGO_PENDIENTE":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "CANCELADO":
    case "DEVUELTO":
      return "bg-red-50 text-red-700 border-red-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}