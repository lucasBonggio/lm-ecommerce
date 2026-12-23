import { apiSuccess, handleApiError } from "@defaultxd/libs/api-response";
import { categoriaService } from "@defaultxd/servicios/categoria.services";

export async function GET() {
  try {
    const resultado = await categoriaService.obtenerTodas();

    return apiSuccess(resultado, 200);
  } catch (error) {
    return handleApiError(error);
  }
}
