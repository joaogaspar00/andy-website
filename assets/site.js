// Script partilhado pelas duas versões do site (PT em / e EN em /en/).
// O idioma vem de <html lang>, por isso os textos ficam aqui nas duas línguas.
(function () {
  const LANG = document.documentElement.lang.startsWith('en') ? 'en' : 'pt';
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- Idioma: marca o ativo e guarda a escolha ----------
  document.querySelectorAll('[data-lang]').forEach((a) => {
    if (a.dataset.lang === LANG) a.setAttribute('aria-current', 'page');
    a.addEventListener('click', () => { try { localStorage.setItem('andy.lang', a.dataset.lang); } catch { /* sem armazenamento */ } });
  });

  // ---------- Menos movimento: troca as animações pela imagem final ----------
  const anims = [...document.querySelectorAll('img[data-still]')].map((img) => ({ img, anim: img.getAttribute('src') }));
  const syncMotion = () => anims.forEach(({ img, anim }) => { img.src = REDUCED.matches ? img.dataset.still : anim; });
  if (REDUCED.matches) syncMotion();
  REDUCED.addEventListener('change', syncMotion);

  // ---------- Lista de espera (Formspree) ----------
  const W = {
    pt: {
      empty: 'Escreve o teu e-mail para entrares na lista.',
      invalid: 'Esse e-mail não parece válido. Confirma se está bem escrito.',
      sending: 'A enviar…',
      failed: 'Não foi possível registar agora. Tenta outra vez daqui a pouco.',
      inTitle: (n) => `Estás dentro${n ? ', ' + n : ''}!`,
      inBody: (e) => `Obrigado. Vamos escrever-te para ${e} assim que o Andy estiver pronto a instalar.`,
      againTitle: (n) => `Já estavas na lista${n ? ', ' + n : ''}!`,
      againBody: (e) => `Vamos avisar-te em ${e} quando o acesso abrir.`,
    },
    en: {
      empty: 'Enter your e-mail to join the waitlist.',
      invalid: "That e-mail doesn't look right. Please check it.",
      sending: 'Sending…',
      failed: "We couldn't sign you up right now. Please try again in a moment.",
      inTitle: (n) => `You're in${n ? ', ' + n : ''}!`,
      inBody: (e) => `Thanks. We'll write to ${e} as soon as Andy is ready to install.`,
      againTitle: (n) => `You were already on the list${n ? ', ' + n : ''}!`,
      againBody: (e) => `We'll let you know at ${e} when access opens.`,
    },
  }[LANG];
  const ENDPOINT = 'https://formspree.io/f/mzedkdoe';
  const KEY = 'andy.waitlist';
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const readList = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const writeList = (l) => { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* sem armazenamento */ } };
  const nameOf = (e) => { const s = e.split('@')[0].split(/[._+-]/)[0]; return s ? s[0].toUpperCase() + s.slice(1) : ''; };
  function showSuccess(email, again) {
    document.querySelectorAll('[data-waitlist]').forEach((c) => {
      const node = document.getElementById('success-template').content.cloneNode(true);
      node.querySelector('[data-title]').textContent = again ? W.againTitle(nameOf(email)) : W.inTitle(nameOf(email));
      node.querySelector('[data-body]').textContent = again ? W.againBody(email) : W.inBody(email);
      c.replaceChildren(node);
    });
  }
  document.querySelectorAll('[data-waitlist]').forEach((c) => {
    const form = c.querySelector('form'), input = form.querySelector('input[type="email"]');
    const button = form.querySelector('button'), label = button.querySelector('[data-label]'), error = c.querySelector('[data-error]');
    const setError = (m) => { error.textContent = m; error.hidden = !m; input.setAttribute('aria-invalid', m ? 'true' : 'false'); };
    input.addEventListener('input', () => setError(''));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = input.value.trim().toLowerCase();
      if (!email) return setError(W.empty);
      if (!EMAIL_RE.test(email)) return setError(W.invalid);
      const list = readList();
      if (list.some((r) => r.email === email)) return showSuccess(email, true);
      const original = label.textContent;
      button.disabled = true; label.textContent = W.sending;
      try {
        const body = new FormData();
        body.append('email', email); body.append('lang', LANG); body.append('_gotcha', form.elements._gotcha.value);
        const res = await fetch(ENDPOINT, { method: 'POST', body, headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(res.status);
        list.push({ email, joinedAt: new Date().toISOString() }); writeList(list);
        showSuccess(email, false);
      } catch {
        setError(W.failed); button.disabled = false; label.textContent = original;
      }
    });
  });
  const saved = readList();
  if (saved.length) showSuccess(saved[saved.length - 1].email, true);

  // ---------- Demo: um agente a trabalhar ----------
  const D = {
    pt: {
      ui: { folder: 'Pasta:', working: '… a trabalhar', empty: 'O resultado aparece aqui.\nNada fica feito sem o teu OK.', deny: 'Recusar', allow: '✓ Permitir', doneTitle: '✓ Feito', replay: 'Ver outra vez',
            sWork: 'Agente a trabalhar…', sAsk: 'À tua espera', sDone: '✓ Feito', create: 'O agente quer criar', run: 'O agente quer correr um comando:', edit: 'O agente quer editar' },
      list: [
        { label: 'Professora', title: 'Preparar a aula de quinta', folder: 'Escola/Matemática 9.º ano', prompt: 'Com base nos apontamentos da última aula, prepara o plano da aula de quinta e uma ficha com 10 exercícios.',
          steps: [['Leu', 'aula-12-equacoes.md'], ['Leu', 'programa-9-ano.pdf'], ['Escreveu o plano e a ficha', '2 ficheiros']], ask: 'create', obj: 'aula-13.md e ficha-13.md',
          preview: 'Aula 13 · Sistemas de equações\n1. Revisão (10 min)\n2. Método de substituição\nFicha: 10 exercícios, do mais fácil ao mais difícil', done: 'O plano e a ficha estão na pasta da turma, prontos a imprimir.' },
        { label: 'Investigador', title: 'Resumir os artigos da semana', folder: 'Investigação/Artigos', prompt: 'Lê os PDFs novos desta pasta e faz uma tabela com o objetivo, o método e a conclusão de cada um.',
          steps: [['Encontrou', '6 PDFs novos'], ['Leu cada artigo', ''], ['Montou a tabela', '6 linhas · 3 colunas']], ask: 'create', obj: 'revisao-artigos.md',
          preview: 'Artigo · Objetivo · Método · Conclusão\nSilva 2026 · medir o efeito… · inquérito · …\n… e mais 5', done: 'A tabela ficou junto aos artigos, com a referência de cada um.' },
        { label: 'Freelancer', title: 'Arrumar os ficheiros dos clientes', folder: 'Trabalho/Clientes', prompt: 'Separa os ficheiros soltos por cliente e dá-lhes nomes com a data à frente.',
          steps: [['Listou', '41 ficheiros soltos'], ['Identificou o cliente de cada um', ''], ['Preparou 5 pastas', 'uma por cliente']], ask: 'run', obj: 'mover 41 ficheiros',
          preview: '2026-12-02 Logótipo final.png → Atelier Sol\n2026-12-09 Orçamento.pdf → Café Central\n… e mais 39', done: 'Os 41 ficheiros estão arrumados por cliente, com a data no nome.' },
        { label: 'Gestora de equipa', title: 'Resumo da semana', folder: 'Notas', prompt: 'Junta as notas das reuniões desta semana numa página, com as decisões e o que ficou por fazer.',
          steps: [['Procurou nas notas', '#reunião · 5 notas'], ['Leu', 'segunda.md, quarta.md, quinta.md…'], ['Separou decisões e pendentes', '']], ask: 'create', obj: 'resumo-semana.md',
          preview: 'Decisões\n• Novo horário das reuniões a partir de janeiro\nPor fazer\n• Marcar a avaliação do trimestre (tu)', done: 'O resumo ficou nas tuas notas, ligado às reuniões de onde veio.' },
        { label: 'Programador', title: 'Corrigir o erro do login', folder: 'Projetos/app', prompt: 'Há quem fique sem sessão a meio do dia. Descobre porquê e corrige.',
          steps: [['Leu', 'LoginForm.tsx'], ['Procurou', 'validateSession'], ['Encontrou a causa', 'sessão expirada não renovada']], ask: 'edit', obj: 'session.ts  +4 −2',
          preview: '− if (token) return user\n+ if (token && !expired(token)) return user\n+ else return refresh(token)', done: 'Erro corrigido. Podes rever o diff e fazer merge.' },
      ],
    },
    en: {
      ui: { folder: 'Folder:', working: '… working', empty: 'The result shows up here.\nNothing gets done without your OK.', deny: 'Deny', allow: '✓ Allow', doneTitle: '✓ Done', replay: 'Play again',
            sWork: 'Agent working…', sAsk: 'Waiting for you', sDone: '✓ Done', create: 'The agent wants to create', run: 'The agent wants to run a command:', edit: 'The agent wants to edit' },
      list: [
        { label: 'Teacher', title: "Prepare Thursday's lesson", folder: 'School/Maths Year 9', prompt: "Using the notes from the last lesson, prepare Thursday's lesson plan and a worksheet with 10 exercises.",
          steps: [['Read', 'lesson-12-equations.md'], ['Read', 'year-9-syllabus.pdf'], ['Wrote the plan and the worksheet', '2 files']], ask: 'create', obj: 'lesson-13.md and worksheet-13.md',
          preview: 'Lesson 13 · Systems of equations\n1. Recap (10 min)\n2. Substitution method\nWorksheet: 10 exercises, easiest to hardest', done: "The plan and the worksheet are in the class folder, ready to print." },
        { label: 'Researcher', title: "Summarise this week's papers", folder: 'Research/Papers', prompt: 'Read the new PDFs in this folder and make a table with the aim, method and conclusion of each one.',
          steps: [['Found', '6 new PDFs'], ['Read each paper', ''], ['Built the table', '6 rows · 3 columns']], ask: 'create', obj: 'paper-review.md',
          preview: 'Paper · Aim · Method · Conclusion\nSilva 2026 · measure the effect… · survey · …\n… and 5 more', done: 'The table sits next to the papers, with each reference.' },
        { label: 'Freelancer', title: 'Sort the client files', folder: 'Work/Clients', prompt: 'Sort the loose files by client and rename them with the date first.',
          steps: [['Listed', '41 loose files'], ['Worked out the client for each', ''], ['Prepared 5 folders', 'one per client']], ask: 'run', obj: 'move 41 files',
          preview: '2026-12-02 Final logo.png → Sun Studio\n2026-12-09 Quote.pdf → Central Café\n… and 39 more', done: 'All 41 files are sorted by client, with the date in the name.' },
        { label: 'Team manager', title: 'Weekly summary', folder: 'Notes', prompt: "Put this week's meeting notes on one page, with the decisions and what's still open.",
          steps: [['Searched the notes', '#meeting · 5 notes'], ['Read', 'monday.md, wednesday.md, thursday.md…'], ['Split decisions and open items', '']], ask: 'create', obj: 'weekly-summary.md',
          preview: 'Decisions\n• New meeting schedule from January\nOpen\n• Book the quarter review (you)', done: 'The summary is in your notes, linked to the meetings it came from.' },
        { label: 'Developer', title: 'Fix the login bug', folder: 'Projects/app', prompt: 'Some people lose their session midway through the day. Find out why and fix it.',
          steps: [['Read', 'LoginForm.tsx'], ['Searched', 'validateSession'], ['Found the cause', 'expired session not refreshed']], ask: 'edit', obj: 'session.ts  +4 −2',
          preview: '− if (token) return user\n+ if (token && !expired(token)) return user\n+ else return refresh(token)', done: 'Bug fixed. You can review the diff and merge.' },
      ],
    },
  }[LANG];
  const tabs = document.querySelector('[data-demo-tabs]');
  if (tabs) {
    const $ = (k) => document.querySelector(`[data-demo="${k}"]`);
    const STATUS = { work: ['#93c5fd', 'rgba(147,197,253,.12)'], ask: ['#fbbf24', 'rgba(251,191,36,.12)'], done: ['#6ee7b7', 'rgba(16,185,129,.12)'] };
    let cur = 0, step = 0, approved = false, timer = null;
    $('folderLabel').textContent = D.ui.folder;
    $('empty').style.whiteSpace = 'pre-line'; $('empty').textContent = D.ui.empty;
    $('deny').textContent = D.ui.deny; $('allow').textContent = D.ui.allow;
    $('doneTitle').textContent = D.ui.doneTitle; $('replay').textContent = D.ui.replay;
    const buttons = D.list.map((s, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = s.label;
      b.style.cssText = 'min-height:44px;padding:10px 18px;border-radius:99px;font:inherit;font-size:15px;font-weight:600;cursor:pointer';
      b.addEventListener('click', () => start(i));
      tabs.append(b); return b;
    });
    function render() {
      const s = D.list[cur], total = s.steps.length, ready = step >= total;
      const state = !ready ? 'work' : approved ? 'done' : 'ask';
      buttons.forEach((b, i) => {
        const on = i === cur;
        b.setAttribute('aria-pressed', on);
        b.style.background = on ? '#f5f3f4' : 'transparent'; b.style.color = on ? '#0b090a' : '#d6cfd2';
        b.style.border = '1px solid ' + (on ? '#f5f3f4' : 'rgba(255,255,255,.18)');
      });
      $('title').textContent = s.title; $('folder').textContent = s.folder; $('prompt').textContent = s.prompt;
      const st = $('status');
      st.textContent = { work: D.ui.sWork, ask: D.ui.sAsk, done: D.ui.sDone }[state];
      [st.style.color, st.style.background] = STATUS[state];
      const steps = $('steps'); steps.replaceChildren();
      s.steps.slice(0, step).forEach(([verb, obj]) => {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;gap:10px;align-items:baseline;background:#1b1719;border-radius:10px;padding:10px 14px;font-size:14px;line-height:1.45';
        const ok = document.createElement('span'); ok.style.color = '#6ee7b7'; ok.textContent = '✓';
        const txt = document.createElement('span'); txt.textContent = verb + ' ';
        const code = document.createElement('span'); code.style.cssText = "font-family:'JetBrains Mono',monospace;font-size:13px;color:#e8e2e4"; code.textContent = obj;
        txt.append(code); row.append(ok, txt); steps.append(row);
      });
      if (!ready) {
        const w = document.createElement('div');
        w.style.cssText = 'background:#1b1719;border:1px solid rgba(147,197,253,.4);border-radius:10px;padding:10px 14px;font-size:14px;color:#93c5fd';
        w.textContent = D.ui.working; steps.append(w);
      }
      $('empty').hidden = ready; $('ask').hidden = state !== 'ask'; $('done').hidden = state !== 'done';
      $('askText').textContent = D.ui[s.ask]; $('askObj').textContent = s.obj; $('preview').textContent = s.preview; $('doneText').textContent = s.done;
    }
    function start(i) {
      clearInterval(timer); cur = i; approved = false;
      const total = D.list[i].steps.length;
      step = REDUCED.matches ? total : 0; render();
      if (!REDUCED.matches) timer = setInterval(() => { step++; render(); if (step >= total) clearInterval(timer); }, 1100);
    }
    $('allow').addEventListener('click', () => { approved = true; render(); });
    $('deny').addEventListener('click', () => start(cur));
    $('replay').addEventListener('click', () => start(cur));
    // só começa a animar quando a demo aparece no ecrã
    let started = false;
    new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting) && !started) { started = true; start(0); o.disconnect(); } }, { threshold: 0.3 }).observe(tabs);
    step = D.list[0].steps.length; render();
  }

  // ---------- Ampliar imagens ----------
  const lb = document.getElementById('lightbox');
  if (lb && typeof lb.showModal === 'function') {
    const lbImg = lb.querySelector('img'), sc = lb.querySelector('[data-lb-scroll]');
    const open = (img) => { lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt; lbImg.style.width = img.dataset.w + 'px'; lb.showModal(); sc.scrollLeft = 0; sc.scrollTop = 0; };
    document.querySelectorAll('img[data-zoom]').forEach((img) => {
      img.tabIndex = 0; img.setAttribute('role', 'button');
      img.addEventListener('click', () => open(img));
      img.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); } });
    });
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target === sc || e.target.closest('[data-lb-close]')) lb.close(); });
    lb.addEventListener('close', () => lbImg.removeAttribute('src'));
  }

  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
