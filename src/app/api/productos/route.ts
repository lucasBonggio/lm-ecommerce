import { NextRequest } from "next/server";
import { productoService } from "@defaultxd/servicios/producto.services";
import { apiSuccess, handleApiError } from "@defaultxd/libs/api-response";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const nombre = searchParams.get("nombre");

    if (nombre) {
      const encontrados = await productoService.buscarPorNombre(nombre);
      return apiSuccess(encontrados);
    }

    const page = Number(searchParams.get("page")) || 1;
    const limit = Number(searchParams.get("limit") || 12);
    const orden = searchParams.get("orden") || "";

    const resultado = await productoService.obtenerPaginados({
      page,
      limit,
      orden,
    });
    return apiSuccess(resultado);
  } catch (error) {
    return handleApiError(error);
  }
}
