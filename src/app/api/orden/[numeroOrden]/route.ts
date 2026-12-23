import {
  apiError,
  apiSuccess,
  handleApiError,
} from "@defaultxd/libs/api-response";
import { ordenService } from "@defaultxd/servicios/orden.services";
import { NextRequest } from "next/server";

type Context = {
  params: Promise<{ numeroOrden: string }>;
};

export async function GET(req: NextRequest, { params }: Context) {
  try {
    const { searchParams } = new URL(req.url);
    const { numeroOrden } = await params;

    const token = searchParams.get("token");

    if (!token) {
      return apiError("El token es obligatorio.", 400);
    }

    const orden = await ordenService.buscarPorNumeroYToken(numeroOrden, token);

    if (!orden) {
      return apiError("Orden no encontrada o token inválido.");
    }

    return apiSuccess(orden);
  } catch (error) {
    return handleApiError(error);
  }
}
