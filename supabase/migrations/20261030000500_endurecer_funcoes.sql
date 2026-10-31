-- Fecha a API pública (/rest/v1/rpc) para as funções internas.
-- O app acessa o banco direto, como o papel `authenticated`; visitantes sem login não precisam de função alguma.
-- Funções de gatilho não são chamadas por ninguém (o gatilho dispara sem checar EXECUTE).

alter function public.proximo_prazo(date, public.recorrencia_tarefa) set search_path = '';

revoke execute on function
  public.criar_perfil(),
  public.registrar_auditoria(),
  public.repetir_tarefa(),
  public.validar_tarefa(),
  public.validar_pre_candidato()
from public, anon, authenticated;

revoke execute on function
  public.aceitar_convite(text),
  public.criar_organizacao(public.tipo_organizacao, text, text, integer, uuid),
  public.ver_convite(text),
  public.eh_admin(),
  public.papel_em(uuid),
  public.presidente_de(uuid),
  public.orgs_visiveis(),
  public.pode_gerir(uuid),
  public.pode_convidar(uuid, public.papel_membro),
  public.pode_atribuir(uuid, uuid),
  public.ve_todas_tarefas(uuid),
  public.municipios_visiveis(),
  public.secoes_das_minhas_tarefas(),
  public.lugar_da_org(uuid, bigint, integer)
from public, anon;

grant execute on function
  public.aceitar_convite(text),
  public.criar_organizacao(public.tipo_organizacao, text, text, integer, uuid),
  public.ver_convite(text),
  public.eh_admin(),
  public.papel_em(uuid),
  public.presidente_de(uuid),
  public.orgs_visiveis(),
  public.pode_gerir(uuid),
  public.pode_convidar(uuid, public.papel_membro),
  public.pode_atribuir(uuid, uuid),
  public.ve_todas_tarefas(uuid),
  public.municipios_visiveis(),
  public.secoes_das_minhas_tarefas(),
  public.lugar_da_org(uuid, bigint, integer)
to authenticated;
