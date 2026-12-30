// Practice quote helper. Simple rules, made-up prices, nothing leaves the page.
const PRICES = {bedroom: 800, lounge: 1100, kitchen: 850, bathroom: 550, hallway: 600, office: 750, ceiling: 300, door: 130};
const ALSO = {'living room': 'lounge', hall: 'hallway', study: 'office'};
const NUMBERS = 'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
const NUM = '\\d{1,2}|' + NUMBERS.slice().reverse().join('|');
const toNumber = w => /^\d/.test(w) ? +w : NUMBERS.indexOf(w.toLowerCase()) + 1;
const money = n => '$' + n.toLocaleString('en-NZ', {minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2});
const capital = t => t.charAt(0).toUpperCase() + t.slice(1);

function readJob(text) {
 const q = {to: '', address: '', start: '', coats: 2, lines: [], said: null, notes: [], check: []};
 let rest = ' ' + text.replace(/\s+/g, ' ').trim() + ' ';
 // Pull a detail out of the text, leaving a gap so it can't be read twice.
 const take = (re, use) => { rest = rest.replace(re, (...m) => { use(...m); return ' | '; }); };

 take(/\bat (\d+[a-z]?(?:\/\d+)? (?:[\p{L}'’]+ ){1,4}?(?:road|rd|street|st|avenue|ave|drive|dr|lane|ln|place|pl|crescent|cres|terrace|tce|way|close|court|parade|quay|highway)\b\.?)/iu, (_, a) => q.address = a.replace(/\.$/, ''));
 const prices = [];
 take(/(?:\b(?:for|total|price|all up|comes to)\s+)?(?:\$\s?(\d[\d,]*(?:\.\d{1,2})?)(\s?k\b)?|\b(\d[\d,]*(?:\.\d{1,2})?)( dollars|k)\b)/gi, (_, a, k, b, unit) => prices.push(parseFloat((a || b).replace(/,/g, '')) * (k || /k/i.test(unit) ? 1000 : 1)));
 if (prices.length) q.said = prices[prices.length - 1];
 if (prices.length > 1) q.check.push(`You said more than one price. I used the last one, ${money(q.said)}.`);
 take(/\b(?:can |to )?start(?:ing|s)?(?: on| from)? ([^.,;|]+)/i, (_, a) => q.start = a.trim());
 take(new RegExp(`\\b(${NUM}) coats?\\b(?: of paint)?`, 'i'), (_, n) => q.coats = Math.max(1, toNumber(n)));
 take(/\b(?:[Ff]or|[Qq]uote) ((?:(?:Mr|Mrs|Ms|Miss|Dr)\.? )?(?!(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day|January|February|March|April|May |June|July|August|September|October|November|December|Easter|Christmas)\p{Lu}[\p{L}'’-]*(?: (?:and )?\p{Lu}[\p{L}'’-]*)*)/u, (_, a) => q.to = a);
 if (!q.to) take(/\b((?:Mr|Mrs|Ms|Miss|Dr)\.? \p{Lu}[\p{L}'’-]*)/u, (_, a) => q.to = a);
 if (!q.to) take(/^ (?:a |new )?quote for (?!painting\b)([\p{L}'’-]+(?: [\p{L}'’-]+)?)(?= +\|)/iu, (_, a) => q.to = a.replace(/(^| )\p{L}/gu, c => c.toUpperCase()));

 const names = [...Object.keys(PRICES), ...Object.keys(ALSO)].sort((a, b) => b.length - a.length);
 take(new RegExp(`\\b(?:(${NUM}|an?|the|all the|all) )?(${names.join('|')})(s?)\\b`, 'gi'), (_, n, room, s) => {
  room = ALSO[room.toLowerCase()] || room.toLowerCase();
  const known = n && !/^(the|all|all the)$/i.test(n);
  const count = !known ? 1 : /^an?$/i.test(n) ? 1 : toNumber(n);
  if (!known && s) q.check.push(`You said "${room}s" but not how many. I put 1.`);
  const same = q.lines.find(l => l.room === room);
  same ? same.count += count : q.lines.push({room, count});
 });
 const byCoats = {1: .75, 2: 1}[q.coats] || 1 + (q.coats - 2) * .25;
 q.lines = q.lines.filter(l => l.count > 0).map(l => ({
  text: `${l.count} ${l.room}${l.count > 1 ? 's' : ''}, ${q.coats} coat${q.coats > 1 ? 's' : ''}`,
  amount: Math.round(PRICES[l.room] * l.count * byCoats)}));
 q.list = q.lines.reduce((t, l) => t + l.amount, 0);

 // Anything it didn't understand goes in the notes instead of being dropped.
 const filler = /^(?:(?:just|actually|a|an|the|quote|for|new|job|and|with|of|in|to|at|on|paint|painting|please|it|is|all|up|about|around|total|price|including|plus|gst|can|do|they|want|wants|needs?|house|home|room|rooms)\b[\s:]*)*$/i;
 q.notes = rest.split(/[|;,]|\.(?!\d)/).map(t => t.replace(/^\s*(?:and|with|for|to|,)\s+/i, '').trim()).filter(t => /\p{L}/u.test(t) && !filler.test(t)).map(capital);

 if (!q.to) q.check.push("There's no customer name.");
 if (!q.address) q.check.push("There's no address.");
 if (!q.start) q.check.push("There's no start date.");
 if (!q.lines.length) q.check.push("I couldn't tell what needs painting.");
 if (q.said === null && q.list) q.check.push(`You didn't say a price, so I worked it out from the price list: ${money(q.list)}.`);
 if (q.said !== null && q.list && Math.abs(q.said - q.list) >= 1) q.check.push(`You said ${money(q.said)}. The price list comes to ${money(q.list)}.`);
 if (q.notes.length) q.check.push("I put anything I wasn't sure about in the notes.");
 return q;
}

if (typeof document !== 'undefined') {
 const $ = id => document.getElementById(id);
 const put = (el, text, blank) => { el.textContent = text; el.classList.toggle('gap', !text); el.dataset.blank = blank; };
 const day = d => d.toLocaleDateString('en-NZ', {day: 'numeric', month: 'long', year: 'numeric'});
 let quote;

 const total = () => {
  const n = quote.said !== null ? quote.said : [...document.querySelectorAll('#lines input')].reduce((t, i) => t + (+i.value || 0), 0);
  $('total').value = n; $('gst').textContent = money(Math.round(n * 3 / 23 * 100) / 100);
 };
 const fill = () => {
  quote = readJob($('job').value);
  put($('to'), quote.to, 'Customer name'); put($('address'), quote.address, 'Address');
  put($('start'), quote.start && capital(quote.start), 'Start date'); put($('notes'), quote.notes.join('. '), 'None');
  const now = new Date(), end = new Date(now); end.setDate(end.getDate() + 30);
  $('date').textContent = day(now); $('until').textContent = day(end);
  $('lines').replaceChildren(...quote.lines.map((l, i) => {
   const row = document.createElement('div'), what = document.createElement('span');
   what.textContent = l.text; what.contentEditable = 'true'; what.setAttribute('role', 'textbox'); what.setAttribute('aria-label', 'Item ' + (i + 1));
   row.append(what);
   if (quote.said === null) {
    const box = document.createElement('label'), input = document.createElement('input');
    input.type = 'number'; input.min = 0; input.value = l.amount; input.setAttribute('aria-label', 'Price for ' + l.text); input.oninput = total;
    box.append('$', input); row.append(box);
   }
   return row;
  }));
  $('total').readOnly = quote.said === null;
  total();
  $('check').replaceChildren(...(quote.check.length ? quote.check : ['Everything is filled in. Read it once more before you send it.']).map(t => Object.assign(document.createElement('li'), {textContent: t})));
  $('copied').textContent = '';
 };
 $('total').oninput = () => { quote.said = +$('total').value || 0; $('gst').textContent = money(Math.round(quote.said * 3 / 23 * 100) / 100); };
 document.querySelectorAll('.paper [contenteditable]').forEach(el => el.addEventListener('input', () => el.classList.toggle('gap', !el.textContent.trim())));
 $('go').onclick = () => { fill(); if (innerWidth < 900) $('result').scrollIntoView(); };
 document.querySelectorAll('[data-job]').forEach(b => b.onclick = () => { $('job').value = b.dataset.job; fill(); });
 $('print').onclick = () => print();
 $('copy').onclick = async () => {
  const items = [...document.querySelectorAll('#lines span')].map(e => '- ' + e.textContent.trim());
  const name = $('to').textContent.trim(), where = $('address').textContent.trim(), start = $('start').textContent.trim();
  const text = [`Hi${name ? ' ' + name : ''}, here's your painting quote${where ? ' for ' + where : ''}.`, ...items, `Total: ${money(+$('total').value || 0)} including GST`, ...(start ? ['Start: ' + start] : []), `This price is good until ${$('until').textContent}.`].join('\n');
  try { await navigator.clipboard.writeText(text); $('copied').textContent = 'Copied. You can paste it into a text or email.'; }
  catch { $('copied').textContent = "Your browser wouldn't let me copy. Use Save as PDF instead."; }
 };
 fill();
}
if (typeof module !== 'undefined') module.exports = {readJob, money, PRICES};
