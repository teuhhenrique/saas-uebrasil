import Link from 'next/link';
import { contextoOrg } from '@/lib/dados/orgs';
import { pode } from '@/lib/permissoes';

export default async function VisaoGeral({ params }: { params: Promise<{ id: string }> }) {
  const { u, org, id } = await contextoOrg(params);
  const atalhos = [
    { href: 'mapa', titulo: 'Mapa da cidade', texto: 'Onde está o voto, seção por seção.', ok: pode(org.papel, 'ver_mapa') },
    { href: 'cadeiras', titulo: 'Conta de cadeiras', texto: 'Quociente, sobras e simulador.', ok: pode(org.papel, 'ver_cadeiras') },
    { href: 'chapa', titulo: 'Painel da chapa', texto: 'Metas, territórios e cota de gênero.', ok: pode(org.papel, 'ver_chapa') },
    { href: 'tarefas', titulo: 'Tarefas', texto: 'Quem faz o quê, até quando.', ok: true },
    { href: 'agenda', titulo: 'Agenda de rua', texto: 'Onde ir esta semana.', ok: pode(org.papel, 'ver_mapa') },
    { href: 'equipe', titulo: 'Equipe e convites', texto: 'Membros, papéis e links de convite.', ok: true },
  ].filter((a) => a.ok);
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {atalhos.map((a) => (
        <li key={a.href}>
          <Link href={`/org/${id}/${a.href}`} className="cartao block h-full hover:border-forte">
            <span className="font-semibold">{a.titulo}</span>
            <span className="block text-sm text-apagado">{a.texto}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
