/* ============================================================
   APP.JS — Router, chargeur de contenu, i18n, RTL
   ============================================================ */

'use strict';

/* ---------- Config ---------- */

const LANGS = ['ar', 'fr', 'en'];
const DEFAULT_LANG = 'ar';

// Noms d'affichage pour les étiquettes de type de page
const TYPE_LABELS = {
  'texte-salle': {
    fr: 'Texte de salle',
    en: 'Room text',
    ar: 'نص القاعة'
  },
  'pour-aller-plus-loin': {
    fr: 'Pour aller plus loin',
    en: 'Further reading',
    ar: 'لمعرفة المزيد'
  },
  cartel: {
    fr: 'Cartel développé',
    en: 'Extended label',
    ar: 'بطاقة تعريفية موسعة'
  },
  focus: {
    fr: 'Focus',
    en: 'Focus',
    ar: 'تركيز'
  }
};

// Labels du tableau cartel selon la langue
const CARTEL_FIELD_LABELS = {
  fr: {
    artist: 'Artiste',
    title_work: 'Titre',
    date: 'Date',
    medium: 'Technique',
    dimensions: 'Dimensions',
    collection: 'Collection'
  },
  en: {
    artist: 'Artist',
    title_work: 'Title',
    date: 'Date',
    medium: 'Medium',
    dimensions: 'Dimensions',
    collection: 'Collection'
  },
  ar: {
    artist: 'الفنان',
    title_work: 'العنوان',
    date: 'التاريخ',
    medium: 'التقنية',
    dimensions: 'الأبعاد',
    collection: 'المجموعة'
  }
};

const EXTENDED_TITLE = {
  fr: 'En savoir plus sur cette œuvre',
  en: 'More about this work',
  ar: 'معرفة المزيد عن هذا العمل'
};

const RELATED_PAGES_TITLE = {
  fr: 'Approfondir ce chapitre',
  en: 'Explore this chapter',
  ar: 'استكشف هذا الفصل'
};

const NAV_LABELS = {
  fr: { back: 'Retour au chapitre', next: 'Suivant', nextChapter: 'Chapitre suivant', prevChapter: 'Chapitre précédent' },
  en: { back: 'Back to chapter', next: 'Next', nextChapter: 'Next chapter', prevChapter: 'Previous chapter' },
  ar: { back: 'العودة إلى الفصل', next: 'التالي', nextChapter: 'الفصل التالي', prevChapter: 'الفصل السابق' }
};

const NOT_FOUND = {
  fr: 'Page introuvable',
  en: 'Page not found',
  ar: 'الصفحة غير موجودة'
};

const NOT_FOUND_MSG = {
  fr: 'Le contenu demandé n\'existe pas ou n\'est pas encore disponible.',
  en: 'The requested content does not exist or is not yet available.',
  ar: 'المحتوى المطلوب غير موجود أو غير متاح بعد.'
};

/* ---------- État de l'application ---------- */
let currentRoute = null; // { lang, chapter, type, slug }

/* ---------- Utilitaires ---------- */

function parseHash(hash) {
  // Format: #/{lang}/{chapter}/{type}/{slug?}
  // Ex: #/fr/ch4/focus/belkahia  ou  #/fr/ch1/texte-salle
  const raw = hash.startsWith('#') ? hash.slice(1) : hash;
  const parts = raw.split('/').filter(Boolean);
  // parts[0] = lang, parts[1] = chapter, parts[2] = type, parts[3] = slug (optionnel)
  if (parts.length < 3) return null;
  return {
    lang:    parts[0],
    chapter: parts[1],
    type:    parts[2],
    slug:    parts[3] || null
  };
}

function buildHash(lang, chapter, type, slug) {
  let h = `#/${lang}/${chapter}/${type}`;
  if (slug) h += `/${slug}`;
  return h;
}

function buildContentPath(chapter, type, slug) {
  // Ex: content/ch4/focus-belkahia.json  ou  content/ch1/texte-salle.json
  const filename = slug ? `${type}-${slug}.json` : `${type}.json`;
  return `content/${chapter}/${filename}`;
}

