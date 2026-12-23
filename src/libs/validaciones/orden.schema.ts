import { z } from "zod";
import { ordenItemSchema } from "./ordenItem.schema";

export const ordenSchema = z.object({
  metodoEnvio: z.enum(["ENTREGA", "SIN_ENVIO"]),
  costoEnvio: z.number().min(0),
  direccionCliente: z.string().min(5),
  telefonoCliente: z.string().min(5),
  nombreCliente: z.string().min(3),
  items: z.array(ordenItemSchema).min(1),
});

export const actualizarOrdenSchema = ordenSchema.partial();

export type crearOrden = z.infer<typeof ordenSchema>;
export type actualizarOrden = z.infer<typeof actualizarOrdenSchema>;
