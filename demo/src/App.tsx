import { CtaBand } from './sections/CtaBand/CtaBand';
import { PricingPlans } from './sections/PricingPlans/PricingPlans';
import { SiteFooter } from './sections/SiteFooter/SiteFooter';

// The demo connects the sign-up to a stand-in, the way a host would connect it to a real provider.
const subscribe = (email: string) =>
  new Promise<void>((resolve, reject) => setTimeout(() => (email.endsWith('.invalid') ? reject(new Error('That address bounced.')) : resolve()), 500));

export function App() {
  return (
    <main>
      <header className="demo-intro">
        <p className="demo-intro__eyebrow">Scrolltide Sections · pattern demo</p>
        <p className="demo-intro__title">Three sections, stacked the way a host page would stack them.</p>
      </header>
      <div data-section="cta">
        <CtaBand
          statement="Interfaces that feel considered, from the first click to the last."
          action={{ label: 'Book a call', href: '#call' }}
          secondary={{ label: 'See the work', href: '#work' }}
        />
      </div>
      <div data-section="pricing">
        <PricingPlans />
      </div>
      <div data-section="footer">
        <SiteFooter onSubscribe={subscribe} />
      </div>
    </main>
  );
}
