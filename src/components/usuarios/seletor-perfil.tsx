"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { updateUserRole } from "@/actions/user";
import { ROLES, ROLE_LABEL, type UserRole } from "@/lib/chamados";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface SeletorPerfilProps {
  userId: string;
  perfilAtual: UserRole;
  disabled?: boolean;
}

export function SeletorPerfil({
  userId,
  perfilAtual,
  disabled,
}: SeletorPerfilProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleChange(novoPerfil: string) {
    setLoading(true);

    try {
      const result = await updateUserRole(userId, novoPerfil);

      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }

      router.refresh();
    } catch {
      toast.error("Ocorreu um erro ao atualizar o perfil.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Select
      value={perfilAtual}
      onValueChange={handleChange}
      disabled={disabled || loading}
    >
      <SelectTrigger className="w-full sm:w-40" aria-label="Perfil do usuário">
        <SelectValue />
      </SelectTrigger>

      <SelectContent>
        {ROLES.map((item) => (
          <SelectItem key={item} value={item}>
            {ROLE_LABEL[item]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
