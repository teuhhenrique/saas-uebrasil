'use client';

import { useState } from 'react';
import { latLonParaXY, ondeEstou, type GeoDados } from '@/lib/geo';

// Preenche o campo de lugar com a escola da área onde o aparelho está. A posição não sai do celular.
export function BotaoOndeEstou({ municipio, alvo }: { municipio: number; alvo: string }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  async function usar() {
    if (!('geolocation' in navigator)) return setMsg('Este aparelho não informa a localização.');
    setOcupado(true);
    setMsg(null);
    try {
      const resp = await fetch(`/api/geo/${municipio}`);
      if (!resp.ok) throw new Error('Mapa de ruas indisponível.');
      const g: GeoDados = await resp.json();
      const pos = await new Promise<GeolocationPosition>((ok, falha) =>
        navigator.geolocation.getCurrentPosition(ok, falha, { enableHighAccuracy: true, timeout: 20_000 }),
      );
      const p = latLonParaXY(g.origem, pos.coords.latitude, pos.coords.longitude);
      const onde = ondeEstou(g, p.x, p.y);
      if (onde.foraDoMapa) return setMsg('Você parece estar fora da área mapeada da cidade.');
      const select = document.getElementById(alvo) as HTMLSelectElement | null;
      const valor = `l:${g.locais[onde.local].cod}`;
      if (select && [...select.options].some((o) => o.value === valor)) select.value = valor;
      setMsg(`${onde.rua ? `Perto da ${onde.rua}. ` : ''}Área da escola ${g.locais[onde.local].curto}.`);
    } catch (e) {
      const negado = typeof e === 'object' && e !== null && 'code' in e && (e as GeolocationPositionError).code === 1;
      setMsg(negado ? 'O celular não liberou a localização para este site.' : e instanceof Error ? e.message : 'Não foi possível localizar.');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <div className="space-y-1">
      <button type="button" onClick={usar} disabled={ocupado} className="botao-secundario w-full">
        {ocupado ? 'Localizando…' : 'Usar minha localização'}
      </button>
      {msg && <p className="text-xs text-apagado">{msg}</p>}
    </div>
  );
}
