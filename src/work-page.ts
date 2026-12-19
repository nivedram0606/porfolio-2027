import { inject } from '@vercel/analytics';
import '@fontsource-variable/mona-sans';
import '@fontsource-variable/geist-mono';
import './styles.css';
import './work.css';
import { START, UNITS, count, describe, inUnit, round4 } from './stock';

inject();

const form = document.querySelector<HTMLFormElement>('[data-stock]');
if (form) {
  let stock = START;
  const $ = (s: string) => form.querySelector<HTMLElement>(s)!;
  form.noValidate = true; // messages are shown in the note instead
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const unit = UNITS.find((u) => u.name === data.get('unit'))!;
    const qty = Number(data.get('qty'));
    const selling = (e.submitter as HTMLButtonElement | null)?.value !== 'return';
    const note = $('[data-note]');
    if (!(qty > 0) || round4(qty) !== qty) {
      note.textContent = 'Enter a quantity above 0, with up to 4 decimals.';
      return;
    }
    const label = count(qty, unit);
    const change = round4(qty * unit.size);
    if (selling && change > stock) {
      note.textContent = `Can’t sell ${label}: only ${describe(stock)}.`;
      return;
    }
    if (!selling && stock + change > START) {
      note.textContent = `Can’t return ${label}: that is more than was sold.`;
      return;
    }
    stock = round4(stock + (selling ? -change : change));
    $('[data-total]').textContent = describe(stock);
    for (const u of UNITS) $(`[data-unit="${u.name}"]`).textContent = inUnit(stock, u.size);
    note.textContent = `${selling ? 'Sold' : 'Returned'} ${label}${unit.size > 1 ? ` (${count(change, UNITS[1])})` : ''}.`;
  });
}
