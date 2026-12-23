import {
  apiError,
  apiSuccess,
  handleApiError,
} from "@defaultxd/libs/api-response";
import { productoService } from "@defaultxd/servicios/producto.services";
import { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const slug = searchParams.get("slug");
    if (!slug) {
      return apiError(`El slug debe ser un texto. Error: ${slug}`);
    }

    const resultado = await productoService.obtenerProductoCompleto(slug);

    return apiSuccess(resultado);
  } catch (error) {
    return handleApiError(error);
  }
}
