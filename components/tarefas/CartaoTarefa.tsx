import type { Tarefa } from '@/lib/dados/tarefas';
import { dataBR } from '@/lib/formato';
import { nomeLocal } from '@/lib/nomes';
import { acaoApagarTarefa } from '@/app/(app)/org/[id]/tarefas/acoes';
import { BotaoStatus } from './BotaoStatus';

const ROT_PRIORIDADE = { baixa: 'Baixa', media: 'Média', alta: 'Alta' };
const ROT_REC = { nenhuma: '', diaria: 'Todo dia', semanal: 'Toda semana', mensal: 'Todo mês' };
const ROT_STATUS = { a_fazer: 'A fazer', em_andamento: 'Em andamento', concluida: 'Concluída', cancelada: 'Cancelada' };

export function CartaoTarefa({
  t,
  orgId,
  hoje,
  uid,
  podeGerir,
}: {
  t: Tarefa;
  orgId: string;
  hoje: string;
  uid: string;
  podeGerir: boolean;
}) {
  const atrasada = t.prazo !== null && t.prazo < hoje && (t.status === 'a_fazer' || t.status === 'em_andamento');
  const ehMinha = t.responsavel_id === uid;
  const podeMexer = podeGerir || ehMinha || t.criado_por === uid;
  const daChapa = t.org_id !== orgId;
  const ids = { orgId, tarefaId: t.id, titulo: t.titulo };
  return (
    <li className={`cartao ${atrasada ? 'border-l-4 border-l-perigo' : ''}`}>
      <div className="flex flex-wrap items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className={`font-semibold ${t.status === 'concluida' ? 'line-through opacity-70' : ''}`}>{t.titulo}</p>
          {t.descricao && <p className="text-sm text-apagado">{t.descricao}</p>}
          <div className="mt-1.5 flex flex-wrap gap-1 text-xs">
            <span className="chip min-h-6">{ROT_STATUS[t.status]}</span>
            {t.prazo && (
              <span className={`chip min-h-6 ${atrasada ? 'border-perigo text-perigo' : ''}`}>
                {atrasada ? 'Atrasada · ' : 'Até '}
                {dataBR(t.prazo)}
              </span>
            )}
            {t.prioridade !== 'media' && <span className={`chip min-h-6 ${t.prioridade === 'alta' ? 'border-alerta' : ''}`}>Prioridade {ROT_PRIORIDADE[t.prioridade].toLowerCase()}</span>}
            {t.recorrencia !== 'nenhuma' && <span className="chip min-h-6">↻ {ROT_REC[t.recorrencia]}</span>}
            {t.secao_numero !== null && <span className="chip min-h-6">Seção {t.secao_numero}</span>}
            {t.local_nome && <span className="chip min-h-6">{nomeLocal(t.local_nome)}</span>}
            {daChapa && <span className="chip min-h-6">Da chapa: {t.org_nome}</span>}
          </div>
          <p className="mt-1 text-xs text-apagado">Responsável: {t.responsavel ?? 'ninguém ainda'}</p>
        </div>
      </div>
      {podeMexer && !daChapa && (
        <div className="mt-2 flex flex-wrap gap-2">
          {t.status === 'a_fazer' && <BotaoStatus {...ids} status="em_andamento" rotulo="Começar" okTexto="Tarefa em andamento." />}
          {(t.status === 'a_fazer' || t.status === 'em_andamento') && (
            <BotaoStatus {...ids} status="concluida" rotulo="Concluir" okTexto="Tarefa concluída." principal />
          )}
          {(t.status === 'concluida' || t.status === 'cancelada') && <BotaoStatus {...ids} status="a_fazer" rotulo="Reabrir" okTexto="Tarefa reaberta." />}
          {(podeGerir || t.criado_por === uid) && (
            <form action={acaoApagarTarefa.bind(null, orgId, t.id)}>
              <button className="chip min-h-11" type="submit">Apagar</button>
            </form>
          )}
        </div>
      )}
    </li>
  );
}
