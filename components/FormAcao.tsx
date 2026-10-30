'use client';

import { useActionState } from 'react';

export type EstadoForm = { erro?: string; ok?: string } | null;
type Acao = (estado: EstadoForm, dados: FormData) => Promise<EstadoForm>;

export function FormAcao({
  acao,
  children,
  botao,
  className = 'space-y-3',
  botaoSecundario = false,
}: {
  acao: Acao;
  children?: React.ReactNode;
  botao: string;
  className?: string;
  botaoSecundario?: boolean;
}) {
  const [estado, enviar, pendente] = useActionState(acao, null);
  return (
    <form action={enviar} className={className}>
      {children}
      {estado?.erro && (
        <p className="erro" role="alert">
          {estado.erro}
        </p>
      )}
      {estado?.ok && <p className="aviso">{estado.ok}</p>}
      <button type="submit" className={botaoSecundario ? 'botao-secundario' : 'botao'} disabled={pendente}>
        {pendente ? 'Enviando…' : botao}
      </button>
    </form>
  );
}
