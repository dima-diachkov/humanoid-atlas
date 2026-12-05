import { Helmet } from 'react-helmet-async';

const runtimeLicenses = [
  ['@clerk/clerk-react', 'MIT'],
  ['@react-three/drei', 'MIT'],
  ['@react-three/fiber', 'MIT'],
  ['@rerun-io/web-viewer-react', 'MIT'],
  ['@stripe/react-stripe-js', 'MIT'],
  ['@stripe/stripe-js', 'MIT'],
  ['@upstash/redis', 'MIT'],
  ['@vercel/analytics', 'MIT'],
  ['@xyflow/react', 'MIT'],
  ['apache-arrow', 'Apache-2.0'],
  ['gsap', 'GSAP Standard “no charge” license'],
  ['parquet-wasm', 'MIT OR Apache-2.0'],
  ['react / react-dom', 'MIT'],
  ['react-helmet-async', 'Apache-2.0'],
  ['react-router-dom', 'MIT'],
  ['recharts', 'MIT'],
  ['three', 'MIT'],
];

export default function LicensesPage({ onBack }: { onBack: () => void }) {
  return (
    <div className="app" style={{ minHeight: '100vh', height: 'auto', overflow: 'visible' }}>
      <Helmet>
        <title>Third-party licenses | Humanoid Atlas</title>
        <meta name="description" content="Open-source and third-party license notices for Humanoid Atlas." />
      </Helmet>
      <main className="main" style={{ width: 'min(860px, 100%)', margin: '0 auto', padding: '4rem 1.5rem 6rem' }}>
        <button className="back-btn" type="button" onClick={onBack} style={{ marginBottom: '2rem' }}>Back</button>
        <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-dim)', fontSize: '0.75rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Legal / dependencies</p>
        <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: 'clamp(2rem, 6vw, 4rem)', margin: '0.5rem 0 1rem' }}>Third-party licenses</h1>
        <p style={{ color: 'var(--text-dim)', lineHeight: 1.7, maxWidth: 720 }}>
          Humanoid Atlas source code remains under its existing MIT License. Dependencies and media retain their own licenses;
          nothing on this page relicenses third-party work.
        </p>

        <section style={{ marginTop: '3rem' }}>
          <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.1rem', marginBottom: '1rem' }}>Runtime packages</h2>
          <div style={{ borderTop: '1px solid var(--border)' }}>
            {runtimeLicenses.map(([name, license]) => (
              <div key={name} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(160px, 0.6fr)', gap: '1rem', padding: '0.9rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.86rem' }}>
                <code>{name}</code><span style={{ color: 'var(--text-dim)' }}>{license}</span>
              </div>
            ))}
          </div>
        </section>

        <section style={{ marginTop: '3rem', color: 'var(--text-dim)', lineHeight: 1.7 }}>
          <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.1rem', color: 'var(--text)', marginBottom: '0.8rem' }}>Models and media</h2>
          <p>
            The knee-drive MVP adds no external image, video or 3D asset. Its mechanism view is original CSS/HTML geometry.
            Existing files under <code>public/models</code>, <code>public/shop</code> and <code>public/videos</code> predate this work;
            their complete provenance is not documented in the repository and must be cleared before reuse outside the original project.
          </p>
        </section>

        <section style={{ marginTop: '3rem', padding: '1.2rem', border: '1px solid var(--border)', background: '#fff' }}>
          <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', marginBottom: '0.6rem' }}>Authoritative texts</h2>
          <p style={{ color: 'var(--text-dim)', lineHeight: 1.6, margin: 0 }}>
            Refer to each installed package’s <code>LICENSE</code> file and <code>package.json</code>. For GSAP, see the
            current <a href="https://gsap.com/standard-license/" target="_blank" rel="noreferrer">GSAP Standard License</a>.
          </p>
        </section>
      </main>
    </div>
  );
}
