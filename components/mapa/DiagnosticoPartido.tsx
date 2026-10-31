import { calcularCadeiras, cenarioOficial, montarUnidades, votosParaMaisUmaCadeira } from '@/lib/eleitoral/cadeiras';
import { diagnostico } from '@/lib/eleitoral/territorio';
import type { DadosCadeiras } from '@/lib/dados/eleitoral';
import { inteiro, pct } from '@/lib/formato';
import { siglaExibicao } from '@/lib/nomes';

export function DiagnosticoPartido({
  partido,
  cad,
  usaGeral,
  metaCadeiras,
  votosGeral,
  comparecimentoGeral,
}: {
  partido: string;
  cad: DadosCadeiras;
  usaGeral: boolean;
  metaCadeiras: number;
  votosGeral: number;
  comparecimentoGeral: number;
}) {
  const P = siglaExibicao(partido);
  const ano = cad.eleicao?.split('-')[1] ?? '';
  const entrada = {
    cadeiras: cad.cadeiras,
    unidades: montarUnidades(cad.votosPorPartido, cad.federacoes, cad.candidatosPorPartido),
  };
  const r = calcularCadeiras(entrada);
  const unidade = r.unidades.find((u) => u.partidos.includes(partido.toUpperCase()));
  const oficial = cad.oficiais.find((o) => o.partidos.includes(partido.toUpperCase()));
  const cadeiras = oficial?.cadeiras ?? unidade?.cadeiras ?? 0;
  const cenario = cenarioOficial(entrada, cad.oficiais);
  const falta = unidade ? votosParaMaisUmaCadeira(cenario?.entrada ?? entrada, unidade.id, cadeiras) : null;
  const d = diagnostico({ partido: P, disputou: !usaGeral && !!unidade, cadeiras, votosParaProxima: falta });
  const diverge =
    cad.oficiais.length > 0 &&
    cad.oficiais.some((o) => (r.unidades.find((u) => u.id === o.unidade)?.cadeiras ?? 0) !== o.cadeiras);
  const nomeUnidade = unidade && unidade.partidos.length > 1 ? `${unidade.id} (${unidade.partidos.map(siglaExibicao).join(' + ')})` : P;
  const metaVotos = r.quocienteEleitoral * Math.max(1, metaCadeiras);

  let texto: string;
  if (d.codigo === 'entrada') {
    texto = `O ${P} não lançou chapa de vereador em ${ano}. O mapa usa os votos de deputado da última eleição geral como termômetro: mostra onde a marca do partido já tem eleitor, não quantos votos de vereador ele teria.`;
  } else if (d.codigo === 'um_passo') {
    texto = `${nomeUnidade} fez ${inteiro(unidade!.votos)} votos e elegeu ${cadeiras}. Faltaram cerca de ${inteiro(falta!)} votos para mais uma cadeira.`;
  } else if (d.codigo === 'bancada') {
    texto = `${nomeUnidade} fez ${inteiro(unidade!.votos)} votos e elegeu ${cadeiras}. A próxima cadeira pedia cerca de ${falta === null ? '—' : inteiro(falta)} votos a mais.`;
  } else {
    texto = `${nomeUnidade} fez ${inteiro(unidade!.votos)} votos e não elegeu ninguém${
      unidade!.passouBarreira80 ? '' : ` (ficou abaixo do piso de 80% do quociente, ${inteiro(Math.ceil(r.barreiraUnidade))} votos)`
    }. A primeira cadeira pedia cerca de ${falta === null ? '—' : inteiro(falta)} votos a mais.`;
  }

  return (
    <section className="cartao">
      <span className={`inline-block rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${d.codigo === 'de_fora' ? 'bg-alerta text-white' : 'bg-forte text-forte-tinta'}`}>
        {d.titulo}
      </span>
      <p className="mt-2 max-w-3xl">{texto}</p>
      <dl className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded border border-linha bg-linha text-sm sm:grid-cols-4">
        {[
          ['Quociente eleitoral', inteiro(r.quocienteEleitoral)],
          ...(d.codigo === 'entrada'
            ? [
                [`Votos de deputado do ${P}`, inteiro(votosGeral)],
                ['Participação na geral', comparecimentoGeral ? pct((100 * votosGeral) / (2 * comparecimentoGeral)) : '—'],
              ]
            : [
                [`Votos de ${nomeUnidade}`, unidade ? inteiro(unidade.votos) : '0'],
                ['% dos válidos', unidade ? pct((100 * unidade.votos) / r.votosValidos) : '—'],
              ]),
          [`Meta: ${Math.max(1, metaCadeiras)} cadeira(s)`, `≈ ${inteiro(metaVotos)} votos`],
        ].map(([a, b]) => (
          <div key={a} className="bg-suave px-3 py-2">
            <dt className="text-xs text-apagado">{a}</dt>
            <dd className="text-lg font-bold tabular-nums">{b}</dd>
          </div>
        ))}
      </dl>
      {diverge && (
        <p className="mt-2 text-xs text-apagado">
          A conta do app, com os votos somados por seção ({inteiro(r.votosValidos)} válidos), não reproduz exatamente o
          resultado oficial (caso da UNIÃO em 2024, pendente de conferir na ata da apuração).
          {cenario?.ajustado
            ? ` As margens acima usam o menor total que reproduz o oficial (${inteiro(cenario.entrada.votosValidos!)} válidos) e são estimativas.`
            : ' As margens acima são estimativas.'}
        </p>
      )}
    </section>
  );
}
