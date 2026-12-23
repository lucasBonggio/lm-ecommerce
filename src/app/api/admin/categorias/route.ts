import { apiSuccess, handleApiError } from "@defaultxd/libs/api-response";
import { categoriaSchema } from "@defaultxd/libs/validaciones/categoria.schema";
import { categoriaService } from "@defaultxd/servicios/categoria.services";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    const datosValidados = categoriaSchema.parse(data);

    const result = await categoriaService.crear(datosValidados);

    return apiSuccess(result, 200);
  } catch (error) {
    return handleApiError(error);
  }
}
