import { NextRequest } from "next/server";
import { crearSesionAdmin } from "@defaultxd/libs/auth";
import { apiSuccess, apiError, handleApiError } from "@defaultxd/libs/api-response";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (
      email !== process.env.ADMIN_EMAIL ||
      password !== process.env.ADMIN_PASSWORD
    ) {
      return apiError("Credenciales inválidas", 401);
    }

    await crearSesionAdmin(email);
    return apiSuccess({ message: "Sesión iniciada correctamente" });
  } catch (error) {
    return handleApiError(error);
  }
}
