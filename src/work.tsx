/**
 * Case study pages (/work/<slug>). Rendered to plain HTML at build time, so they load fast and
 * crawlers get everything without JavaScript. To add one: add an entry here, set `slug` on the
 * project in data.ts, and copy work/erp-suite/index.html to work/<slug>/index.html.
 *
 * Only state what is true of the project. Results, timelines and tech go in once confirmed.
 */
import { renderToStaticMarkup } from 'react-dom/server';
import { ProjectArt } from './components/ProjectArt';
import { profile, projects } from './data';
import { START, UNITS, describe, inUnit } from './stock';

type Item = string | [lead: string, text: string];
type Block = string | { h3: string } | { ol: Item[] } | { ul: Item[] } | { demo: true };

export type CaseStudy = {
  slug: string;
  title: string; // <title>
  description: string; // 25-160 chars
  heading: string;
  intro: string;
  facts: [string, string][];
  sections: { heading: string; body: Block[] }[];
  cta: { heading: string; text: string; subject: string };
  related: string[]; // project titles
  keywords: string[];
  published: string;
  updated: string;
};

export const caseStudies: CaseStudy[] = [
  {
    slug: 'erp-suite',
    title: 'React ERP Developer: Codenzic ERP Case Study | Nived Ram',
    description:
      'How I built the React front end of Codenzic ERP: sales, purchasing, multi-unit stock, VAT invoices and end-of-day closing for a multi-branch retailer.',
    heading: 'Codenzic ERP: one system for a multi-branch retail business',
    intro:
      'As lead front-end developer, I built the React front end of an ERP that takes a building materials retailer in Oman from the purchase order arriving to the cash being counted at closing.',
    facts: [
      ['Client', 'A building materials retailer in Oman, through Codenzic Innovations'],
      ['My role', 'Lead front-end developer, working with three others'],
      ['Timeline', '1 April 2026 to the V1 production release on 7 September 2026'],
      ['Stack', 'React 19, TypeScript, Vite and Tailwind CSS v4, on Spring Boot 3, PostgreSQL and JWT auth'],
      ['Scale', '40+ screens, 20+ API services, 38 database entities, 3 user roles'],
    ],
    sections: [
      {
        heading: 'The problem',
        body: [
          'The client sells building materials across more than one branch, to both walk-in retail customers and wholesale buyers. Before this system, they ran everything on paper and spreadsheets. That caused four problems:',
          {
            ol: [
              ['Stock was wrong.', 'A product bought by the roll and sold by the metre, or bought by the box and sold by the piece, never matched the shelf count.'],
              ['Profit was a guess.', 'The same product arrives at different purchase prices in different batches, so nobody knew the real margin on a given sale.'],
              ['Closing the day took hours.', 'Cash, card, cheque and online payments from each counter had to be added up by hand and checked.'],
              ['Credit was untracked.', 'Customer balances, vendor balances and old unpaid invoices lived in people’s heads.'],
            ],
          },
          'They needed one system that handles the whole chain, and that a counter staff member can learn in a day.',
        ],
      },
      {
        heading: 'What I was responsible for',
        body: [
          'I built the front end of Codenzic ERP and worked with the backend developers on the API contract. In practice that was:',
          {
            ul: [
              'The sales flow: quotation, draft, invoice and sales return',
              'The purchase flow: purchase entry, vendor payments and purchase return',
              'Product, brand, category and unit management, plus stock views and dead-stock handling',
              'Customer and vendor profiles with full history, credit limits and write-offs',
              'Accounting, banking, POS settlement and end-of-day screens',
              'Role-based screens for Admin, Manager and Staff',
              'PDF and Excel report exports and printable invoices',
            ],
          },
        ],
      },
      {
        heading: 'Three decisions that shaped the system',
        body: [
          { h3: 'Every product has one base unit, and every other unit converts to it' },
          'Building materials do not come in one unit. Some arrive by the roll and sell by the metre. Fittings arrive by the box and sell by the piece. The system supports pieces, kilograms, litres, metres, rolls, boxes and packets.',
          'The easy option is to store each product in the unit it was bought in. That works until someone sells half a roll. Instead, every product has one base unit, and each other unit stores a conversion factor to it. All stock is held in the base unit. The unit on screen is only a display choice at the moment of buying or selling.',
          'The cost is more care in the forms: every quantity field has to show the unit and convert correctly in both directions, and rounding has to stay stable, so conversions use four decimal places. The gain is that stock never drifts, whichever unit the staff member picked.',
          { demo: true },
          { h3: 'Profit is tracked by purchase batch, not by a single cost price' },
          'If you bought the same product at two different prices, which price did you sell? A single cost price on the product gives a wrong answer as soon as prices change.',
          'Each sale line records which purchase batch it drew from and how much of that batch it used. That makes batch-wise profit reports possible, and stops a price rise on the next delivery from rewriting the margin on past sales. New sales use the latest purchase price, so selling prices follow the market while historical profit stays true.',
          'This was the decision I pushed hardest for, because it is hard to add later. Once a system has stored “sold 10 units” without saying which batch, that history cannot be rebuilt.',
          { h3: 'The invoice is a legal document, so it prints the same everywhere' },
          'Invoices carry VAT calculations, the customer’s VAT number, discounts, the contact person and several payment modes in one document. They also have to print correctly when a customer buys 100 line items, with the company header and page number on every page and the footer pinned to the bottom.',
          'I tested against a real 100-item invoice and built the print layout so the header and footer repeat on each page. The invoice prints automatically when it is completed, so the counter does not need an extra click. Arabic and English brand headers sit side by side, because the client’s customers read both.',
        ],
      },
      {
        heading: 'What else it does',
        body: [
          {
            ul: [
              ['Credit and write-offs.', 'Customer and purchase credit bills can be written off through an approved action, so old balances are cleared with a record and not by editing numbers.'],
              ['End-of-day closing.', 'A counter session tracks every payment mode. The end-of-day screen saves a snapshot per branch, counter and business date, so a closed day cannot change afterwards. Sessions also close themselves if someone forgets.'],
              ['Warranty claims.', 'Warranty periods are attached to sold products, and claims are handled in the same system.'],
              ['Role-based access.', 'Write-offs and product management are limited to Admin and Manager. Staff see only what they need to sell.'],
              ['Reports.', 'Sales, purchase, batch profit, staff performance, write-offs and accounting, all exportable to PDF or Excel.'],
            ],
          },
        ],
      },
      {
        heading: 'Result',
        body: ['The client runs sales, purchasing, stock and daily closing for all branches in this system. V1 went to production on 7 September 2026.'],
      },
    ],
    cta: {
      heading: 'Need an ERP, billing or inventory front end built?',
      text: 'I build React and TypeScript front ends for business systems, from stock and invoicing to reporting.',
      subject: 'ERP project',
    },
    related: ['Takaful Insurance Workflow', 'Lead Management System', 'Preschool Management CRM'],
    keywords: ['ERP software', 'React', 'TypeScript', 'Multi-unit inventory', 'VAT invoicing', 'Batch profit tracking', 'End-of-day closing'],
    published: '2026-12-19',
    updated: '2026-12-19',
  },
];

