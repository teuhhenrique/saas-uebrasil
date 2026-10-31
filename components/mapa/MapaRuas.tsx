'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CORES_ESCOLAS,
  buscarRuas,
  caminhoDaRua,
  camadas as montarCamadas,
  latLonParaXY,
  ondeEstou,
  ruasDaEscola,
  type GeoDados,
  type Modo,
  type Onde,
} from '@/lib/geo';
import { inteiro, decimal } from '@/lib/formato';
import { nomeLocal } from '@/lib/nomes';

const LARGURA_CIDADE = 2700; // metros visíveis na escala 1
const ASPECTO = 1.05; // altura ÷ largura da área do mapa
const CENTRO = { x: 0, y: 50 };

const MODOS: { id: Modo; rotulo: string; texto: string }[] = [
  { id: 'ajust', rotulo: 'Ajustado ao eleitorado', texto: 'Cada rua vai para a escola mais provável, com as áreas ajustadas ao número de eleitores de cada escola.' },
  { id: 'prox', rotulo: 'Só proximidade', texto: 'Cada rua vai para a escola mais perto andando pelas ruas, sem ajuste ao eleitorado.' },
  { id: 'disc', rotulo: 'Onde discordam', texto: 'Em laranja, as ruas onde os dois modelos apontam escolas diferentes: zona de fronteira, onde o eleitor pode votar em qualquer das duas escolas, porque o domicílio eleitoral é flexível.' },
];

type Gps = { x: number; y: number; precisao: number; onde: Onde };

