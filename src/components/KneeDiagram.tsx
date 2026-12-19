import type { KneeArchitectureId } from '../data/kneeDrive';
import { rotaryLayouts } from './kneeMotion';

export default function KneeDiagram({ architecture, angle, exploded = false }: {
  architecture: KneeArchitectureId;
  angle: number;
  exploded?: boolean;
}) {
  const layout = architecture === 'linear-linkage' ? null : rotaryLayouts[architecture];
  const color = layout?.color ?? '#b7bffa';
  const radians = angle * Math.PI / 180;
  const pinX = 44 * Math.cos(radians) + 35 * Math.sin(radians);
  const pinY = 35 * Math.cos(radians) - 44 * Math.sin(radians);
  const separation = exploded ? -64 : 0;
  const label = layout?.title ?? 'Linear linkage';
  return (
    <svg viewBox="-128 -150 300 300" width="100%" height="100%" role="img"
      aria-label={`2D diagram of ${label} at ${angle}°${exploded ? ', separated parts' : ''}`}>
      <g stroke="#90aabe" strokeWidth="2" fill="#304960">
        <rect x="-14" y="-120" width="28" height="120" rx="5" />
        <g transform={`rotate(${-angle})`}>
          <rect x="-14" width="28" height="120" rx="5" />
          <path d="M0 42V105" stroke="#bfd3e1" strokeWidth="6" />
        </g>
        <circle r="19" fill="#16293a" />
        {layout ? (
          <g>
            {exploded && <path d="M-64 0H0" strokeDasharray="3 4" />}
            <g transform={`translate(${separation} 0)`}>
              <circle r="32" fill="#142333" stroke={color} strokeWidth="4" />
              {architecture === 'qdd' ? (
                <g transform={`rotate(${-angle})`}>
                  <circle r="10" fill={color} />
                  {[0, 120, 240].map(deg => <circle key={deg} cx="20" r="9" transform={`rotate(${deg})`} />)}
                </g>
              ) : (
                <ellipse rx="25" ry="15" stroke={color} strokeWidth="5" transform={`rotate(${angle * layout.ratio})`} />
              )}
              <circle r="4" fill="#ecf5ff" />
            </g>
          </g>
        ) : (
          <g>
            <path d={`M0 -107H36 M0 0L${pinX} ${pinY}`} strokeWidth="9" strokeLinecap="round" />
            <g transform={`translate(${exploded ? 35 : 0} 0)`}>
              <line x1="36" y1="-107" x2={pinX} y2={pinY} stroke={color} strokeWidth="6" />
              <line x1="36" y1="-107" x2={(36 + pinX) / 2} y2={(-107 + pinY) / 2} stroke={color} strokeWidth="18" />
              <circle cx="36" cy="-107" r="5" />
              <circle cx={pinX} cy={pinY} r="5" />
            </g>
          </g>
        )}
      </g>
      <text x="158" y="-115" fill={color} fontSize="14" textAnchor="end">{angle}°</text>
      <text x="22" y="142" fill="#c3d3e2" fontSize="12" textAnchor="middle">2D · {label}</text>
    </svg>
  );
}
