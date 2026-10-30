'use client';

import { startTransition, useActionState, useEffect, useRef } from 'react';

export type EstadoForm = { erro?: string; ok?: string } | null;
type Acao = (estado: EstadoForm, dados: FormData) => Promise<EstadoForm>;

/**
 * Formulário ligado a uma server action. Mantém o que foi digitado quando há erro
 * (o React 19 limparia sempre) e só limpa depois de um envio bem-sucedido.
 */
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
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (estado?.ok) ref.current?.reset();
  }, [estado]);
  return (
    <form
      ref={ref}
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const dados = new FormData(e.currentTarget);
        startTransition(() => enviar(dados));
      }}
    >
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
