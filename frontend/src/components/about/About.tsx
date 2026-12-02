import { useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CaseFileField, CHOSEN_FIELD, type FieldColor } from '../art/CaseFileField';
import { ScrollSeal } from './ScrollSeal';

/* About SecureFlow, built from the secureflow-brand skill: paper, white
   files, one teal stamp. The hero carries the generative daylight field
   with live controls; the scroll section carries the seal. The rest of
   the page is calm on purpose. */

const COLORS: { value: FieldColor; label: string }[] = [
  { value: 'daylight', label: 'Daylight' },
  { value: 'teal', label: 'Teal stamp' },
  { value: 'ink', label: 'Ink' },
];

export function About() {
  const [seed, setSeed] = useState(CHOSEN_FIELD.seed);
  const [speed, setSpeed] = useState(CHOSEN_FIELD.speed);
  const [lines, setLines] = useState(CHOSEN_FIELD.lines);
  const [color, setColor] = useState<FieldColor>(CHOSEN_FIELD.color);

  return <div className="about-page">
    <header className="about-hero">
      <CaseFileField seed={seed} speed={speed} lines={lines} color={color} label="Daylight through blinds, live" />
      <div className="about-hero-copy">
        <p className="meta">The audit office in daylight</p>
        <h1>About SecureFlow</h1>
        <p className="muted">SecureFlow checks your cloud accounts, writes down what the scans
          find, and helps you close the worst of it first. It is built for the
          person who opens the console each morning and works through the pile,
          one finding at a time, until each one has a call recorded against it.</p>
        <Link className="button primary" to="/login">Sign in</Link>
        <span className="about-scroll-hint"><ArrowDown size={14} aria-hidden="true" />Scroll to see how a finding moves</span>
      </div>
    </header>
    <section className="about-field" aria-labelledby="field-heading">
      <div>
        <p className="eyebrow">The daylight field</p>
        <h2 id="field-heading">The light on this page</h2>
        <p className="muted">The daylight behind the headline is drawn by a small seeded
          program, the same one on the sign-in page. Change the settings and
          the light changes with them. Seed {CHOSEN_FIELD.seed} is the one we
          ship.</p>
      </div>
      <div className="about-controls">
        <div className="field">
          <label htmlFor="field-seed">Seed</label>
          <input id="field-seed" type="number" value={seed} onChange={event => setSeed(Number(event.target.value) || 0)} />
        </div>
        <div className="field">
          <label htmlFor="field-speed">Speed: {speed.toFixed(1)}</label>
          <input id="field-speed" type="range" min="0" max="1" step="0.1" value={speed} onChange={event => setSpeed(Number(event.target.value))} />
        </div>
        <div className="field">
          <label htmlFor="field-lines">Lines: {lines}</label>
          <input id="field-lines" type="range" min="20" max="220" step="10" value={lines} onChange={event => setLines(Number(event.target.value))} />
        </div>
        <div className="field">
          <label htmlFor="field-color">Color</label>
          <select id="field-color" value={color} onChange={event => setColor(event.target.value as FieldColor)}>
            {COLORS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>
        <button type="button" className="button" onClick={() => { setSeed(CHOSEN_FIELD.seed); setSpeed(CHOSEN_FIELD.speed); setLines(CHOSEN_FIELD.lines); setColor(CHOSEN_FIELD.color); }}>Back to the shipped light</button>
      </div>
    </section>
    <ScrollSeal />
    <section className="about-calm" aria-labelledby="checks-heading">
      <p className="eyebrow">Coverage</p>
      <h2 id="checks-heading">What it checks</h2>
      <p className="muted">7 scanners check your accounts against CIS, NIST, PCI DSS, HIPAA and
        GDPR. Findings carry a severity and a score, so the serious ones are
        easy to spot and the fixed ones are stamped closed.</p>
      <ul className="about-list">
        <li><strong>CIS</strong><span>Cloud setup rules</span></li>
        <li><strong>NIST</strong><span>Security controls</span></li>
        <li><strong>PCI DSS</strong><span>Card data rules</span></li>
        <li><strong>HIPAA</strong><span>Health data rules</span></li>
        <li><strong>GDPR</strong><span>Personal data rules</span></li>
      </ul>
    </section>
    <footer className="login-footer">
      <Link className="text-link" to="/login">Sign in</Link>
      <Link className="text-link" to="/privacy">Data and privacy</Link>
      <Link className="text-link" to="/usage">Usage scope</Link>
    </footer>
  </div>;
}