const item = (i: Item) =>
  typeof i === 'string' ? (
    <li key={i}>{i}</li>
  ) : (
    <li key={i[0]}>
      <strong>{i[0]}</strong> {i[1]}
    </li>
  );
function Content({ block }: { block: Block }) {
  if (typeof block === 'string') return <p>{block}</p>;
  if ('h3' in block) return <h3>{block.h3}</h3>;
  if ('ol' in block) return <ol>{block.ol.map(item)}</ol>;
  if ('ul' in block) return <ul>{block.ul.map(item)}</ul>;
  return <StockDemo />;
}

/** Page body. Styles live in work.css; the stock demo is made interactive by work-page.ts. */
export function workBody(c: CaseStudy) {
  const project = projects.find((p) => p.slug === c.slug)!;
  const related = c.related.map((t) => projects.find((p) => p.title === t)!);
  const mail = `mailto:${profile.email}?subject=${encodeURIComponent(c.cta.subject)}`;
  return renderToStaticMarkup(
    <div className="work">
      <a className="work__skip" href="#content">Skip to content</a>
      <header className="work__bar">
        <a href="/" className="work__brand">
          <img src="/favicon.svg" alt="" width="28" height="28" /> Nived Ram
        </a>
        <nav aria-label="Main">
          <a href="/#projects">Projects</a>
          <a href="/#connect">Contact</a>
        </nav>
      </header>
      <main id="content">
        <article>
          <div className="work__head">
            <nav className="work__crumbs" aria-label="Breadcrumb">
              <a href="/">Home</a> <span aria-hidden="true">/</span> <a href="/#projects">Projects</a> <span aria-hidden="true">/</span>{' '}
              <span aria-current="page">{project.title}</span>
            </nav>
            <h1>{c.heading}</h1>
            <p className="work__intro">{c.intro}</p>
            <dl className="work__facts">
              {c.facts.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>
                    {project.client?.url && v.includes(project.client.name) ? (
                      <>
                        {v.split(project.client.name)[0]}
                        <a href={project.client.url}>{project.client.name}</a>
                      </>
                    ) : (
                      v
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <figure className="work__art">
            <ProjectArt kind={project.art} hue={project.hue} />
            <figcaption>An illustration with sample figures, not a screenshot of the client’s app.</figcaption>
          </figure>
          {c.sections.map((s) => (
            <section key={s.heading} className="work__section">
              <h2>{s.heading}</h2>
              <div>
                {s.body.map((b, i) => (
                  <Content key={i} block={b} />
                ))}
              </div>
            </section>
          ))}
        </article>
        <aside className="work__cta">
          <h2>{c.cta.heading}</h2>
          <p>{c.cta.text}</p>
          <div>
            <a className="btn btn--primary" href={mail}>Email me</a>
            <a className="btn" href={profile.linkedin}>LinkedIn</a>
          </div>
        </aside>
        <section className="work__related" aria-labelledby="related">
          <h2 id="related">Related projects</h2>
          <ul>
            {related.map((p) => (
              <li key={p.title}>
                <a href="/#projects">{p.title}</a>
                <span>{p.context}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <footer className="work__foot">
        <span>© 2026 Nived Ram. {profile.headline}.</span>
        <span className="work__social">
          <a href={profile.linkedin} rel="me">LinkedIn</a>
          <a href={profile.github} rel="me">GitHub</a>
          <a href={profile.instagram} rel="me">Instagram</a>
        </span>
      </footer>
    </div>,
  );
}

function StockDemo() {
  return (
    <form className="stock" data-stock>
      <p className="stock__title">
        On the shelf <output aria-live="polite" data-total>{describe(START)}</output>
      </p>
      <ul className="stock__units" data-units>
        {UNITS.map((u) => (
          <li key={u.name}>
            <b data-unit={u.name}>{inUnit(START, u.size)}</b> {u.plural}
          </li>
        ))}
      </ul>
      <div className="stock__row">
        <label>
          Quantity <input type="number" name="qty" min="0" step="any" defaultValue="0.5" inputMode="decimal" />
        </label>
        <label>
          Unit{' '}
          <select name="unit" defaultValue="roll">
            {UNITS.map((u) => (
              <option key={u.name} value={u.name}>{u.name}</option>
            ))}
          </select>
        </label>
        <button className="btn btn--primary" type="submit" value="sell">Sell</button>
        <button className="btn" type="submit" value="return">Take a return</button>
      </div>
      <p className="stock__note" role="status" data-note>1 roll = 50 metres. Try selling half a roll.</p>
      <p className="stock__fine">A small demo I wrote for this page, not the client’s code.</p>
    </form>
  );
}