export function MapaRuas({
  municipio,
  linkTarefas,
  linkSecoes,
  linkAgenda,
}: {
  municipio: number;
  linkTarefas?: string;
  linkSecoes: string;
  linkAgenda?: string;
}) {
  const [dados, setDados] = useState<GeoDados | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [modo, setModo] = useState<Modo>('ajust');
  const [sel, setSel] = useState<number | null>(null);
  const [rua, setRua] = useState<string | null>(null);
  const [busca, setBusca] = useState('');
  const [vista, setVista] = useState({ ...CENTRO, escala: 1 });
  const [gps, setGps] = useState<Gps | null>(null);
  const [gpsEstado, setGpsEstado] = useState<'parado' | 'buscando' | 'ativo' | 'negado' | 'indisponivel'>('parado');
  const svgRef = useRef<SVGSVGElement>(null);
  const ponteiros = useRef(new Map<number, { x: number; y: number }>());
  const vigia = useRef<number | null>(null);

  useEffect(() => {
    fetch(`/api/geo/${municipio}`)
      .then(async (r) => {
        if (!r.ok) throw new Error((await r.json().catch(() => ({}))).erro ?? 'Mapa de ruas indisponível.');
        return r.json();
      })
      .then(setDados)
      .catch((e) => setErro(e.message));
    return () => {
      if (vigia.current !== null) navigator.geolocation.clearWatch(vigia.current);
    };
  }, [municipio]);

  const camadas = useMemo(() => (dados ? montarCamadas(dados, modo) : []), [dados, modo]);
  const ruaSel = useMemo(() => (dados && rua ? caminhoDaRua(dados, rua) : null), [dados, rua]);
  const infoRua = dados && rua ? dados.ruas.find((r) => r.nome === rua) ?? null : null;
  const resultados = dados && !rua ? buscarRuas(dados, busca) : [];
  const contorno = useMemo(
    () => (dados ? 'M' + dados.contorno.map(([x, y]) => `${x} ${y}`).join('L') + 'Z' : ''),
    [dados],
  );

  const largura = LARGURA_CIDADE / vista.escala;
  const altura = largura * ASPECTO;
  const viewBox = `${vista.x - largura / 2} ${vista.y - altura / 2} ${largura} ${altura}`;
  const metrosPorPixel = () => largura / (svgRef.current?.clientWidth || 390);

  const irPara = (x: number, y: number, escala?: number) =>
    setVista((v) => ({ x, y, escala: escala ?? Math.max(v.escala, 1.8) }));
  const zoom = (fator: number) => setVista((v) => ({ ...v, escala: Math.min(12, Math.max(0.5, v.escala * fator)) }));

  function escolherEscola(i: number | null) {
    setRua(null);
    setBusca('');
    setSel(i);
    if (dados && i !== null) irPara(dados.locais[i].x, dados.locais[i].y);
  }

  function escolherRua(nome: string) {
    if (!dados) return;
    setSel(null);
    setRua(nome);
    setBusca(nome);
    const c = caminhoDaRua(dados, nome);
    if (c) irPara(c.cx, c.cy, Math.min(8, Math.max(1.5, LARGURA_CIDADE / Math.max(c.tamanho * 1.6, 300))));
  }

  function alternarGps() {
    if (vigia.current !== null) {
      navigator.geolocation.clearWatch(vigia.current);
      vigia.current = null;
      setGps(null);
      setGpsEstado('parado');
      return;
    }
    if (!('geolocation' in navigator)) {
      setGpsEstado('indisponivel');
      return;
    }
    setGpsEstado('buscando');
    let primeira = true;
    vigia.current = navigator.geolocation.watchPosition(
      (pos) => {
        if (!dados) return;
        const p = latLonParaXY(dados.origem, pos.coords.latitude, pos.coords.longitude);
        const onde = ondeEstou(dados, p.x, p.y);
        setGps({ ...p, precisao: pos.coords.accuracy, onde });
        setGpsEstado('ativo');
        if (primeira && !onde.foraDoMapa) {
          setSel(null);
          setRua(null);
          irPara(p.x, p.y, Math.max(vista.escala, 3));
        }
        primeira = false;
      },
      (e) => {
        setGpsEstado(e.code === e.PERMISSION_DENIED ? 'negado' : 'indisponivel');
        if (vigia.current !== null) navigator.geolocation.clearWatch(vigia.current);
        vigia.current = null;
      },
      { enableHighAccuracy: true, maximumAge: 10_000, timeout: 20_000 },
    );
  }

  // Arrastar com um dedo, pinça com dois, roda do mouse no computador.
  function aoApertar(e: React.PointerEvent) {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    ponteiros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }
  function aoMover(e: React.PointerEvent) {
    const antes = ponteiros.current.get(e.pointerId);
    if (!antes) return;
    const lista = [...ponteiros.current.entries()];
    if (lista.length === 1) {
      const k = metrosPorPixel();
      setVista((v) => ({ ...v, x: v.x - (e.clientX - antes.x) * k, y: v.y - (e.clientY - antes.y) * k }));
    } else if (lista.length === 2) {
      const outro = lista.find(([id]) => id !== e.pointerId)![1];
      const d0 = Math.hypot(antes.x - outro.x, antes.y - outro.y);
      const d1 = Math.hypot(e.clientX - outro.x, e.clientY - outro.y);
      if (d0 > 0) zoom(d1 / d0);
    }
    ponteiros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }
  function aoSoltar(e: React.PointerEvent) {
    ponteiros.current.delete(e.pointerId);
  }
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const roda = (e: WheelEvent) => {
      e.preventDefault();
      zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15);
    };
    el.addEventListener('wheel', roda, { passive: false });
    return () => el.removeEventListener('wheel', roda);
  }, [dados]);

  const local = dados && sel !== null ? dados.locais[sel] : null;
  const modoAtual = MODOS.find((m) => m.id === modo)!;
  const raioEscola = 55 / Math.sqrt(vista.escala);

  if (erro) return <p className="cartao text-apagado">{erro}</p>;

  return (
    <div className="space-y-3">
      <div className="relative">
        <label className="flex min-h-11 items-center gap-2 rounded border border-linha bg-superficie px-3">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="text-apagado">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4.5 4.5" />
          </svg>
          <span className="sr-only">Buscar rua</span>
          <input
            type="search"
            value={busca}
            onChange={(e) => {
              setBusca(e.target.value);
              setRua(null);
            }}
            placeholder="Onde vota quem mora na rua…"
            className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none"
          />
        </label>
        {resultados.length > 0 && dados && (
          <ul className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded border border-linha bg-superficie shadow-lg">
            {resultados.map((r) => (
              <li key={r.nome}>
                <button type="button" onClick={() => escolherRua(r.nome)} className="flex min-h-11 w-full items-center gap-2 border-b border-grade px-3 text-left">
                  <i className="h-2.5 w-2.5 flex-none rounded-sm" style={{ background: CORES_ESCOLAS[r.local] }} />
                  <span className="flex-1">{r.nome}</span>
                  <span className="text-xs text-apagado">{dados.locais[r.local].curto}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="relative overflow-hidden rounded border border-linha bg-[#f7f9f6] dark:bg-suave">
        {!dados ? (
          <p className="flex aspect-[1/1.05] items-center justify-center text-sm text-apagado lg:aspect-[16/10]">Carregando o mapa de ruas…</p>
        ) : (
          <svg
            ref={svgRef}
            viewBox={viewBox}
            preserveAspectRatio="xMidYMid slice"
            role="img"
            aria-label="Mapa de ruas pintado pela escola onde quem mora em cada rua provavelmente vota"
            className="block aspect-[1/1.05] w-full cursor-grab touch-none select-none lg:aspect-[16/10]"
            onPointerDown={aoApertar}
            onPointerMove={aoMover}
            onPointerUp={aoSoltar}
            onPointerCancel={aoSoltar}
          >
            <path d={contorno} fill="var(--suave)" stroke="var(--linha)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
            {camadas.map((c, k) => (
              <path
                key={k}
                d={c.d}
                fill="none"
                stroke={c.cor}
                strokeWidth={c.largura}
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                opacity={sel !== null && c.local !== null && c.local !== sel ? 0.13 : 1}
              />
            ))}
            {ruaSel && (
              <>
                <path d={ruaSel.d} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                <path d={ruaSel.d} fill="none" stroke="#17201b" strokeWidth={3.5} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </>
            )}
            {dados.locais.map((l, i) => (
              <circle
                key={l.cod}
                cx={l.x}
                cy={l.y}
                r={sel === i ? raioEscola * 1.35 : raioEscola}
                fill={CORES_ESCOLAS[i]}
                stroke="#fff"
                strokeWidth={sel === i ? 4 : 2.5}
                vectorEffect="non-scaling-stroke"
                className="cursor-pointer"
                onClick={() => escolherEscola(sel === i ? null : i)}
              >
                <title>{nomeLocal(l.nome)}</title>
              </circle>
            ))}
            {gps && (
              <>
                <circle cx={gps.x} cy={gps.y} r={Math.min(gps.precisao, 300)} fill="#2c66b0" fillOpacity={0.15} stroke="#2c66b0" strokeOpacity={0.4} strokeWidth={1} vectorEffect="non-scaling-stroke" />
                <circle cx={gps.x} cy={gps.y} r={22 / Math.sqrt(vista.escala)} fill="#2c66b0" stroke="#fff" strokeWidth={3} vectorEffect="non-scaling-stroke" />
              </>
            )}
          </svg>
        )}
        <div className="absolute right-2 top-2 flex flex-col gap-1.5">
          <button type="button" onClick={() => zoom(1.5)} aria-label="Aproximar" className="h-11 w-11 rounded border border-linha bg-superficie text-xl">+</button>
          <button type="button" onClick={() => zoom(1 / 1.5)} aria-label="Afastar" className="h-11 w-11 rounded border border-linha bg-superficie text-xl">−</button>
          <button type="button" onClick={() => { setVista({ ...CENTRO, escala: 1 }); escolherEscola(null); }} aria-label="Ver a cidade inteira" className="h-11 w-11 rounded border border-linha bg-superficie text-[11px] font-bold">TUDO</button>
        </div>
        <button
          type="button"
          onClick={alternarGps}
          aria-pressed={gpsEstado === 'ativo'}
          className={`absolute bottom-7 right-2 flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold shadow ${gpsEstado === 'ativo' ? 'bg-[#2c66b0] text-white' : 'border border-linha bg-superficie'}`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="3.5" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
          </svg>
          {gpsEstado === 'buscando' ? 'Localizando…' : gpsEstado === 'ativo' ? 'Parar' : 'Onde estou'}
        </button>
        <p className="absolute bottom-1 left-2 text-[10px] text-apagado">Ruas © colaboradores do OpenStreetMap</p>
      </div>

      <div className="-mx-4 overflow-x-auto px-4">
        <div className="flex gap-1.5 whitespace-nowrap" role="group" aria-label="Modelo do mapa">
          {MODOS.map((m) => (
            <button key={m.id} type="button" aria-pressed={m.id === modo} onClick={() => setModo(m.id)} className={`chip min-h-9 ${m.id === modo ? 'border-tinta bg-tinta text-superficie' : ''}`}>
              {m.rotulo}
            </button>
          ))}
        </div>
      </div>
      <p className="text-sm text-apagado">{modoAtual.texto}</p>

      {dados && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Destacar a área de uma escola">
          {dados.locais.map((l, i) => (
            <button key={l.cod} type="button" aria-pressed={sel === i} onClick={() => escolherEscola(sel === i ? null : i)} className={`chip min-h-9 gap-1.5 ${sel === i ? 'border-tinta font-semibold' : ''}`}>
              <i className="h-2.5 w-2.5 rounded-sm" style={{ background: CORES_ESCOLAS[i] }} />
              {l.curto}
            </button>
          ))}
        </div>
      )}

      {(gpsEstado === 'negado' || gpsEstado === 'indisponivel') && (
        <p className="aviso">
          {gpsEstado === 'negado'
            ? 'O celular não liberou a localização. Para usar, permita a localização para este site nas configurações do navegador.'
            : 'Não foi possível obter a localização deste aparelho agora.'}
        </p>
      )}

      {gps && dados && (
        <section className="cartao space-y-2 border-[#2c66b0]">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#2c66b0]">Você está aqui</p>
          {gps.onde.foraDoMapa ? (
            <p>Você está fora da área mapeada da cidade (a {inteiro(gps.onde.distancia)} m da rua mais próxima).</p>
          ) : (
            <>
              <p className="text-base">
                {gps.onde.rua ? <>Perto da <b>{gps.onde.rua}</b>. </> : null}
                Quem mora aqui provavelmente vota na <b>{nomeLocal(dados.locais[gps.onde.local].nome)}</b>.
              </p>
              <p className="text-sm text-apagado">
                Seções: {dados.locais[gps.onde.local].secoes.join(', ')}
                {gps.precisao >= 1 ? ` · precisão de cerca de ${inteiro(gps.precisao)} m` : ''}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {linkAgenda && (
                  <a href={`${linkAgenda}?lugar=l:${dados.locais[gps.onde.local].cod}#visita`} className="botao">Registrar visita aqui</a>
                )}
                {linkTarefas && (
                  <a href={`${linkTarefas}?lugar=l:${dados.locais[gps.onde.local].cod}${gps.onde.rua ? `&titulo=${encodeURIComponent(`Rua: ${gps.onde.rua}`)}` : ''}#nova`} className="botao-secundario">Criar tarefa aqui</a>
                )}
              </div>
            </>
          )}
          <p className="text-xs text-apagado">Sua localização fica só neste celular: o app não grava nem envia para ninguém.</p>
        </section>
      )}

      {infoRua && dados && (
        <section className="cartao space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-apagado">Rua</p>
          <h2 className="text-lg font-bold leading-tight">{infoRua.nome}</h2>
          <p>
            Quem mora aqui provavelmente vota na <b>{nomeLocal(dados.locais[infoRua.local].nome)}</b> ({infoRua.pct}% da rua).
          </p>
          {infoRua.outros.length > 0 && (
            <p className="text-sm text-alerta">Parte da rua cai na área de: {infoRua.outros.map((o) => dados.locais[o].curto).join(', ')}.</p>
          )}
          <p className="text-sm text-apagado">Seções dessa escola: {dados.locais[infoRua.local].secoes.join(', ')}</p>
          <div className="grid grid-cols-2 gap-2">
            {linkTarefas && (
              <a href={`${linkTarefas}?lugar=l:${dados.locais[infoRua.local].cod}&titulo=${encodeURIComponent(`Rua: ${infoRua.nome}`)}#nova`} className="botao">Tarefa nesta rua</a>
            )}
            <button type="button" className="botao-secundario" onClick={() => { setRua(null); setBusca(''); }}>Limpar</button>
          </div>
        </section>
      )}

      {local && sel !== null && dados && !infoRua && (
        <section className="cartao space-y-2">
          <div className="flex items-center gap-2">
            <i className="h-3.5 w-3.5 flex-none rounded-sm" style={{ background: CORES_ESCOLAS[sel] }} />
            <h2 className="text-lg font-bold leading-tight">{nomeLocal(local.nome)}</h2>
          </div>
          <p className="text-sm text-apagado">{local.end}</p>
          <dl className="grid grid-cols-3 gap-px overflow-hidden rounded border border-linha bg-linha text-sm">
            {[
              ['Aptos', inteiro(local.aptos)],
              ['Eleitorado', `${decimal(local.pct_aptos)}%`],
              ['Ruas', inteiro(ruasDaEscola(dados, sel).length)],
            ].map(([a, b]) => (
              <div key={a} className="bg-suave px-2 py-1.5">
                <dt className="text-xs text-apagado">{a}</dt>
                <dd className="font-bold tabular-nums">{b}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm">Seções: {local.secoes.join(', ')}</p>
          <details>
            <summary className="cursor-pointer text-sm font-semibold">Ruas da área ({ruasDaEscola(dados, sel).length})</summary>
            <ul className="mt-1 max-h-56 overflow-y-auto text-sm">
              {ruasDaEscola(dados, sel).map((r) => (
                <li key={r.nome}>
                  <button type="button" onClick={() => escolherRua(r.nome)} className="flex min-h-9 w-full justify-between gap-2 border-b border-grade text-left">
                    <span>{r.nome}</span>
                    <span className={r.pct < 100 ? 'text-alerta' : 'text-apagado'}>{r.pct}%</span>
                  </button>
                </li>
              ))}
            </ul>
          </details>
          <div className="grid grid-cols-2 gap-2">
            <a href={`${linkSecoes}&local=${local.cod}`} className="botao">Ver as seções</a>
            {linkTarefas && <a href={`${linkTarefas}?lugar=l:${local.cod}#nova`} className="botao-secundario">Criar tarefa</a>}
          </div>
        </section>
      )}

      {!local && !infoRua && !gps && (
        <p className="cartao text-sm text-apagado">
          Toque numa escola (no mapa ou na legenda), busque uma rua ou use “Onde estou”. É uma estimativa por rua: quem
          mudou de casa sem transferir o título continua votando no local antigo, e seção não tem território próprio.
        </p>
      )}
    </div>
  );
}
