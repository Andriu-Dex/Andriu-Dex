// Drawings for projects without a screenshot.
const drawings: Record<string, React.ReactNode> = {
  georutex: <>
    <path className="route" d="M14 92C40 92 34 54 66 52S96 82 122 66 132 26 176 24"/>
    {[[14, 92], [66, 52], [122, 66], [176, 24]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" fill="currentColor"/>)}
  </>,
  'face-nexus': <>
    <path d="M58 30V14h18M134 30V14h-18M58 90v16h18M134 90v16h-18"/>
    <circle cx="96" cy="50" r="19"/>
    <path d="M70 96c3-30 49-30 52 0"/>
    <path className="scan" d="M62 36h68"/>
  </>,
};

export function Illustration({name, fallback}: {name: string; fallback: string}) {
  return drawings[name]
    ? <svg className="illustration" viewBox="0 0 192 120" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">{drawings[name]}</svg>
    : <span aria-hidden="true">{fallback}</span>;
}
