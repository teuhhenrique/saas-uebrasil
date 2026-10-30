// Matriz de permissões da Fase 1 (docs/02_documento_de_produto.md, seção 6).
// O banco (RLS) é quem garante; aqui só decidimos o que mostrar na tela.

export type Papel = 'presidente' | 'chefe_campanha' | 'candidato' | 'prestador' | 'equipe';
export type TipoOrg = 'diretorio' | 'campanha';

export const ROTULO_PAPEL: Record<Papel, string> = {
  presidente: 'Presidente',
  chefe_campanha: 'Chefe de campanha',
  candidato: 'Candidato(a)',
  prestador: 'Prestador(a)',
  equipe: 'Equipe de rua',
};

export const ROTULO_TIPO: Record<TipoOrg, string> = { diretorio: 'Diretório', campanha: 'Campanha' };

export type Acao =
  | 'ver_mapa'
  | 'ver_chapa'
  | 'editar_metas'
  | 'criar_tarefas'
  | 'concluir_tarefa'
  | 'convidar'
  | 'gerir_plano'
  | 'ver_cadeiras';

const MATRIZ: Record<Acao, Papel[]> = {
  ver_mapa: ['presidente', 'chefe_campanha', 'candidato'], // equipe: só as seções das suas tarefas
  ver_chapa: ['presidente', 'chefe_campanha', 'candidato'], // chefe: só a campanha; candidato: só a própria meta
  editar_metas: ['presidente', 'chefe_campanha'],
  criar_tarefas: ['presidente', 'chefe_campanha', 'candidato'],
  concluir_tarefa: ['presidente', 'chefe_campanha', 'candidato', 'prestador', 'equipe'],
  convidar: ['presidente', 'chefe_campanha', 'candidato'],
  gerir_plano: ['presidente'],
  ver_cadeiras: ['presidente', 'chefe_campanha', 'candidato'],
};

export function pode(papel: Papel | null | undefined, acao: Acao): boolean {
  return !!papel && MATRIZ[acao].includes(papel);
}

export function papeisConvidaveis(papel: Papel | null | undefined, tipo: TipoOrg): Papel[] {
  const todos: Papel[] = ['presidente', 'chefe_campanha', 'candidato', 'prestador', 'equipe'];
  const validos = todos.filter((p) => p !== 'presidente' || tipo === 'diretorio');
  if (papel === 'presidente') return validos;
  if (papel === 'chefe_campanha') return validos.filter((p) => p !== 'presidente');
  if (papel === 'candidato') return ['equipe'];
  return [];
}

/** Traduz erros do banco para português simples. */
export function mensagemDeErro(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  if (/row-level security|permission denied|42501/.test(msg)) return 'Você não tem permissão para fazer isso.';
  if (/presidente/.test(msg)) return msg.charAt(0).toUpperCase() + msg.slice(1) + '.';
  if (/convite/.test(msg) || /e-mail/.test(msg)) return msg.charAt(0).toUpperCase() + msg.slice(1) + '.';
  if (/violates check constraint/.test(msg)) return 'Algum campo está fora do formato esperado.';
  return 'Algo deu errado. Tente de novo.';
}
