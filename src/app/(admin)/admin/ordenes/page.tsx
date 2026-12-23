import { Suspense } from "react";
import { prisma } from "@defaultxd/libs/prisma";
import { GestionOrdenes } from "@defaultxd/componentes/admin/GestionOrdenes";

async function ListaOrdenesAdmin() {
  const ordenes = await prisma.orden.findMany({
    orderBy: { id: "desc" },
    include: { items: true },
  });

  const ordenesSerializadas = ordenes.map((orden) => ({
    ...orden,
    costoEnvio: orden.costoEnvio.toString(),
  }));

  return <GestionOrdenes ordenesIniciales={ordenesSerializadas} />;
}

export default function AdminOrdenesPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-gray-900">Gestión de Órdenes</h1>
      <Suspense fallback={<p className="text-gray-600">Cargando órdenes...</p>}>
        <ListaOrdenesAdmin />
      </Suspense>
    </div>
  );
}
