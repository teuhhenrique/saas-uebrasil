'use client';

import { startTransition, useActionState, useEffect, useRef } from 'react';
import { avisar } from '@/lib/avisos';
import { ehFalhaDeRede, guardar, novoId, vibrar, type TipoEnvio } from '@/lib/fila';

export type EstadoForm = { erro?: string; ok?: string } | null;
type Acao = (estado: EstadoForm, dados: FormData) => Promise<EstadoForm>;

/** `rotulo`: como o envio aparece na lista de guardados ("Visita", "Tarefa"); o lugar ou o título são somados. */
export type Offline = { tipo: Exclude<TipoEnvio, 'status'>; orgId: string; rotulo: string };

const MSG_OFFLINE = 'Sem sinal: guardado no celular. Envia sozinho quando a internet voltar.';

/**
 * Formulário ligado a uma server action. Mantém o que foi digitado quando há erro
 * (o React 19 limparia sempre) e só limpa depois de um envio bem-sucedido.
 * Com `offline`, sem sinal o envio vai para a fila do aparelho em vez de falhar.
 */
export function FormAcao({
  acao,
  children,
  botao,
  className = 'space-y-3',
  botaoSecundario = false,
  offline,
}: {
  acao: Acao;
  children?: React.ReactNode;
  botao: string;
  className?: string;
  botaoSecundario?: boolean;
  offline?: Offline;
}) {
  const rotulo = useRef('');
  const [estado, enviar, pendente] = useActionState(async (anterior: EstadoForm, dados: FormData): Promise<EstadoForm> => {
    const paraFila = async () => {
      const campos: Record<string, string> = {};
      for (const [k, v] of dados.entries()) if (typeof v === 'string') campos[k] = v;
      await guardar({ id: String(dados.get('id_cliente')), tipo: offline!.tipo, orgId: offline!.orgId, campos, rotulo: rotulo.current });
      return { ok: MSG_OFFLINE };
    };
    if (offline && typeof navigator !== 'undefined' && !navigator.onLine) return paraFila();
    try {
      return await acao(anterior, dados);
    } catch (e) {
      if (offline && ehFalhaDeRede(e)) return paraFila();
      return { erro: ehFalhaDeRede(e) ? 'Sem conexão. Tente de novo quando tiver sinal.' : 'Algo deu errado. Tente de novo.' };
    }
  }, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (estado?.ok) {
      ref.current?.reset();
      vibrar();
      // A confirmação já aparece no formulário; o aviso flutuante fica para o caso "guardado no celular".
      if (estado.ok === MSG_OFFLINE) avisar('Guardado no celular. Envia sozinho quando o sinal voltar.', 'offline');
    }
  }, [estado]);
  return (
    <form
      ref={ref}
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const dados = new FormData(e.currentTarget);
        // Um id por envio: se o mesmo envio chegar duas vezes ao servidor, grava uma vez só.
        dados.set('id_cliente', novoId());
        if (offline) {
          const lugar = e.currentTarget.querySelector<HTMLSelectElement>('select[name=lugar]')?.selectedOptions[0]?.text;
          const titulo = String(dados.get('titulo') ?? '').trim();
          rotulo.current = [offline.rotulo, titulo || lugar].filter(Boolean).join(': ');
        }
        startTransition(() => enviar(dados));
      }}
    >
      {children}
      {estado?.erro && (
        <p className="erro aparecer" role="alert">
          {estado.erro}
        </p>
      )}
      {estado?.ok && <p className="aviso aparecer">{estado.ok}</p>}
      <button type="submit" className={botaoSecundario ? 'botao-secundario' : 'botao'} disabled={pendente} aria-busy={pendente}>
        {pendente && <span className="girando" aria-hidden="true" />}
        {pendente ? 'Enviando…' : botao}
      </button>
    </form>
  );
}