function applyLang(lang) {
  const isRTL = lang === 'ar';
  document.documentElement.lang = lang;
  document.body.classList.toggle('rtl', isRTL);
  document.body.dir = isRTL ? 'rtl' : 'ltr';

  // Mettre à jour les boutons de langue
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });
}

function applyChapter(chapter) {
  // Retirer toutes les classes chapter-* précédentes
  document.body.className = document.body.className
    .replace(/\bchapter-\S+/g, '')
    .trim();
  if (chapter) {
    document.body.classList.add(`chapter-${chapter}`);
  }
}

function renderHTML(html) {
  document.getElementById('content').innerHTML = html;
  // Scroll en haut à chaque changement de page
  window.scrollTo(0, 0);
}

function showLoading() {
  document.getElementById('content').innerHTML =
    '<div class="loading"><div class="loading-spinner"></div></div>';
}

/* ---------- Rendu des types de page ---------- */

function render404(lang) {
  renderHTML(`
    <div class="page-404">
      <h1>404</h1>
      <p>${NOT_FOUND[lang] || NOT_FOUND.fr}</p>
      <p style="margin-top:.5rem;font-size:.9rem">${NOT_FOUND_MSG[lang] || NOT_FOUND_MSG.fr}</p>
    </div>
  `);
}

function renderTexteSalle(data, lang) {
  const d = data[lang] || data[DEFAULT_LANG] || {};
  const label = TYPE_LABELS['texte-salle'][lang] || TYPE_LABELS['texte-salle'].fr;
  const chapterLabel = data.chapter_label?.[lang] || '';

  // Cartes de navigation vers les autres rubriques du chapitre
  let relatedHtml = '';
  if (data.related_pages && data.related_pages.length > 0) {
    const cardsHtml = data.related_pages.map(page => {
      const pageLabel = page.label?.[lang] || page.label?.fr || '';
      const typeLabel = TYPE_LABELS[page.type]?.[lang] || TYPE_LABELS[page.type]?.fr || '';
      const href = buildHash(lang, data.chapter, page.type, page.slug || null);
      return `
        <a href="${href}" class="related-page-card">
          <div class="related-page-card-icon" aria-hidden="true">${getTypeIcon(page.type)}</div>
          <div class="related-page-card-text">
            <div class="related-page-card-type">${typeLabel}</div>
            <div class="related-page-card-label">${pageLabel}</div>
          </div>
        </a>
      `;
    }).join('');
    relatedHtml = `
      <div class="related-pages">
        <p class="related-pages-title">${RELATED_PAGES_TITLE[lang] || RELATED_PAGES_TITLE.fr}</p>
        <div class="related-pages-grid">${cardsHtml}</div>
      </div>
    `;
  }

  renderHTML(`
    <article class="page-texte-salle">
      ${chapterLabel ? `<p class="chapter-label">${chapterLabel}</p>` : ''}
      <span class="page-tag">${label}</span>
      <h1 class="page-title">${d.title || ''}</h1>
      <div class="page-body">${formatBody(d.body || '')}</div>
      ${relatedHtml}
      ${renderPageNav(lang, data.chapter, 'texte-salle', null)}
    </article>
  `);
}

function getTypeIcon(type) {
  const icons = {
    'texte-salle': 'TS',
    'pour-aller-plus-loin': '+',
    'cartel': '🖼',
    'focus': '🔍'
  };
  return icons[type] || '→';
}

function renderPourAllerPlusLoin(data, lang) {
  const d = data[lang] || data[DEFAULT_LANG] || {};
  const label = TYPE_LABELS['pour-aller-plus-loin'][lang] || TYPE_LABELS['pour-aller-plus-loin'].fr;
  const chapterLabel = data.chapter_label?.[lang] || '';

  renderHTML(`
    <article class="page-pour-aller-plus-loin">
      ${chapterLabel ? `<p class="chapter-label">${chapterLabel}</p>` : ''}
      <span class="page-tag">${label}</span>
      <div class="page-header">
        <div class="page-icon" aria-hidden="true">+</div>
        <div>
          <h1 class="page-title">${d.title || ''}</h1>
          ${d.subtitle ? `<p class="page-subtitle">${d.subtitle}</p>` : ''}
        </div>
      </div>
      <div class="page-body">${formatBody(d.body || '')}</div>
      ${renderPageNav(lang, data.chapter, 'pour-aller-plus-loin', null)}
    </article>
  `);
}

