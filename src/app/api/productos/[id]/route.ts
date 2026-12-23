import {
  apiError,
  apiSuccess,
  handleApiError,
} from "@defaultxd/libs/api-response";
import { productoService } from "@defaultxd/servicios/producto.services";
import { NextRequest } from "next/server";

export type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: Context) {
  try {
    const idProducto = await extraerId(context);
    const resultado = await productoService.buscarPorId(idProducto);

    if (!resultado) {
      return apiError(`El producto con id ${idProducto} no existe.`, 404);
    }
    return apiSuccess(resultado);
  } catch (error) {
    return handleApiError(error);
  }
}



export async function extraerId({params}: Context): Promise<number> {
  const { id } = await params;
  const idProducto = Number(id);

  if (Number.isNaN(idProducto)) {
    throw apiError("El id debe ser un número.");
  }

  return idProducto;
}
