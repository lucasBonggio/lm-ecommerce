import { Suspense } from "react";
import { prisma } from "@defaultxd/libs/prisma";
import { GestionProductos } from "@defaultxd/componentes/admin/GestionProductos";

async function ListaProductosAdmin() {
  const [productos, categorias] = await Promise.all([
    prisma.producto.findMany({
      orderBy: { creadoEl: "desc" },
      include: {
        categoria: { select: { id: true, nombre: true } },
        imagenes: {
          orderBy: { posicion: "asc" },
          select: { id: true, productoId: true, url: true, texto: true, posicion: true, creadoEl: true },
        },
      },
    }),
    prisma.categoria.findMany({
      where: { activo: true },
      orderBy: { nombre: "asc" },
      select: { id: true, nombre: true },
    }),
  ]);

  return (
    <GestionProductos productosIniciales={productos} categorias={categorias} />
  );
}

export default function AdminProductosPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Gestión de Productos</h1>

      <Suspense
        fallback={<p className="text-gray-500">Cargando productos...</p>}
      >
        <ListaProductosAdmin />
      </Suspense>
    </div>
  );
}