function renderCartel(data, lang) {
  const d = data[lang] || data[DEFAULT_LANG] || {};
  const label = TYPE_LABELS['cartel'][lang] || TYPE_LABELS['cartel'].fr;
  const fieldLabels = CARTEL_FIELD_LABELS[lang] || CARTEL_FIELD_LABELS.fr;
  const extTitle = EXTENDED_TITLE[lang] || EXTENDED_TITLE.fr;
  const chapterLabel = data.chapter_label?.[lang] || '';
  const cartelFields = ['artist', 'title_work', 'date', 'medium', 'dimensions', 'collection'];

  function buildCartelTable(work) {
    const rows = cartelFields
      .filter(f => work[f])
      .map(f => `<tr><td>${fieldLabels[f]}</td><td>${work[f]}</td></tr>`)
      .join('');
    return rows ? `<table class="cartel-table"><tbody>${rows}</tbody></table>` : '';
  }

  if (Array.isArray(d.works)) {
    // Plusieurs œuvres par cartel
    const worksHtml = d.works.map((work, i) => `
      ${i > 0 ? '<hr class="work-divider" />' : ''}
      ${work.image ? `<div class="artwork-image-wrap"><img class="artwork-image" src="${work.image}" alt="${work.title_work || ''}" loading="lazy" /></div>` : ''}
      <h2 class="work-title">${work.title_work || ''}</h2>
      ${buildCartelTable(work)}
    `).join('');

    renderHTML(`
      <article class="page-cartel">
        ${chapterLabel ? `<p class="chapter-label">${chapterLabel}</p>` : ''}
        <span class="page-tag">${label}</span>
        <h1 class="page-title">${d.title || ''}</h1>
        ${worksHtml}
        ${d.extended_text ? `
          <hr class="page-divider" />
          <h2 class="cartel-extended-title">${extTitle}</h2>
          <div class="cartel-extended">${formatBody(d.extended_text)}</div>
        ` : ''}
        ${renderPageNav(lang, data.chapter, 'cartel', data.slug)}
      </article>
    `);
  } else {
    // Œuvre unique (comportement existant)
    const cartelRows = cartelFields
      .filter(f => d[f])
      .map(f => `<tr><td>${fieldLabels[f]}</td><td>${d[f]}</td></tr>`)
      .join('');
    const imageHtml = data.image
      ? `<img class="artwork-image" src="${data.image}" alt="${d.title_work || ''}" loading="lazy" />`
      : `<span>${d.title_work || ''}</span>`;
    const imageWrapClass = data.image ? 'artwork-image-wrap' : 'artwork-image-wrap no-image';

    renderHTML(`
      <article class="page-cartel">
        <div class="${imageWrapClass}">${imageHtml}</div>
        ${chapterLabel ? `<p class="chapter-label">${chapterLabel}</p>` : ''}
        <span class="page-tag">${label}</span>
        <h1 class="page-title">${d.title_work || ''}</h1>
        <p class="artist-name">${d.artist || ''}</p>
        ${cartelRows ? `<table class="cartel-table"><tbody>${cartelRows}</tbody></table>` : ''}
        ${d.cartel_text ? `<div class="cartel-notice">${formatBody(d.cartel_text)}</div>` : ''}
        ${d.extended_text ? `
          <hr class="page-divider" />
          <h2 class="cartel-extended-title">${extTitle}</h2>
          <div class="cartel-extended">${formatBody(d.extended_text)}</div>
        ` : ''}
        ${renderPageNav(lang, data.chapter, 'cartel', data.slug)}
      </article>
    `);
  }
}

