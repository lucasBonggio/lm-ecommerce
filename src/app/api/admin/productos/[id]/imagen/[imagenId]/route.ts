import {
  apiError,
  apiSuccess,
  handleApiError,
} from "@defaultxd/libs/api-response";
import { verificarSesionAdmin } from "@defaultxd/libs/auth";
import { imagenService } from "@defaultxd/servicios/imagenes.services";
import { NextRequest } from "next/server";

export type Context = {
  params: Promise<{ id: string, imagenId: string}>;
};

export async function DELETE(request: NextRequest, { params }: Context) {
  try {
    const sesion = await verificarSesionAdmin();

    if (!sesion) {
      throw apiError("Usuario no autorizado", 400);
    }

    const { imagenId } = await params;
    const id = Number(imagenId);

    const resultado = await imagenService.eliminar(id);

    return apiSuccess(resultado, 200);
  } catch (error) {
    return handleApiError(error);
  }
}
