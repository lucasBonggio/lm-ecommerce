import { z } from "zod";
export const ordenItemSchema = z.object({
  productoId: z.number().positive(),
  cantidad: z.number().positive(),
});

export const actualizarOrdenItemSchema = ordenItemSchema.partial();

export type crearOrdenItem = z.infer<typeof ordenItemSchema>;
export type actualizarOrdenItem = z.infer<typeof actualizarOrdenItemSchema>;
