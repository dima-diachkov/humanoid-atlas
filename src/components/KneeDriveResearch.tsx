import { lazy, Suspense, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  commercialSolutions,
  kneeArchitectures,
  kneeClaims,
  kneeProblems,
  kneeRelationships,
  kneeSources,
  massReductionPaths,
  materialDependencies,
  researchDevelopments,
  type EvidenceStatus,
  type KneeArchitectureId,
} from '../data/kneeDrive';
import { calculateKnee, initialCalculator, scenarios, type CalculatorState } from '../data/kneeTorque';
import './KneeDriveResearch.css';

const KneeValidation = lazy(() => import('./KneeValidation'));
const KneeCalculator = lazy(() => import('./KneeCalculator'));

const WolfViewer = lazy(() => import('./WolfViewer'));
const KneeCadViewer = lazy(() => import('./KneeCadViewer'));
const KneeAssemblyModel = lazy(() => import('./KneeAssemblyModel'));

type SectionId = 'overview' | 'calculator' | 'validation' | 'cad' | 'actuator' | 'problems' | 'architectures' | 'materials' | 'ecosystem' | 'sources';

const sections: { id: SectionId; label: string }[] = [
  { id: 'overview', label: 'Function and design' },
  { id: 'calculator', label: 'Torque calculator' },
  { id: 'validation', label: 'Robot test & drives' },
  { id: 'cad', label: 'Knee CAD' },
  { id: 'actuator', label: 'Actuator CAD' },
  { id: 'problems', label: 'Challenges' },
  { id: 'architectures', label: 'Compare' },
  { id: 'materials', label: 'Materials' },
  { id: 'ecosystem', label: 'Companies and research' },
  { id: 'sources', label: 'Sources' },
];

const statusLabels: Record<EvidenceStatus, string> = {
  confirmed: 'Confirmed fact',
  'manufacturer-claim': 'Manufacturer claim',
  'research-result': 'Research result',
  hypothesis: 'Hypothesis',
};

const relationshipLabels = {
  'consists-of': 'consists of',
  'requires-material': 'requires material',
  'addresses-problem': 'addresses',
  produces: 'produces',
  researches: 'researches',
  'conditional-alternative': 'may replace under specific conditions',
};

const architectureColors: Record<KneeArchitectureId, string> = {
  'high-ratio-rotary': '#d65445',
  qdd: '#287f71',
  'linear-linkage': '#5964a8',
};

function EvidenceBadge({ status }: { status: EvidenceStatus }) {
  return <span className={`knee-evidence knee-evidence--${status}`}>{statusLabels[status]}</span>;
}

function MissingMetric() {
  return <span className="knee-missing" title="No comparable value is recorded in this dataset">Not recorded</span>;
}

function SourceLinks({ ids }: { ids: string[] }) {
  if (ids.length === 0) return <span className="knee-source-empty">No source listed</span>;
  return (
    <span className="knee-inline-sources">
      {ids.map((id) => {
        const source = kneeSources.find((item) => item.id === id);
        return source ? (
          <a key={id} href={source.url} target="_blank" rel="noreferrer" title={source.title}>
            {source.publisher}
          </a>
        ) : null;
      })}
    </span>
  );
}

const loadingAssembly = <div className="knee-loading" role="status">Loading assembly…</div>;

