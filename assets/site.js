// Script partilhado pelas duas versões do site (PT em / e EN em /en/).
// O idioma vem de <html lang>, por isso as mensagens ficam aqui nas duas línguas.
(function () {
  const LANG = document.documentElement.lang.startsWith('en') ? 'en' : 'pt';
  const LANG_KEY = 'andy.lang';

  const T = {
    pt: {
      empty: 'Escreve o teu e-mail para entrares na lista.',
      invalid: 'Esse e-mail não parece válido. Confirma se está bem escrito.',
      sending: 'A enviar…',
      failed: 'Não foi possível registar agora. Tenta outra vez daqui a pouco.',
      inTitle: (n) => `Estás dentro${n ? ', ' + n : ''}! 🎉`,
      inBody: (e) => `Obrigado por te juntares. Vamos escrever-te para ${e} assim que o Andy estiver pronto a instalar.`,
      againTitle: (n) => `Já estavas na lista${n ? ', ' + n : ''}!`,
      againBody: (e) => `Vamos avisar-te em ${e} quando o acesso abrir.`,
    },
    en: {
      empty: 'Enter your e-mail to join the waitlist.',
      invalid: "That e-mail doesn't look right. Please check it.",
      sending: 'Sending…',
      failed: "We couldn't sign you up right now. Please try again in a moment.",
      inTitle: (n) => `You're in${n ? ', ' + n : ''}! 🎉`,
      inBody: (e) => `Thanks for joining. We'll write to ${e} as soon as Andy is ready to install.`,
      againTitle: (n) => `You were already on the list${n ? ', ' + n : ''}!`,
      againBody: (e) => `We'll let you know at ${e} when access opens.`,
    },
  }[LANG];

  // ---------- Idioma ----------
  // Guarda a escolha feita no seletor PT/EN: a partir daí manda sempre.
  document.querySelectorAll('[data-lang]').forEach((a) => {
    const active = a.dataset.lang === LANG;
    a.classList.add(...(active ? ['bg-white/10', 'text-white'] : ['text-white/50', 'hover:text-white/80']));
    if (active) a.setAttribute('aria-current', 'page');
    a.addEventListener('click', () => {
      try { localStorage.setItem(LANG_KEY, a.dataset.lang); } catch { /* sem armazenamento */ }
    });
  });
  // (o redirecionamento da primeira visita está no <head> da página PT)

  // ---------- Lista de espera ----------
  /*
   * URL do formulário no Formspree (o Formspree envia um e-mail por cada inscrição).
   * Os pedidos vão por POST com os campos "email" e "lang".
   * Vazio = só guarda no localStorage deste browser.
   */
  const WAITLIST_ENDPOINT = 'https://formspree.io/f/mzedkdoe';
  const STORAGE_KEY = 'andy.waitlist';
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function readList() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch { return []; }
  }
  function writeList(list) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch { /* armazenamento indisponível */ }
  }
  function displayName(email) {
    const local = email.split('@')[0].split(/[._+-]/)[0];
    return local ? local.charAt(0).toUpperCase() + local.slice(1) : '';
  }

  function showSuccess(container, email, alreadyIn) {
    const node = document.getElementById('success-template').content.cloneNode(true);
    const name = displayName(email);
    node.querySelector('[data-title]').textContent = alreadyIn ? T.againTitle(name) : T.inTitle(name);
    node.querySelector('[data-body]').textContent = alreadyIn ? T.againBody(email) : T.inBody(email);
    container.replaceChildren(node);
  }

  // Se este browser já se inscreveu, as duas zonas mostram logo o estado de sucesso.
  function syncAll(email, alreadyIn) {
    document.querySelectorAll('[data-waitlist]').forEach((c) => showSuccess(c, email, alreadyIn));
  }

  document.querySelectorAll('[data-waitlist]').forEach((container) => {
    const form = container.querySelector('form');
    const input = form.querySelector('input[type="email"]');
    const button = form.querySelector('button');
    const label = button.querySelector('[data-label]');
    const error = container.querySelector('[data-error]');

    function setError(msg) {
      error.textContent = msg;
      error.classList.toggle('hidden', !msg);
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
    input.addEventListener('input', () => setError(''));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = input.value.trim().toLowerCase();
      if (!email) return setError(T.empty);
      if (!EMAIL_RE.test(email)) return setError(T.invalid);

      const list = readList();
      if (list.some((r) => r.email === email)) return syncAll(email, true);

      const original = label.textContent;
      button.disabled = true;
      label.textContent = T.sending;
      try {
        if (WAITLIST_ENDPOINT) {
          const body = new FormData();
          body.append('email', email);
          body.append('lang', LANG);
          body.append('_gotcha', form.elements._gotcha ? form.elements._gotcha.value : '');
          const res = await fetch(WAITLIST_ENDPOINT, { method: 'POST', body, headers: { Accept: 'application/json' } });
          if (!res.ok) throw new Error(res.status);
        }
        list.push({ email, joinedAt: new Date().toISOString() });
        writeList(list);
        syncAll(email, false);
      } catch {
        setError(T.failed);
        button.disabled = false;
        label.textContent = original;
      }
    });
  });

  const existing = readList();
  if (existing.length) syncAll(existing[existing.length - 1].email, true);

  // ---------- Ampliar capturas ----------
  // No telemóvel as capturas ficam pequenas: um toque abre-as ao tamanho real
  // (com scroll se não couberem). Num ecrã grande cabem inteiras.
  const lb = document.getElementById('lightbox');
  if (lb && typeof lb.showModal === 'function') {
    const lbImg = lb.querySelector('img');
    const open = (img) => {
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
      lbImg.style.width = (img.dataset.w || img.naturalWidth) + 'px';
      lb.showModal();
      const sc = lb.querySelector('[data-lb-scroll]');
      sc.scrollLeft = 0; sc.scrollTop = 0;
    };
    document.querySelectorAll('img[data-zoom]').forEach((img) => {
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      img.addEventListener('click', () => open(img));
      img.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); }
      });
    });
    lb.addEventListener('click', (e) => {
      if (e.target === lb || e.target.closest('[data-lb-close]') || e.target.hasAttribute('data-lb-scroll')) lb.close();
    });
    lb.addEventListener('close', () => { lbImg.removeAttribute('src'); });
  }

  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
