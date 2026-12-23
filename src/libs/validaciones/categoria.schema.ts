import {z} from 'zod';

export const categoriaSchema = z.object({
  nombre: z.string().min(3),
  activo: z.boolean()
})

export const actualizarCategoria = categoriaSchema.partial();

export type crearCategoria = z.infer<typeof categoriaSchema>
export type actualizarCategoria = z.infer<typeof actualizarCategoria>