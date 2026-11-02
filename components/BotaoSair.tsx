'use client';

import { listar } from '@/lib/fila';

/** Sair apaga o que o app guardou no aparelho. Se houver registros ainda não enviados, avisa antes. */
export function BotaoSair() {
  return (
    <form
      action="/sair"
      method="post"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const pendentes = (await listar().catch(() => [])).filter((x) => !x.erro).length;
        if (pendentes && !confirm(`Há ${pendentes} registro(s) guardado(s) no celular que ainda não foram enviados. Se sair agora, eles serão apagados. Sair mesmo assim?`)) return;
        form.submit();
      }}
    >
      <button className="chip min-h-9" type="submit">
        Sair
      </button>
    </form>
  );
}
