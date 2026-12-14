import Link from "next/link";

import { Button } from "@/components/ui/button";

interface PaginacaoProps {
  pathname: string;
  paginaAtual: number;
  totalPaginas: number;
  // Parâmetros de filtro que devem ser mantidos ao trocar de página.
  params: Record<string, string | undefined>;
}

export function Paginacao({
  pathname,
  paginaAtual,
  totalPaginas,
  params,
}: PaginacaoProps) {
  if (totalPaginas <= 1) return null;

  function href(pagina: number) {
    const query = new URLSearchParams();

    for (const [chave, valor] of Object.entries(params)) {
      if (valor) query.set(chave, valor);
    }

    if (pagina > 1) query.set("pagina", String(pagina));

    const texto = query.toString();
    return texto ? `${pathname}?${texto}` : pathname;
  }

  return (
    <div className="mt-4 flex items-center justify-between">
      <span className="text-sm text-muted-foreground">
        Página {paginaAtual} de {totalPaginas}
      </span>

      <div className="flex gap-2">
        {paginaAtual > 1 ? (
          <Button asChild variant="outline" size="sm">
            <Link href={href(paginaAtual - 1)}>Anterior</Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            Anterior
          </Button>
        )}

        {paginaAtual < totalPaginas ? (
          <Button asChild variant="outline" size="sm">
            <Link href={href(paginaAtual + 1)}>Próxima</Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            Próxima
          </Button>
        )}
      </div>
    </div>
  );
}
