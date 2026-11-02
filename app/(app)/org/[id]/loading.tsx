// Esqueleto mostrado na hora em que se toca numa aba, enquanto o servidor monta a tela.
export default function Carregando() {
  return (
    <div className="grid gap-4 lg:grid-cols-2" aria-busy="true" aria-label="Carregando">
      <div className="esqueleto h-7 w-48 lg:col-span-2" />
      <div className="esqueleto h-36 rounded-2xl" />
      <div className="esqueleto h-36 rounded-2xl" />
      <div className="esqueleto h-24 rounded-2xl lg:col-span-2" />
    </div>
  );
}
