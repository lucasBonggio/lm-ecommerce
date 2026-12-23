import { Context, extraerId } from "@defaultxd/app/api/productos/[id]/route";
import { apiSuccess, handleApiError } from "@defaultxd/libs/api-response";
import { actualizarProductoSchema } from "@defaultxd/libs/validaciones/producto.schema";
import { productoService } from "@defaultxd/servicios/producto.services";
import { NextRequest } from "next/server";

export async function PATCH(request: NextRequest, context: Context) {
  try {
    const idProducto = await extraerId(context);
    const data = await request.json();

    const datosValidados = actualizarProductoSchema.parse(data);

    const resultado = await productoService.actualizar(
      datosValidados,
      idProducto,
    );

    return apiSuccess(resultado);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  try {
    const idProducto = await extraerId({ params });

    const resultado = await productoService.eliminar(idProducto);

    return apiSuccess(resultado);
  } catch (error) {
    return handleApiError(error);
  }
}