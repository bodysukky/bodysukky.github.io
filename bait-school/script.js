/* ---------- Translations ---------- */
const I18N = {
  en: {
    'nav.courses': 'Courses', 'nav.program': 'Curriculum', 'nav.pricing': 'Pricing', 'nav.quiz': 'Find a course',
    'hero.pill': 'Winter cohort enrollment is open',
    'hero.title': 'From zero to your first <span class="grad">commit in production</span>',
    'hero.lead': 'Live classes with engineers from IT companies, a mentor on call every day and real projects in your portfolio. 7 months — and you are ready for interviews.',
    'hero.cta': 'Find a course in 1 minute', 'hero.cta2': 'See the curriculum',
    'hero.start': 'Cohort starts January 19:',
    'cd.d': 'days', 'cd.h': 'hours', 'cd.m': 'minutes', 'cd.s': 'seconds',
    'logos.title': 'Our graduates work at',
    'courses.kicker': '// courses', 'courses.title': 'Three tracks — one goal: a job in tech',
    'c1.text': 'HTML, CSS, JavaScript, React. Build websites and interfaces seen by millions.',
    'c2.text': 'Python, Django, SQL, APIs. Backend, automation and data basics.',
    'c3.text': 'Manual and automated testing. The fastest way into tech without deep coding.',
    'c.months7': '7 months', 'c.months8': '8 months', 'c.months5': '5 months',
    'c1.projects': '5 projects', 'c2.projects': '4 projects', 'c3.projects': '3 projects',
    'program.kicker': '// curriculum · Frontend', 'program.title': 'What you will learn',
    'program.note': 'Every module ends with a hands-on project for your portfolio.',
    'm1.t': 'Web basics', 'm1.w': '3 weeks', 'm1.d': 'Semantic HTML, CSS, Flexbox and Grid, responsive layout. Project: a landing page from a Figma mockup.',
    'm2.t': 'JavaScript', 'm2.w': '6 weeks', 'm2.d': 'Variables, functions, arrays, DOM, events, async, fetch. Project: a weather app using an API.',
    'm3.t': 'Developer tools', 'm3.w': '2 weeks', 'm3.d': 'Git and GitHub, npm, Vite, DevTools. Team work through pull requests.',
    'm4.t': 'React', 'm4.w': '8 weeks', 'm4.d': 'Components, state, hooks, routing, working with a server. Project: an online store.',
    'm5.t': 'Capstone and career', 'm5.w': '5 weeks', 'm5.d': 'Team project, CV, LinkedIn, mock interviews with HR and a tech lead.',
    'pricing.kicker': '// pricing', 'pricing.title': 'Choose how you learn',
    'p.month': '/ mo', 'p.choose': 'Choose',
    'p1.t': 'Self-paced', 'p1.f1': 'Recordings of all classes', 'p1.f2': 'Auto-graded homework', 'p1.f3': 'Student community',
    'p2.badge': 'Most popular', 'p2.t': 'With a mentor', 'p2.f1': 'Everything in Self-paced', 'p2.f2': 'Live classes twice a week', 'p2.f3': 'Code review from a mentor', 'p2.f4': 'Chat replies within 2 hours',
    'p3.t': 'Job guarantee', 'p3.f1': 'Everything in With a mentor', 'p3.f2': 'Career consultant', 'p3.f3': 'Money back if you don’t land a job within 6 months',
    'quiz.kicker': '// quiz · 3 questions', 'quiz.title': 'Which course fits you best?',
    'footer': '© 2026 Bait. Demo project for a portfolio.',
  },
};

