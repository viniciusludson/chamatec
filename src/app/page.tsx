import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/session";

export default function Home() {
  return (
    <Suspense fallback={<p className="p-6">Carregando ChamaTec...</p>}>
      <HomeRedirect />
    </Suspense>
  );
}

async function HomeRedirect(): Promise<ReactNode> {
  const usuario = await getCurrentUser();

  return redirect(usuario ? "/dashboard" : "/login");
}