function OverviewSection() {
  const [diagramArchitecture, setDiagramArchitecture] = useState<KneeArchitectureId>('linear-linkage');

  return (
    <div className="knee-section-grid">
      <section className="knee-panel knee-panel--lead">
        <div className="knee-panel__eyebrow">Joint function</div>
        <h2>Generate controlled torque between the thigh and shank</h2>
        <p>
          The knee drive flexes and extends the leg, holds posture, and absorbs or returns energy during contact.
          It also has to withstand impacts. Evaluate the actuator, transmission, bearings, sensors, power electronics,
          cooling, and control as a system.
        </p>
        <div className="knee-function-strip" aria-label="Key functional requirements">
          <span>Torque across the range of motion</span>
          <span>Gait speed</span>
          <span>Impedance control</span>
          <span>Thermal limits</span>
          <span>Safe failure behavior</span>
        </div>
      </section>

      <section className="knee-panel knee-panel--diagram">
        <div className="knee-architecture-switch" role="group" aria-label="Architecture shown in the diagram">
          {kneeArchitectures.map((architecture) => (
            <button
              key={architecture.id}
              type="button"
              className={diagramArchitecture === architecture.id ? 'is-active' : ''}
              aria-pressed={diagramArchitecture === architecture.id}
              onClick={() => setDiagramArchitecture(architecture.id)}
            >
              {architecture.shortName}
            </button>
          ))}
        </div>
        <Suspense fallback={loadingAssembly}>
          <KneeAssemblyModel key={diagramArchitecture} architecture={diagramArchitecture} />
        </Suspense>
      </section>

      <section className="knee-panel knee-panel--full">
        <div className="knee-panel__heading-row">
          <div>
            <div className="knee-panel__eyebrow">Research question</div>
            <h2>How can we reduce knee-drive mass?</h2>
          </div>
          <EvidenceBadge status="hypothesis" />
        </div>
        <p className="knee-panel__intro">
          The objective is to reduce mass and distal inertia while meeting RMS torque, thermal margin,
          service life, and safety requirements.
        </p>
        <div className="knee-path-grid">
          {massReductionPaths.map((path) => (
            <article key={path.id} className="knee-path-card">
              <EvidenceBadge status={path.status} />
              <h3>{path.title}</h3>
              <p>{path.mechanism}</p>
              <dl>
                <div><dt>Tradeoffs</dt><dd>{path.tradeoffs.join(' · ')}</dd></div>
                <div><dt>Dependencies</dt><dd>{path.dependencies.join(' · ')}</dd></div>
              </dl>
              <SourceLinks ids={path.sourceIds} />
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function ProblemsSection() {
  return (
    <section className="knee-section-grid">
      <div className="knee-panel knee-panel--full">
        <div className="knee-panel__eyebrow">Design review</div>
        <h2>What can limit knee-drive performance?</h2>
        <p className="knee-panel__intro">Use these questions to guide measurements, modeling, and testing.</p>
        <div className="knee-problem-grid">
          {kneeProblems.map((problem, index) => (
            <article key={problem.id} className="knee-problem-card">
              <span className="knee-problem-card__index">0{index + 1}</span>
              <h3>{problem.name}</h3>
              <p>{problem.description}</p>
              <div className="knee-question"><span>Check</span>{problem.designQuestion}</div>
              <div className="knee-chip-row">
                {problem.affectedArchitectureIds.map((id) => (
                  <span key={id} style={{ borderColor: architectureColors[id] }}>
                    {kneeArchitectures.find((item) => item.id === id)?.shortName}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
      <div className="knee-panel knee-panel--full">
        <div className="knee-panel__eyebrow">Evidence quality</div>
        <h2>What does the evidence show?</h2>
        <div className="knee-claim-list">
          {kneeClaims.map((claim) => (
            <article key={claim.id}>
              <div className="knee-claim-list__top"><EvidenceBadge status={claim.status} /><SourceLinks ids={claim.sourceIds} /></div>
              <p>{claim.statement}</p>
              <dl>
                <div><dt>Applicability</dt><dd>{claim.applicability}</dd></div>
                <div><dt>Unknowns</dt><dd>{claim.unknowns.join(' · ')}</dd></div>
              </dl>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function RotaryComparison() {
  const [angle, setAngle] = useState(60);
  const [exploded, setExploded] = useState(false);
  const comparison = { angle, exploded };
  const manual = kneeSources.find((source) => source.id === 'src-harmonic-fha-mini')!;

  return (
    <div className="knee-panel knee-panel--full">
      <h2>High ratio vs. QDD</h2>
      <p className="knee-panel__intro">Move both knees through the same angle and compare how far each motor turns.</p>
      <div className="knee-compare-controls">
        <label>
          Shared knee angle <output>{angle}°</output>
          <input type="range" min="0" max="85" value={angle} disabled={exploded} onChange={(event) => setAngle(Number(event.target.value))} aria-label="Shared knee angle" aria-valuetext={angle === 1 ? '1 degree' : angle + ' degrees'} />
        </label>
        <div className="knee-compare-switch" role="group" aria-label="View for both models">
          <button type="button" aria-pressed={!exploded} onClick={() => setExploded(false)}>Motion</button>
          <button type="button" aria-pressed={exploded} onClick={() => setExploded(true)}>Exploded view</button>
        </div>
      </div>
      {exploded && <p className="knee-compare-note">Both assemblies are separated at {angle}°. Switch to Motion to change the angle.</p>}
      <div className="knee-compare-models">
        {(['high-ratio-rotary', 'qdd'] as const).map((architecture) => {
          return (
            <div key={architecture} className="knee-compare-model">
              <Suspense fallback={loadingAssembly}>
                <KneeAssemblyModel architecture={architecture} comparison={comparison} />
              </Suspense>
            </div>
          );
        })}
      </div>
      <section className="knee-compare-reference" aria-labelledby="fha-reference">
        <h3 id="fha-reference">Commercial example: Harmonic Drive FHA-14C</h3>
        <p>With the 50:1 reduction and 24 V DC supply, the manufacturer lists 18 N·m maximum torque and 120 rpm maximum output speed as separate limits. The assembly above illustrates the architecture.</p>
        <div className="knee-inline-sources">
          <a href={manual.url} target="_blank" rel="noreferrer">FHA-C Mini manual · 24 V ratings in section 1-4-2 (PDF)</a>
        </div>
      </section>
    </div>
  );
}

function ArchitecturesSection({ calculator }: { calculator: CalculatorState }) {
  const { id, robot, cases } = calculator;
  const { demand } = useMemo(() => calculateKnee(robot, id, cases[id]), [robot, id, cases]);
  const [selected, setSelected] = useState<Set<KneeArchitectureId>>(() => new Set(kneeArchitectures.map((item) => item.id)));
  const visibleProducts = useMemo(() => commercialSolutions.filter((product) => selected.has(product.architectureId)), [selected]);

  const toggleArchitecture = (id: KneeArchitectureId) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id) && next.size > 1) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <section className="knee-section-grid">
      <div className="knee-cad-entry">Explore a real joint <Link to="#cad">Berkeley Humanoid Lite V2 →</Link></div>
      <div className="knee-cad-entry">
        {scenarios[id].label} · {demand ? demand.peak.torque.toFixed(1) + ' N·m peak / ' + demand.rms.toFixed(1) + ' N·m RMS / ' + (demand.maxSpeed * 30 / Math.PI).toFixed(1) + ' rpm max per knee' : 'Check motion inputs'}
        <Link to="#calculator">Edit torque demand →</Link>
        <Link to="#validation">Check commercial drives →</Link>
      </div>
      <RotaryComparison />
      <div className="knee-panel knee-panel--full">
        <div className="knee-panel__eyebrow">Three candidate architectures</div>
        <h2>Architecture comparison</h2>
        <div className="knee-architecture-grid">
          {kneeArchitectures.map((architecture) => (
            <article key={architecture.id} className="knee-architecture-card" style={{ '--arch-color': architectureColors[architecture.id] } as React.CSSProperties}>
              <span className="knee-architecture-card__code">{architecture.shortName}</span>
              <h3>{architecture.name}</h3>
              <p>{architecture.principle}</p>
              <div className="knee-architecture-card__columns">
                <div><h4>Advantages</h4><ul>{architecture.advantages.map((item) => <li key={item}>{item}</li>)}</ul></div>
                <div><h4>Limitations</h4><ul>{architecture.limitations.map((item) => <li key={item}>{item}</li>)}</ul></div>
              </div>
              <details>
                <summary>What a change of architecture requires</summary>
                <ul>{architecture.transitionChanges.map((item) => <li key={item}>{item}</li>)}</ul>
              </details>
              <p className="knee-architecture-card__fit"><strong>When to consider it:</strong> {architecture.bestFit}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="knee-panel knee-panel--full">
        <div className="knee-panel__heading-row">
          <div><div className="knee-panel__eyebrow" aria-live="polite">{visibleProducts.length} of {commercialSolutions.length} commercial references</div><h2>Catalog products</h2></div>
          <div className="knee-filter-row" role="group" aria-label="Architecture filter">
            {kneeArchitectures.map((architecture) => (
              <button
                key={architecture.id}
                type="button"
                className={selected.has(architecture.id) ? 'is-active' : ''}
                onClick={() => toggleArchitecture(architecture.id)}
                disabled={selected.size === 1 && selected.has(architecture.id)}
                aria-pressed={selected.has(architecture.id)}
              >
                <span style={{ background: architectureColors[architecture.id] }} />{architecture.shortName}
              </button>
            ))}
          </div>
        </div>
        <div className="knee-table-wrap">
          <table className="knee-comparison-table">
            <thead><tr><th>Product</th><th>Mass</th><th>Torque / force</th><th>Speed</th><th>Efficiency</th><th>Service life</th><th>Price</th><th>Conditions</th></tr></thead>
            <tbody>
              {visibleProducts.map((product) => (
                <tr key={product.id}>
                  <td><strong>{product.name}</strong><span>{product.company}</span><small>{product.suitability}</small><SourceLinks ids={product.sourceIds} /></td>
                  <td>{product.metrics.mass || <MissingMetric />}</td>
                  <td>{product.metrics.continuousTorque && <span className="knee-metric-line">{product.metrics.continuousTorque}</span>}{product.metrics.peakTorque && <span className="knee-metric-line">{product.metrics.peakTorque}</span>}{product.metrics.force && <span className="knee-metric-line">{product.metrics.force}</span>}{!product.metrics.continuousTorque && !product.metrics.peakTorque && !product.metrics.force && <MissingMetric />}</td>
                  <td>{product.metrics.speed || <MissingMetric />}</td>
                  <td>{product.metrics.efficiency || <MissingMetric />}</td>
                  <td>{product.metrics.lifetime || <MissingMetric />}</td>
                  <td>{product.metrics.price || <MissingMetric />}</td>
                  <td><small>{product.metricConditions}</small></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="knee-table-note">Compare ratings with matching definitions and test conditions. Prices reflect public listings at the verification date.</p>
      </div>

      <div className="knee-panel knee-panel--full">
        <div className="knee-panel__eyebrow">Relationships</div>
        <h2>How architectures, parts, and organizations relate</h2>
        <div className="knee-relationship-list">
          {kneeRelationships.map((relationship) => (
            <article key={relationship.id}>
              <code>{relationship.fromId}</code>
              <span>{relationshipLabels[relationship.type]}</span>
              <code>{relationship.toId}</code>
              <EvidenceBadge status={relationship.status} />
              <p>{relationship.conditions}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function MaterialsSection() {
  return (
    <section className="knee-section-grid">
      <div className="knee-panel knee-panel--full">
        <div className="knee-panel__eyebrow">Materials and processes</div>
        <h2>Material and manufacturing dependencies</h2>
        <p className="knee-panel__intro">Material descriptions apply to component classes. Exact commercial formulations may be proprietary.</p>
        <div className="knee-material-grid">
          {materialDependencies.map((material) => (
            <article key={material.id}>
              <div className="knee-material-card__top"><span>{material.architectureIds.length}architectures</span><SourceLinks ids={material.sourceIds} /></div>
              <h3>{material.name}</h3>
              <p>{material.role}</p>
              <h4>Critical processes</h4>
              <ul>{material.processes.map((process) => <li key={process}>{process}</li>)}</ul>
              <div className="knee-material-risk"><strong>Design risks</strong>{material.risk}</div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function EcosystemSection() {
  return (
    <section className="knee-section-grid">
      <div className="knee-panel knee-panel--full">
        <div className="knee-panel__eyebrow">Commercial references</div>
        <h2>Component manufacturers</h2>
        <div className="knee-company-grid">
          {Array.from(new Set(commercialSolutions.map((item) => item.company))).map((company) => {
            const products = commercialSolutions.filter((item) => item.company === company);
            return (
              <article key={company}>
                <span className="knee-company-card__status">Component type documented</span>
                <h3>{company}</h3>
                <p>{products.map((item) => item.name).join(' · ')}</p>
                <small>The cited sources leave supply to specific humanoid manufacturers unverified.</small>
                <SourceLinks ids={[...new Set(products.flatMap((item) => item.sourceIds))]} />
              </article>
            );
          })}
        </div>
      </div>

      <div className="knee-panel knee-panel--full">
        <div className="knee-panel__eyebrow">5 research examples</div>
        <h2>What research teams tested</h2>
        <div className="knee-research-list">
          {researchDevelopments.map((item) => (
            <article key={item.id}>
              <div className="knee-research-list__marker" style={{ background: architectureColors[item.architectureId] }} />
              <div>
                <span>{kneeArchitectures.find((architecture) => architecture.id === item.architectureId)?.shortName} · {item.organization}</span>
                <h3>{item.name}</h3>
                <p>{item.relevance}</p>
                <div className="knee-transfer-limit"><strong>Limits of applicability</strong>{item.transferLimit}</div>
                <SourceLinks ids={item.sourceIds} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function SourcesSection() {
  return (
    <section className="knee-section-grid">
      <div className="knee-panel knee-panel--full">
        <div className="knee-panel__heading-row">
          <div><div className="knee-panel__eyebrow">Primary references</div><h2>Sources and evidence status</h2></div>
          <div className="knee-legend"><EvidenceBadge status="confirmed" /><EvidenceBadge status="manufacturer-claim" /><EvidenceBadge status="research-result" /><EvidenceBadge status="hypothesis" /></div>
        </div>
        <p className="knee-panel__intro">Sources include manufacturer documentation, research papers, and official repositories. Each entry gives its verification date and publication date when known.</p>
        <p><a className="knee-source-list__link" href="/licenses">Third-party licenses</a></p>
        <div className="knee-source-list">
          {kneeSources.map((source, index) => (
            <article key={source.id}>
              <span className="knee-source-list__index">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <span className="knee-source-list__meta">{source.kind === 'manufacturer' ? 'Manufacturer' : source.kind === 'paper' ? 'Publication' : 'Repository'} · verified {source.lastVerified}{source.publishedAt ? ` · published ${source.publishedAt}` : ''}</span>
                <h3>{source.title}</h3>
                <p>{source.publisher}{source.note ? ` — ${source.note}` : ''}</p>
              </div>
              <a className="knee-source-list__link" href={source.url} target="_blank" rel="noreferrer">View source</a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function KneeDriveResearch() {
  const { hash, search } = useLocation();
  const navigate = useNavigate();
  const [calculator, setCalculator] = useState(initialCalculator);
  const activeSection = sections.find((section) => section.id === hash.slice(1))?.id ?? 'overview';

  const standalone = activeSection === 'validation' || activeSection === 'cad' || activeSection === 'actuator' || activeSection === 'calculator';
  const selectSection = (section: SectionId) => {
    if (section !== activeSection) navigate({ search, hash: section });
  };

  return (
    <div className="knee-research" key={standalone ? activeSection : 'research'}>
      {!standalone && <div className="knee-hero">
        <div className="knee-hero__copy">
          <span className="knee-hero__kicker">Research route 01 / hardware</span>
          <h1>Knee joint drive</h1>
          <p>Explore how humanoid knee drives work and compare architectures, materials, manufacturers, and evidence.</p>
          <div className="knee-hero__warning">
            The diagrams show representative engineering concepts.
            Internal construction varies by robot.
          </div>
        </div>
        <div className="knee-hero__stats" aria-label="Research coverage">
          <div><strong>{kneeArchitectures.length}</strong><span>architectures</span></div>
          <div><strong>{commercialSolutions.length}</strong><span>commercial references</span></div>
          <div><strong>{researchDevelopments.length}</strong><span>research examples</span></div>
          <div><strong>{kneeSources.length}</strong><span>primary sources</span></div>
        </div>
      </div>}

      <nav className="knee-section-nav" aria-label="Research sections">
        {sections.map((section) => (
          <button key={section.id} type="button" aria-current={activeSection === section.id ? 'location' : undefined} className={activeSection === section.id ? 'is-active' : ''} onClick={() => selectSection(section.id)}>
            {section.label}
          </button>
        ))}
      </nav>

      <div className="knee-content" aria-live={activeSection === 'calculator' || activeSection === 'validation' ? 'off' : 'polite'}>
        {activeSection === 'validation' && <Suspense fallback={<div role="status">Loading robot test…</div>}>
          <KneeValidation state={calculator} />
        </Suspense>}
        {activeSection === 'calculator' && <Suspense fallback={<div role="status">Loading calculator…</div>}>
          <KneeCalculator state={calculator} update={setCalculator} />
        </Suspense>}
        {activeSection === 'actuator' && <Suspense fallback={loadingAssembly}><WolfViewer /></Suspense>}
        {activeSection === 'cad' && <Suspense fallback={loadingAssembly}><KneeCadViewer /></Suspense>}
        {activeSection === 'overview' && <OverviewSection />}
        {activeSection === 'problems' && <ProblemsSection />}
        {activeSection === 'architectures' && <ArchitecturesSection calculator={calculator} />}
        {activeSection === 'materials' && <MaterialsSection />}
        {activeSection === 'ecosystem' && <EcosystemSection />}
        {activeSection === 'sources' && <SourcesSection />}
      </div>
    </div>
  );
}
