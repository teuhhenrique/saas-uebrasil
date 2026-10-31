import Link from 'next/link';
import { redirect } from 'next/navigation';
import { FormAcao } from '@/components/FormAcao';
import { exigirUsuario } from '@/lib/auth';
import { listarMunicipios, minhasOrgs } from '@/lib/dados/orgs';
import { ROTULO_PAPEL, ROTULO_TIPO } from '@/lib/permissoes';
import { acaoCriarOrganizacao } from './acoes';

export const metadata = { title: 'Início' };

export default async function PaginaInicio({ searchParams }: { searchParams: Promise<{ todas?: string }> }) {
  const u = await exigirUsuario();
  const [orgs, municipios] = await Promise.all([minhasOrgs(u.id), listarMunicipios(u.id)]);
  // Quem participa de uma organização só vai direto para a tela Hoje dela.
  if (orgs.length === 1 && !(await searchParams).todas) redirect(`/org/${orgs[0].id}`);

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_360px]">
      <section>
        <h1 className="mb-3 text-xl font-bold">Suas organizações</h1>
        {orgs.length === 0 ? (
          <p className="cartao text-apagado">
            Você ainda não participa de nenhuma organização. Crie a do seu diretório ou campanha ao lado, ou abra o
            link de convite que recebeu.
          </p>
        ) : (
          <ul className="space-y-2">
            {orgs.map((o) => (
              <li key={o.id}>
                <Link href={`/org/${o.id}`} className="cartao block hover:border-forte">
                  <span className="text-xs text-apagado">
                    {ROTULO_TIPO[o.tipo]} · {o.partido} · {o.municipio}-{o.uf}
                    {o.pai_nome ? ` · chapa de ${o.pai_nome}` : ''}
                  </span>
                  <span className="block font-semibold">{o.nome}</span>
                  <span className="text-xs text-apagado">Seu papel: {o.papel ? ROTULO_PAPEL[o.papel] : '—'}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <aside className="cartao h-fit">
        <h2 className="mb-3 font-semibold">Criar organização</h2>
        {municipios.length === 0 ? (
          <p className="aviso">Nenhum município foi ativado ainda. Rode a esteira de dados (veja o README).</p>
        ) : (
          <FormAcao acao={acaoCriarOrganizacao} botao="Criar">
            <label className="block">
              <span className="rotulo">Tipo</span>
              <select name="tipo" className="campo" defaultValue="diretorio">
                <option value="diretorio">Diretório municipal (você será presidente)</option>
                <option value="campanha">Campanha avulsa (você será chefe de campanha)</option>
              </select>
            </label>
            <label className="block">
              <span className="rotulo">Nome</span>
              <input name="nome" className="campo" placeholder="Ex.: Diretório PSB Iracemápolis" required />
            </label>
            <label className="block">
              <span className="rotulo">Partido (sigla)</span>
              <input name="partido" className="campo" placeholder="PSB" maxLength={20} required />
            </label>
            <label className="block">
              <span className="rotulo">Município</span>
              <select name="municipio" className="campo">
                {municipios.map((m) => (
                  <option key={m.codigo_tse} value={m.codigo_tse}>
                    {m.nome}-{m.uf} ({m.cadeiras} cadeiras)
                  </option>
                ))}
              </select>
            </label>
          </FormAcao>
        )}
      </aside>
    </div>
  );
}
