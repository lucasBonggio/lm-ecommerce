import { NextRequest } from "next/server"
import { Context, extraerId } from "@defaultxd/app/api/productos/[id]/route"
import { categoriaService } from "@defaultxd/servicios/categoria.services";
import { apiSuccess, handleApiError } from "@defaultxd/libs/api-response";
import { actualizarCategoria } from "@defaultxd/libs/validaciones/categoria.schema";


export async function  PATCH(request:NextRequest, context: Context) {
  try {
    const id = await extraerId(context);
    const data = await request.json();

    const datosValidos = actualizarCategoria.parse(data);

    const resultado = await categoriaService.actualizar(id, datosValidos);

    return apiSuccess(resultado);
  } catch (error) {
    return handleApiError(error);
  }
}