function renderFocus(data, lang) {
  const d = data[lang] || data[DEFAULT_LANG] || {};
  const label = TYPE_LABELS['focus'][lang] || TYPE_LABELS['focus'].fr;
  const chapterLabel = data.chapter_label?.[lang] || '';

  renderHTML(`
    <article class="page-focus">
      ${chapterLabel ? `<p class="chapter-label">${chapterLabel}</p>` : ''}
      <span class="page-tag">${label}</span>
      <h1 class="page-title">${d.title || ''}</h1>
      ${d.subtitle ? `<p class="page-subtitle">${d.subtitle}</p>` : ''}
      <div class="page-body">${formatBody(d.body || '')}</div>
      ${renderPageNav(lang, data.chapter, 'focus', data.slug)}
    </article>
  `);
}

// Convertit un texte brut (avec \n\n pour les paragraphes) en HTML
function formatBody(text) {
  if (!text) return '';
  // Si le texte contient déjà des balises HTML, on le retourne tel quel
  if (/<[a-z][\s\S]*>/i.test(text)) return text;
  // Sinon, on convertit les doubles sauts de ligne en paragraphes
  return text.split(/\n\n+/)
    .map(p => p.trim())
    .filter(Boolean)
    .map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`)
    .join('');
}

/* ---------- Navigation prev/next ---------- */

function getPageNavigation(chapter, type, slug) {
  const chIndex = MENU_STRUCTURE.findIndex(ch => ch.chapter === chapter);
  if (chIndex === -1) return null;

  const ch = MENU_STRUCTURE[chIndex];
  const isChapterPage = type === 'texte-salle' && !slug;

  // Toutes les pages du chapitre dans l'ordre : texte-salle en premier, puis les autres
  const subPages = ch.pages.filter(p => p.type !== 'texte-salle');

  let prev = null;
  let next = null;

  if (isChapterPage) {
    // Sur la page chapitre : prev = chapitre précédent, next = première sous-page (ou chapitre suivant)
    if (chIndex > 0) {
      const prevCh = MENU_STRUCTURE[chIndex - 1];
      prev = { chapter: prevCh.chapter, type: 'texte-salle', slug: null, label: prevCh.label, isChapter: true };
    }
    if (subPages.length > 0) {
      next = { ...subPages[0], chapter };
    } else if (chIndex < MENU_STRUCTURE.length - 1) {
      const nextCh = MENU_STRUCTURE[chIndex + 1];
      next = { chapter: nextCh.chapter, type: 'texte-salle', slug: null, label: nextCh.label, isChapter: true };
    }
  } else {
    // Sur une sous-page
    const currentIdx = subPages.findIndex(p => p.type === type && (p.slug || null) === slug);
    if (currentIdx === 0) {
      prev = { chapter, type: 'texte-salle', slug: null, label: ch.label, isChapter: true };
    } else if (currentIdx > 0) {
      prev = { ...subPages[currentIdx - 1], chapter };
    }
    if (currentIdx >= 0 && currentIdx < subPages.length - 1) {
      next = { ...subPages[currentIdx + 1], chapter };
    } else if (chIndex < MENU_STRUCTURE.length - 1) {
      const nextCh = MENU_STRUCTURE[chIndex + 1];
      next = { chapter: nextCh.chapter, type: 'texte-salle', slug: null, label: nextCh.label, isChapter: true };
    }
  }

  return { prev, next, chapterLabel: ch.label, isChapterPage };
}

function renderPageNav(lang, chapter, type, slug) {
  const nav = getPageNavigation(chapter, type, slug);
  if (!nav) return '';

  const { prev, next, chapterLabel, isChapterPage } = nav;
  const labels = NAV_LABELS[lang] || NAV_LABELS.fr;

  const backBtn = !isChapterPage
    ? `<a href="${buildHash(lang, chapter, 'texte-salle', null)}" class="page-nav-btn page-nav-back">
        <span class="page-nav-btn-label">${labels.back}</span>
        <span class="page-nav-btn-sub">${chapterLabel[lang] || chapterLabel.fr}</span>
      </a>`
    : (prev
        ? `<a href="${buildHash(lang, prev.chapter, prev.type, prev.slug)}" class="page-nav-btn page-nav-back">
            <span class="page-nav-btn-label">${labels.prevChapter}</span>
            <span class="page-nav-btn-sub">${prev.label?.[lang] || prev.label?.fr || ''}</span>
          </a>`
        : '<div></div>');

  const nextBtn = next
    ? `<a href="${buildHash(lang, next.chapter, next.type, next.slug)}" class="page-nav-btn page-nav-next">
        <span class="page-nav-btn-label">${next.isChapter ? labels.nextChapter : labels.next}</span>
        <span class="page-nav-btn-sub">${next.label?.[lang] || next.label?.fr || ''}</span>
      </a>`
    : '<div></div>';

  return `
    <nav class="page-nav" aria-label="Navigation">
      ${backBtn}
      ${nextBtn}
    </nav>
  `;
}

/* ---------- Router principal ---------- */

async function navigate(hash) {
  const route = parseHash(hash || window.location.hash);

  if (!route) {
    // Hash vide → rediriger vers la page d'accueil par défaut
    window.location.hash = buildHash(DEFAULT_LANG, 'ch1', 'texte-salle');
    return;
  }

  const { lang, chapter, type, slug } = route;

  // Valider la langue
  const safeLang = LANGS.includes(lang) ? lang : DEFAULT_LANG;
  if (safeLang !== lang) {
    window.location.hash = buildHash(safeLang, chapter, type, slug);
    return;
  }

  currentRoute = route;

  // Appliquer la langue et le thème du chapitre
  applyLang(lang);
  applyChapter(chapter);

  // Mettre à jour les boutons de langue avec l'URL correcte
  updateLangSwitcher(lang, chapter, type, slug);

  showLoading();

  // Charger le contenu JSON
  const path = buildContentPath(chapter, type, slug);
  let data;
  try {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = await res.json();
  } catch (e) {
    render404(lang);
    return;
  }

  // Rendre la page selon son type
  switch (type) {
    case 'texte-salle':
      renderTexteSalle(data, lang);
      break;
    case 'pour-aller-plus-loin':
      renderPourAllerPlusLoin(data, lang);
      break;
    case 'cartel':
      renderCartel(data, lang);
      break;
    case 'focus':
      renderFocus(data, lang);
      break;
    default:
      render404(lang);
  }

  // Reconstruire le menu avec la langue et le chapitre courants
  buildMenu(lang, chapter);
}

function updateLangSwitcher(_lang, chapter, type, slug) {
  LANGS.forEach(l => {
    const btn = document.querySelector(`.lang-btn[data-lang="${l}"]`);
    if (btn) {
      btn.onclick = () => {
        window.location.hash = buildHash(l, chapter, type, slug);
      };
    }
  });
}

/* ---------- Menu latéral ---------- */

// Structure du menu : à compléter avec vos chapitres et pages
// Format : { chapter: 'ch1', label: { fr: '...', en: '...', ar: '...' }, pages: [...] }
// Chaque page : { type, slug, label: { fr, en, ar } }
const MENU_STRUCTURE = [
  {
    chapter: 'ch1',
    label: { fr: 'Chapitre 1 — Peintures d\'imagination et d\'observation', en: 'Chapter 1 — Imaginative and Observational Painting', ar: 'الفصل الأول — لوحات نابعة من الخيال والملاحظة' },
    pages: [
      { type: 'texte-salle', label: { fr: 'Texte de salle', en: 'Room text', ar: 'نص القاعة' } },
      { type: 'pour-aller-plus-loin', label: { fr: 'Pour aller plus loin', en: 'Further reading', ar: 'لمعرفة المزيد' } },
      { type: 'cartel', slug: 'edy-legrand-danseuses', label: { fr: 'Edy Legrand — Les danseuses', en: 'Edy Legrand — The Dancers', ar: 'إدي ليغران — الراقصات' } }
    ]
  },
  {
    chapter: 'ch2',
    label: { fr: 'Chapitre 2 — La rescénarisation en réponse', en: 'Chapter 2 — Rewriting the Script', ar: 'الفصل الثاني — إعادة بناء السرد كرد فعل' },
    pages: [
      { type: 'texte-salle', label: { fr: 'Texte de salle', en: 'Room text', ar: 'نص القاعة' } },
      { type: 'pour-aller-plus-loin', label: { fr: 'Pour aller plus loin', en: 'Further reading', ar: 'لمعرفة المزيد' } },
      { type: 'cartel', slug: 'ben-ali-rbati-cafe-medina', label: { fr: 'Ben Ali R\'bati — Café dans la médina', en: 'Ben Ali R\'bati — Café in the Tangier medina', ar: 'بن علي الرباطي — مقهى في المدينة العتيقة' } },
      { type: 'focus', slug: 'ben-ali-rbati', label: { fr: 'Focus — Ben Ali R\'bati', en: 'Focus — Ben Ali R\'bati', ar: 'تركيز — محمد بن علي الرباطي' } }
    ]
  },
  {
    chapter: 'ch3',
    label: { fr: 'Chapitre 3 — Culture internationale des arts : liberté, mobilité et abstractions', en: 'Chapter 3 — International Arts Culture: Freedom, Mobility, and Abstraction', ar: 'الفصل الثالث — الثقافة الفنية الدولية: حرية، رحلات وتجريد' },
    pages: [
      { type: 'texte-salle', label: { fr: 'Texte de salle', en: 'Room text', ar: 'نص القاعة' } },
      { type: 'pour-aller-plus-loin', label: { fr: 'Pour aller plus loin', en: 'Further reading', ar: 'لمعرفة المزيد' } },
      { type: 'cartel', slug: 'cherkaoui-sans-titre', label: { fr: 'Ahmed Cherkaoui — Sans titre', en: 'Ahmed Cherkaoui — Untitled', ar: 'أحمد الشرقاوي — بدون عنوان' } },
      { type: 'cartel', slug: 'gharbaoui-composition', label: { fr: 'Jilali Gharbaoui — Composition', en: 'Jilali Gharbaoui — Composition', ar: 'الجيلالي الغرباوي — تركيب' } },
      { type: 'focus', slug: 'gharbaoui-cherkaoui', label: { fr: 'Focus — Gharbaoui et Cherkaoui', en: 'Focus — Gharbaoui and Cherkaoui', ar: 'تركيز — الغرباوي والشرقاوي' } }
    ]
  },
  {
    chapter: 'ch4',
    label: { fr: 'Chapitre 4 — Géométries collectives', en: 'Chapter 4 — Collective Geometries', ar: 'الفصل الرابع — الهندسات الجماعية' },
    pages: [
      { type: 'texte-salle', label: { fr: 'Texte de salle', en: 'Room text', ar: 'نص القاعة' } },
      { type: 'pour-aller-plus-loin', label: { fr: 'Pour aller plus loin', en: 'Further reading', ar: 'لمعرفة المزيد' } },
      { type: 'cartel', slug: 'belkahia', label: { fr: 'Farid Belkahia', en: 'Farid Belkahia', ar: 'فريد بلكاهية' } },
      { type: 'cartel', slug: 'melehi', label: { fr: 'Mohamed Melehi', en: 'Mohamed Melehi', ar: 'محمد المليحي' } },
      { type: 'cartel', slug: 'chabaa', label: { fr: 'Mohammed Chabâa', en: 'Mohammed Chabâa', ar: 'محمد شبعة' } }
    ]
  },
  {
    chapter: 'ch5',
    label: { fr: 'Chapitre 5 — Peintures du signe et écritures gestuelles', en: 'Chapter 5 — Sign Painting and Gestural Writing', ar: 'الفصل الخامس — لوحات الرمز والكتابات الإيمائية' },
    pages: [
      { type: 'texte-salle', label: { fr: 'Texte de salle', en: 'Room text', ar: 'نص القاعة' } },
      { type: 'pour-aller-plus-loin', label: { fr: 'Pour aller plus loin', en: 'Further reading', ar: 'لمعرفة المزيد' } },
      { type: 'cartel', slug: 'qotbi', label: { fr: 'Mehdi Qotbi', en: 'Mehdi Qotbi', ar: 'المهدي قطبي' } }
    ]
  },
  {
    chapter: 'ch6',
    label: { fr: 'Chapitre 6 — Reconnexions libres à la culture populaire', en: 'Chapter 6 — Reconnecting to Popular Culture', ar: 'الفصل السادس — إعادة التواصل الحر مع الثقافة الشعبية' },
    pages: [
      { type: 'texte-salle', label: { fr: 'Texte de salle', en: 'Room text', ar: 'نص القاعة' } },
      { type: 'pour-aller-plus-loin', label: { fr: 'Pour aller plus loin', en: 'Further reading', ar: 'لمعرفة المزيد' } },
      { type: 'cartel', slug: 'chaibia', label: { fr: 'Chaïbia Talal', en: 'Chaïbia Talal', ar: 'الشعيبية طلال' } },
      { type: 'focus', slug: 'chaibia', label: { fr: 'Focus — Chaïbia Talal', en: 'Focus — Chaïbia Talal', ar: 'تركيز — الشعيبية طلال' } }
    ]
  },
  {
    chapter: 'ch7',
    label: { fr: 'Chapitre 7 — Transfigurations : artistes de l\'étrange et du merveilleux', en: 'Chapter 7 — Transfigurations: Artists of the Strange and Marvellous', ar: 'الفصل السابع — التحولات: فنانو الغريب والعجيب' },
    pages: [
      { type: 'texte-salle', label: { fr: 'Texte de salle', en: 'Room text', ar: 'نص القاعة' } },
      { type: 'pour-aller-plus-loin', label: { fr: 'Pour aller plus loin', en: 'Further reading', ar: 'لمعرفة المزيد' } },
      { type: 'cartel', slug: 'abouelouakar', label: { fr: 'Mohamed Abouelouakar', en: 'Mohamed Abouelouakar', ar: 'محمد أبو الوقار' } }
    ]
  },
  {
    chapter: 'ch8-1',
    label: { fr: 'Chapitre 8.1 — Présences immatérielles', en: 'Chapter 8.1 — Immaterial Presences', ar: 'الفصل 8.1 — تواجدات لا مادية' },
    pages: [
      { type: 'texte-salle', label: { fr: 'Texte de salle', en: 'Room text', ar: 'نص القاعة' } },
      { type: 'pour-aller-plus-loin', label: { fr: 'Pour aller plus loin', en: 'Further reading', ar: 'لمعرفة المزيد' } },
      { type: 'cartel', slug: 'rabi', label: { fr: 'Abdelkébir Rabi\'', en: 'Abdelkébir Rabi\'', ar: 'عبد الكبير ربيع' } },
      { type: 'focus', slug: 'rabi', label: { fr: 'Focus — Abdelkébir Rabi\'', en: 'Focus — Abdelkébir Rabi\'', ar: 'تركيز — عبد الكبير ربيع' } }
    ]
  },
  {
    chapter: 'ch8-2',
    label: { fr: 'Chapitre 8.2 — Matérialités variables', en: 'Chapter 8.2 — Variable Materialities', ar: 'الفصل 8.2 — ماديات متغيرة' },
    pages: [
      { type: 'texte-salle', label: { fr: 'Texte de salle', en: 'Room text', ar: 'نص القاعة' } },
      { type: 'pour-aller-plus-loin', label: { fr: 'Pour aller plus loin', en: 'Further reading', ar: 'لمعرفة المزيد' } },
      { type: 'cartel', slug: 'bellamine', label: { fr: 'Fouad Bellamine', en: 'Fouad Bellamine', ar: 'فؤاد بلامين' } }
    ]
  },
  {
    chapter: 'ch9',
    label: { fr: 'Chapitre 9 — De la peinture à l\'objet-tableau', en: 'Chapter 9 — From Painting to Object-Painting', ar: 'الفصل 9 — من الرسم إلى اللوحة-الشيء' },
    pages: [
      { type: 'texte-salle', label: { fr: 'Texte de salle', en: 'Room text', ar: 'نص القاعة' } },
      { type: 'pour-aller-plus-loin', label: { fr: 'Pour aller plus loin', en: 'Further reading', ar: 'لمعرفة المزيد' } },
      { type: 'cartel', slug: 'erruas', label: { fr: 'Safaa Erruas', en: 'Safaa Erruas', ar: 'صفاء الرواس' } }
    ]
  },
  {
    chapter: 'ch11',
    label: { fr: 'Chapitre 11 — Fictions suspendues', en: 'Chapter 11 — Suspended Fictions', ar: 'الفصل 11 — خيالات معلّقة' },
    pages: [
      { type: 'texte-salle', label: { fr: 'Texte de salle', en: 'Room text', ar: 'نص القاعة' } },
      { type: 'pour-aller-plus-loin', label: { fr: 'Pour aller plus loin', en: 'Further reading', ar: 'لمعرفة المزيد' } },
      { type: 'cartel', slug: 'rezki', label: { fr: 'Amina Rezki', en: 'Amina Rezki', ar: 'أمينة رزقي' } }
    ]
  }
  // Ajouter vos autres chapitres ici…
];

function buildMenu(lang, activeChapter) {
  const menuContent = document.getElementById('menuContent');
  menuContent.innerHTML = '';

  MENU_STRUCTURE.forEach(ch => {
    const isActive = ch.chapter === activeChapter;
    const chDiv = document.createElement('div');
    chDiv.className = 'menu-chapter'
      + (isActive ? ' menu-chapter--active menu-chapter--open' : '');

    // En-tête : bouton chevron + titre
    const header = document.createElement('div');
    header.className = 'menu-chapter-header';

    // Bouton chevron
    const toggle = document.createElement('button');
    toggle.className = 'menu-chapter-toggle';
    toggle.setAttribute('aria-label', 'Développer / réduire');
    toggle.innerHTML = '<svg width="6" height="10" viewBox="0 0 6 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    // Titre (lien vers le texte de salle)
    const chTitle = document.createElement('a');
    chTitle.className = 'menu-chapter-title';
    chTitle.textContent = ch.label[lang] || ch.label.fr;
    chTitle.href = buildHash(lang, ch.chapter, 'texte-salle', null);
    chTitle.onclick = () => closeMenu();

    header.appendChild(toggle);
    header.appendChild(chTitle);
    chDiv.appendChild(header);

    // Sous-pages (toujours construites, visibilité gérée par CSS)
    const subPages = ch.pages.filter(p => p.type !== 'texte-salle');
    if (subPages.length > 0) {
      const ul = document.createElement('ul');
      ul.className = 'menu-links';

      subPages.forEach(page => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = buildHash(lang, ch.chapter, page.type, page.slug || null);
        a.textContent = page.label[lang] || page.label.fr;
        a.onclick = () => closeMenu();
        li.appendChild(a);
        ul.appendChild(li);
      });

      chDiv.appendChild(ul);

      // Clic sur le chevron : bascule l'état ouvert/fermé
      toggle.onclick = (e) => {
        e.preventDefault();
        chDiv.classList.toggle('menu-chapter--open');
      };
    } else {
      toggle.style.visibility = 'hidden';
    }

    menuContent.appendChild(chDiv);
  });
}

function openMenu() {
  document.getElementById('sideMenu').classList.add('open');
  document.getElementById('menuOverlay').classList.add('visible');
  document.getElementById('menuToggle').setAttribute('aria-expanded', 'true');
  document.getElementById('sideMenu').setAttribute('aria-hidden', 'false');
}

function closeMenu() {
  document.getElementById('sideMenu').classList.remove('open');
  document.getElementById('menuOverlay').classList.remove('visible');
  document.getElementById('menuToggle').setAttribute('aria-expanded', 'false');
  document.getElementById('sideMenu').setAttribute('aria-hidden', 'true');
}

/* ---------- Initialisation ---------- */

function init() {
  // Écouter les changements de hash (navigation)
  window.addEventListener('hashchange', () => navigate(window.location.hash));

  // Menu
  document.getElementById('menuToggle').addEventListener('click', openMenu);
  document.getElementById('menuClose').addEventListener('click', closeMenu);
  document.getElementById('menuOverlay').addEventListener('click', closeMenu);

  // Naviguer vers le hash actuel (ou par défaut)
  navigate(window.location.hash);
}

// Démarrer l'application
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
