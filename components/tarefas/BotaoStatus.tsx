'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { acaoMudarStatus } from '@/app/(app)/org/[id]/tarefas/acoes';
import { avisar } from '@/lib/avisos';
import { ehFalhaDeRede, guardar, novoId, vibrar } from '@/lib/fila';

type Props = { orgId: string; tarefaId: string; titulo: string };

/** Muda o status no servidor; sem sinal, guarda na fila do aparelho. Devolve se deu certo (ou ficou guardado). */
async function mudar({ orgId, tarefaId, titulo }: Props, status: string): Promise<'ok' | 'fila' | 'erro'> {
  const paraFila = async () => {
    await guardar({ id: novoId(), tipo: 'status', orgId, campos: { tarefa_id: tarefaId, status }, rotulo: `${rotuloStatus(status)}: ${titulo}` });
    return 'fila' as const;
  };
  if (!navigator.onLine) return paraFila();
  try {
    const r = await acaoMudarStatus(orgId, tarefaId, status);
    return r?.erro ? 'erro' : 'ok';
  } catch (e) {
    return ehFalhaDeRede(e) ? paraFila() : 'erro';
  }
}

const rotuloStatus = (s: string) => ({ concluida: 'Concluir', em_andamento: 'Começar', a_fazer: 'Reabrir', cancelada: 'Cancelar' })[s] ?? s;

function retorno(r: 'ok' | 'fila' | 'erro', okTexto: string) {
  if (r === 'ok') avisar(okTexto);
  else if (r === 'fila') avisar('Sem sinal: guardado no celular. Envia sozinho quando a internet voltar.', 'offline');
  else avisar('Não foi possível mudar. Tente de novo.', 'erro');
}

/** Botão de status do cartão de tarefa (Começar, Concluir, Reabrir). */
export function BotaoStatus({ status, rotulo, okTexto, principal = false, ...p }: Props & { status: string; rotulo: string; okTexto: string; principal?: boolean }) {
  const [pendente, iniciar] = useTransition();
  const [feito, setFeito] = useState(false);
  const router = useRouter();
  return (
    <button
      type="button"
      className={principal ? 'botao' : 'botao-secundario'}
      disabled={pendente || feito}
      onClick={() => {
        vibrar();
        setFeito(true); // resposta imediata; o servidor confirma em seguida
        iniciar(async () => {
          const r = await mudar(p, status);
          retorno(r, okTexto);
          if (r === 'erro') setFeito(false);
          else router.refresh();
        });
      }}
    >
      {feito ? '✓' : rotulo}
    </button>
  );
}

/** Caixinha de "concluir" da tela Hoje: marca na hora, risca o texto e recolhe o item. */
export function ConcluirRapido(p: Props & { children: React.ReactNode }) {
  const [feito, setFeito] = useState(false);
  const [, iniciar] = useTransition();
  const router = useRouter();
  return (
    <li className={`flex items-center gap-3 border-t border-grade py-2 ${feito ? 'recolher' : ''}`}>
      <button
        type="button"
        role="checkbox"
        aria-checked={feito}
        aria-label={`Concluir: ${p.titulo}`}
        className="flex h-11 w-11 shrink-0 items-center justify-center"
        disabled={feito}
        onClick={() => {
          vibrar(18);
          setFeito(true);
          iniciar(async () => {
            const r = await mudar(p, 'concluida');
            retorno(r, 'Tarefa concluída.');
            if (r === 'erro') setFeito(false);
            else setTimeout(() => router.refresh(), 450); // deixa a animação terminar
          });
        }}
      >
        <span className={`caixa ${feito ? 'caixa-marcada' : ''}`}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
      </button>
      <div className={`min-w-0 flex-1 transition-opacity duration-300 ${feito ? 'line-through opacity-50' : ''}`}>{p.children}</div>
    </li>
  );
}
