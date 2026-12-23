import { apiSuccess, handleApiError } from "@defaultxd/libs/api-response";
import { ordenSchema } from "@defaultxd/libs/validaciones/orden.schema";
import { ordenService } from "@defaultxd/servicios/orden.services";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    const datosValidados = ordenSchema.parse(data);

    const nuevaOrden = await ordenService.crear(datosValidados);

    return apiSuccess(nuevaOrden, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
