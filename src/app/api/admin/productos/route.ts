import { apiSuccess, handleApiError } from "@defaultxd/libs/api-response";
import { productoSchema } from "@defaultxd/libs/validaciones/producto.schema";
import { productoService } from "@defaultxd/servicios/producto.services";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    const datosValidados = productoSchema.parse(data);

    const resultado = await productoService.crearProducto(datosValidados);

    return apiSuccess(resultado);
  } catch (error) {
    return handleApiError(error);
  }
}