import { extraerId } from "@defaultxd/app/api/productos/[id]/route";
import {
  apiError,
  apiSuccess,
  handleApiError,
} from "@defaultxd/libs/api-response";
import { verificarSesionAdmin } from "@defaultxd/libs/auth";
import { imagenService } from "@defaultxd/servicios/imagenes.services";
import { NextRequest } from "next/server";
import { Context } from "vm";

const TIPOS_IMG_PERMITIDOS = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/jpg",
];
const TIPOS_VIDEO_PERMITIDOS = ["video/mp4", "video/webm"];
const TAMAÑO_MAXIMO_IMG = 5 * 1024 * 1024; //5mb por imagen
const TAMAÑO_MAXIMO_VIDEO = 50 * 1024 * 1024; //50bm por video

export async function POST(request: NextRequest, { params }: Context) {
  try {
    const sesion = await verificarSesionAdmin();
    if (!sesion) throw apiError("Usuario no autorizado", 400);

    const id = await extraerId({ params });
    const productoID = Number(id);

    const formData = await request.formData();
    const archivos = formData.getAll("imagenes") as File[];

    const guardadas = await imagenService.guardar(productoID, archivos);

    validarArchivos(archivos);

    return apiSuccess(guardadas, 200);
  } catch (error) {
    return handleApiError(error);
  }
}

function validarArchivos(archivos: File[]) {
  if (!archivos || archivos.length === 0) {
    throw apiError("No hay archivos cargados.");
  }
  for (const archivo of archivos) {
    if (
      !TIPOS_IMG_PERMITIDOS.includes(archivo.type) ||
      !TIPOS_VIDEO_PERMITIDOS.includes(archivo.type)
    ) {
      return apiError(
        "La imagen o video no está en un formato soportado.",
        400,
      );
    }
    if (
      archivo.size > TAMAÑO_MAXIMO_IMG &&
      archivo.size < TAMAÑO_MAXIMO_VIDEO
    ) {
      return apiError("La imagen no debe superar los 5MB", 400);
    }
  }
}
