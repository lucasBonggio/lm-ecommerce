import { Suspense } from "react";
import { prisma } from "@defaultxd/libs/prisma";
import { GestionCategorias } from "@defaultxd/componentes/admin/GestionCategorias";

async function ListaCategoriasAdmin() {
  const categorias = await prisma.categoria.findMany({
    orderBy: { nombre: "asc" },
    include: {
      _count: { select: { productos: true } },
    },
  });

  return <GestionCategorias categoriasIniciales={categorias} />;
}

export default function AdminCategoriasPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-gray-900">Gestión de Categorías</h1>
      <Suspense fallback={<p className="text-gray-600">Cargando categorías...</p>}>
        <ListaCategoriasAdmin />
      </Suspense>
    </div>
  );
}
