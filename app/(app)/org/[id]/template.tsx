// O template remonta a cada troca de aba: a tela nova entra com um movimento curto (desligado se o
// aparelho pede "reduzir movimento").
export default function Transicao({ children }: { children: React.ReactNode }) {
  return <div className="entrar-tela">{children}</div>;
}
