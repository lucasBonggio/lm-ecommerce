import { Prisma } from "@defaultxd/generated/prisma/client";
import { prisma } from "@defaultxd/libs/prisma";
import { generarSlugUnico } from "@defaultxd/libs/slug-service";
import {
  actualizarProducto,
  crearProducto,
} from "@defaultxd/libs/validaciones/producto.schema";

export type OrdenProducto =
  "recientes" | "precio_asc" | "precio_desc" | "nombre_asc";

const ORDENES_PERMITIDOS: Record<
  OrdenProducto,
  Prisma.ProductoOrderByWithRelationInput
> = {
  recientes: { creadoEl: "desc" },
  precio_asc: { precio: "asc" },
  precio_desc: { precio: "desc" },
  nombre_asc: { nombre: "asc" },
};

interface FiltrosProductos {
  page?: number;
  limit?: number;
  orden?: string;
}

export const productoService = {
  async crearProducto(data: crearProducto) {
    const slug = await generarSlugUnico(data.nombre, async (s) => {
      const encontrado = await prisma.producto.findFirst({
        where: { slug: s },
        select: { id: true },
      });
      return Boolean(encontrado);
    });

    return await prisma.producto.create({ data: { ...data, slug } });
  },

  async actualizar(data: actualizarProducto, id: number) {
    let slug: string | undefined;

    if (data.nombre !== undefined) {
      slug = await generarSlugUnico(data.nombre, async (s) => {
        const encontrado = await prisma.producto.findFirst({
          where: { slug: s, id: { not: id } },
          select: { id: true },
        });
        return Boolean(encontrado);
      });
    }

    return await prisma.producto.update({
      where: { id },
      data: { ...data, slug },
    });
  },

  async eliminar(id: number) {
    return await prisma.producto.update({
      where: { id },
      data: { activo: false },
    });
  },

  async obtenerProductoCompleto(slug: string){
    return await prisma.producto.findFirst({
      where: {slug},
      include:{
        categorias: { select: {nombre: true, slug: true} },
        imagenes: {orderBy: {posicion: 'asc'}, take: 1}
      }
    })
  },

  async buscarPorNombre(nombre: string) {
    return await prisma.producto.findMany({
      where: { nombre: { contains: nombre.trim(), mode: "insensitive" } },
    });
  },

  async buscarPorId(id: number) {
    return await prisma.producto.findUnique({ where: { id } });
  },

  async obtenerPaginados({
    page = 1,
    limit = 12,
    orden = "recientes",
  }: FiltrosProductos = {}) {
    const paginaActual = Math.max(1, page);
    const porPagina = Math.min(50, Math.max(1, limit));
    const skip = (paginaActual - 1) * porPagina;

    const orderBy =
      ORDENES_PERMITIDOS[orden as OrdenProducto] ??
      ORDENES_PERMITIDOS.recientes;

    const where: Prisma.ProductoWhereInput = { activo: true };

    const [productos, total] = await Promise.all([
      prisma.producto.findMany({
        where,
        skip,
        take: porPagina,
        orderBy,
        include: {
          categoria: { select: { nombre: true, slug: true } },
          imagenes: { orderBy: { posicion: "asc" }, take: 1 },
        },
      }),
      prisma.producto.count({ where }),
    ]);

    const totalPaginas = Math.ceil(total / porPagina);

    return {
      productos,
      meta: {
        total,
        paginaActual,
        porPagina,
        totalPaginas,
        tieneSiguiente: paginaActual < totalPaginas,
        tieneAnterior: paginaActual > 1,
      },
    };
  },
};
