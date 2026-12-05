import { useMemo, useState } from 'react';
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
import './KneeDriveResearch.css';

type SectionId = 'overview' | 'problems' | 'architectures' | 'materials' | 'ecosystem' | 'sources';

const sections: { id: SectionId; label: string }[] = [
  { id: 'overview', label: 'Функція і будова' },
  { id: 'problems', label: 'Проблеми' },
  { id: 'architectures', label: 'Порівняння' },
  { id: 'materials', label: 'Матеріали' },
  { id: 'ecosystem', label: 'Компанії й R&D' },
  { id: 'sources', label: 'Джерела' },
];

const statusLabels: Record<EvidenceStatus, string> = {
  confirmed: 'Підтверджений факт',
  'manufacturer-claim': 'Заява виробника',
  'research-result': 'Дослідницький результат',
  hypothesis: 'Гіпотеза',
};

const relationshipLabels = {
  'consists-of': 'складається з',
  'requires-material': 'потребує матеріалу',
  'addresses-problem': 'намагається вирішити',
  produces: 'виробляє',
  researches: 'досліджує',
  'conditional-alternative': 'може замінити за умов',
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
  return <span className="knee-missing" title="Виробник не опублікував зіставне значення">Не опубліковано</span>;
}

function SourceLinks({ ids }: { ids: string[] }) {
  if (ids.length === 0) return <span className="knee-source-empty">Джерело для числового твердження не заявлено</span>;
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

function ArchitectureDiagram({ active }: { active: KneeArchitectureId }) {
  return (
    <div className={`knee-diagram knee-diagram--${active}`} aria-label="Узагальнена схема колінного привода">
      <div className="knee-diagram__leg knee-diagram__leg--upper"><span>стегно</span></div>
      <div className="knee-diagram__joint">
        <span className="knee-diagram__joint-ring" />
        <span className="knee-diagram__joint-label">коліно</span>
      </div>
      <div className="knee-diagram__leg knee-diagram__leg--lower"><span>гомілка</span></div>
      {active === 'linear-linkage' ? (
        <>
          <div className="knee-diagram__linear"><span>motor + screw</span></div>
          <div className="knee-diagram__link knee-diagram__link--a" />
          <div className="knee-diagram__link knee-diagram__link--b" />
        </>
      ) : (
        <div className="knee-diagram__rotary">
          <span>{active === 'qdd' ? 'motor + low i' : 'motor + high i'}</span>
        </div>
      )}
      <span className="knee-diagram__caption">Ілюстративна кінематика, не внутрішня будова конкретного робота</span>
    </div>
  );
}

function OverviewSection() {
  const [diagramArchitecture, setDiagramArchitecture] = useState<KneeArchitectureId>('high-ratio-rotary');

  return (
    <div className="knee-section-grid">
      <section className="knee-panel knee-panel--lead">
        <div className="knee-panel__eyebrow">Функція вузла</div>
        <h2>Створити керований момент між стегном і гомілкою</h2>
        <p>
          Колінний привод згинає й розгинає ногу, утримує позу, поглинає або повертає енергію під час контакту
          та має переживати ударні режими. Архітектуру треба оцінювати як систему: привод, передача, опори,
          сенсори, силова електроніка, тепло й керування.
        </p>
        <div className="knee-function-strip" aria-label="Ключові функціональні вимоги">
          <span>Момент у всьому ROM</span>
          <span>Швидкість кроку</span>
          <span>Контроль імпедансу</span>
          <span>Теплова сталість</span>
          <span>Безпечна відмова</span>
        </div>
      </section>

      <section className="knee-panel knee-panel--diagram">
        <div className="knee-architecture-switch" role="group" aria-label="Архітектура на схемі">
          {kneeArchitectures.map((architecture) => (
            <button
              key={architecture.id}
              type="button"
              className={diagramArchitecture === architecture.id ? 'is-active' : ''}
              onClick={() => setDiagramArchitecture(architecture.id)}
            >
              {architecture.shortName}
            </button>
          ))}
        </div>
        <ArchitectureDiagram active={diagramArchitecture} />
      </section>

      <section className="knee-panel knee-panel--full">
        <div className="knee-panel__heading-row">
          <div>
            <div className="knee-panel__eyebrow">Маршрут дослідження</div>
            <h2>Як зменшити масу привода коліна?</h2>
          </div>
          <EvidenceBadge status="hypothesis" />
        </div>
        <p className="knee-panel__intro">
          Немає універсального відсотка покращення. Правильна ціль — зменшити масу й дистальну інерцію, не
          порушивши RMS-момент, тепловий запас, ресурс і безпечність.
        </p>
        <div className="knee-path-grid">
          {massReductionPaths.map((path) => (
            <article key={path.id} className="knee-path-card">
              <EvidenceBadge status={path.status} />
              <h3>{path.title}</h3>
              <p>{path.mechanism}</p>
              <dl>
                <div><dt>Компроміси</dt><dd>{path.tradeoffs.join(' · ')}</dd></div>
                <div><dt>Залежності</dt><dd>{path.dependencies.join(' · ')}</dd></div>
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
        <div className="knee-panel__eyebrow">Питання до design review</div>
        <h2>Основні обмеження не зводяться до peak torque</h2>
        <p className="knee-panel__intro">Кожна картка — перевірка, яку треба закрити вимірюванням, моделлю або випробуванням.</p>
        <div className="knee-problem-grid">
          {kneeProblems.map((problem, index) => (
            <article key={problem.id} className="knee-problem-card">
              <span className="knee-problem-card__index">0{index + 1}</span>
              <h3>{problem.name}</h3>
              <p>{problem.description}</p>
              <div className="knee-question"><span>Перевірити</span>{problem.designQuestion}</div>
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
        <div className="knee-panel__eyebrow">Якість доказів</div>
        <h2>Що саме підтверджено</h2>
        <div className="knee-claim-list">
          {kneeClaims.map((claim) => (
            <article key={claim.id}>
              <div className="knee-claim-list__top"><EvidenceBadge status={claim.status} /><SourceLinks ids={claim.sourceIds} /></div>
              <p>{claim.statement}</p>
              <dl>
                <div><dt>Застосовність</dt><dd>{claim.applicability}</dd></div>
                <div><dt>Невідоме</dt><dd>{claim.unknowns.join(' · ')}</dd></div>
              </dl>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ArchitecturesSection() {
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
      <div className="knee-panel knee-panel--full">
        <div className="knee-panel__eyebrow">Три кандидати, не drop-in заміни</div>
        <h2>Архітектурне порівняння</h2>
        <div className="knee-architecture-grid">
          {kneeArchitectures.map((architecture) => (
            <article key={architecture.id} className="knee-architecture-card" style={{ '--arch-color': architectureColors[architecture.id] } as React.CSSProperties}>
              <span className="knee-architecture-card__code">{architecture.shortName}</span>
              <h3>{architecture.name}</h3>
              <p>{architecture.principle}</p>
              <div className="knee-architecture-card__columns">
                <div><h4>Переваги</h4><ul>{architecture.advantages.map((item) => <li key={item}>{item}</li>)}</ul></div>
                <div><h4>Обмеження</h4><ul>{architecture.limitations.map((item) => <li key={item}>{item}</li>)}</ul></div>
              </div>
              <details>
                <summary>Що змінюється при переході</summary>
                <ul>{architecture.transitionChanges.map((item) => <li key={item}>{item}</li>)}</ul>
              </details>
              <p className="knee-architecture-card__fit"><strong>Коли розглядати:</strong> {architecture.bestFit}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="knee-panel knee-panel--full">
        <div className="knee-panel__heading-row">
          <div><div className="knee-panel__eyebrow">8 комерційних референсів</div><h2>Каталожні рішення</h2></div>
          <div className="knee-filter-row" aria-label="Фільтр архітектур">
            {kneeArchitectures.map((architecture) => (
              <button
                key={architecture.id}
                type="button"
                className={selected.has(architecture.id) ? 'is-active' : ''}
                onClick={() => toggleArchitecture(architecture.id)}
                aria-pressed={selected.has(architecture.id)}
              >
                <span style={{ background: architectureColors[architecture.id] }} />{architecture.shortName}
              </button>
            ))}
          </div>
        </div>
        <div className="knee-table-wrap">
          <table className="knee-comparison-table">
            <thead><tr><th>Рішення</th><th>Маса</th><th>Момент / сила</th><th>Швидкість</th><th>ККД</th><th>Ресурс</th><th>Ціна</th><th>Умови</th></tr></thead>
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
        <p className="knee-table-note">«Максимум», «піковий», «номінальний» і «тривалий» не об’єднані в одну колонку як еквівалентні. Ціни — лише за наявності публічної ціни на дату перевірки.</p>
      </div>

      <div className="knee-panel knee-panel--full">
        <div className="knee-panel__eyebrow">Граф зв’язків</div>
        <h2>Явні зв’язки моделі даних</h2>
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
        <div className="knee-panel__eyebrow">Від матеріалу до процесу</div>
        <h2>Матеріальні та виробничі залежності</h2>
        <p className="knee-panel__intro">Це функціональні залежності, а не твердження про точний склад конкретного комерційного продукту.</p>
        <div className="knee-material-grid">
          {materialDependencies.map((material) => (
            <article key={material.id}>
              <div className="knee-material-card__top"><span>{material.architectureIds.length}/3 архітектур</span><SourceLinks ids={material.sourceIds} /></div>
              <h3>{material.name}</h3>
              <p>{material.role}</p>
              <h4>Критичні процеси</h4>
              <ul>{material.processes.map((process) => <li key={process}>{process}</li>)}</ul>
              <div className="knee-material-risk"><strong>Що не можна пропустити</strong>{material.risk}</div>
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
        <div className="knee-panel__eyebrow">Комерційна вибірка</div>
        <h2>Хто виробляє цей тип компонента</h2>
        <div className="knee-company-grid">
          {Array.from(new Set(commercialSolutions.map((item) => item.company))).map((company) => {
            const products = commercialSolutions.filter((item) => item.company === company);
            return (
              <article key={company}>
                <span className="knee-company-card__status">Тип компонента підтверджено</span>
                <h3>{company}</h3>
                <p>{products.map((item) => item.name).join(' · ')}</p>
                <small>Постачання конкретному виробнику гуманоїдів у наведених джерелах не підтверджено.</small>
                <SourceLinks ids={[...new Set(products.flatMap((item) => item.sourceIds))]} />
              </article>
            );
          })}
        </div>
      </div>

      <div className="knee-panel knee-panel--full">
        <div className="knee-panel__eyebrow">5 дослідницьких прикладів</div>
        <h2>Що вже перевіряли в лабораторіях</h2>
        <div className="knee-research-list">
          {researchDevelopments.map((item) => (
            <article key={item.id}>
              <div className="knee-research-list__marker" style={{ background: architectureColors[item.architectureId] }} />
              <div>
                <span>{kneeArchitectures.find((architecture) => architecture.id === item.architectureId)?.shortName} · {item.organization}</span>
                <h3>{item.name}</h3>
                <p>{item.relevance}</p>
                <div className="knee-transfer-limit"><strong>Межа перенесення</strong>{item.transferLimit}</div>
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
          <div><div className="knee-panel__eyebrow">Перевірено 05.12.2026</div><h2>Джерела й статуси</h2></div>
          <div className="knee-legend"><EvidenceBadge status="confirmed" /><EvidenceBadge status="manufacturer-claim" /><EvidenceBadge status="research-result" /><EvidenceBadge status="hypothesis" /></div>
        </div>
        <p className="knee-panel__intro">Пріоритет: документація виробників, публікації й офіційні репозиторії. Дата перевірки — це не дата публікації.</p>
        <p><a className="knee-source-list__link" href="/licenses">Ліцензії сторонніх компонентів</a></p>
        <div className="knee-source-list">
          {kneeSources.map((source, index) => (
            <article key={source.id}>
              <span className="knee-source-list__index">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <span className="knee-source-list__meta">{source.kind === 'manufacturer' ? 'Виробник' : source.kind === 'paper' ? 'Публікація' : 'Репозиторій'} · перевірено {source.lastVerified}{source.publishedAt ? ` · опубліковано ${source.publishedAt}` : ''}</span>
                <h3>{source.title}</h3>
                <p>{source.publisher}{source.note ? ` — ${source.note}` : ''}</p>
              </div>
              <a className="knee-source-list__link" href={source.url} target="_blank" rel="noreferrer">Відкрити джерело</a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function KneeDriveResearch() {
  const [activeSection, setActiveSection] = useState<SectionId>(() => {
    const hash = window.location.hash.replace('#', '') as SectionId;
    return sections.some((section) => section.id === hash) ? hash : 'overview';
  });

  const selectSection = (section: SectionId) => {
    setActiveSection(section);
    window.history.replaceState({}, '', `${window.location.pathname}#${section}`);
  };

  return (
    <div className="knee-research">
      <div className="knee-hero">
        <div className="knee-hero__copy">
          <span className="knee-hero__kicker">Research route 01 / hardware</span>
          <h1>Привод колінного суглоба</h1>
          <p>Від функції й механіки до альтернатив, матеріалів, компаній та доказів.</p>
          <div className="knee-hero__warning">
            Узагальнена інженерна модель. Схеми не показують точну внутрішню будову Tesla Optimus, Figure,
            Unitree чи іншого конкретного робота.
          </div>
        </div>
        <div className="knee-hero__stats" aria-label="Обсяг дослідження">
          <div><strong>3</strong><span>архітектури</span></div>
          <div><strong>{commercialSolutions.length}</strong><span>комерційних референсів</span></div>
          <div><strong>{researchDevelopments.length}</strong><span>R&amp;D прикладів</span></div>
          <div><strong>{kneeSources.length}</strong><span>першоджерел</span></div>
        </div>
      </div>

      <nav className="knee-section-nav" aria-label="Розділи дослідження">
        {sections.map((section) => (
          <button key={section.id} type="button" className={activeSection === section.id ? 'is-active' : ''} onClick={() => selectSection(section.id)}>
            {section.label}
          </button>
        ))}
      </nav>

      <div className="knee-content" aria-live="polite">
        {activeSection === 'overview' && <OverviewSection />}
        {activeSection === 'problems' && <ProblemsSection />}
        {activeSection === 'architectures' && <ArchitecturesSection />}
        {activeSection === 'materials' && <MaterialsSection />}
        {activeSection === 'ecosystem' && <EcosystemSection />}
        {activeSection === 'sources' && <SourcesSection />}
      </div>
    </div>
  );
}
