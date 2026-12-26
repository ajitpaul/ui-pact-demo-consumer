import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Select, RegressedSelect, Toggle } from '@ui-pact/example-design-system';
import '@ui-pact/example-design-system/styles.css';
import './styles.css';
import provider from '../provider.json';
import contract from '../contracts/checkout.v2.json';
import contractUrl from '../contracts/checkout.v2.json?url';

type Mode = 'baseline' | 'candidate';
const scenario = contract.scenarios[0];
const plans = scenario.inputs.options;
const initialPlan = scenario.inputs.value;
const prices: Record<string, number> = { Basic: 12, Premium: 24 };

function Checkout({ mode }: { mode: Mode }) {
  const [plan, setPlan] = useState(initialPlan);
  const [requests, setRequests] = useState<string[]>([]);
  const [notifications, setNotifications] = useState(false);
  const PlanSelect = mode === 'baseline' ? Select : RegressedSelect;
  const duplicate = requests.length > 1;
  return <div className="workspace">
    <section className="panel" aria-labelledby="checkout-title">
      <h2 id="checkout-title">Subscription checkout</h2>
      <p className="muted">Choose a monthly plan. Changes trigger a quote refresh.</p>
      <div className="field">
        <PlanSelect label="Subscription plan" value={plan} options={plans} onChange={next => {
          setPlan(next);
          setRequests(previous => [...previous, next]);
        }} />
      </div>
      <div className="preference">
        <div><strong>Preferences</strong><small>Optional email notifications</small></div>
        <Toggle label="Billing reminders" checked={notifications} onChange={setNotifications} />
      </div>
      <div className="summary">
        <div><span className="muted">Selected plan</span><strong data-testid="selected-plan">{plan}</strong></div>
        <div><span className="muted">Monthly total</span><strong>€{prices[plan]} <small>/ month</small></strong></div>
      </div>
    </section>
    <section className="panel" aria-labelledby="requests-title">
      <h2 id="requests-title">Quote requests <span className="count" data-testid="request-count">{requests.length}</span></h2>
      <p className="muted">One local entry per actual Select callback. No requests are sent over the network.</p>
      <p role="status" className={'status ' + (duplicate ? 'warning' : 'neutral')}>{duplicate ? 'Multiple callbacks observed. For this single-confirmation exercise, expect only one.' : requests.length ? 'One callback observed.' : 'Waiting for a selection.'}</p>
      <ol className="requests">
        {requests.map((value, i) => <li key={i}><code>POST /quote</code><span>{value}</span></li>)}
      </ol>
      <details><summary>Raw callback log</summary><pre data-testid="events">{JSON.stringify(requests)}</pre></details>
    </section>
  </div>;
}

function App() {
  const [mode, setMode] = useState<Mode>('baseline');
  const [session, setSession] = useState(0);
  function reset(next: Mode = mode) { setMode(next); setSession(n => n + 1); }
  return <main>
    <header>
      <a className="brand" href={provider.repository}>UI Pact</a>
      <h1>Same API. Different behavior.</h1>
      <p className="intro">A checkout relies on a shared Select committing only when the customer confirms a choice. A provider change can break that guarantee without changing its TypeScript API.</p>
    </header>
    <section className="toolbar" aria-label="Demo controls">
      <label htmlFor="mode">Provider implementation</label>
      <select id="mode" value={mode} onChange={event => reset(event.target.value as Mode)}>
        <option value="baseline">Compatible baseline</option>
        <option value="candidate">Regressed candidate</option>
      </select>
      <button className="reset" type="button" onClick={() => reset()}>Reset demo</button>
    </section>
    <div className="instruction">
      <strong>Try the consumer contract</strong>
      <p>Open the plan selector, press <kbd>↓</kbd> ArrowDown, then <kbd>Enter</kbd>. Check the requests after each action. Switch implementations and repeat.</p>
    </div>
    <Checkout key={session} mode={mode} />
    <section className="contract">
      <h2>Consumer contract</h2>
      <div className="expectations">
        <div><strong>Navigate</strong><p>Expected callback log: <code>[]</code></p></div>
        <div><strong>Confirm</strong><p>Expected callback log: <code>["Premium"]</code></p></div>
      </div>
      <p className="muted">Both modes import real components from the same pinned example design system. This page observes callbacks; UI Pact's separate provider verification engine checks the contract in CI.</p>
      <div className="links"><a href={contractUrl} download="checkout.v2.json">Contract JSON</a><a href={provider.repository}>Verification engine</a><a href={provider.repository + '/tree/' + provider.commit + '/examples/design-system'}>Component source ({provider.commit.slice(0, 7)})</a></div>
    </section>
  </main>;
}
createRoot(document.getElementById('root')!).render(<App />);
