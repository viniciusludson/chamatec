import type { ReactNode } from "react";
import { Suspense } from "react";

import { requireUser } from "@/lib/session";

import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";

interface PrivateLayoutProps {
  children: ReactNode;
}

export default function PrivateLayout({ children }: PrivateLayoutProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          Carregando...
        </div>
      }
    >
      <AuthenticatedLayout>{children}</AuthenticatedLayout>
    </Suspense>
  );
}

async function AuthenticatedLayout({ children }: PrivateLayoutProps) {
  const usuario = await requireUser();

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar role={usuario.role} />

      <div className="md:pl-64">
        <Header name={usuario.name} role={usuario.role} />

        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
