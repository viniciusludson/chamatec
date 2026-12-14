"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { deleteTicket } from "@/actions/ticket";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

interface BotaoExcluirChamadoProps {
  ticketId: string;
  title: string;
  // Rota para onde ir após excluir (ex.: ao excluir na tela de detalhes).
  redirectTo?: string;
}

export function BotaoExcluirChamado({
  ticketId,
  title,
  redirectTo,
}: BotaoExcluirChamadoProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    setLoading(true);

    try {
      const result = await deleteTicket(ticketId);

      if (result.success) {
        toast.success(result.message);

        if (redirectTo) {
          router.push(redirectTo);
        }

        router.refresh();
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error("Ocorreu um erro ao excluir o chamado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={loading}
          className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
        >
          {loading ? "Excluindo..." : "Excluir"}
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir chamado?</AlertDialogTitle>
          <AlertDialogDescription>
            O chamado &quot;{title}&quot; será excluído permanentemente. Essa
            ação não pode ser desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete}>Excluir</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
