import {z} from 'zod';

export const productoSchema = z.object({
  nombre: z.string().min(3),
  categoriaId: z.number().int().positive(),
  marca: z.string().min(3),
  descripcion: z.string().min(9),
  especificaciones: z.string().optional(),
  garantia: z.number().min(0),
  precio: z.number().int().positive(),
  stock: z.number().int().positive(),
  activo: z.boolean(),
})

export const actualizarProductoSchema = productoSchema.partial();

export type crearProducto = z.infer<typeof productoSchema>
export type actualizarProducto = z.infer<typeof actualizarProductoSchema>