// Quiz content per language. Each answer scores the three tracks: [frontend, python, qa].
const QUIZ = {
  uk: {
    questions: [
      { q: 'Що вам приносить найбільше задоволення?', a: [['Бачити гарний результат на екрані', [3, 0, 1]], ['Розв\'язувати логічні задачі', [0, 3, 1]], ['Знаходити, де щось зламалось', [1, 1, 3]]] },
      { q: 'Скільки часу на тиждень готові навчатися?', a: [['5–8 годин', [1, 0, 3]], ['10–15 годин', [3, 2, 1]], ['15+ годин', [2, 3, 0]]] },
      { q: 'Що звучить цікавіше?', a: [['Анімація кнопки, яку оцінять користувачі', [3, 0, 0]], ['Скрипт, що за секунду обробляє 10 000 рядків', [0, 3, 0]], ['Чекліст, що рятує реліз від багів', [0, 0, 3]]] },
    ],
    of: 'з', next: 'Далі',
    result: 'Вам підходить', again: 'Пройти ще раз', cta: 'Записатися на консультацію',
    why: ['Ви любите бачити результат своєї роботи — у фронтенді він на екрані з першого дня.', 'Вам подобається логіка й задачі — у Python ви будете будувати те, що працює «під капотом».', 'Ви уважні до деталей — у QA це головна суперсила, а вхід в IT найшвидший.'],
    done: 'Дякуємо! Менеджер напише вам протягом дня (демо).',
  },
  en: {
    questions: [
      { q: 'What do you enjoy the most?', a: [['Seeing a beautiful result on screen', [3, 0, 1]], ['Solving logic puzzles', [0, 3, 1]], ['Finding where something broke', [1, 1, 3]]] },
      { q: 'How many hours a week can you study?', a: [['5–8 hours', [1, 0, 3]], ['10–15 hours', [3, 2, 1]], ['15+ hours', [2, 3, 0]]] },
      { q: 'What sounds more exciting?', a: [['A button animation users will love', [3, 0, 0]], ['A script that processes 10,000 rows in a second', [0, 3, 0]], ['A checklist that saves a release from bugs', [0, 0, 3]]] },
    ],
    of: 'of', next: 'Next',
    result: 'Your best match is', again: 'Retake the quiz', cta: 'Book a free consultation',
    why: ['You like seeing the result of your work — in frontend it is on screen from day one.', 'You enjoy logic and problems — with Python you will build what runs under the hood.', 'You pay attention to detail — the key superpower in QA, and the fastest way into tech.'],
    done: 'Thanks! A manager will message you today (demo).',
  },
};
const TRACKS = ['Frontend', 'Python', 'QA'];

let lang = localStorage.getItem('bait-lang') || 'uk';

// Cache the Ukrainian markup so we can switch back without a second dictionary.
const nodes = document.querySelectorAll('[data-i18n]');
nodes.forEach(n => { n.dataset.uk = n.innerHTML; });

function applyLang(next) {
  lang = next;
  localStorage.setItem('bait-lang', lang);
  document.documentElement.lang = lang === 'uk' ? 'uk' : 'en';
  nodes.forEach(n => { n.innerHTML = lang === 'uk' ? n.dataset.uk : (I18N.en[n.dataset.i18n] ?? n.dataset.uk); });
  document.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('is-active', b.dataset.lang === lang));
  document.title = lang === 'uk' ? 'Байт — онлайн-школа програмування' : 'Bait — online coding school';
  renderQuiz();
}
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.lang)));

/* ---------- Countdown to Jan 19 (next occurrence) ---------- */
function nextStart() {
  const now = new Date();
  let start = new Date(now.getFullYear(), 0, 19, 19, 0, 0);
  if (start <= now) start = new Date(now.getFullYear() + 1, 0, 19, 19, 0, 0);
  return start;
}
const START = nextStart();
const cd = Object.fromEntries([...document.querySelectorAll('[data-cd]')].map(el => [el.dataset.cd, el]));
function tick() {
  let diff = Math.max(0, START - new Date()) / 1000;
  const parts = { d: Math.floor(diff / 86400), h: Math.floor(diff % 86400 / 3600), m: Math.floor(diff % 3600 / 60), s: Math.floor(diff % 60) };
  for (const k in parts) cd[k].textContent = String(parts[k]).padStart(2, '0');
}
tick();
setInterval(tick, 1000);

