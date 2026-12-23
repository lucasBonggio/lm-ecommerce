"use client";

import { useRouter } from "next/navigation";

export function BotonCerrarSesion() {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <button
      onClick={handleLogout}
      className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded font-medium"
    >
      Cerrar sesión
    </button>
  );
}
