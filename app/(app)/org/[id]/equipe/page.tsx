import { CopiarLink } from '@/components/CopiarLink';
import { FormAcao } from '@/components/FormAcao';
import { campanhasDaChapa, contextoOrg, convitesAtivos, membrosDe } from '@/lib/dados/orgs';
import { dataBR } from '@/lib/formato';
import { ROTULO_PAPEL, papeisConvidaveis, pode } from '@/lib/permissoes';
import { acaoConvidar, acaoCriarCampanha, acaoRemoverMembro, acaoRevogarConvite } from '../acoes';

export const metadata = { title: 'Equipe' };

export default async function PaginaEquipe({ params }: { params: Promise<{ id: string }> }) {
  const { u, org, id } = await contextoOrg(params);
  const [membros, convites, campanhas] = await Promise.all([
    membrosDe(u.id, id),
    pode(org.papel, 'convidar') ? convitesAtivos(u.id, id) : Promise.resolve([]),
    org.tipo === 'diretorio' && org.papel === 'presidente' ? campanhasDaChapa(u.id, id) : Promise.resolve([]),
  ]);
  const convidaveis = papeisConvidaveis(org.papel, org.tipo);
  const presidente = org.papel === 'presidente';

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <section className="space-y-6">
        <div>
          <h2 className="mb-2 font-semibold">Membros ({membros.length})</h2>
          <ul className="divide-y divide-grade rounded border border-linha bg-superficie">
            {membros.map((m) => (
              <li key={m.user_id} className="flex flex-wrap items-center gap-2 px-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{m.nome}</p>
                  <p className="truncate text-xs text-apagado">
                    {ROTULO_PAPEL[m.papel]} · desde {dataBR(m.criado_em)}
                  </p>
                </div>
                {presidente && m.user_id !== u.id && (
                  <form action={acaoRemoverMembro.bind(null, id, m.user_id)}>
                    <button className="chip" type="submit">
                      Remover
                    </button>
                  </form>
                )}
              </li>
            ))}
            {membros.length === 0 && <li className="px-3 py-2.5 text-sm text-apagado">Ninguém ainda.</li>}
          </ul>
          {org.pai_nome && membros.length === 0 && (
            <p className="mt-2 text-sm text-apagado">
              Você enxerga esta campanha por ser presidente de {org.pai_nome}. Convide o chefe de campanha e o
              candidato.
            </p>
          )}
        </div>

        {convites.length > 0 && (
          <div>
            <h2 className="mb-2 font-semibold">Convites abertos</h2>
            <ul className="space-y-2">
              {convites.map((c) => (
                <li key={c.id} className="cartao flex flex-wrap items-center gap-2">
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-medium">{ROTULO_PAPEL[c.papel]}</p>
                    <p className="text-xs text-apagado">
                      {c.email ? `só para ${c.email}` : `link aberto · ${c.usos}/${c.usos_max} usos`} · vence em{' '}
                      {dataBR(c.expira_em)}
                    </p>
                  </div>
                  <CopiarLink caminho={`/convite/${c.token}`} textoWhatsApp={`Você foi convidado(a) para entrar em ${org.nome} no Mapa da Chapa como ${ROTULO_PAPEL[c.papel]}. Abra o link:`} />
                  <form action={acaoRevogarConvite.bind(null, id, c.id)}>
                    <button className="chip min-h-11" type="submit">
                      Cancelar
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          </div>
        )}

        {org.tipo === 'diretorio' && presidente && (
          <div>
            <h2 className="mb-2 font-semibold">Campanhas da chapa ({campanhas.length})</h2>
            <ul className="mb-3 space-y-2">
              {campanhas.map((c) => (
                <li key={c.id}>
                  <a href={`/org/${c.id}/equipe`} className="cartao block hover:border-forte">
                    <span className="font-medium">{c.nome}</span>
                    <span className="block text-xs text-apagado">{c.membros} membro(s)</span>
                  </a>
                </li>
              ))}
            </ul>
            <FormAcao acao={acaoCriarCampanha.bind(null, id)} botao="Criar campanha da chapa" className="cartao space-y-3">
              <label className="block">
                <span className="rotulo">Nome da campanha</span>
                <input name="nome" className="campo" placeholder="Ex.: Campanha Maria da Saúde" required />
              </label>
            </FormAcao>
          </div>
        )}
      </section>

      {convidaveis.length > 0 && (
        <aside className="h-fit">
          <FormAcao acao={acaoConvidar.bind(null, id)} botao="Gerar convite" className="cartao space-y-3">
            <h2 className="font-semibold">Convidar pessoa</h2>
            <label className="block">
              <span className="rotulo">Papel</span>
              <select name="papel" className="campo">
                {convidaveis.map((p) => (
                  <option key={p} value={p}>
                    {ROTULO_PAPEL[p]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="rotulo">E-mail (opcional: trava o convite para esta pessoa)</span>
              <input name="email" type="email" className="campo" />
            </label>
            <label className="block">
              <span className="rotulo">Quantas pessoas podem usar o link (sem e-mail)</span>
              <input name="usos" type="number" min={1} max={200} defaultValue={1} className="campo" />
            </label>
            <p className="text-xs text-apagado">O link vale por 7 dias.</p>
          </FormAcao>
        </aside>
      )}
    </div>
  );
}