/* ---------- Typing code editor ---------- */
const SNIPPET = [
  ['kw', 'const '], ['var', 'student'], ['', ' = {\n'],
  ['', '  name: '], ['str', "'Ви'"], ['', ',\n'],
  ['', '  skills: ['], ['str', "'HTML'"], ['', ', '], ['str', "'CSS'"], ['', ', '], ['str', "'JS'"], ['', '],\n'],
  ['', '  ready: '], ['kw', 'true'], ['', ',\n};\n\n'],
  ['kw', 'if '], ['', '(student.ready) {\n'],
  ['', '  '], ['fn', 'getOffer'], ['', '('], ['str', "'Junior Frontend'"], ['', ');\n}'],
];
const codeEl = document.getElementById('code');
const outEl = document.getElementById('out');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

async function typeCode() {
  codeEl.innerHTML = '';
  outEl.classList.remove('is-visible');
  for (const [cls, text] of SNIPPET) {
    const span = document.createElement('span');
    if (cls) span.className = 't-' + cls;
    codeEl.appendChild(span);
    for (const ch of text) {
      span.textContent += ch;
      if (!reduced) await new Promise(r => setTimeout(r, ch === '\n' ? 120 : 28 + Math.random() * 40));
    }
  }
  outEl.innerHTML = '<span class="t-ok">✔</span> Offer received: Junior Frontend Developer 🎉';
  outEl.classList.add('is-visible');
  if (!reduced) setTimeout(typeCode, 5000);
}
typeCode();

/* ---------- Quiz ---------- */
const quizBody = document.getElementById('quizBody');
const quizBar = document.getElementById('quizBar');
let qIndex = 0;
let scores = [0, 0, 0];
let finished = false;

function renderQuiz() {
  const Q = QUIZ[lang];
  if (finished) return renderResult();
  const item = Q.questions[qIndex];
  quizBar.style.width = (qIndex / Q.questions.length * 100) + '%';
  quizBody.innerHTML = `
    <p class="quiz__step">${qIndex + 1} ${Q.of} ${Q.questions.length}</p>
    <h3 class="quiz__q">${item.q}</h3>
    <div class="quiz__answers">${item.a.map(([text], i) => `<button class="answer" data-i="${i}"><span>${String.fromCharCode(65 + i)}</span>${text}</button>`).join('')}</div>`;
}

function renderResult() {
  const Q = QUIZ[lang];
  const best = scores.indexOf(Math.max(...scores));
  quizBar.style.width = '100%';
  quizBody.innerHTML = `
    <div class="result">
      <p class="quiz__step">${Q.result}</p>
      <h3 class="result__title">${TRACKS[best]}</h3>
      <p class="result__why">${Q.why[best]}</p>
      <form class="result__form" id="leadForm" novalidate>
        <input type="tel" name="phone" placeholder="+380" aria-label="Phone">
        <button class="btn" type="submit">${Q.cta}</button>
      </form>
      <p class="result__msg" id="leadMsg" role="status"></p>
      <button class="link" id="retake">${Q.again}</button>
    </div>`;
  document.getElementById('retake').addEventListener('click', () => { qIndex = 0; scores = [0, 0, 0]; finished = false; renderQuiz(); });
  document.getElementById('leadForm').addEventListener('submit', e => {
    e.preventDefault();
    const input = e.target.elements.phone;
    const ok = /^\+?[\d\s()-]{10,}$/.test(input.value.trim());
    input.classList.toggle('is-invalid', !ok);
    if (ok) { document.getElementById('leadMsg').textContent = Q.done; e.target.reset(); }
  });
}

quizBody.addEventListener('click', e => {
  const btn = e.target.closest('.answer');
  if (!btn) return;
  const pts = QUIZ[lang].questions[qIndex].a[+btn.dataset.i][1];
  scores = scores.map((s, i) => s + pts[i]);
  btn.classList.add('is-picked');
  setTimeout(() => {
    qIndex++;
    if (qIndex >= QUIZ[lang].questions.length) finished = true;
    renderQuiz();
  }, 250);
});

/* ---------- Modules: one open at a time ---------- */
const modules = document.querySelectorAll('#modules details');
modules.forEach(d => d.addEventListener('toggle', () => { if (d.open) modules.forEach(o => o !== d && (o.open = false)); }));

applyLang(lang);
