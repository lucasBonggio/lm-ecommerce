import { cerrarSesionAdmin } from "@defaultxd/libs/auth";
import { apiSuccess } from "@defaultxd/libs/api-response";

export async function POST() {
  await cerrarSesionAdmin();
  return apiSuccess({ message: "Sesión cerrada" });
}
