import 'server-only';
import { comoUsuario } from '@/lib/db';

export type Tarefa = {
  id: string;
  titulo: string;
  descricao: string | null;
  responsavel_id: string | null;
  responsavel: string | null;
  prazo: string | null;
  prioridade: 'baixa' | 'media' | 'alta';
  status: 'a_fazer' | 'em_andamento' | 'concluida' | 'cancelada';
  recorrencia: 'nenhuma' | 'diaria' | 'semanal' | 'mensal';
  secao_id: number | null;
  secao_numero: number | null;
  local_codigo: number | null;
  local_nome: string | null;
  compartilhada: boolean;
  org_id: string;
  org_nome: string;
  criado_por: string;
};

const SELECT = `
  select t.id, t.titulo, t.descricao, t.responsavel_id, coalesce(nullif(p.nome, ''), p.email) as responsavel,
         t.prazo, t.prioridade, t.status, t.recorrencia, t.secao_id, s.numero as secao_numero, t.local_codigo,
         l.nome as local_nome, t.compartilhada, t.org_id, o.nome as org_nome, t.criado_por
  from tarefas t
  join organizacoes o on o.id = t.org_id
  left join perfis p on p.id = t.responsavel_id
  left join secoes s on s.id = t.secao_id
  left join locais_votacao l on l.municipio_id = o.municipio_id and l.codigo = t.local_codigo`;

export type FiltroTarefas = 'abertas' | 'minhas' | 'atrasadas' | 'concluidas';

export async function listarTarefas(uid: string, orgId: string, filtro: FiltroTarefas, hoje: string): Promise<Tarefa[]> {
  const cond = {
    abertas: `t.status in ('a_fazer', 'em_andamento')`,
    minhas: `t.status in ('a_fazer', 'em_andamento') and t.responsavel_id = auth.uid()`,
    atrasadas: `t.status in ('a_fazer', 'em_andamento') and t.prazo < $2::date`,
    concluidas: `t.status in ('concluida', 'cancelada')`,
  }[filtro];
  return comoUsuario(uid, async (db) =>
    (
      await db.query(
        `${SELECT}
         where (t.org_id = $1 or (t.compartilhada and t.org_id in (select pai_id from conexoes where filha_id = $1)))
           and ${cond} and $2::date is not null
         order by ${filtro === 'concluidas' ? 't.concluida_em desc nulls last' : 't.prazo nulls last, t.prioridade desc'}
         limit 200`,
        [orgId, hoje],
      )
    ).rows,
  );
}

export async function tarefasDaSemana(uid: string, orgId: string, inicio: string, fim: string): Promise<Tarefa[]> {
  return comoUsuario(uid, async (db) =>
    (
      await db.query(
        `${SELECT}
         where (t.org_id = $1 or (t.compartilhada and t.org_id in (select pai_id from conexoes where filha_id = $1)))
           and t.status in ('a_fazer', 'em_andamento')
           and (t.prazo between $2 and $3 or (t.prazo < $2 and t.responsavel_id = auth.uid()))
         order by t.prazo, t.prioridade desc`,
        [orgId, inicio, fim],
      )
    ).rows,
  );
}

/** Tarefas abertas por seção, para marcar no mapa. */
export async function tarefasPorSecao(uid: string, orgId: string): Promise<Record<number, number>> {
  return comoUsuario(uid, async (db) => {
    const r = await db.query(
      `select secao_id, count(*)::int as n from tarefas
       where org_id = $1 and secao_id is not null and status in ('a_fazer', 'em_andamento')
       group by secao_id`,
      [orgId],
    );
    return Object.fromEntries(r.rows.map((x) => [Number(x.secao_id), x.n]));
  });
}

export type Lugar = { secoes: { id: number; numero: number; local: number }[]; locais: { codigo: number; nome: string }[] };

export async function lugaresDaCidade(uid: string, municipio: number): Promise<Lugar> {
  return comoUsuario(uid, async (db) => ({
    secoes: (
      await db.query('select id, numero, local_codigo as local from secoes where municipio_id = $1 order by numero', [municipio])
    ).rows.map((r) => ({ ...r, id: Number(r.id) })),
    locais: (await db.query('select codigo, nome from locais_votacao where municipio_id = $1 order by nome', [municipio])).rows,
  }));
}

export type Visita = {
  id: string;
  data: string;
  secao_numero: number | null;
  local_nome: string | null;
  local_codigo: number | null;
  secao_id: number | null;
  autor: string;
  autor_id: string;
  observacao: string | null;
};

export async function visitasRecentes(uid: string, orgId: string, desde: string): Promise<Visita[]> {
  return comoUsuario(uid, async (db) =>
    (
      await db.query(
        `select v.id, v.data, s.numero as secao_numero, coalesce(l.nome, l2.nome) as local_nome,
                coalesce(v.local_codigo, s.local_codigo) as local_codigo, v.secao_id,
                coalesce(nullif(p.nome, ''), p.email, '—') as autor, v.autor_id, v.observacao
         from visitas v
         join organizacoes o on o.id = v.org_id
         left join secoes s on s.id = v.secao_id
         left join locais_votacao l on l.municipio_id = o.municipio_id and l.codigo = v.local_codigo
         left join locais_votacao l2 on l2.municipio_id = o.municipio_id and l2.codigo = s.local_codigo
         left join perfis p on p.id = v.autor_id
         where v.org_id = $1 and v.data >= $2
         order by v.data desc, v.criado_em desc limit 100`,
        [orgId, desde],
      )
    ).rows.map((r) => ({ ...r, secao_id: r.secao_id === null ? null : Number(r.secao_id) })),
  );
}

export async function scoresDaCidade(uid: string, municipio: number, partido: string) {
  return comoUsuario(uid, async (db) =>
    (
      await db.query(
        `select s.id, s.numero, s.local_codigo as local, f.score, m.ausentes_mun as ausentes,
                coalesce(f.forca_mun, f.participacao_ger) as forca
         from secoes s
         join metricas_secao m on m.secao_id = s.id
         left join forca_partido_secao f on f.secao_id = s.id and f.partido = $2
         where s.municipio_id = $1`,
        [municipio, partido.toUpperCase()],
      )
    ).rows.map((r) => ({
      id: Number(r.id),
      numero: r.numero,
      local: r.local,
      score: r.score === null ? null : Number(r.score),
      ausentes: r.ausentes ?? 0,
      forca: r.forca === null ? null : Number(r.forca),
    })),
  );
}
