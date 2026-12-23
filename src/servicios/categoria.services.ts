import { prisma } from "@defaultxd/libs/prisma";
import { generarSlugUnico } from "@defaultxd/libs/slug-service";
import {
  crearCategoria,
} from "@defaultxd/libs/validaciones/categoria.schema";

export const categoriaService = {
  async crear(data: crearCategoria) {
    const slug = await generarSlugUnico(data.nombre, async (s) => {
      const encontrado = await prisma.categoria.findFirst({
        where: { slug: s },
        select: { id: true },
      });
      return Boolean(encontrado);
    });

    return await prisma.categoria.create({ data: { ...data, slug } });
  },

  async obtenerTodas() {
    return await prisma.categoria.findMany();
  },

  async actualizar(id: number, data: { nombre?: string; activo?: boolean }) {
    let nuevoSlug: string | undefined;

    if (data.nombre) {
      nuevoSlug = await generarSlugUnico(data.nombre, async (s) => {
        const duplicado = await prisma.categoria.findFirst({
          where: { slug: s, id: { not: id } },
          select: { id: true },
        });
        return Boolean(duplicado);
      });
    }

    return prisma.categoria.update({
      where: { id },
      data: {
        ...data,
        ...(nuevoSlug && { slug: nuevoSlug }),
      },
    });
  },
};
