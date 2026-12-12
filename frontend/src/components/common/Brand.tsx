export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`brand ${compact ? "compact" : ""}`}>
      <i aria-hidden="true"><span /><span /><span /></i>
      <b>VOZ <strong>PRESENTE</strong></b>
    </span>
  );
}
