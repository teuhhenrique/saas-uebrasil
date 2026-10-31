import type { Lugar } from '@/lib/dados/tarefas';
import { nomeLocal } from '@/lib/nomes';

export function CampoLugar({ lugares, padrao, rotulo = 'Onde (opcional)', obrigatorio = false, id }: { lugares: Lugar; padrao?: string; rotulo?: string; obrigatorio?: boolean; id?: string }) {
  return (
    <label className="block">
      <span className="rotulo">{rotulo}</span>
      <select id={id} name="lugar" className="campo" defaultValue={padrao ?? ''} required={obrigatorio}>
        <option value="">{obrigatorio ? 'Escolha…' : 'Sem lugar definido'}</option>
        {lugares.locais.map((l) => (
          <optgroup key={l.codigo} label={nomeLocal(l.nome)}>
            <option value={`l:${l.codigo}`}>{nomeLocal(l.nome)} (local inteiro)</option>
            {lugares.secoes
              .filter((s) => s.local === l.codigo)
              .map((s) => (
                <option key={s.id} value={`s:${s.id}`}>
                  Seção {s.numero}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}
