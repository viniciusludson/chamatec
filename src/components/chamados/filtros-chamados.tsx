"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

import {
  PRIORITIES,
  PRIORITY_LABEL,
  STATUSES,
  STATUS_LABEL,
} from "@/lib/chamados";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const TODOS = "todos";

export function FiltrosChamados() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [busca, setBusca] = useState(searchParams.get("busca") ?? "");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const status = searchParams.get("status") ?? TODOS;
  const prioridade = searchParams.get("prioridade") ?? TODOS;
  const temFiltro = Boolean(
    searchParams.get("busca") || status !== TODOS || prioridade !== TODOS,
  );

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function atualizar(chave: string, valor: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (!valor || valor === TODOS) {
      params.delete(chave);
    } else {
      params.set(chave, valor);
    }

    // Volta para a primeira página sempre que um filtro mudar.
    params.delete("pagina");

    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  function handleBusca(valor: string) {
    setBusca(valor);

    if (timer.current) clearTimeout(timer.current);

    // Aguarda o usuário parar de digitar antes de pesquisar.
    timer.current = setTimeout(() => atualizar("busca", valor.trim()), 400);
  }

  function limpar() {
    setBusca("");
    router.push(pathname);
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_200px_200px_auto]">
      <div className="relative">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <Input
          value={busca}
          onChange={(event) => handleBusca(event.target.value)}
          placeholder="Pesquisar por título..."
          aria-label="Pesquisar chamados por título"
          className="pl-9"
        />
      </div>

      <Select value={status} onValueChange={(v) => atualizar("status", v)}>
        <SelectTrigger className="w-full" aria-label="Filtrar por status">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={TODOS}>Todos os status</SelectItem>
          {STATUSES.map((item) => (
            <SelectItem key={item} value={item}>
              {STATUS_LABEL[item]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={prioridade}
        onValueChange={(v) => atualizar("prioridade", v)}
      >
        <SelectTrigger className="w-full" aria-label="Filtrar por prioridade">
          <SelectValue placeholder="Prioridade" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={TODOS}>Todas as prioridades</SelectItem>
          {PRIORITIES.map((item) => (
            <SelectItem key={item} value={item}>
              {PRIORITY_LABEL[item]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {temFiltro && (
        <Button type="button" variant="outline" onClick={limpar}>
          <X size={16} />
          Limpar
        </Button>
      )}
    </div>
  );
}
