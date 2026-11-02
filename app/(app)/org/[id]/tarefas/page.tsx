import Link from 'next/link';
import { FormAcao } from '@/components/FormAcao';
import { CampoLugar } from '@/components/tarefas/CampoLugar';
import { CartaoTarefa } from '@/components/tarefas/CartaoTarefa';
import { hojeSP } from '@/lib/datas';
import { contextoOrg, membrosDe } from '@/lib/dados/orgs';
import { listarTarefas, lugaresDaCidade, type FiltroTarefas } from '@/lib/dados/tarefas';
import { ROTULO_PAPEL, pode } from '@/lib/permissoes';
import { acaoCriarTarefa, acaoRegistrarVisita } from './acoes';

export const metadata = { title: 'Tarefas' };

const FILTROS: { id: FiltroTarefas; rotulo: string }[] = [
  { id: 'minhas', rotulo: 'Minhas' },
  { id: 'abertas', rotulo: 'Abertas' },
  { id: 'atrasadas', rotulo: 'Atrasadas' },
  { id: 'concluidas', rotulo: 'Concluídas' },
];

export default async function PaginaTarefas({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ver?: string; lugar?: string; titulo?: string }>;
}) {
  const { u, org, id } = await contextoOrg(params);
  const sp = await searchParams;
  const criar = pode(org.papel, 'criar_tarefas');
  const filtro = (FILTROS.find((f) => f.id === sp.ver)?.id ?? (criar ? 'abertas' : 'minhas')) as FiltroTarefas;
  const hoje = hojeSP();
  const [tarefas, membros, lugares] = await Promise.all([
    listarTarefas(u.id, id, filtro, hoje),
    criar ? membrosDe(u.id, id) : Promise.resolve([]),
    criar || org.papel === 'equipe' ? lugaresDaCidade(u.id, org.municipio_id) : Promise.resolve({ secoes: [], locais: [] }),
  ]);
  const gestor = org.papel === 'presidente' || org.papel === 'chefe_campanha';
  const atribuiveis = gestor ? membros : membros.filter((m) => m.papel === 'equipe' || m.user_id === u.id);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
      <section className={sp.lugar ? 'order-2 lg:order-none' : ''}>
        {criar && (
          <a href="#nova" className="botao mb-3 w-full lg:hidden">
            Nova tarefa
          </a>
        )}
        <div className="-mx-4 mb-3 overflow-x-auto px-4">
          <div className="flex gap-1.5 whitespace-nowrap">
            {FILTROS.map((f) => (
              <Link key={f.id} href={`?ver=${f.id}`} className={`chip min-h-9 ${f.id === filtro ? 'border-forte bg-forte text-forte-tinta' : ''}`} aria-current={f.id === filtro ? 'true' : undefined}>
                {f.rotulo}
              </Link>
            ))}
          </div>
        </div>
        {tarefas.length === 0 ? (
          <p className="cartao text-apagado">Nenhuma tarefa aqui.</p>
        ) : (
          <ul className="space-y-2">
            {tarefas.map((t) => (
              <CartaoTarefa key={t.id} t={t} orgId={id} hoje={hoje} uid={u.id} podeGerir={gestor} />
            ))}
          </ul>
        )}
      </section>

      {org.papel === 'equipe' && lugares.secoes.length > 0 && (
        <aside className="h-fit">
          <FormAcao acao={acaoRegistrarVisita.bind(null, id)} offline={{ tipo: 'visita', orgId: id, rotulo: 'Visita' }} botao="Registrar visita" className="cartao space-y-3">
            <h2 className="font-semibold">Registrar visita feita</h2>
            <CampoLugar lugares={{ ...lugares, locais: lugares.locais.filter((l) => lugares.secoes.some((s) => s.local === l.codigo)) }} rotulo="Onde foi" obrigatorio />
            <input type="hidden" name="data" value={hoje} />
            <label className="block">
              <span className="rotulo">Observação (opcional)</span>
              <textarea name="observacao" className="campo" rows={2} maxLength={1000} />
            </label>
            <p className="text-xs text-apagado">Não registre nome, telefone ou CPF de eleitores.</p>
          </FormAcao>
        </aside>
      )}

      {criar && (
        <aside className="h-fit">
          <div className="cartao scroll-mt-4" id="nova">
            <h2 className="font-semibold">Nova tarefa</h2>
            <FormAcao acao={acaoCriarTarefa.bind(null, id)} offline={{ tipo: 'tarefa', orgId: id, rotulo: 'Tarefa' }} botao="Criar tarefa" className="mt-3 space-y-3">
              <label className="block">
                <span className="rotulo">O que fazer</span>
                <input name="titulo" className="campo" required maxLength={160} placeholder="Ex.: Caminhada no bairro" defaultValue={sp.titulo?.slice(0, 160)} />
              </label>
              <label className="block">
                <span className="rotulo">Detalhes (opcional)</span>
                <textarea name="descricao" className="campo" rows={2} maxLength={2000} />
              </label>
              <label className="block">
                <span className="rotulo">Responsável</span>
                <select name="responsavel" className="campo" defaultValue={u.id}>
                  <option value="">Ninguém ainda</option>
                  {atribuiveis.map((m) => (
                    <option key={m.user_id} value={m.user_id}>
                      {m.user_id === u.id ? 'Eu' : m.nome} · {ROTULO_PAPEL[m.papel]}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="rotulo">Prazo</span>
                  <input name="prazo" type="date" className="campo" defaultValue={hoje} />
                </label>
                <label className="block">
                  <span className="rotulo">Prioridade</span>
                  <select name="prioridade" className="campo" defaultValue="media">
                    <option value="baixa">Baixa</option>
                    <option value="media">Média</option>
                    <option value="alta">Alta</option>
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="rotulo">Repetir</span>
                <select name="recorrencia" className="campo" defaultValue="nenhuma">
                  <option value="nenhuma">Não repete</option>
                  <option value="diaria">Todo dia</option>
                  <option value="semanal">Toda semana</option>
                  <option value="mensal">Todo mês</option>
                </select>
              </label>
              <CampoLugar lugares={lugares} padrao={sp.lugar} />
              {org.tipo === 'diretorio' && gestor && (
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="compartilhada" /> Mostrar para as campanhas da chapa
                </label>
              )}
            </FormAcao>
          </div>
        </aside>
      )}
    </div>
  );
}
