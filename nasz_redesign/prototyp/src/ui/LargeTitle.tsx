export function LargeTitle(p: { title: string; subtitle?: string }) {
  return (
    <div className="n-ltw">
      <h1 className="n-lt" tabIndex={-1}>{p.title}</h1>
      {p.subtitle ? <p className="n-ls">{p.subtitle}</p> : null}
    </div>
  );
}
