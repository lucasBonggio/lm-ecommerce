import { BotonCerrarSesion } from "@defaultxd/componentes/admin/BotonCerrarSesion";
import Link from "next/link";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r flex flex-col justify-between p-4">
        <div>
          <h2 className="text-lg font-bold px-3 py-2 mb-4">LM Admin</h2>
          <nav className="space-y-1">
            <Link
              href="/admin/productos"
              className="block px-3 py-2 rounded hover:bg-gray-100 font-medium"
            >
              Productos
            </Link>
            <Link
              href="/admin/categorias"
              className="block px-3 py-2 rounded hover:bg-gray-100 font-medium"
            >
              Categorías
            </Link>
            <Link
              href="/admin/ordenes"
              className="block px-3 py-2 rounded hover:bg-gray-100 font-medium"
            >
              Órdenes
            </Link>
          </nav>
        </div>

        <BotonCerrarSesion />
      </aside>

      {/* Contenido principal */}
      <main className="flex-1 p-8 overflow-y-auto">{children}</main>
    </div>
  );
}
