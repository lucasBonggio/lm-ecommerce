import { Prisma } from "@defaultxd/generated/prisma/client";
import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function apiSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function apiError(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ ok: false, error: message, details }, { status });
}

export function handleApiError(error: unknown) {
  if (error instanceof NextResponse || error instanceof Response) {
    return error;
  }

  if (error instanceof ZodError) {
    return apiError(
      "Datos de entrada inválidos.",
      400,
      error.flatten().fieldErrors,
    );
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code == "P2002") {
      return apiError("Ya existe un registro con ese nombre. ", 409);
    }
    if (error.code === "P2003") {
      return apiError("No existe la relacion que estas intentando.", 400);
    }
    if (error.code === "P2025") {
      return apiError("El registro solicitado no existe.", 404);
    }
  }

  console.error("[API-ERROR]", error);
  return apiError("Error interno del servidor", 500);
}
