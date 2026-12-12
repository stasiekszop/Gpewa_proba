'use strict';
/* GPEva – logika aplikacji (czysty JS, bez zależności) */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[̀-ͯ]/g, '');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const hits = (kw, t) => (kw || []).filter(k => t.includes(k)).length;
const by = (a, b) => b.s - a.s;
const tag = (n, c) => `<${n}>\n${c}\n</${n}>`;
const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
const tok = p => Math.round(p.length / 3.5 + (p.match(/[^\x00-\x7F]/g) || []).length * 0.5);
const words = p => (p.trim().match(/\S+/g) || []).length;
const varNames = p => [...new Set([...p.matchAll(/\{\{\s*([^{}]+?)\s*\}\}/g)].map(m => m[1]))];
const tLabel = id => (DATA.TARGETS.find(t => t.id === id) || { label: id }).label;
const typeOf = id => DATA.TYPES.find(t => t.id === id) || DATA.TYPES[DATA.TYPES.length - 1];
const fmtDate = ts => new Date(ts).toLocaleString('pl-PL', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
const LS = {
  get(k, d) { try { const v = localStorage.getItem('gpeva.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('gpeva.' + k, JSON.stringify(v)); } catch (e) { toast('Brak miejsca w pamięci przeglądarki'); } }
};

const cfg = Object.assign({ key: '', model: DATA.API_MODEL_DEFAULT, target: 'chat' }, LS.get('cfg', {}));
const newWizard = () => ({ target: cfg.target, type: 'tekst', task: '', context: '', audience: '', format: [], formatTxt: '', length: '', tone: [], toneTxt: '', constraints: '', examples: '' });
const S = {
  view: 'wizard', step: 0, w: Object.assign(newWizard(), LS.get('draft', {})),
  cur: null, tab: 'prompt', rec: null, sel: { tips: new Set(), skills: new Set(), set: new Set() }, more: {},
  hist: LS.get('hist', []), tpl: LS.get('tpl', []),
  tplCat: 'Wszystkie', tplQ: '', histQ: '', histFav: false, undo: null, busy: false, installEvt: null
};
const saveDraft = () => LS.set('draft', S.w);

/* ---------- Kreator ---------- */
const STEPS = [
  { k: 'target', title: 'Dla czego jest prompt?', kind: 'pick', opts: () => DATA.TARGETS },
  { k: 'type', title: 'Jaki to typ zadania?', kind: 'pick', opts: () => DATA.TYPES },
  { k: 'task', title: 'Opisz zadanie', kind: 'text', req: true, rows: 6, ph: 'Np. Napisz e-mail do klienta z przeprosinami za opóźnienie dostawy i propozycją rabatu 10%.', hint: 'Jedyne wymagane pole. Napisz konkretnie, co ma powstać i po co.' },
  { k: 'context', title: 'Kontekst', kind: 'text', rows: 5, ph: 'Np. Prowadzę mały sklep internetowy, klient czeka 5 dni, to nasz stały klient.', hint: 'Tło, cel, co już wiadomo. Brak kontekstu to najczęstsza słabość promptów.' },
  { k: 'audience', title: 'Kto jest odbiorcą wyniku?', kind: 'text', rows: 2, ph: 'Np. stały klient, osoba nietechniczna', sugg: DATA.AUDIENCES },
  { k: 'format', title: 'Format i długość wyniku', kind: 'format' },
  { k: 'tone', title: 'Ton', kind: 'tone' },
  { k: 'constraints', title: 'Ograniczenia', kind: 'text', rows: 4, ph: 'Czego unikać, czego nie robić, limity…', sugg: DATA.CONSTRAINT_SUGG, hint: 'Każde ograniczenie w osobnej linii.' },
  { k: 'examples', title: 'Przykłady', kind: 'text', rows: 6, ph: 'Wklej 1–3 przykłady oczekiwanego wyniku. Kilka przykładów oddziel linią ---', hint: 'Przykład to najskuteczniejszy sposób, by trafić w format i styl.' }
];

function chips(list, on, mode, k) {
  return `<div class="chips">${list.map(v => `<button class="chip${on.includes(v) ? ' on' : ''}" data-act="chip" data-mode="${mode}" data-k="${k}" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</div>`;
}

function vWizard() {
  const st = STEPS[S.step], w = S.w, n = STEPS.length, can = !!w.task.trim();
  let body = '';
  if (st.kind === 'pick') {
    body = `<div class="picks">${st.opts().map(o => `<button class="pick${w[st.k] === o.id ? ' on' : ''}" data-act="pick" data-k="${st.k}" data-v="${o.id}"><span class="pi">${o.icon}</span><span><b>${esc(o.label)}</b><small>${esc(o.desc)}</small></span></button>`).join('')}</div>`;
  } else if (st.kind === 'text') {
    body = `${st.hint ? `<p class="hint">${esc(st.hint)}</p>` : ''}<textarea id="wIn" data-bind="${st.k}" rows="${st.rows}" placeholder="${esc(st.ph)}">${esc(w[st.k])}</textarea>${st.sugg ? chips(st.sugg, [], 'sugg', st.k) : ''}`;
  } else if (st.kind === 'format') {
    body = `<p class="hint">Forma (możesz wybrać kilka):</p>${chips(DATA.FORMATS, w.format, 'multi', 'format')}<p class="hint">Długość:</p>${chips(DATA.LENGTHS, [w.length], 'single', 'length')}<textarea data-bind="formatTxt" rows="2" placeholder="Inne wymagania, np. nagłówki, kolumny tabeli, pola JSON…">${esc(w.formatTxt)}</textarea>`;
  } else {
    body = `${chips(DATA.TONES, w.tone, 'multi', 'tone')}<textarea data-bind="toneTxt" rows="2" placeholder="Własny opis tonu, np. ciepło, ale konkretnie">${esc(w.toneTxt)}</textarea>`;
  }
  return `<section class="wiz">
  <div class="prog"><div style="width:${((S.step + 1) / n) * 100}%"></div></div>
  <div class="stepno">Krok ${S.step + 1} z ${n} · ${st.req ? 'wymagane' : st.kind === 'pick' ? 'wybierz' : 'opcjonalne'}</div>
  <h2>${esc(st.title)}</h2>${body}
  <div class="wnav"><button class="btn ghost" data-act="wprev"${S.step === 0 ? ' disabled' : ''}>← Wstecz</button>
  ${S.step < n - 1 ? `<button class="btn" data-act="wnext">${st.req || st.kind === 'pick' ? 'Dalej →' : 'Dalej / pomiń →'}</button>` : ''}</div>
  <button class="btn primary big" id="genBtn" data-act="generate"${can ? '' : ' disabled'}>✨ Generuj prompt</button>
  <p class="hint c" id="genHint"${can ? ' hidden' : ''}>Aby wygenerować, uzupełnij opis zadania (krok 3).</p>
  <button class="btn ghost sm wide" data-act="wreset">Nowy prompt (wyczyść kreator)</button></section>`;
}

function nextStep() {
  if (S.step < STEPS.length - 1) { S.step++; history.pushState({ view: 'wizard', step: S.step }, ''); render(); scrollTo(0, 0); }
  else generate();
}

/* ---------- Budowa promptu ---------- */
function buildPrompt(w) {
  const T = typeOf(w.type), code = w.target === 'code', api = w.target === 'api', tr = T.id === 'tlumaczenie';
  const t = ' ' + norm(w.task + ' ' + w.context) + ' ';
  const dom = DATA.DOMAINS.find(d => d.kw.some(k => t.includes(k)));
  const langKnown = /angiel|niemiec|francus|hiszpan|wlos|polsk|ukrain|rosyj|czesk|slowac|chinsk|japon|portugal|niderland|szwedz|norwesk/.test(t);
  let intro = `Jesteś ${T.role}${dom ? ', ze specjalizacją: ' + dom.spec : ''}.`;
  if (code) intro += ' Pracujesz w repozytorium projektu w Claude Code i możesz czytać oraz edytować pliki.';
  if (api) intro += ' Działasz wewnątrz aplikacji i odpowiadasz automatycznie – użytkownik nie odpowie na pytania doprecyzowujące.';
  if (w.audience.trim()) intro += ` Wynik trafi do odbiorcy: ${w.audience.trim()}. Dopasuj do niego język i poziom szczegółowości.`;
  const out = [intro];
  if (w.context.trim()) out.push(tag('kontekst', w.context.trim()));
  out.push(tag('zadanie', w.task.trim()));
  if (tr && !langKnown) out.push('Język docelowy: {{JEZYK_DOCELOWY}}');
  const [v, tg] = code ? ['PLIKI', 'pliki'] : T.mat;
  out.push(tag(tg, `{{${v}}}`));
  const steps = [`Przeczytaj uważnie <zadanie>${w.context.trim() ? ', <kontekst>' : ''} i <${tg}>.`, ...T.steps];
  if (code) { steps.splice(1, 0, 'Znajdź właściwe pliki – nie przeglądaj całego repozytorium.'); steps.push('Wprowadzaj zmiany edycją fragmentów; uruchom tylko testy związane ze zmianą (jeśli istnieją).'); }
  steps.push(api ? 'Jeśli danych brakuje lub są nieczytelne, zwróć krótką informację o brakach zamiast zgadywać.' : 'Jeśli brakuje informacji, przyjmij rozsądne założenie i zaznacz je jednym zdaniem.');
  steps.push('Przed odpowiedzią sprawdź, czy wynik spełnia <ograniczenia> i <format_odpowiedzi>.');
  out.push(tag('instrukcje', steps.map((s, i) => `${i + 1}. ${s}`).join('\n')));
  const cons = [...lines(w.constraints).map(s => s.replace(/^[-•*]\s*/, '')), ...T.cons];
  if (cons.length) out.push(tag('ograniczenia', cons.map(s => '- ' + s).join('\n')));
  const ex = w.examples.trim();
  if (ex) {
    const parts = ex.split(/\n\s*-{3,}\s*\n/).map(s => s.trim()).filter(Boolean);
    out.push(tag('przyklady', parts.map(p => tag('przyklad', p)).join('\n')) + '\nWzoruj się na formacie i stylu przykładów, ale nie kopiuj ich treści.');
  }
  const form = [...w.format, w.formatTxt.trim()].filter(Boolean).join('; ');
  const tone = [...w.tone.map(x => x.toLowerCase()), w.toneTxt.trim()].filter(Boolean).join(', ');
  const f = ['- Forma: ' + (form || (code ? 'zmiany wprowadzone bezpośrednio w plikach.' : T.fmt))];
  if (w.length) f.push('- Długość: ' + w.length.toLowerCase() + '.');
  if (tone) f.push('- Ton: ' + tone + '.');
  f.push('- Język: ' + (tr ? (langKnown ? 'docelowy wskazany w zadaniu' : '{{JEZYK_DOCELOWY}}') : api ? 'polski, chyba że użytkownik pisze w innym języku' : 'polski') + '.');
  if (api) f.push('- Zwracaj wyłącznie wynik, bez komentarzy – odpowiedź jest przetwarzana automatycznie.');
  if (code) f.push('- Na koniec maksymalnie 2 zdania: co zmieniono i gdzie.');
  out.push(tag('format_odpowiedzi', f.join('\n')));
  return out.join('\n\n');
}

/* ---------- Ocena promptu ---------- */
function scorePrompt(p) {
  const t = norm(p);
  const inner = n => { const m = t.match(new RegExp('<' + n + '>([\\s\\S]*?)</' + n + '>')); return m ? m[1].trim().length : -1; };
  const cnt = re => (t.match(re) || []).length;
  const verbs = /\b(napisz|przygotuj|stworz|utworz|przeanalizuj|przetlumacz|wyjasnij|porownaj|zaproponuj|popraw|wygeneruj|podsumuj|stresc|oblicz|znajdz|zaprojektuj|zaimplementuj|napraw|sprawdz|ocen|opisz|zbadaj|dodaj|zmien|zrob|odpowiedz|sklasyfikuj|wypisz|zredaguj|wybierz)/;
  const z = inner('zadanie'), k = inner('kontekst'), f = inner('format_odpowiedzi'), c = inner('ograniczenia');
  const ks = cnt(/kontekst|odbiorc|dla kogo|jestes |\bcel\b|grupa docelowa|uzytkownik|poziom/g);
  const fs = cnt(/format|tabel|w punktach|lista|json|markdown|akapit|slow\b|zdani|naglow|blok/g);
  const cs = cnt(/\bnie\b|unikaj|\bbez\b|maksymaln|wylacznie|\btylko\b|limit|nigdy/g);
  const v = [
    z >= 40 || (verbs.test(t) && p.length >= 150) ? 2 : (z > 0 || verbs.test(t) || p.length >= 60) ? 1 : 0,
    k >= 30 || ks >= 3 ? 2 : (k > 0 || ks >= 1) ? 1 : 0,
    f >= 15 || fs >= 3 ? 2 : (f > 0 || fs >= 1) ? 1 : 0,
    /<przyklad/.test(t) ? 2 : /przyklad|np\.|na przyklad/.test(t) ? 1 : 0,
    c >= 15 || cs >= 4 ? 2 : (c > 0 || cs >= 1) ? 1 : 0
  ];
  return { total: v.reduce((a, b) => a + b, 0) * 10, items: DATA.SCORE.map((d, i) => ({ name: d.name, v: v[i], hint: v[i] === 0 ? d.h0 : d.h1 })) };
}
function scoreHtml(p) {
  const r = scorePrompt(p), col = r.total >= 80 ? 'ok' : r.total >= 50 ? 'warn' : 'bad';
  const miss = r.items.filter(c => c.v < 2).length;
  return `<div class="card score"><div class="sh"><b>Ocena promptu</b><span class="sv ${col}">${r.total}/100</span></div>
  <div class="bar"><div class="${col}" style="width:${r.total}%"></div></div>
  ${miss ? `<p class="hint">Czego brakuje (${miss}):</p>` : '<p class="hint">Prompt ma wszystkie kluczowe elementy.</p>'}
  <ul class="crit">${r.items.map(c => `<li class="${['bad', 'warn', 'ok'][c.v]}"><span>${['✗', '!', '✓'][c.v]}</span><div><b>${c.name}</b>${c.v < 2 ? `<small>${esc(c.hint)}</small>` : ''}</div></li>`).join('')}</ul></div>`;
}

/* ---------- Reguły doboru: wskazówki, skille, ustawienia ---------- */
function rel(it, c) {
  if (it.t && !it.t.includes(c.target)) return -1;
  if (it.nty && it.nty.includes(c.type)) return -1;
  if (it.nkw && hits(it.nkw, c.t)) return -1;
  const h = hits(it.kw, c.t);
  let s = it.p || 0;
  if (it.ty) { if (it.ty.includes(c.type)) s += 3; else if (!h) return -1; }
  if (it.t) s += 1;
  return s + h * 3;
}
function recommend(e) {
  const w = e.w;
  const raw = w ? [w.task, w.context, w.audience, w.format.join(' '), w.formatTxt, w.length, w.tone.join(' '), w.constraints].join(' ') : e.title + ' ' + e.prompt;
  const t = ' ' + norm(raw).replace(/\s+/g, ' ') + ' ';
  const m = ((w && w.length) || '').match(/do (\d+)/);
  const c = { target: e.target, type: e.type, t, words: m ? +m[1] : 150 };
  const len = w ? w.task.length + w.context.length : 300;
  const lvl = DATA.HARD_KW.some(k => t.includes(k)) || len > 800 ? 2
    : DATA.SIMPLE_KW.some(k => t.includes(k)) || (len < 140 && ['tlumaczenie', 'tekst', 'inne'].includes(c.type)) ? 0 : 1;
  const effort = lvl === 0 ? 'low' : lvl === 2 ? 'high' : DATA.ROUTINE_KW.some(k => t.includes(k)) || c.type === 'tlumaczenie' ? 'medium' : 'default';
  const byId = {}, mk = x => (byId[x.id] = x);
  const tips = DATA.TIPS.map(it => mk({ id: it.id, text: it.s ? it.s.replace('{N}', c.words) : '', label: it.h || '', why: it.why, s: rel(it, c) })).sort(by);
  const skills = DATA.SKILLS.map(it => {
    const h = hits(it.kw, t);
    const s = h ? h * 3 + (it.ty && it.ty.includes(c.type) ? 1 : 0) : (it.auto && it.auto.includes(c.target) ? 1 : -1);
    return mk({ id: 'sk_' + it.id, sk: it, title: it.id, label: it.desc, text: `Użyj skilla ${it.id}.`, s, h,
      why: it.plugin === 'document-skills' ? 'Claude tworzy plik gotowymi, sprawdzonymi skryptami zamiast pisać kod od zera – mniej prób i poprawek.' : 'Sprawdzony przepis na to zadanie – mniej błędów, poprawek i dopytywania.' });
  }).sort(by);
  const progs = DATA.PROGRAMS.map(it => {
    const h = hits(it.kw, t), s = h * 3 + (it.ty && it.ty.includes(c.type) ? 1 : 0);
    return mk({ id: 'pr_' + it.id, pr: it, title: it.name, label: it.what, s: s > 0 ? s : -1, h,
      text: it.gui ? `Zamiast wykonywać to w odpowiedzi, podaj krótkie kroki w programie ${it.name}.` : `Nie wykonuj tego ręcznie w odpowiedzi – podaj gotową komendę ${it.name}, którą uruchomię sam.`,
      why: 'Program zrobi to lokalnie i za darmo – Claude pisze jedną linijkę zamiast przetwarzać całą treść.' });
  }).sort(by);
  const W = DATA.WIN_SENTENCE, win = mk({ id: W.id, text: W.s, why: W.why, s: c.type === 'research' ? -1 : 2 });
  const sel = { tips: new Set(), skills: new Set(), set: new Set() };
  tips.filter(x => x.text && x.s >= 3).slice(0, 5).forEach(x => sel.tips.add(x.id));
  skills.filter(x => x.h > 0).slice(0, 2).forEach(x => sel.skills.add(x.id));
  progs.filter(x => x.h > 0).slice(0, 3).forEach(x => sel.set.add(x.id));
  if (win.s > 0 && e.target !== 'api') sel.set.add(win.id);
  return { lvl, effort, tips, skills, progs, win, byId, sel };
}

/* ---------- Widok wyniku ---------- */
function vResult() {
  const e = S.cur;
  const tabs = [['prompt', 'Prompt'], ['tips', 'Wskazówki'], ['skills', 'Skille'], ['set', 'Ustawienia']];
  const body = S.tab === 'tips' ? tTips() : S.tab === 'skills' ? tSkills() : S.tab === 'set' ? tSet() : tPrompt();
  return `<section class="res">
  <div class="rhead"><button class="icon" data-act="back" aria-label="Wstecz">←</button>
  <div class="rt"><b>${esc(e.title)}</b><small>${esc(tLabel(e.target))} · ${esc(typeOf(e.type).label)}</small></div>
  <button class="icon star${e.fav ? ' on' : ''}" data-act="fav" aria-label="Ulubione">${e.fav ? '★' : '☆'}</button></div>
  <nav class="tabs">${tabs.map(([k, l]) => `<button class="${S.tab === k ? 'on' : ''}" data-act="tab" data-v="${k}">${l}${k !== 'prompt' && S.sel[k].size ? `<span class="cnt">${S.sel[k].size}</span>` : ''}</button>`).join('')}</nav>
  ${body}</section>`;
}

function tPrompt() {
  return `<textarea id="pText" class="mono" rows="16" spellcheck="false" aria-label="Treść promptu">${esc(S.cur.prompt)}</textarea>
  <div class="meter" id="pMeter"></div>
  <div id="pVars"></div>
  <div class="acts">
    <button class="btn primary" data-act="copy">📋 Kopiuj</button>
    <button class="btn" data-act="share">📤 Udostępnij</button>
    <button class="btn" data-act="exp" data-v="txt">⬇ .txt</button>
    <button class="btn" data-act="exp" data-v="md">⬇ .md</button>
    <button class="btn" data-act="saveTpl">💾 Jako szablon</button>
    <button class="btn" data-act="improve"${S.busy ? ' disabled' : ''}>${S.busy ? '⏳ Ulepszam…' : '🪄 Ulepsz z Claude'}</button>
    ${S.undo !== null ? '<button class="btn ghost" data-act="undo">↶ Cofnij ulepszenie</button>' : ''}
  </div>
  ${cfg.key ? '' : '<p class="hint">„Ulepsz z Claude” wymaga klucza API w Konfiguracji – reszta działa offline.</p>'}
  <div id="pScore"></div>`;
}
function varsHtml(names) {
  if (!names.length) return '';
  const vals = S.cur.vals || {};
  return `<details class="card" open><summary>🧩 Uzupełnij zmienne (${names.length})</summary>
  ${names.map(n => `<label class="fl">${esc(n)}<textarea rows="2" data-var="${esc(n)}">${esc(vals[n] || '')}</textarea></label>`).join('')}
  <button class="btn primary wide" data-act="fillVars">Wstaw do promptu</button>
  <p class="hint">Puste pola zostaną jako {{ZMIENNA}} – przydatne w API.</p></details>`;
}
function refreshPromptInfo() {
  const p = S.cur.prompt, m = $('#pMeter'), sc = $('#pScore'), pv = $('#pVars');
  if (m) m.textContent = `${p.length} znaków · ~${tok(p)} tokenów (szacunek) · ${words(p)} słów`;
  if (sc) sc.innerHTML = scoreHtml(p);
  const names = varNames(p), key = names.join('|');
  if (pv && pv.dataset.k !== key) { pv.dataset.k = key; pv.innerHTML = varsHtml(names); }
}

function itemHtml(g, x, extra = '') {
  const on = S.sel[g].has(x.id), added = x.text && S.cur.prompt.includes(x.text);
  return `<div class="item${on ? ' on' : ''}">
  <input type="checkbox" class="ck" data-act="ck" data-g="${g}" data-id="${x.id}"${on ? ' checked' : ''} aria-label="Zaznacz">
  <div class="ib"><div class="it">${x.title ? `<b class="nm">${esc(x.title)}</b> – ` : ''}${esc(x.label || x.text)}</div>
  ${extra}<div class="why">💡 ${esc(x.why)}</div>
  ${x.label && x.text ? `<div class="sent">„${esc(x.text)}”</div>` : ''}
  <button class="btn sm${added ? ' done' : ''}" data-act="add" data-id="${x.id}">${added ? '✓ W prompcie' : '+ Dodaj do promptu'}</button></div></div>`;
}
const habHtml = x => `<div class="hab"><div class="it">${esc(x.label)}</div><div class="why">💡 ${esc(x.why)}</div></div>`;
function moreSec(k, n, fn, label) {
  if (!n) return '';
  return `<button class="btn ghost sm wide" data-act="more" data-v="${k}">${S.more[k] ? 'Ukryj' : `${label || 'Pokaż pozostałe'} (${n})`}</button>${S.more[k] ? fn() : ''}`;
}
function addSelBtn(g) {
  const n = [...S.sel[g]].map(id => S.rec.byId[id]).filter(x => x && x.text && !S.cur.prompt.includes(x.text)).length;
  return `<div class="stick"><button class="btn primary big" data-act="addSel" data-g="${g}"${n ? '' : ' disabled'}>Dodaj zaznaczone (${n})</button></div>`;
}
const cmd = s => `<span class="cmd"><code>${esc(s)}</code><button class="btn xs" data-act="copyCmd" data-v="${esc(s)}">Kopiuj</button></span>`;

function tTips() {
  const r = S.rec, sent = r.tips.filter(x => x.text), hab = r.tips.filter(x => !x.text);
  const on = sent.filter(x => x.s >= 0), off = sent.filter(x => x.s < 0), hOn = hab.filter(x => x.s >= 0), hOff = hab.filter(x => x.s < 0);
  return `<p class="hint">Jak w tym zadaniu skłonić Claude do zużycia mniej tokenów. Najtrafniejsze zdania są zaznaczone.</p>
  <h3>A. Zdania do promptu</h3>${on.map(x => itemHtml('tips', x)).join('')}
  ${moreSec('tipsA', off.length, () => off.map(x => itemHtml('tips', x)).join(''))}
  <h3>B. Nawyki</h3>${hOn.map(habHtml).join('')}
  ${moreSec('tipsB', hOff.length, () => hOff.map(habHtml).join(''))}
  ${addSelBtn('tips')}`;
}

function skillExtra(sk, tg) {
  const doc = sk.plugin === 'document-skills';
  if (tg === 'code') return `<div class="meta">${cmd('/plugin install ' + sk.plugin + '@anthropic-agent-skills')}</div>`;
  if (tg === 'chat') return `<div class="meta">${doc ? 'Działa sam po włączeniu „Wykonywanie kodu i tworzenie plików”.' : `Ustawienia → Możliwości → Skills: włącz „${esc(sk.id)}” (lub wgraj ZIP z repozytorium).`}</div>`;
  return `<div class="meta">${doc ? `container.skills: <code>{type: "anthropic", skill_id: "${esc(sk.id)}"}</code>` : 'Wgraj folder skilla jako własny skill przez Skills API.'}</div>`;
}
function howto(tg) {
  if (tg === 'code') return `<ol class="steps"><li>${cmd('/plugin marketplace add anthropics/skills')}</li><li>${cmd('/plugin install document-skills@anthropic-agent-skills')}<small>Word, Excel, PowerPoint, PDF</small></li><li>lub ${cmd('/plugin install example-skills@anthropic-agent-skills')}<small>pozostałe przykładowe skille</small></li></ol>`;
  return `<p class="txt">${esc(DATA.SKILL_HOW[tg])}</p>`;
}
function tSkills() {
  const r = S.rec.skills, tg = S.cur.target, on = r.filter(x => x.s > 0), off = r.filter(x => x.s <= 0);
  const it = x => itemHtml('skills', x, skillExtra(x.sk, tg));
  return `<div class="note">📦 ${esc(DATA.SKILL_TIP)}</div>
  <p class="hint">Darmowe skille Anthropic (github.com/anthropics/skills) pasujące do zadania.</p>
  ${on.length ? on.map(it).join('') : '<p class="empty">To zadanie nie wymaga skilli – nie instaluj niczego.</p>'}
  ${moreSec('skills', off.length, () => off.map(it).join(''), 'Wszystkie skille')}
  <h3>Jak włączyć – ${esc(tLabel(tg))}</h3>${howto(tg)}
  ${moreSec('howto', 2, () => DATA.TARGETS.filter(t => t.id !== tg).map(t => `<h4>${esc(t.label)}</h4>${howto(t.id)}`).join(''), 'Inne środowiska')}
  ${addSelBtn('skills')}`;
}

function tSet() {
  const r = S.rec, tg = S.cur.target;
  const lvlName = ['proste zadanie', 'zadanie typowe', 'trudne zadanie'][r.lvl];
  const opt = (rec, name, use, why) => `<div class="opt${rec ? ' rec' : ''}"><b>${esc(name)}</b>${rec ? '<span class="badge">Polecany</span>' : ''}<small>${esc(use)}</small>${why ? `<div class="why">💡 ${esc(why)}</div>` : ''}</div>`;
  const where = id => `<ul class="kv">${DATA.WHERE[id].map(([k, v]) => `<li><code>${esc(k)}</code><span>${esc(v)}</span></li>`).join('')}</ul>`;
  const pOn = r.progs.filter(x => x.s > 0), pOff = r.progs.filter(x => x.s <= 0);
  const prog = x => itemHtml('set', x, `<div class="meta">${esc(x.pr.plat)} · <a href="${esc(x.pr.url)}" target="_blank" rel="noopener">${esc(x.pr.url.replace(/^https?:\/\//, ''))}</a></div>`);
  return `<p class="hint">Jak ustawić sesję pod to zadanie. Ocena: <b>${lvlName}</b>.</p>
  <h3>Model</h3>${DATA.MODELS.map(m => opt(m.lvl === r.lvl, m.name, m.use, m.why)).join('')}
  <h3>Poziom wysiłku (effort)</h3>${DATA.EFFORT.map(x => opt(x.id === r.effort, x.name, x.use, x.why)).join('')}
  ${r.lvl === 0 ? `<div class="note">🧠 ${esc(DATA.THINK_OFF)}</div>` : ''}
  <h3>Gdzie to ustawić – ${esc(tLabel(tg))}</h3>${where(tg)}
  ${moreSec('where', 2, () => DATA.TARGETS.filter(t => t.id !== tg).map(t => `<h4>${esc(t.label)}</h4>${where(t.id)}`).join(''), 'Inne środowiska')}
  <h3>Okno i narzędzia</h3><ul class="habits">${DATA.WINDOW[tg].map(h => `<li>${esc(h)}</li>`).join('')}</ul>
  ${r.win.s > 0 ? itemHtml('set', r.win) : ''}
  <h3>Programy, które zrobią to bez tokenów</h3>
  ${pOn.length ? pOn.map(prog).join('') : '<p class="hint">Brak oczywistego dopasowania – zobacz pełną listę.</p>'}
  ${moreSec('progs', pOff.length, () => pOff.map(prog).join(''), 'Wszystkie programy')}
  ${addSelBtn('set')}`;
}

/* ---------- Szablony, historia, konfiguracja ---------- */
const allTpl = () => [...S.tpl.map(t => Object.assign({}, t, { own: true })), ...DATA.TEMPLATES];
function tplListHtml() {
  const q = norm(S.tplQ);
  const l = allTpl().filter(t => (S.tplCat === 'Wszystkie' || (S.tplCat === 'Moje' ? t.own : t.cat === S.tplCat)) && (!q || norm(t.name + ' ' + t.cat + ' ' + t.text).includes(q)));
  return l.map(t => `<div class="row" data-act="useTpl" data-id="${esc(t.id)}"><div class="rb"><b>${esc(t.name)}</b><small>${esc(t.cat)} · ${esc(tLabel(t.target))} · zmiennych: ${varNames(t.text).length}</small></div>${t.own ? `<button class="icon" data-act="delTpl" data-id="${esc(t.id)}" aria-label="Usuń">🗑</button>` : '<span class="chev">›</span>'}</div>`).join('')
    || `<p class="empty">${S.tplCat === 'Moje' && !S.tpl.length ? 'Nie masz jeszcze własnych szablonów. Zapisz prompt przyciskiem „Jako szablon”.' : 'Brak wyników.'}</p>`;
}
function vTemplates() {
  const cats = ['Wszystkie', 'Moje', ...new Set(DATA.TEMPLATES.map(t => t.cat))];
  return `<section><h2>Szablony</h2>
  <input type="search" class="search" data-q="tplQ" placeholder="🔍 Szukaj szablonu…" value="${esc(S.tplQ)}">
  <div class="chips scroll">${cats.map(c => `<button class="chip${S.tplCat === c ? ' on' : ''}" data-act="tplCat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>
  <button class="btn wide" data-act="newTpl">＋ Nowy szablon</button>
  <div class="list" id="tplList">${tplListHtml()}</div></section>`;
}
function histListHtml() {
  const q = norm(S.histQ);
  const l = S.hist.filter(h => (!S.histFav || h.fav) && (!q || norm(h.title + ' ' + h.prompt).includes(q)));
  return l.map(h => `<div class="row" data-act="openHist" data-id="${esc(h.id)}"><button class="icon star${h.fav ? ' on' : ''}" data-act="favHist" data-id="${esc(h.id)}" aria-label="Ulubione">${h.fav ? '★' : '☆'}</button><div class="rb"><b>${esc(h.title)}</b><small>${fmtDate(h.ts)} · ${esc(tLabel(h.target))} · ~${tok(h.prompt)} tok.</small></div><button class="icon" data-act="delHist" data-id="${esc(h.id)}" aria-label="Usuń">🗑</button></div>`).join('')
    || `<p class="empty">${S.hist.length ? 'Brak wyników.' : 'Historia jest pusta – wygeneruj pierwszy prompt.'}</p>`;
}
function vHistory() {
  return `<section><h2>Historia</h2>
  <input type="search" class="search" data-q="histQ" placeholder="🔍 Szukaj w historii…" value="${esc(S.histQ)}">
  <div class="chips"><button class="chip${S.histFav ? '' : ' on'}" data-act="histFav" data-v="0">Wszystkie (${S.hist.length})</button><button class="chip${S.histFav ? ' on' : ''}" data-act="histFav" data-v="1">★ Ulubione (${S.hist.filter(h => h.fav).length})</button></div>
  <div class="list" id="histList">${histListHtml()}</div></section>`;
}
function vConfig() {
  return `<section><h2>Konfiguracja</h2>
  <div class="card"><h3>Domyślnie</h3><label class="fl">Prompt dla<select data-cfg="target">${DATA.TARGETS.map(t => `<option value="${t.id}"${cfg.target === t.id ? ' selected' : ''}>${esc(t.label)}</option>`).join('')}</select></label></div>
  <div class="card"><h3>🪄 Ulepsz z Claude (opcjonalnie)</h3>
  <p class="hint">Bez klucza wszystko działa offline. Klucz zapisuje się tylko w tym telefonie (localStorage) i jest wysyłany wyłącznie do api.anthropic.com. Klucz utworzysz w Claude Console; wywołania są płatne wg cennika API.</p>
  <label class="fl">Klucz API<span class="row2"><input type="password" id="cKey" data-cfg="key" value="${esc(cfg.key)}" placeholder="sk-ant-…" autocomplete="off" spellcheck="false"><button class="btn sm" data-act="showKey" aria-label="Pokaż klucz">👁</button></span></label>
  <label class="fl">Model (identyfikator API)<input data-cfg="model" list="mList" value="${esc(cfg.model)}" spellcheck="false" autocapitalize="off"></label>
  <datalist id="mList">${DATA.MODELS.map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}</datalist>
  ${cfg.key ? '<button class="btn ghost wide" data-act="delKey">Usuń klucz z telefonu</button>' : ''}</div>
  <div class="card"><h3>Aplikacja</h3>
  ${S.installEvt ? '<button class="btn primary wide" data-act="install">📲 Zainstaluj aplikację</button>' : '<p class="hint">Instalacja: menu Chrome ⋮ → „Zainstaluj aplikację” lub „Dodaj do ekranu głównego”.</p>'}
  <button class="btn ghost wide" data-act="clearHist">🗑 Wyczyść historię (ulubione zostaną)</button>
  <p class="hint">GPEva ${DATA.VERSION} · działa offline · dane tylko w tym telefonie.</p></div></section>`;
}

/* ---------- Akcje ---------- */
function persist() {
  const e = S.cur; if (!e) return;
  if (!S.hist.includes(e)) { S.hist = S.hist.filter(h => h.id !== e.id); S.hist.unshift(e); }
  S.hist = S.hist.filter((h, i) => i < 200 || h.fav);
  LS.set('hist', S.hist);
}
let pTimer;
function setPrompt(p) { S.cur.prompt = p; const ta = $('#pText'); if (ta) ta.value = p; persist(); }
function openEntry(e, save) {
  S.cur = e; S.tab = 'prompt'; S.undo = null; S.more = {};
  S.rec = recommend(e); S.sel = S.rec.sel;
  if (save) persist();
  go('result');
}
function generate() {
  const w = S.w;
  if (!w.task.trim()) { toast('Opisz zadanie – to jedyne wymagane pole'); S.step = 2; render(); return; }
  openEntry({ id: uid(), ts: Date.now(), title: w.task.trim().replace(/\s+/g, ' ').slice(0, 70), target: w.target, type: w.type, prompt: buildPrompt(w), w: JSON.parse(JSON.stringify(w)), fav: false, vals: {} }, true);
}
function addLines(arr) {
  const e = S.cur, fresh = arr.filter(l => l && !e.prompt.includes(l));
  if (!fresh.length) { toast('To już jest w prompcie'); return; }
  const close = '</dodatkowe_zasady>', block = fresh.map(l => '- ' + l).join('\n');
  const p = e.prompt.includes(close) ? e.prompt.replace(close, block + '\n' + close) : e.prompt.trimEnd() + '\n\n<dodatkowe_zasady>\n' + block + '\n' + close;
  setPrompt(p); toast(fresh.length === 1 ? 'Dodano do promptu' : `Dodano ${fresh.length} pozycji do promptu`);
}
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); }
  catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); }
}
function exportFile(kind) {
  const e = S.cur, slug = norm(e.title).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'prompt';
  const body = kind === 'md'
    ? `# ${e.title}\n\n- Dla: ${tLabel(e.target)}\n- Typ: ${typeOf(e.type).label}\n- Data: ${fmtDate(e.ts)}\n- Rozmiar: ${e.prompt.length} znaków, ~${tok(e.prompt)} tokenów\n\n## Prompt\n\n\`\`\`text\n${e.prompt}\n\`\`\`\n`
    : e.prompt;
  const url = URL.createObjectURL(new Blob([body], { type: (kind === 'md' ? 'text/markdown' : 'text/plain') + ';charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = `gpeva-${slug}.${kind}`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 3000);
  toast('Zapisano plik .' + kind);
}
async function improve() {
  if (!cfg.key) { toast('Dodaj klucz API w Konfiguracji'); go('config'); return; }
  if (!navigator.onLine) { toast('Brak internetu – ta funkcja wymaga połączenia'); return; }
  const e = S.cur, model = cfg.model || DATA.API_MODEL_DEFAULT;
  const headers = { 'content-type': 'application/json', 'x-api-key': cfg.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' };
  const body = { model, max_tokens: 16000, system: DATA.IMPROVE_SYSTEM, messages: [{ role: 'user', content: '<prompt>\n' + e.prompt + '\n</prompt>' }] };
  if (/^claude-(opus-5|fable-5|sonnet-5-5)/.test(model)) { headers['anthropic-beta'] = 'server-side-fallback-2026-07-01'; body.fallbacks = 'default'; }
  S.busy = true; render();
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && j.error.message) || 'HTTP ' + r.status);
    if (j.stop_reason === 'refusal') throw new Error('model odmówił przetworzenia tego promptu');
    const txt = (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('').trim().replace(/^```[a-z]*\n?/i, '').replace(/\n?```$/, '').trim();
    if (!txt) throw new Error('pusta odpowiedź');
    S.undo = e.prompt; setPrompt(txt);
    const u = j.usage || {};
    toast(`Ulepszono${u.output_tokens ? ` · zużyto ${(u.input_tokens || 0) + u.output_tokens} tokenów` : ''}`, 3500);
  } catch (err) { toast('Błąd: ' + err.message, 5000); }
  S.busy = false; if (S.view === 'result') render();
}
function openTplDialog(name, text, target, type) {
  $('#dName').value = name || ''; $('#dText').value = text || '';
  $('#dTarget').value = target || 'chat'; $('#dType').value = type || 'inne';
  const d = $('#dlg'); d.returnValue = ''; d.showModal();
}

const A = {
  nav: el => { if (el.dataset.v !== S.view) go(el.dataset.v); },
  pick: el => { S.w[el.dataset.k] = el.dataset.v; saveDraft(); nextStep(); },
  wnext: () => { if (STEPS[S.step].req && !S.w.task.trim()) { toast('Opisz zadanie – to jedyne wymagane pole'); return; } nextStep(); },
  wprev: () => { if (S.step > 0) { S.step--; history.replaceState({ view: 'wizard', step: S.step }, ''); render(); } },
  wreset: () => { if (confirm('Wyczyścić kreator i zacząć nowy prompt?')) { S.w = newWizard(); S.step = 0; saveDraft(); render(); } },
  chip: el => {
    const { mode, k, v } = el.dataset, w = S.w;
    if (mode === 'multi') { const i = w[k].indexOf(v); i < 0 ? w[k].push(v) : w[k].splice(i, 1); }
    else if (mode === 'single') w[k] = w[k] === v ? '' : v;
    else w[k] = k === 'audience' ? v : (w[k].trim() ? w[k].trim() + '\n' : '') + v;
    saveDraft(); render();
  },
  generate: () => generate(),
  back: () => { if (history.state && history.length > 1) history.back(); else go('wizard'); },
  tab: el => { S.tab = el.dataset.v; render(); scrollTo(0, 0); },
  fav: () => { S.cur.fav = !S.cur.fav; persist(); render(); toast(S.cur.fav ? 'Dodano do ulubionych' : 'Usunięto z ulubionych'); },
  copy: async () => { await copyText(S.cur.prompt); persist(); const n = varNames(S.cur.prompt).length; toast(n ? `Skopiowano · uwaga: niewypełnione zmienne (${n})` : 'Skopiowano do schowka'); },
  share: async () => {
    persist();
    if (navigator.share) { try { await navigator.share({ title: 'Prompt: ' + S.cur.title, text: S.cur.prompt }); } catch (e) { /* anulowano */ } }
    else { await copyText(S.cur.prompt); toast('Udostępnianie niedostępne – skopiowano do schowka'); }
  },
  exp: el => { persist(); exportFile(el.dataset.v); },
  saveTpl: () => openTplDialog(S.cur.title, S.cur.prompt, S.cur.target, S.cur.type),
  improve: () => improve(),
  undo: () => { if (S.undo !== null) { const u = S.undo; S.undo = null; setPrompt(u); render(); toast('Przywrócono poprzednią wersję'); } },
  fillVars: () => {
    const e = S.cur; let p = e.prompt, n = 0;
    for (const [k, v] of Object.entries(e.vals || {})) {
      if (!v.trim()) continue;
      const re = new RegExp('\\{\\{\\s*' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\}\\}', 'g');
      p = p.replace(re, () => { n++; return v.trim(); });
    }
    if (!n) { toast('Wpisz wartości zmiennych'); return; }
    e.vals = {}; setPrompt(p); render(); toast(`Wstawiono wartości (${n})`);
  },
  ck: el => { const s = S.sel[el.dataset.g]; el.checked ? s.add(el.dataset.id) : s.delete(el.dataset.id); render(); },
  add: el => { const x = S.rec.byId[el.dataset.id]; if (x) { addLines([x.text]); render(); } },
  addSel: el => { addLines([...S.sel[el.dataset.g]].map(id => S.rec.byId[id]).filter(x => x && x.text).map(x => x.text)); render(); },
  more: el => { S.more[el.dataset.v] = !S.more[el.dataset.v]; render(); },
  copyCmd: async el => { await copyText(el.dataset.v); toast('Skopiowano komendę'); },
  tplCat: el => { S.tplCat = el.dataset.v; render(); },
  useTpl: el => { const t = allTpl().find(x => x.id === el.dataset.id); if (t) openEntry({ id: uid(), ts: Date.now(), title: t.name, target: t.target, type: t.type, prompt: t.text, w: null, fav: false, vals: {} }, false); },
  delTpl: el => { if (confirm('Usunąć ten szablon?')) { S.tpl = S.tpl.filter(t => t.id !== el.dataset.id); LS.set('tpl', S.tpl); render(); } },
  newTpl: () => openTplDialog('', '', cfg.target, 'inne'),
  histFav: el => { S.histFav = el.dataset.v === '1'; render(); },
  openHist: el => { const h = S.hist.find(x => x.id === el.dataset.id); if (h) openEntry(h, false); },
  favHist: el => { const h = S.hist.find(x => x.id === el.dataset.id); if (h) { h.fav = !h.fav; LS.set('hist', S.hist); render(); } },
  delHist: el => { if (confirm('Usunąć z historii?')) { S.hist = S.hist.filter(h => h.id !== el.dataset.id); LS.set('hist', S.hist); render(); } },
  showKey: () => { const i = $('#cKey'); i.type = i.type === 'password' ? 'text' : 'password'; },
  delKey: () => { cfg.key = ''; LS.set('cfg', cfg); render(); toast('Klucz usunięty z telefonu'); },
  install: async () => { const ev = S.installEvt; if (!ev) return; ev.prompt(); try { await ev.userChoice; } catch (e) { /* */ } S.installEvt = null; render(); },
  clearHist: () => { if (confirm('Usunąć całą historię poza ulubionymi?')) { S.hist = S.hist.filter(h => h.fav); LS.set('hist', S.hist); toast('Historia wyczyszczona'); } }
};

/* ---------- Render i nawigacja ---------- */
function render() {
  if (S.view === 'result' && !S.cur) S.view = 'wizard';
  const v = S.view;
  $('#main').innerHTML = v === 'result' ? vResult() : v === 'templates' ? vTemplates() : v === 'history' ? vHistory() : v === 'config' ? vConfig() : vWizard();
  document.querySelectorAll('.nav button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  if (v === 'result' && S.tab === 'prompt') refreshPromptInfo();
  if (v === 'wizard' && STEPS[S.step].k === 'task' && !S.w.task) { const i = $('#wIn'); if (i) i.focus(); }
}
function go(view) { S.view = view; history.pushState({ view, step: S.step }, ''); render(); scrollTo(0, 0); }

document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]');
  if (el && A[el.dataset.act]) A[el.dataset.act](el, ev);
});
document.addEventListener('input', ev => {
  const el = ev.target, d = el.dataset;
  if (d.bind) {
    S.w[d.bind] = el.value; saveDraft();
    if (d.bind === 'task') { const b = $('#genBtn'), h = $('#genHint'); if (b) b.disabled = !el.value.trim(); if (h) h.hidden = !!el.value.trim(); }
  } else if (el.id === 'pText') {
    S.cur.prompt = el.value; refreshPromptInfo(); clearTimeout(pTimer); pTimer = setTimeout(persist, 600);
  } else if (d.var !== undefined) {
    S.cur.vals = S.cur.vals || {}; S.cur.vals[d.var] = el.value;
  } else if (d.q) {
    S[d.q] = el.value; const box = $(d.q === 'tplQ' ? '#tplList' : '#histList');
    if (box) box.innerHTML = d.q === 'tplQ' ? tplListHtml() : histListHtml();
  } else if (d.cfg) {
    cfg[d.cfg] = el.value.trim(); LS.set('cfg', cfg);
  }
});
addEventListener('popstate', ev => {
  const st = ev.state || { view: 'wizard', step: 0 };
  S.view = st.view; if (st.view === 'wizard') S.step = st.step || 0;
  render();
});
addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); S.installEvt = ev; if (S.view === 'config') render(); });
addEventListener('appinstalled', () => { S.installEvt = null; toast('GPEva zainstalowana'); });

let tTimer;
function toast(msg, ms = 2200) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(tTimer); tTimer = setTimeout(() => t.classList.remove('show'), ms);
}

(function init() {
  $('#dTarget').innerHTML = DATA.TARGETS.map(t => `<option value="${t.id}">${esc(t.label)}</option>`).join('');
  $('#dType').innerHTML = DATA.TYPES.map(t => `<option value="${t.id}">${esc(t.label)}</option>`).join('');
  $('#dlg').addEventListener('close', () => {
    if ($('#dlg').returnValue !== 'ok') return;
    const name = $('#dName').value.trim(), text = $('#dText').value.trim();
    if (!name || !text) { toast('Podaj nazwę i treść szablonu'); return; }
    S.tpl.unshift({ id: 'u' + uid(), cat: 'Moje', name, target: $('#dTarget').value, type: $('#dType').value, text });
    LS.set('tpl', S.tpl); toast('Zapisano w „Moje” szablony');
    if (S.view === 'templates') render();
  });
  history.replaceState({ view: 'wizard', step: 0 }, '');
  render();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
