import { apiError } from "@defaultxd/libs/api-response";
import { prisma } from "@defaultxd/libs/prisma";
import { crearOrden } from "@defaultxd/libs/validaciones/orden.schema";
import crypto from "node:crypto";

function generarNumeroOrden(): string {
  const fecha = new Date().toISOString().slice(0, 10).replace("/-/g", "");
  const random = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${fecha}-${random}`;
}

function generarTrackingToken(): string {
  return crypto.randomBytes(24).toString("hex");
}

export const ordenService = {
  async crear(data: crearOrden) {
    const costoEnvio = data.metodoEnvio === "SIN_ENVIO" ? 0 : data.costoEnvio;

    return prisma.$transaction(async (tx) => {
      const idsProductos = data.items.map((item) => item.productoId);
      const productos = await tx.producto.findMany({
        where: {
          id: { in: idsProductos },
          activo: true,
        },
      });

      if (productos.length !== idsProductos.length) {
        throw apiError("Uno o más productos no están disponibles.");
      }

      let subTotal = 0;
      const itemsParaCrear = [];

      for (const item of data.items) {
        const producto = productos.find((p) => p.id === item.productoId);

        if (!producto) {
          throw apiError(
            `El producto con id ${item.productoId} no está disponible`,
          );
        }

        const actualizado = await tx.producto.updateMany({
          where: {
            id: producto.id,
            stock: { gte: item.cantidad },
          },
          data: {
            stock: { decrement: item.cantidad },
          },
        });

        if (actualizado.count === 0) {
          throw apiError(
            `Stock insuficiente para ${producto?.nombre}. Disponible ${producto?.stock}`,
          );
        }

        subTotal += producto?.precio * item.cantidad;

        itemsParaCrear.push({
          productoId: producto?.id,
          nombreProducto: producto?.nombre,
          precioUnitario: producto?.precio,
          cantidad: item.cantidad,
        });
      }

      const total = subTotal + costoEnvio;

      const nuevaOrden = await tx.orden.create({
        data: {
          numeroOrden: generarNumeroOrden(),
          estado: "PAGO_PENDIENTE",
          metodoEnvio: data.metodoEnvio,
          costoEnvio: costoEnvio,
          direccionCliente: data.direccionCliente,
          telefonoCliente: data.telefonoCliente,
          nombreCliente: data.nombreCliente,
          total: total,
          trackingToken: generarTrackingToken(),
          items: {
            create: itemsParaCrear,
          },
        },
        include: {
          items: true,
        },
        omit: {
          trackingToken: true,
        },
      });

      return nuevaOrden;
    });
  },

  async buscarPorNumeroYToken(numeroOrden: string, token: string) {
    return await prisma.orden.findUnique({
      where: { numeroOrden, trackingToken: token },
      omit: { trackingToken: true },
      //comentado hasta implementar pagos
      // include: {
      //   pagos: {
      //     select: {
      //       estado: true,
      //       provider: true,
      //       referencia: true,
      //     },
      //   },
      // },
    });
  },
};
