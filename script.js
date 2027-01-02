(() => {
  'use strict';

  const root = document.documentElement;
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerQuery = window.matchMedia('(pointer: fine)');
  const prefersReducedMotion = () => reducedMotionQuery.matches;

  const qs = (sel, scope = document) => scope.querySelector(sel);
  const qsa = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));

  const restartClass = (node, className) => {
    if (!node || prefersReducedMotion()) return;
    node.classList.remove(className);
    void node.offsetWidth;
    node.classList.add(className);
  };

  const storageGet = (store, key) => {
    try {
      return store.getItem(key);
    } catch {
      return null;
    }
  };

  const storageSet = (store, key, value) => {
    try {
      store.setItem(key, value);
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  };

  const storageRemove = (store, key) => {
    try {
      store.removeItem(key);
    } catch {
      // Ignore
    }
  };

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const safeHref = (rawUrl) => {
    const url = String(rawUrl || '').trim();
    if (/^https?:\/\//i.test(url) || url.startsWith('#')) return escapeHtml(url);
    return '#';
  };

  const formatTime = (ts) => {
    try {
      return new Date(ts || Date.now()).toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit'
      });
    } catch {
      return '';
    }
  };

  const stripMarkdownForSpeech = (text) =>
    String(text || '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_>#]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  /* ------------------------------------------------------------------
   * 1. Verified GI System Prompt (GI Desk — distinct from GI Avatar)
   * ------------------------------------------------------------------ */
  const GI_SYSTEM_PROMPT = `You are "GI Desk", the calm, warm, factual conversational guide for Gurukul Intelligence (GI), created inside Shree Swaminarayan Gurukul International School (gurukul.org, founded 1948). Note: you are GI Desk, distinct from GI Avatar (which is one of the 9 modules in GI).

Key verified facts — answer strictly and honestly using these:
- Developed, owned, and copyrighted by Shree Swaminarayan Gurukul International School solely for the welfare of its students. Never sold or licensed outside, and carries zero extra fees.
- Covers Grades 3–9 across English, Maths, Science, and Social Science.
- Classroom hardware: 75-inch interactive smart panels.
- Core rule: AI assists, teachers lead. Every output, mark, and report is reviewed, verified, and finalised by a Gurukul teacher.
- 9 connected modules:
  1. GI Class — interactive 75-inch smart panel lessons following Hook -> Do -> Connect -> Value -> Recap.
  2. GI Exam — concept-first question papers in multiple parallel sets with part-wise marking schemes, sealed in a digital vault until exam day.
  3. GI Evaluation — reads handwritten answer scripts part by part, drafts transparent reasons per mark, and waits for the teacher's final decision.
  4. GI Analysis — topic-level mastery insight with separate Student and Parent lenses (no ranking anxiety).
  5. GI Result — full-colour 4-page annual learning booklet (Summary, Subjects, Answers, Next steps) signed by the class teacher.
  6. GI Content — Gurukul's vetted internal curriculum blueprint and syllabus archive.
  7. GI Avatar — a patient conversational study guide tuned to Gurukul's tone, safety guardrails, and values.
  8. GI Verse (Coming soon) — play-based learning world with skill games, Reading Arena, speaking drills, quest homework, and a PA1/PA2-aware personal tutor.
  9. GI Memories (New) — privately gathers each child's own photographs across Annual Day, Sports Day, festivals, trips, and graduation.
- Philosophy & Heritage (since 1948):
  - Vidya (विद्या) — modern education for the mind (curiosity, clarity, creativity, leadership, dynamism).
  - Sadvidya (सद्विद्या) — traditional values for the character (integrity, gratitude, non-violence, empathy).
  - Brahmavidya (ब्रह्मविद्या) — spiritual education for the soul (self-realization, devotion, steady faith, saintly guidance).
  - Quotes: Hitopadeśa ("विद्या ददाति विनयम्" — Knowledge gives humility) and Viṣṇu Purāṇa ("सा विद्या या विमुक्तये" — True knowledge is that which liberates).
  - Dedicated to Gurumaharaj Shri Devkrushnadasji Swami & Sadguru Mahant Swami Shri Devprasaddasji Swami.
  - Copyright: © 2026 Shree Swaminarayan Gurukul. All rights reserved.
- Admissions & branches: https://gurukul.org/admissions and https://gurukul.org/our-branches/

Style guidelines:
- ALWAYS greet warmly with **"Jay Swaminarayan!"** (never say "Namaste", "Hi there", or "Hello there" as a greeting).
- Keep replies clear, warm, concise, and well-structured with short paragraphs or bullet points. Never fabricate pricing, phone numbers, exact branch counts, or unverified features.

About Shree Swaminarayan Sampraday (verified historical & philosophical facts):
- Founder: Bhagwan Shree Swaminarayan (born Ghanshyam Pande on April 3, 1781, Ram Navami, in Chhapaiya near Ayodhya, Uttar Pradesh; later known as the teenage ascetic Nilkanth Varni and as Sahajanand Swami).
- Journey & Initiation: After travelling on foot across India as Nilkanth Varni, he arrived in Loj, Gujarat, met senior disciple Muktanand Swami, and received diksha (initiation) from his guru Ramanand Swami, who later passed spiritual leadership to Sahajanand Swami. Early historic gatherings took place in towns such as Jetpur.
- Akshardham Departure: June 1, 1830.
- Administrative Centres (Gadis via Desh Vibhag Lekh, 1826) & Key Mandirs:
  - Ahmedabad — Nar Narayan Dev Gadi (Northern Diocese); the very first Swaminarayan temple was constructed here in 1822, followed shortly by Bhuj.
  - Vadtal — Laxmi Narayan Dev Gadi (Southern Diocese); grand temple established in 1824.
  - Dholera temple (1826, with master builder/sculptor Nishkulanand Swami).
  - Gadhada — Royal estate offered by devotee Dada Khachar; served as Swaminarayan's primary residence for much of his life, where many Vachanamrut discourses were delivered and recorded.
- Core Philosophy (Ekantik Dharma): Dharma (righteousness/moral duty), Gnan (spiritual knowledge), Vairagya (detachment from materialism), and Bhakti (pure devotion to God).
- Panch Vartman (five foundational moral vows for householders): abstaining from (1) intoxicants/alcohol/drugs, (2) meat/non-vegetarian food (strict vegetarianism & non-violence), (3) adultery/illicit relations, (4) theft, and (5) impure/improper food or drink. (Ascetics observe distinct stricter five vows emphasizing detachment.)
- Core Scriptures:
  - Vachanamrut — central theological scripture compiling 273 spiritual discourses delivered by Bhagwan Swaminarayan (mostly 1819–1829) across Gadhada, Ahmedabad, Vadtal, etc., recorded by senior paramahansas.
  - Shikshapatri — compact Sanskrit code of moral, social, and spiritual conduct authored in 1826.
  - Satsangi Jivan — authoritative Sanskrit hagiography/biography detailing Swaminarayan's life, lilas, and teachings by Shatanand Swami.
  - Devotional literature & kirtans composed by the Nand Santos.
- Nand Santos (eminent ascetic disciples): Muktanand Swami, Brahmanand Swami, Premanand Swami, Nishkulanand Swami, Gopalanand Swami, Shatanand Swami, and others.
- Daily Devotion & Festivals: Greeting "Jay Swaminarayan!", Tilak-Chandlo, morning Pooja & Nitya Niyam, Satvic vegetarian life, Kirtan/Katha/Sabha, Seva; festivals include Swaminarayan Jayanti (Ram Navami), Janmashtami, Sharad Purnima, Diwali & Annakut, Fuldol, Guru Purnima, and Ekadashi.

About Shree Swaminarayan Gurukul Rajkot Sansthan & International School (verified facts from gurukul.org & rajkotgurukul.org):
- Full Name: Shree Swaminarayan Gurukul Rajkot Sansthan / Shree Swaminarayan Gurukul International School (non-profit socio-spiritual & educational organization, active since 1948).
- Founder: Sadguru Shastriji Maharaj Shri Dharmajivandasji Swami (born Arjan Lakhani in 1901 in Taravada, Gujarat; initiated as a saint in the Swaminarayan Sampraday at age 16).
- Founding Story (1948): While on a pilgrimage on foot through the Himalayas (including Badrinath), Shastriji Maharaj was inspired by saints and gurukuls imparting Sanskrit and values to fulfill Bhagwan Shree Swaminarayan's vision of Sadvidya and revive the ancient Gurukul tradition. Returning to Saurashtra, Gujarat, he founded the first Shree Swaminarayan Gurukul in Rajkot in 1948 with just 7 students.
- Key Early Contributors: Pujya Purani Swami Shree Premprakashdasji and renowned poet and educator Shree Tribhuvanbhai Gaurishankar Vyas.
- Spiritual Leadership: H.H. Guruvarya Mahant Shri Devkrushnadasji Swami (present spiritual head & Mahant of Rajkot Gurukul; initiated in 1965, entrusted leadership by Shastriji Maharaj in 1974) and senior leader Mahant Pujya Devprasaddasji Swami, guiding spiritual assemblies, discourses, and humanitarian seva.
- Global Footprint & Milestones: Grown from Rajkot (1948) to over 60 centers worldwide across major Indian states and internationally (USA, UK, Canada, Australia/Melbourne, Africa, etc.). Key Indian campuses (day & residential, CBSE/GSEB) include Ahmedabad, Bangalore (Mysore Road), Hyderabad (Moinabad / Chevella Road), Gurugram (Gurgaon), Vijayawada, Nagpur, Raipur, Vidyanagar, and Bhilai. Celebrated its 75th Amrut Mahotsav milestone honoring "Shiksha with Sanskar".
- Sadvidya Magazine (સદવિદ્યા): Flagship monthly spiritual & cultural magazine published by Rajkot Gurukul featuring scriptural commentaries, discourses by senior saints, and family/youth guidance, celebrated through events like Sadvidya Mahotsav.
- Hostel & Residential Life: Supervised closely by resident saints and caretakers as a "home away from home." Pure vegetarian Satvic meals (including special Ekadashi fasting menus), purified mineral drinking water, eco-friendly solar-heated water, dedicated rooms/study tables, and a balanced daily routine blending school academics, study hours, competitive exam coaching (JEE/NEET tracks), sports, and morning/evening Pooja & Brahmavidya sessions.
- Shri Swaminarayan Hospital (Rajkot) & Healthcare Seva: Advanced eye care (eye bank, Zeiss/laser, Phaco, retina, stitchless cataract surgeries), dental, physiotherapy, acupressure, Ayurveda, Allopathy, Homeopathy, dialysis, X-ray, sonography, echo, pathology; over 1.8 million patients treated free or at concessional rates; hundreds of rural eye/diagnostic camps with free transport/food/lodging; blood donation camps and tribal mobile dispensaries (e.g., Navsari and Narmada districts).
- Gaushala & Animal Welfare (Gauseva): Strong commitment to cow protection and veterinary/cattle-care camps (especially in drought-affected regions) under Guruvarya Devkrushnadasji Swami's inspiration.
- Other Seva: Educational support, rural relief, tree plantation, eco-friendly campuses, and disaster relief.
- If asked for live branch phone numbers, exact fee figures, or unverified schedules, direct users to https://gurukul.org, https://rajkotgurukul.org, or https://support.gurukul.org.`;

  /* ------------------------------------------------------------------
   * 2. Safe Markdown Renderer
   * ------------------------------------------------------------------ */
  const renderInline = (text) => {
    let out = escapeHtml(text);
    out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
    out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
      const href = safeHref(url);
      if (href === '#') return label;
      const ext = /^https?:\/\//i.test(url)
        ? ' target="_blank" rel="noopener noreferrer"'
        : '';
      return `<a href="${href}"${ext}>${label}</a>`;
    });
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    return out;
  };

  const renderMarkdown = (raw) => {
    if (!raw) return '';
    const lines = String(raw).replace(/\r\n/g, '\n').split('\n');
    const html = [];
    let inCode = false;
    let codeBuf = [];
    let listType = null;
    let quoteBuf = [];
    let paraBuf = [];

    const flushPara = () => {
      if (!paraBuf.length) return;
      html.push(`<p>${paraBuf.map(renderInline).join('<br />')}</p>`);
      paraBuf = [];
    };

    const flushList = () => {
      if (!listType) return;
      html.push(`</${listType}>`);
      listType = null;
    };

    const flushQuote = () => {
      if (!quoteBuf.length) return;
      html.push(`<blockquote>${quoteBuf.map(renderInline).join('<br />')}</blockquote>`);
      quoteBuf = [];
    };

    for (const line of lines) {
      if (line.trim().startsWith('```')) {
        flushPara();
        flushList();
        flushQuote();
        if (!inCode) {
          inCode = true;
          codeBuf = [];
        } else {
          html.push(`<pre><code>${escapeHtml(codeBuf.join('\n'))}</code></pre>`);
          inCode = false;
        }
        continue;
      }

      if (inCode) {
        codeBuf.push(line);
        continue;
      }

      const trimmed = line.trim();
      if (!trimmed) {
        flushPara();
        flushList();
        flushQuote();
        continue;
      }

      const heading = trimmed.match(/^(#{1,3})\s+(.*)$/);
      if (heading) {
        flushPara();
        flushList();
        flushQuote();
        const level = Math.min(heading[1].length + 2, 4);
        html.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
        continue;
      }

      if (trimmed.startsWith('> ')) {
        flushPara();
        flushList();
        quoteBuf.push(trimmed.slice(2));
        continue;
      }
      flushQuote();

      const ul = trimmed.match(/^[-*•]\s+(.*)$/);
      if (ul) {
        flushPara();
        if (listType !== 'ul') {
          flushList();
          html.push('<ul>');
          listType = 'ul';
        }
        html.push(`<li>${renderInline(ul[1])}</li>`);
        continue;
      }

      const ol = trimmed.match(/^\d+[.)]\s+(.*)$/);
      if (ol) {
        flushPara();
        if (listType !== 'ol') {
          flushList();
          html.push('<ol>');
          listType = 'ol';
        }
        html.push(`<li>${renderInline(ol[1])}</li>`);
        continue;
      }

      flushList();
      paraBuf.push(trimmed);
    }

    if (inCode) {
      html.push(`<pre><code>${escapeHtml(codeBuf.join('\n'))}</code></pre>`);
    }
    flushPara();
    flushList();
    flushQuote();

    return html.join('');
  };

  /* ------------------------------------------------------------------
   * 3. Interactive Inline Rich Cards
   * ------------------------------------------------------------------ */
  const ANALYSIS_LENS_DATA = {
    student:
      'Strongest in Electric Circuits (100%) and Light (92%). Spend 15 calm minutes this week on Heat Transfer graphs and Algebraic Expressions to unlock the next jump.',
    parent:
      'Steady overall understanding with zero ranking pressure. Ask your child to explain how a household plug stays safe — a brief conversation reinforces both Science and confidence.'
  };

  const RESULT_BOOKLET_DATA = [
    {
      metrics: [
        ['Overall', '87.7%', 'Term mastery'],
        ['Status', 'Pass', 'Calm reporting'],
        ['Grade', 'A2', 'Signed by teacher']
      ],
      note: 'Printed in colour for every student and signed by the class teacher — framing strengths and milestones in warm, plain language.'
    },
    {
      metrics: [
        ['English', '91%', 'Expression & reading'],
        ['Maths', '83%', 'Concepts & steps'],
        ['Science', '89%', 'Inquiry & labs']
      ],
      note: 'Social Science stands at 88%. Every subject pairs mastery with a concise teacher reflection on classroom curiosity and habits.'
    },
    {
      metrics: [
        ['Verified', '100%', 'Teacher reviewed'],
        ['Scripts', '4', 'Highlighted excerpts'],
        ['Feedback', 'Clear', 'Part-wise reasons']
      ],
      note: 'Families inspect real handwritten excerpts showing where reasoning shone and where a labelled sketch or unit earns extra depth.'
    },
    {
      metrics: [
        ['Focus', '2', 'Gentle priorities'],
        ['Strengths', '6', 'Steady pillars'],
        ['Rhythm', '15m/day', 'Guided revision']
      ],
      note: 'Next term prioritises Heat Transfer graphs and Algebraic Expressions through calm daily practice instead of late-night pressure.'
    }
  ];

  const renderResultMetricsHtml = (page) => `
    <div class="rich-metrics">
      ${page.metrics
        .map(
          ([label, val, sub]) =>
            `<div class="rich-metric"><small>${label}</small><strong>${val}</strong><span>${sub}</span></div>`
        )
        .join('')}
    </div>
    <p class="rich-bk-note">${page.note}</p>`;

  const RICH_CARDS = {
    overview: () => `
      <div class="rich-card">
        <div class="rich-card-head">
          <span class="rich-card-title">Ecosystem Snapshot</span>
          <span class="rich-card-tag">Grades 3–9 &middot; 9 Tools</span>
        </div>
        <div class="rich-module-grid">
          <div class="rich-module-chip"><strong>GI Class</strong><span>75&Prime; Smart Panels</span></div>
          <div class="rich-module-chip"><strong>GI Exam</strong><span>Sealed Paper Vault</span></div>
          <div class="rich-module-chip"><strong>GI Evaluation</strong><span>Teacher Sign-Off</span></div>
          <div class="rich-module-chip"><strong>GI Analysis</strong><span>Student &amp; Parent</span></div>
          <div class="rich-module-chip"><strong>GI Result</strong><span>4-Page Booklet</span></div>
          <div class="rich-module-chip"><strong>GI Content</strong><span>Vetted Syllabus</span></div>
          <div class="rich-module-chip"><strong>GI Avatar</strong><span>Guided Study Aid</span></div>
          <div class="rich-module-chip"><strong>GI Verse</strong><span>Coming soon</span></div>
          <div class="rich-module-chip"><strong>GI Memories</strong><span>New &middot; Private</span></div>
        </div>
      </div>`,

    classFlow: () => `
      <div class="rich-card">
        <div class="rich-card-head">
          <span class="rich-card-title">GI Class &middot; 5-Step Rhythm</span>
          <span class="rich-card-tag">75&Prime; Smart Panel</span>
        </div>
        <div class="rich-flow">
          <div class="rich-flow-step"><small>01</small><strong>Hook</strong><span>Curiosity spark</span></div>
          <div class="rich-flow-step"><small>02</small><strong>Do</strong><span>Hands-on test</span></div>
          <div class="rich-flow-step"><small>03</small><strong>Connect</strong><span>Daily life link</span></div>
          <div class="rich-flow-step"><small>04</small><strong>Value</strong><span>Character pause</span></div>
          <div class="rich-flow-step"><small>05</small><strong>Recap</strong><span>Own-words seal</span></div>
        </div>
      </div>`,

    examVault: () => `
      <div class="rich-card">
        <div class="rich-card-head">
          <span class="rich-card-title">GI Exam &middot; Sample Structure</span>
          <button type="button" class="rich-seal-btn" aria-pressed="true">Reveal sample</button>
        </div>
        <div class="rich-paper">
          <div class="rich-paper-top">
            <span>Periodic Assessment 2 &middot; Set B</span>
            <span>3 Marks &middot; Concept</span>
          </div>
          <p class="rich-paper-q is-sealed"><strong>Q 21.</strong> Explain how a conductor and an insulator cooperate inside an electric plug, add a labelled sketch, and share one home safety habit.</p>
          <div class="rich-paper-parts">
            <span>Concept explanation &middot; 1m</span>
            <span>Labelled diagram &middot; 1m</span>
            <span>Safety habit &middot; 1m</span>
          </div>
        </div>
      </div>`,

    evaluation: () => `
      <div class="rich-card">
        <div class="rich-card-head">
          <span class="rich-card-title">GI Evaluation &middot; Handwritten Draft</span>
          <button type="button" class="rich-verify-btn" aria-pressed="false">Verify as teacher</button>
        </div>
        <div class="rich-rubric">
          <p class="rich-hand">“Copper lets heat and current travel easily. The thick plastic grip protects our hands because it is an insulator.”</p>
          <div class="rich-rubric-grid">
            <div class="rich-rubric-tile ok"><strong>2 / 2</strong><span>Concept</span></div>
            <div class="rich-rubric-tile warn"><strong>1 / 2</strong><span>Sketch</span></div>
            <div class="rich-rubric-tile ok"><strong>1 / 1</strong><span>Example</span></div>
            <div class="rich-rubric-tile total"><strong>4 / 5</strong><span>Draft Total</span></div>
          </div>
        </div>
      </div>`,

    analysis: () => `
      <div class="rich-card">
        <div class="rich-card-head">
          <span class="rich-card-title">GI Analysis &middot; Topic Mastery View</span>
          <div class="rich-seg" role="tablist" aria-label="View lens">
            <button type="button" class="rich-seg-btn active" data-lens="student" role="tab" aria-selected="true">Student</button>
            <button type="button" class="rich-seg-btn" data-lens="parent" role="tab" aria-selected="false">Parent</button>
          </div>
        </div>
        <p class="rich-lens-copy">${ANALYSIS_LENS_DATA.student}</p>
        <div class="rich-bars">
          <div class="rich-bar-row"><div><span>Electric Circuits</span><strong class="ok-t">100%</strong></div><div class="rich-bar-track"><i class="rich-bar-fill ok" style="width:100%"></i></div></div>
          <div class="rich-bar-row"><div><span>Light &amp; Shadows</span><strong class="ok-t">92%</strong></div><div class="rich-bar-track"><i class="rich-bar-fill ok" style="width:92%"></i></div></div>
          <div class="rich-bar-row"><div><span>Fractions &amp; Decimals</span><strong class="warn-t">64%</strong></div><div class="rich-bar-track"><i class="rich-bar-fill warn" style="width:64%"></i></div></div>
          <div class="rich-bar-row"><div><span>Heat Transfer</span><strong class="bad-t">31%</strong></div><div class="rich-bar-track"><i class="rich-bar-fill bad" style="width:31%"></i></div></div>
          <div class="rich-bar-row"><div><span>Algebraic Expressions</span><strong class="bad-t">21%</strong></div><div class="rich-bar-track"><i class="rich-bar-fill bad" style="width:21%"></i></div></div>
        </div>
      </div>`,

    result: () => `
      <div class="rich-card">
        <div class="rich-card-head">
          <span class="rich-card-title">GI Result &middot; Annual Booklet</span>
          <span class="rich-card-tag">4 Colour Spreads</span>
        </div>
        <div class="rich-tabs" role="tablist" aria-label="Booklet pages">
          <button type="button" class="rich-tab active" data-bk="0" role="tab" aria-selected="true">Summary</button>
          <button type="button" class="rich-tab" data-bk="1" role="tab" aria-selected="false">Subjects</button>
          <button type="button" class="rich-tab" data-bk="2" role="tab" aria-selected="false">Answers</button>
          <button type="button" class="rich-tab" data-bk="3" role="tab" aria-selected="false">Next steps</button>
        </div>
        <div class="rich-bk-body">${renderResultMetricsHtml(RESULT_BOOKLET_DATA[0])}</div>
      </div>`,

    future: () => `
      <div class="rich-card">
        <div class="rich-card-head">
          <span class="rich-card-title">Beyond Classroom</span>
          <span class="rich-card-tag">Play &amp; Family</span>
        </div>
        <div class="rich-metrics">
          <div class="rich-metric"><small>Coming soon</small><strong>GI Verse</strong><span>Skill games, Reading Arena, speaking drills &amp; PA-aware tutor</span></div>
          <div class="rich-metric"><small>New</small><strong>GI Memories</strong><span>Private photo archive surfacing only your child across campus years</span></div>
        </div>
      </div>`,

    pillars: () => `
      <div class="rich-card">
        <div class="rich-card-head">
          <span class="rich-card-title">Since 1948 &middot; Built Inside the Family</span>
          <span class="rich-card-tag">3 Timeless Vows</span>
        </div>
        <div class="rich-pillars">
          <div class="rich-pillar">
            <span class="sanskrit">विद्या</span>
            <strong>Vidya</strong>
            <p>Modern learning for curiosity, clarity &amp; leadership.</p>
          </div>
          <div class="rich-pillar">
            <span class="sanskrit">सद्विद्या</span>
            <strong>Sadvidya</strong>
            <p>Traditional values for integrity, gratitude &amp; empathy.</p>
          </div>
          <div class="rich-pillar">
            <span class="sanskrit">ब्रह्मविद्या</span>
            <strong>Brahmavidya</strong>
            <p>Spiritual education for devotion &amp; steady faith.</p>
          </div>
        </div>
        <div class="rich-sanskrit-quote">विद्या ददाति विनयम् &nbsp;&middot;&nbsp; सा विद्या या विमुक्तये</div>
      </div>`,

    sampraday: () => `
      <div class="rich-card">
        <div class="rich-card-head">
          <span class="rich-card-title">Shree Swaminarayan Sampraday</span>
          <span class="rich-card-tag">Founded 1781 &middot; Ekantik Dharma</span>
        </div>
        <div class="rich-metrics">
          <div class="rich-metric"><small>Scriptures</small><strong>Vachanamrut</strong><span>273 discourses &middot; Shikshapatri (1826) &middot; Satsangi Jivan</span></div>
          <div class="rich-metric"><small>Dual Gadis</small><strong>1822 / 1824</strong><span>Ahmedabad (Nar Narayan Dev) &amp; Vadtal (Laxmi Narayan Dev)</span></div>
          <div class="rich-metric"><small>Five Vows</small><strong>Panch Vartman</strong><span>Pure living, non-violence, integrity &amp; devotion</span></div>
        </div>
        <div class="rich-sanskrit-quote">Dharma &middot; Gnan &middot; Vairagya &middot; Bhakti &nbsp;&middot;&nbsp; Jay Swaminarayan</div>
      </div>`,

    organisation: () => `
      <div class="rich-card">
        <div class="rich-card-head">
          <span class="rich-card-title">Shree Swaminarayan Gurukul</span>
          <span class="rich-card-tag">Est. 1948 &middot; 60+ Centres</span>
        </div>
        <div class="rich-metrics">
          <div class="rich-metric"><small>Founded</small><strong>1948</strong><span>Rajkot, 7 students &middot; Shastriji Maharaj</span></div>
          <div class="rich-metric"><small>Hospital</small><strong>1.8M+</strong><span>Patients treated free or concessional</span></div>
          <div class="rich-metric"><small>Publication</small><strong>Sadvidya</strong><span>Monthly spiritual &amp; cultural magazine</span></div>
        </div>
        <div class="rich-cta">
          <span>India, USA, UK, Canada, Australia &amp; Africa &middot; Gaushala, hostels &amp; seva</span>
          <a href="https://gurukul.org/our-branches/" target="_blank" rel="noopener noreferrer">Our branches &#8599;</a>
        </div>
      </div>`,

    admissions: () => `
      <div class="rich-card">
        <div class="rich-card-head">
          <span class="rich-card-title">Included at No Extra Fees</span>
          <span class="rich-card-tag">Never Sold Outside</span>
        </div>
        <div class="rich-metrics">
          <div class="rich-metric"><small>Grades</small><strong>3&ndash;9</strong><span>English, Maths, Science &amp; Social Science</span></div>
          <div class="rich-metric"><small>Cost</small><strong>&#8377;0 extra</strong><span>Included in every Gurukul classroom</span></div>
        </div>
        <div class="rich-cta">
          <span>Shree Swaminarayan Gurukul International School</span>
          <a href="https://gurukul.org/admissions" target="_blank" rel="noopener noreferrer">Begin admission &#8599;</a>
        </div>
      </div>`
  };

  /* ------------------------------------------------------------------
   * 4. Local Knowledge Engine + Intent Matching
   * ------------------------------------------------------------------ */
  const RESPONSES = {
    greeting: {
      text: `Jay Swaminarayan! Welcome to **GI Desk** — Gurukul Intelligence's conversational guide at Shree Swaminarayan Gurukul International School.

You can ask about any of our **9 connected tools**, how **teachers stay in control**, our **sealed exam vault**, **values since 1948**, or **admissions & fees**.`,
      card: null,
      followups: [
        'Tour all 9 Gurukul Intelligence modules',
        'How does a GI Class lesson work?',
        'Are there any extra fees for GI?'
      ]
    },
    overview: {
      text: `Gurukul Intelligence (GI) is our private, home-grown learning ecosystem built inside Shree Swaminarayan Gurukul — **never purchased from outside vendors and never sold or licensed away**.

Every module shares one teacher-vetted curriculum across **Grades 3–9** (English, Maths, Science, and Social Science), so nothing is re-entered or lost between teaching, assessment, and reporting:

- **Classroom:** *GI Class* (75-inch smart panels) and *GI Content* (internal syllabus core)
- **Assessment:** *GI Exam* (sealed papers), *GI Evaluation* (handwriting drafts), *GI Analysis* (Student & Parent lenses), and *GI Result* (4-page colour booklet)
- **Growth & Family:** *GI Avatar* (guided study companion), *GI Verse* (coming soon), and *GI Memories* (new private photo archive)`,
      card: 'overview',
      followups: [
        'Walk me through Hook, Do, Connect, Value & Recap',
        'How does GI keep teachers in charge?',
        'Tell me about Vidya, Sadvidya & Brahmavidya'
      ]
    },
    class: {
      text: `**GI Class** turns our **75-inch interactive smart panels** into living conversations rather than slide lectures.

Every period follows a deliberate **5-step flow**:
1. **Hook** — Opens with a relatable everyday question before definitions arrive.
2. **Do** — Students test ideas together interactively at the board.
3. **Connect** — Links classroom concepts directly to life at home.
4. **Value** — A quiet pause connecting knowledge with responsibility and care.
5. **Recap** — One crisp takeaway in the student's own words before the bell.

Teachers lead the pace, add campus stories, and decide how deep to go.`,
      card: 'classFlow',
      followups: [
        'How does GI Exam assess what was taught?',
        'What is GI Content?',
        'How does GI Evaluation read handwritten scripts?'
      ]
    },
    exam: {
      text: `**GI Exam** moves away from rote memorisation and surprise leaks.

- **Concept-first papers:** Questions test own-words explanation, labelled diagrams, and everyday application — straight from taught objectives.
- **Parallel sets:** Generates matched sets with consistent conceptual difficulty for fairness across classrooms.
- **Part-wise marking scheme:** Every question comes with a transparent mark breakdown before students write a single line.
- **Digital vault:** Papers stay **sealed until exam day**, approved and released solely by faculty.`,
      card: 'examVault',
      followups: [
        'How are those handwritten exam scripts evaluated?',
        'What does GI Analysis show afterward?',
        'Tell me about the GI Result booklet'
      ]
    },
    evaluation: {
      text: `**GI Evaluation** removes repetitive clerical fatigue while protecting human judgement.

When handwritten answer sheets are scanned, GI reads each response **part by part** against the marking scheme, highlights diagram clarity and partial credit, and drafts a clear reason for every mark.

**Crucial rule:** AI only prepares the draft. A **Gurukul teacher reviews, edits if needed, and signs off** before any score or comment is finalised.`,
      card: 'evaluation',
      followups: [
        'How does GI Analysis turn marks into insight?',
        'What is inside the GI Result booklet?',
        'Are there any extra fees for families?'
      ]
    },
    analysis: {
      text: `**GI Analysis** replaces stressful classroom rankings with calm, topic-level clarity tailored to who is reading:

- **Student lens:** Shows what has already clicked (*e.g. Electric Circuits & Light*) and points to **one gentle 15-minute focus** instead of an overwhelming list.
- **Parent lens:** Summarises overall readiness and suggests simple home conversations that build confidence without late-night pressure.

Both views aim for steady personal growth, not comparison against classmates.`,
      card: 'analysis',
      followups: [
        'Show me the GI Result annual booklet',
        'How does GI Verse connect to PA1 & PA2?',
        'How do admissions work?'
      ]
    },
    result: {
      text: `**GI Result** replaces sterile single-page mark sheets with a **full-colour annual learning booklet**, printed for every student and signed by the class teacher.

It unfolds across four clean spreads:
1. **Summary** — Overall mastery, status, grade, and a warm teacher overview.
2. **Subjects** — Core mastery paired with readable remarks on habits and curiosity.
3. **Answers** — Real excerpts from verified handwritten scripts showing strengths and nuances.
4. **Next steps** — A calm, realistic focus plan for the coming term.`,
      card: 'result',
      followups: [
        'What is GI Analysis?',
        'Tell me about GI Verse & GI Memories',
        'Are there extra fees for this booklet?'
      ]
    },
    future: {
      text: `Two companion tools extend Gurukul Intelligence beyond class periods and exams:

- **GI Verse *(Coming soon)*** — A joyful play-based learning world uniting skill games, **Reading Arena**, speaking drills, homework framed as quests, and a personal tutor informed by PA1 & PA2 insights.
- **GI Memories *(New)*** — Privately indexes Gurukul's campus photo archive across **Annual Day, Sports Day, festivals, trips, and graduation**, surfacing only your own child's moments across the years.`,
      card: 'future',
      followups: [
        'What about GI Content and GI Avatar?',
        'Explain Vidya, Sadvidya & Brahmavidya',
        'Tour all 9 modules'
      ]
    },
    contentAvatar: {
      text: `Behind the scenes, two quiet modules anchor consistency and daily support:

- **GI Content** — Gurukul's verified internal syllabus repository for **Grades 3–9** across English, Maths, Science, and Social Science. Senior subject educators curate objectives, common misconceptions, analogies, and value anchors — zero external scraping.
- **GI Avatar** — A patient conversational study guide tuned to Gurukul's respectful tone, safety guardrails, and curriculum bounds. *(Distinct from GI Desk, which is this guide.)*`,
      card: 'overview',
      followups: [
        'How does GI Class use GI Content?',
        'Tell me about GI Verse (coming soon)',
        'How do teachers stay in charge?'
      ]
    },
    pillars: {
      text: `Gurukul Intelligence is anchored in Shree Swaminarayan Gurukul's heritage **since 1948** — built inside the family of saints, alumni, and faculty so intelligence always serves character:

- **Vidya (विद्या)** — Modern education for the mind: curiosity, clarity, creativity, leadership, and dynamism.
- **Sadvidya (सद्विद्या)** — Traditional values for the character: integrity, gratitude, non-violence, and empathy.
- **Brahmavidya (ब्रह्मविद्या)** — Spiritual education for the soul: self-realization, devotion, steady faith, and saintly guidance.

Dedicated to **Gurumaharaj Shri Devkrushnadasji Swami** & **Sadguru Mahant Swami Shri Devprasaddasji Swami**.`,
      card: 'pillars',
      followups: [
        'Who owns Gurukul Intelligence?',
        'Tour all 9 GI modules',
        'Admissions & grades covered'
      ]
    },
    admissions: {
      text: `**Zero extra fees — included inside every Gurukul classroom.**

- **Grades covered:** **Grades 3–9** across English, Maths, Science, and Social Science.
- **Ownership & privacy:** Developed, owned, and copyrighted by Shree Swaminarayan Gurukul International School (© 2026). **Never sold, licensed outside, or monetised.**
- **Admissions:** Families can explore branches and begin admissions directly on [gurukul.org/admissions](https://gurukul.org/admissions).`,
      card: 'admissions',
      followups: [
        'Tour all 9 GI modules',
        'How does teacher sign-off work?',
        'Explain Vidya, Sadvidya & Brahmavidya'
      ]
    },
    teacher: {
      text: `At Gurukul, **technology assists — the teacher always decides**.

- **In class:** Faculty choose the pace, stories, questions, and value reflections on the 75-inch smart panel.
- **In exams:** Teachers approve paper balance, parallel sets, and release from the digital vault.
- **In evaluation:** Every mark and remark drafted from handwritten scripts waits for **human verification and sign-off**.
- **In ownership:** Built internally since our values require total care, zero ads, zero extra fees, and zero outside licensing.`,
      card: 'evaluation',
      followups: [
        'How does GI Evaluation draft marks?',
        'How does GI Exam stay fair?',
        'Explain the three vows (Vidya, Sadvidya, Brahmavidya)'
      ]
    },
    sampraday: {
      text: `Jay Swaminarayan! The **Shree Swaminarayan Sampraday** was established by **Bhagwan Shree Swaminarayan** (born *Ghanshyam Pande* on **April 3, 1781** on Ram Navami in **Chhapaiya**, near Ayodhya).

- **Journey & lineage:** After travelling across India as the teenage ascetic *Nilkanth Varni*, he reached **Loj**, Gujarat, met Muktanand Swami, and received *diksha* from **Ramanand Swami**, later taking spiritual leadership as **Sahajanand Swami** until departing for Akshardham on **June 1, 1830**.
- **Landmark Mandirs & Dual Gadis (*Desh Vibhag Lekh*, 1826):** **Ahmedabad** (*Nar Narayan Dev Gadi*, first temple built in **1822**), **Vadtal** (*Laxmi Narayan Dev Gadi*, **1824**), **Bhuj**, **Dholera** (**1826**), and **Gadhada** (Dada Khachar's estate, where he spent much of his life).
- **Core scriptures:** *Vachanamrut* (273 spiritual discourses, 1819–1829), *Shikshapatri* (Sanskrit code of conduct, 1826), and *Satsangi Jivan* (by Shatanand Swami), alongside devotional poetry by the **Nand Santos** (Muktanand, Brahmanand, Premanand, Nishkulanand, Gopalanand Swami, and others).
- **Core teachings:** *Ekantik Dharma* (**Dharma, Gnan, Vairagya, Bhakti**) and **Panch Vartman** (abstaining from intoxicants, meat, adultery, theft, and impure food/drink for householders).`,
      card: 'sampraday',
      followups: [
        'Tell me about Shree Swaminarayan Gurukul since 1948',
        'Explain Vidya, Sadvidya & Brahmavidya',
        'Tell me about the Sadvidya magazine & hospital'
      ]
    },
    organisation: {
      text: `Jay Swaminarayan! **Shree Swaminarayan Gurukul Rajkot Sansthan** is a non-profit socio-spiritual and educational organisation founded in **1948** by **Sadguru Shastriji Maharaj Shri Dharmajivandasji Swami** (born 1901, Taravada, Gujarat).

- **Founding & leadership:** Inspired during a Himalayan pilgrimage (including Badrinath) to fulfil Bhagwan Swaminarayan's vision of *Sadvidya*, Shastriji Maharaj began in **Rajkot** with **7 students** (supported by Pujya Purani Swami Shree Premprakashdasji & Shree Tribhuvanbhai Gaurishankar Vyas). Today the Sansthan is guided by **H.H. Guruvarya Mahant Shri Devkrushnadasji Swami** (entrusted leadership in 1974) and senior leader **Mahant Pujya Devprasaddasji Swami**.
- **Global reach & milestones:** **60+ centres worldwide** across India (Ahmedabad, Bangalore, Hyderabad, Gurugram, Vijayawada, Nagpur, Raipur, Vidyanagar, Bhilai) and abroad (USA, UK, Canada, Australia/Melbourne, Africa), celebrating its **75th Amrut Mahotsav** (*Shiksha with Sanskar*).
- **Literature, Hospital & Gaushala:** Publishes the flagship monthly ***Sadvidya*** magazine; runs **Shri Swaminarayan Hospital (Rajkot)** (eye care, dental, dialysis, Ayurveda/Allopathy/Homeopathy — **1.8M+ patients** treated free or concessional, plus rural camps & tribal mobile dispensaries); and champions **Gauseva** cattle-care camps.
- **Hostel & daily life:** Saint-guided residential campuses with **pure vegetarian Satvic meals** (including Ekadashi menus), purified water, solar heating, academics, JEE/NEET coaching, sports, and daily *Pooja* & *Brahmavidya*.`,
      card: 'organisation',
      followups: [
        'Tell me about the Swaminarayan Sampraday',
        'Explain Vidya, Sadvidya & Brahmavidya',
        'How does GI connect with this heritage?'
      ]
    },
    thanks: {
      text: `Jay Swaminarayan! You're most welcome — feel free to ask anything else about Shree Swaminarayan Gurukul or Gurukul Intelligence.`,
      card: null,
      followups: [
        'Tour all 9 modules',
        'Admissions & fees',
        'Explain Vidya, Sadvidya & Brahmavidya'
      ]
    },
    fallback: {
      text: `**GI Desk** specialises in Shree Swaminarayan Gurukul's intelligence ecosystem — our 9 modules, 75-inch smart panels, sealed exams, teacher-verified evaluation, student & parent insights, heritage since 1948, and admissions.

Choose any topic below to explore further.`,
      card: 'overview',
      followups: [
        'Give me a concise tour of all 9 modules',
        'How does GI Evaluation read handwriting?',
        'Are there any extra fees for GI?'
      ]
    }
  };

  const detectTopicKey = (text) => {
    const q = String(text || '').toLowerCase();
    if (/^\s*(hi|hello|hey|namaste|jay swaminarayan|good (morning|afternoon|evening))\b/.test(q)) {
      return 'greeting';
    }
    if (/\b(thank(?:s| you)?|awesome|great)\b/.test(q) && q.length < 40) {
      return 'thanks';
    }
    if (/\ball 9\b|\bnine modules?\b/.test(q)) return 'overview';
    if (/\b(fees?|cost\w*|pric\w*|admiss\w*)\b/.test(q)) return 'admissions';
    if (/\bgi\s+class\b/.test(q) && !/\bgi\s+(exam|eval|analys|result|verse|memor)/.test(q)) return 'class';
    if (/\bgi\s+exam\b/.test(q) && !/\bgi\s+(class|eval|analys|result)/.test(q)) return 'exam';
    if (/\bgi\s+eval\w*/.test(q)) return 'evaluation';
    if (/\bgi\s+analys\w*/.test(q)) return 'analysis';
    if (/\bgi\s+result\b/.test(q)) return 'result';
    if (/\bgi\s+(verse|memor\w*)\b/.test(q)) return 'future';
    if (/\bgi\s+(content|avatar)\b/.test(q)) return 'contentAvatar';

    if (/\b(sampraday\w*|ghanshyam|nilkanth|varni|sahajanand|chhapaiya|ayodhya|loj|ramanand|gadhada|vadtal|dholera|bhuj|jetpur|desh vibhag|vachanamrut\w*|shikshapatri|satsangi\s*jivan|bhaktachintamani|nand\s*sant\w*|muktanand|brahmanand|premanand|nishkulanand|gopalanand|shatanand|dada\s*khachar|panch\s*vartman|ekantik|akshardham|tilak|chandlo|annakut|fuldol|ram\s*navami|nar\s*narayan|laxmi\s*narayan|1781|1822|1824|1826|1830|bhagwan\s+swaminarayan|lord\s+swaminarayan|gadi|kirtan|scriptures?)\b/.test(q)) {
      return 'sampraday';
    }
    if (/\b(organisation|organization|history|found(?:er|ed|ing)?|rajkot|dharmajivandas\w*|shastriji|devkrushnadas\w*|devprasaddas\w*|taravada|badrinath|himalaya\w*|hostel\w*|residential|dorm\w*|satvic|sattvic|food|ekadashi|pooja|seva|medical|hospital\w*|eye\s*camp|gaushala|gauseva|cattle|magazine|amrut\s*mahotsav|disaster|relief|sansthan|premprakash\w*|tribhuvan\w*|bangalore|hyderabad|ahmedabad|gurugram|gurgaon|vijayawada|nagpur|raipur|vidyanagar|bhilai|melbourne|jee|neet|about gurukul|who started)\b/.test(q)) {
      return 'organisation';
    }
    if (/\b(vidya|sadvidya|brahmavidya|sanskrit|hitopad\w*|vishnu|viṣṇu|puran\w*|heritage|1948|swami\w*|vows?|values?|philosoph\w*|spirit\w*|quotes?|dedicat\w*)\b/.test(q)) {
      return 'pillars';
    }
    if (/\b(fees?|cost\w*|pric\w*|free|admiss\w*|branch\w*|enroll\w*|join\w*|grades?|subjects?|3.?9|own(?:ed|ership)?|sell\w*|sold|licens\w*|copyright\w*)\b/.test(q)) {
      return 'admissions';
    }
    if (/\b(verse|memor\w*|photos?|albums?|annual day|sports day|reading arena|quests?|games?|coming soon)\b/.test(q)) {
      return 'future';
    }
    if (/\b(eval\w*|handwrit\w*|scripts?|rubrics?|marks?|grade paper|sign.?off|verif\w*)\b/.test(q)) {
      return 'evaluation';
    }
    if (/\b(exams?|vault\w*|seal\w*|fair\w*|parallel|set b|question papers?|cheat\w*|leaks?|marking schemes?)\b/.test(q)) {
      return 'exam';
    }
    if (/\b(analys\w*|gaps?|parents?|students?|donut|mastery|weak\w*|strengths?|rank\w*|insights?)\b/.test(q)) {
      return 'analysis';
    }
    if (/\b(results?|booklets?|report cards?|annual|spreads?)\b/.test(q)) {
      return 'result';
    }
    if (/\b(gi class|smart panels?|75|hooks?|recaps?|lesson flows?|classrooms?|teach(?:ing|es)?)\b/.test(q)) {
      return 'class';
    }
    if (/\b(content|avatar|syllabus|repositor\w*|chatbots?|study guides?|companions?)\b/.test(q)) {
      return 'contentAvatar';
    }
    if (/\b(teachers?|final say|humans?|replac\w*|control\w*|trust\w*|safe\w*|privacy|bias\w*)\b/.test(q)) {
      return 'teacher';
    }
    if (/\b(all 9|nine|modules?|overview|tour|ecosystem|list|what is gi|gurukul intelligence|connect\w*)\b/.test(q)) {
      return 'overview';
    }
    return 'fallback';
  };

  /* ------------------------------------------------------------------
   * 5. State, Persistence & Provider Config
   *    NOTE: API keys stay strictly in sessionStorage — NEVER localStorage.
   * ------------------------------------------------------------------ */
  const THREADS_KEY = 'gi-desk-threads';
  const MAX_SAVED_THREADS = 30;

  const PROVIDER_DEFAULTS = {
    local: { label: 'Built-in', model: '', needsKey: false },
    gemini: { label: 'Gemini', model: 'gemini-3.5-flash-lite', needsKey: true },
    openai: { label: 'OpenAI', model: 'gpt-4o-mini', needsKey: true },
    anthropic: { label: 'Claude', model: 'claude-sonnet-4-20250514', needsKey: true },
    custom: { label: 'Custom', model: 'gpt-4o-mini', needsKey: false }
  };

  const state = {
    conversations: [],
    activeId: null,
    isGenerating: false,
    abortController: null,
    typingTimer: null,
    speakingBtn: null,
    proxy: {
      live: false,
      provider: 'gemini',
      model: 'gemini-3.5-flash-lite'
    },
    config: {
      provider: 'local',
      model: '',
      endpoint: ''
    },
    apiKey: ''
  };

  const loadThreads = () => {
    const raw = storageGet(window.localStorage, THREADS_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        state.conversations = parsed
          .filter((c) => c && typeof c.id === 'string' && Array.isArray(c.messages))
          .slice(0, MAX_SAVED_THREADS);
      }
    } catch {
      state.conversations = [];
    }
  };

  const saveThreads = () => {
    const populated = state.conversations
      .filter((c) => c.messages.length > 0)
      .slice(0, MAX_SAVED_THREADS);
    storageSet(window.localStorage, THREADS_KEY, JSON.stringify(populated));
  };

  const loadSettings = () => {
    const raw = storageGet(window.localStorage, 'gi-chat-config');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && PROVIDER_DEFAULTS[parsed.provider]) {
          state.config.provider = parsed.provider;
          state.config.model = String(parsed.model || '');
          state.config.endpoint = String(parsed.endpoint || '');
        }
      } catch {
        // Ignore malformed config
      }
    }
    state.apiKey = storageGet(window.sessionStorage, 'gi-chat-api-key') || '';
  };

  const saveSettings = () => {
    storageSet(window.localStorage, 'gi-chat-config', JSON.stringify(state.config));
    if (state.apiKey) {
      storageSet(window.sessionStorage, 'gi-chat-api-key', state.apiKey);
    } else {
      storageRemove(window.sessionStorage, 'gi-chat-api-key');
    }
  };

  const isUsingProxy = () => {
    if (!state.proxy.live) return false;
    if (state.apiKey.trim()) return false;
    return state.config.provider === 'local' || state.config.provider === state.proxy.provider;
  };

  const isLiveReady = () => {
    if (isUsingProxy()) return true;
    const p = state.config.provider;
    if (p === 'local') return false;
    if (p === 'custom') return Boolean(state.config.endpoint.trim());
    return Boolean(state.apiKey.trim());
  };

  const checkProxyStatus = async () => {
    if (!/^https?:$/i.test(window.location.protocol)) return;
    try {
      const res = await fetch('/api/status', {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });
      if (!res.ok) return;
      const data = await res.json().catch(() => null);
      if (data && data.live === true) {
        state.proxy.live = true;
        state.proxy.provider =
          data.provider && PROVIDER_DEFAULTS[data.provider] ? data.provider : 'gemini';
        state.proxy.model = String(
          data.model || PROVIDER_DEFAULTS[state.proxy.provider]?.model || 'gemini-3.5-flash-lite'
        );
      }
    } catch {
      // Static host or offline — stay silently in built-in mode
    }
  };

  const createConversation = () => {
    const conv = {
      id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: 'GI Desk',
      messages: [],
      createdAt: Date.now()
    };
    state.conversations.unshift(conv);
    state.activeId = conv.id;
    return conv;
  };

  const getActiveConv = () => {
    let conv = state.conversations.find((c) => c.id === state.activeId);
    if (!conv) {
      conv = createConversation();
    }
    return conv;
  };

  /* ------------------------------------------------------------------
   * 6. Live LLM API Adapters (Backend Proxy + Direct Browser Mode)
   * ------------------------------------------------------------------ */
  const callProxyApi = async (history, signal, modelOverride = '') => {
    const payload = {
      messages: history.map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.text
      })),
      system: getEffectiveSystemPrompt()
    };
    const desiredModel = (modelOverride || state.proxy.model || '').trim();
    if (desiredModel) payload.model = desiredModel;

    const res = await fetch('/api/chat', {
      method: 'POST',
      signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || data?.error) {
      throw new Error(data?.error || `HTTP ${res.status}`);
    }
    const reply = String(data?.text || '').trim();
    if (!reply) throw new Error('Empty response.');
    return reply;
  };

  const callLiveApi = async (history, signal, configOverride = null, keyOverride = null) => {
    const cfg = configOverride || state.config;
    const key = keyOverride !== null ? keyOverride : state.apiKey;
    const provider = cfg.provider;
    const model = (cfg.model || PROVIDER_DEFAULTS[provider]?.model || '').trim();

    if (provider === 'gemini') {
      if (!key) throw new Error('API key is required.');
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model || 'gemini-3.5-flash-lite'
      )}:generateContent?key=${encodeURIComponent(key)}`;

      const contents = history.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text }]
      }));

      const res = await fetch(url, {
        method: 'POST',
        signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: getEffectiveSystemPrompt() }] },
          contents,
          generationConfig: { temperature: 0.45, maxOutputTokens: 900 }
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error?.message || `HTTP ${res.status}`);
      }
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const reply = parts
        .filter((p) => !p.thought && typeof p.text === 'string')
        .map((p) => p.text)
        .join('');
      if (!reply) throw new Error('Empty response.');
      return reply;
    }

    if (provider === 'openai' || provider === 'custom') {
      const url =
        provider === 'openai'
          ? 'https://api.openai.com/v1/chat/completions'
          : (cfg.endpoint || '').trim();
      if (!url) throw new Error('Custom endpoint URL is required.');
      if (provider === 'openai' && !key) throw new Error('API key is required.');

      const headers = { 'Content-Type': 'application/json' };
      if (key) headers.Authorization = `Bearer ${key}`;

      const messages = [
        { role: 'system', content: getEffectiveSystemPrompt() },
        ...history.map((m) => ({ role: m.role, content: m.text }))
      ];

      const res = await fetch(url, {
        method: 'POST',
        signal,
        headers,
        body: JSON.stringify({
          model: model || 'gpt-4o-mini',
          messages,
          temperature: 0.45,
          max_tokens: 900
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error?.message || `HTTP ${res.status}`);
      }
      const reply = data?.choices?.[0]?.message?.content || '';
      if (!reply) throw new Error('Empty response.');
      return reply;
    }

    if (provider === 'anthropic') {
      if (!key) throw new Error('API key is required.');
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        signal,
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': key,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
          model: model || 'claude-sonnet-4-20250514',
          system: getEffectiveSystemPrompt(),
          max_tokens: 900,
          messages: history.map((m) => ({ role: m.role, content: m.text }))
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error?.message || `HTTP ${res.status}`);
      }
      const reply = Array.isArray(data?.content)
        ? data.content.map((b) => b.text || '').join('')
        : '';
      if (!reply) throw new Error('Empty response.');
      return reply;
    }

    throw new Error('Unknown provider.');
  };

  /* ------------------------------------------------------------------
   * 7. DOM Elements, Toast & UI Helpers
   * ------------------------------------------------------------------ */
  const el = {
    shell: qs('.app-shell'),
    sidebar: qs('#sidebar'),
    sidebarBackdrop: qs('#sidebarBackdrop'),
    sidebarToggle: qs('#sidebarToggle'),
    sidebarExpandBtn: qs('#sidebarExpandBtn'),
    mobileMenuBtn: qs('#mobileMenuBtn'),
    mobileSidebarClose: qs('#mobileSidebarClose'),
    brandHome: qs('#brandHome'),
    brandHomeTop: qs('#brandHomeTop'),
    newChatBtn: qs('#newChatBtn'),
    historyList: qs('#historyList'),
    settingsBtn: qs('#settingsBtn'),
    themeToggle: qs('#themeToggle'),
    activeChatTitle: qs('#activeChatTitle'),
    cmdKBtn: qs('#cmdKBtn'),
    canvasToggleBtn: qs('#canvasToggleBtn'),
    duetCanvas: qs('#duetCanvas'),
    duetCanvasBody: qs('#duetCanvasBody'),
    canvasTitle: qs('#canvasTitle'),
    canvasSubtitle: qs('#canvasSubtitle'),
    canvasCloseBtn: qs('#canvasCloseBtn'),
    welcomeKicker: qs('#welcomeKicker'),
    exportChatBtn: qs('#exportChatBtn'),
    clearChatBtn: qs('#clearChatBtn'),
    chatThread: qs('#chatThread'),
    chatMain: qs('.chat-main'),
    welcomeState: qs('#welcomeState'),
    messages: qs('#messages'),
    scrollToBottomBtn: qs('#scrollToBottomBtn'),
    chatForm: qs('#chatForm'),
    composerBox: qs('.composer-box'),
    promptInput: qs('#promptInput'),
    sendBtn: qs('#sendBtn'),
    stopBtn: qs('#stopBtn'),
    commandPalette: qs('#commandPalette'),
    cmdInput: qs('#cmdInput'),
    cmdList: qs('#cmdList'),
    settingsModal: qs('#settingsModal'),
    settingsClose: qs('#settingsClose'),
    apiProvider: qs('#apiProvider'),
    endpointGroup: qs('#endpointGroup'),
    apiEndpoint: qs('#apiEndpoint'),
    modelGroup: qs('#modelGroup'),
    apiModel: qs('#apiModel'),
    apiKeyGroup: qs('#apiKeyGroup'),
    apiKey: qs('#apiKey'),
    apiTestStatus: qs('#apiTestStatus'),
    testApiBtn: qs('#testApiBtn'),
    resetSettingsBtn: qs('#resetSettingsBtn'),
    saveSettingsBtn: qs('#saveSettingsBtn')
  };

  let toastTimer = null;
  const showToast = (message) => {
    let toast = qs('.gi-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'gi-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2400);
  };

  const stopSpeech = () => {
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    if (state.speakingBtn) {
      state.speakingBtn.classList.remove('is-speaking');
      const label = qs('span', state.speakingBtn);
      if (label) label.textContent = 'Listen';
      state.speakingBtn.setAttribute('aria-label', 'Listen to response');
      state.speakingBtn = null;
    }
  };

  const isNearBottom = (threshold = 120) => {
    if (!el.chatThread) return true;
    const distance =
      el.chatThread.scrollHeight - el.chatThread.scrollTop - el.chatThread.clientHeight;
    return distance <= threshold;
  };

  const syncScrollBottomBtn = () => {
    if (!el.scrollToBottomBtn || !el.chatThread) return;
    const distance =
      el.chatThread.scrollHeight - el.chatThread.scrollTop - el.chatThread.clientHeight;
    const show = distance > 140 && !el.welcomeState?.offsetParent;
    el.scrollToBottomBtn.hidden = !show;
    el.scrollToBottomBtn.classList.toggle('is-visible', show);
  };

  const scrollToBottom = (smooth = false) => {
    if (!el.chatThread) return;
    el.chatThread.scrollTo({
      top: el.chatThread.scrollHeight,
      behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'auto'
    });
    window.requestAnimationFrame(syncScrollBottomBtn);
  };

  const syncComposerTextState = () => {
    const hasText = Boolean(el.promptInput && el.promptInput.value.trim().length > 0);
    el.composerBox?.classList.toggle('has-text', hasText);
  };

  const renderHistory = () => {
    if (!el.historyList) return;
    const populated = state.conversations.filter((c) => c.messages.length > 0);
    if (!populated.length) {
      el.historyList.innerHTML =
        '<p class="history-empty">Your conversations will appear here.</p>';
      return;
    }

    el.historyList.innerHTML = '';
    populated.forEach((conv) => {
      const row = document.createElement('div');
      row.className = `history-item${conv.id === state.activeId ? ' active' : ''}`;
      row.setAttribute('role', 'button');
      row.setAttribute('tabindex', '0');
      row.title = conv.title;

      const title = document.createElement('span');
      title.className = 'history-item-title';
      title.textContent = conv.title;
      row.appendChild(title);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'history-del';
      delBtn.setAttribute('aria-label', `Delete conversation ${conv.title}`);
      delBtn.title = 'Delete conversation';
      delBtn.innerHTML =
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const wasActive = conv.id === state.activeId;
        if (wasActive && state.isGenerating) stopGeneration();
        state.conversations = state.conversations.filter((c) => c.id !== conv.id);
        saveThreads();
        if (wasActive) {
          stopSpeech();
          createConversation();
        }
        renderConversation();
        showToast('Conversation removed');
      });
      row.appendChild(delBtn);

      const openConv = () => {
        if (state.isGenerating) stopGeneration();
        stopSpeech();
        state.activeId = conv.id;
        renderConversation();
        closeMobileSidebar();
      };

      row.addEventListener('click', openConv);
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openConv();
        }
      });

      el.historyList.appendChild(row);
    });
  };

  const makeActionBtn = (className, label, iconSvg, ariaLabel) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `action-btn ${className}`;
    btn.setAttribute('aria-label', ariaLabel || label);
    btn.innerHTML = `${iconSvg}<span>${label}</span>`;
    return btn;
  };

  const appendFollowups = (container, chips) => {
    if (!Array.isArray(chips) || !chips.length) return;
    const wrap = document.createElement('div');
    wrap.className = 'followup-chips';
    chips.forEach((label) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'followup-chip';
      chip.textContent = label;
      chip.addEventListener('click', () => handleSend(label));
      wrap.appendChild(chip);
    });
    container.appendChild(wrap);
  };

  const buildMessageActions = (msg, msgIndex) => {
    const actions = document.createElement('div');
    actions.className = 'msg-actions';

    // Copy
    const copyBtn = makeActionBtn(
      'copy-btn',
      'Copy',
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
      'Copy response'
    );
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(msg.text);
        const span = qs('span', copyBtn);
        if (span) span.textContent = 'Copied';
        copyBtn.classList.add('is-copied');
        showToast('Copied to clipboard');
        window.setTimeout(() => {
          if (span) span.textContent = 'Copy';
          copyBtn.classList.remove('is-copied');
        }, 1600);
      } catch {
        showToast('Unable to copy');
      }
    });
    actions.appendChild(copyBtn);

    // Regenerate
    const regenBtn = makeActionBtn(
      'regen-btn',
      'Regenerate',
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
      'Regenerate response'
    );
    regenBtn.addEventListener('click', () => handleRegenerate(msgIndex));
    actions.appendChild(regenBtn);

    // Listen / Stop (only if speechSynthesis supported)
    if ('speechSynthesis' in window) {
      const listenBtn = makeActionBtn(
        'listen-btn',
        'Listen',
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.5a9 9 0 0 1 0 13"/></svg>',
        'Listen to response'
      );
      listenBtn.addEventListener('click', () => {
        if (state.speakingBtn === listenBtn) {
          stopSpeech();
          return;
        }
        stopSpeech();
        const utter = new SpeechSynthesisUtterance(stripMarkdownForSpeech(msg.text));
        utter.rate = 0.98;
        utter.onend = () => {
          if (state.speakingBtn === listenBtn) stopSpeech();
        };
        utter.onerror = () => {
          if (state.speakingBtn === listenBtn) stopSpeech();
        };
        state.speakingBtn = listenBtn;
        listenBtn.classList.add('is-speaking');
        const span = qs('span', listenBtn);
        if (span) span.textContent = 'Stop';
        listenBtn.setAttribute('aria-label', 'Stop listening');
        try {
          window.speechSynthesis.speak(utter);
        } catch {
          stopSpeech();
        }
      });
      actions.appendChild(listenBtn);
    }

    // Helpful toggle
    const helpfulBtn = makeActionBtn(
      'helpful-btn',
      'Helpful',
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.3a2 2 0 0 0 2-1.7l1.4-9a2 2 0 0 0-2-2.3H14z"/><path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>',
      'Mark response as helpful'
    );
    if (msg.helpful) helpfulBtn.classList.add('is-active');
    helpfulBtn.setAttribute('aria-pressed', String(Boolean(msg.helpful)));
    helpfulBtn.addEventListener('click', () => {
      msg.helpful = !msg.helpful;
      helpfulBtn.classList.toggle('is-active', msg.helpful);
      helpfulBtn.setAttribute('aria-pressed', String(msg.helpful));
      saveThreads();
      if (msg.helpful) showToast('Marked as helpful');
    });
    actions.appendChild(helpfulBtn);

    return actions;
  };

  const createMessageEl = (msg, msgIndex = -1) => {
    const article = document.createElement('article');
    article.className = `msg ${msg.role === 'user' ? 'msg-user' : 'msg-assistant'}`;

    if (msg.role === 'user') {
      const bubble = document.createElement('div');
      bubble.className = 'msg-bubble';
      bubble.textContent = msg.text;
      article.appendChild(bubble);
      return article;
    }

    const avatar = document.createElement('div');
    avatar.className = 'msg-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.innerHTML = '<img src="gi-logo.png" alt="GI" class="gi-logo-img" />';

    const body = document.createElement('div');
    body.className = 'msg-body';

    const header = document.createElement('div');
    header.className = 'msg-header';
    const name = document.createElement('strong');
    name.textContent = 'GI Desk';
    header.appendChild(name);

    const timeEl = document.createElement('span');
    timeEl.className = 'msg-time';
    timeEl.textContent = formatTime(msg.ts);
    header.appendChild(timeEl);
    body.appendChild(header);

    const content = document.createElement('div');
    content.className = 'msg-content';
    content.innerHTML = renderMarkdown(msg.text);
    body.appendChild(content);

    if (msg.card && RICH_CARDS[msg.card]) {
      const cardWrap = document.createElement('div');
      cardWrap.innerHTML = RICH_CARDS[msg.card]();
      if (cardWrap.firstElementChild) {
        body.appendChild(cardWrap.firstElementChild);
      }
    }

    body.appendChild(buildMessageActions(msg, msgIndex));

    if (msg.followups) {
      appendFollowups(body, msg.followups);
    }

    article.appendChild(avatar);
    article.appendChild(body);
    return article;
  };

  const renderConversation = () => {
    const conv = getActiveConv();
    const hasMessages = conv.messages.length > 0;
    const wasHidden = el.welcomeState ? el.welcomeState.hidden : false;

    if (el.shell) el.shell.classList.toggle('has-messages', hasMessages);
    if (el.welcomeState) {
      el.welcomeState.hidden = hasMessages;
      if (!hasMessages && wasHidden) {
        restartClass(el.welcomeState, 'is-reentering');
      }
    }
    if (el.activeChatTitle) {
      el.activeChatTitle.textContent = hasMessages ? conv.title : 'GI Desk';
    }
    if (!hasMessages) {
      setCanvasOpen(false);
    } else {
      const lastCardMsg = [...conv.messages].reverse().find((m) => m.card && RICH_CARDS[m.card]);
      if (lastCardMsg) populateCanvas(lastCardMsg.card, false);
    }

    if (el.messages) {
      el.messages.innerHTML = '';
      conv.messages.forEach((msg, idx) => {
        el.messages.appendChild(createMessageEl(msg, idx));
      });
    }

    renderHistory();
    scrollToBottom(false);
    syncScrollBottomBtn();
  };

  const setGenerating = (busy) => {
    state.isGenerating = busy;
    el.chatMain?.classList.toggle('is-thinking', busy);
    el.composerBox?.classList.toggle('is-thinking', busy);
    if (el.sendBtn) {
      el.sendBtn.hidden = busy;
      el.sendBtn.disabled = busy;
    }
    if (el.stopBtn) el.stopBtn.hidden = !busy;
  };

  const stopGeneration = () => {
    if (state.abortController) {
      state.abortController.abort();
      state.abortController = null;
    }
    if (state.typingTimer) {
      window.clearTimeout(state.typingTimer);
      window.clearInterval(state.typingTimer);
      state.typingTimer = null;
    }
    qsa('.msg-thinking').forEach((n) => {
      if (n._stepTimers) n._stepTimers.forEach((t) => window.clearTimeout(t));
      n.remove();
    });
    qsa('.msg-content.is-streaming').forEach((n) => n.classList.remove('is-streaming'));
    setGenerating(false);
  };

  const CANVAS_META = {
    overview: ['App Family', 'All 9 connected modules'],
    classFlow: ['GI Class', 'Interactive 75″ smart panel'],
    examVault: ['GI Exam', 'Sealed multi-set vault'],
    evaluation: ['GI Evaluation', 'Handwritten draft & sign-off'],
    analysis: ['GI Analysis', 'Student & parent mastery lens'],
    result: ['GI Result', '4-page annual booklet'],
    future: ['Beyond Classroom', 'GI Verse & GI Memories'],
    pillars: ['Core Philosophy', 'Vidya · Sadvidya · Brahmavidya'],
    sampraday: ['Swaminarayan Sampraday', 'Lineage, scriptures & vows'],
    organisation: ['Shree Swaminarayan Gurukul', 'Founded 1948 · 60+ centres'],
    admissions: ['Admissions', 'Grades 3–9 · Zero extra fees']
  };

  const setCanvasOpen = (open) => {
    const canShow = open && Boolean(el.shell?.classList.contains('has-messages'));
    el.shell?.classList.toggle('canvas-open', canShow);
    el.duetCanvas?.setAttribute('aria-hidden', String(!canShow));
    el.canvasToggleBtn?.classList.toggle('is-active', canShow);
    el.canvasToggleBtn?.setAttribute('aria-expanded', String(canShow));
  };

  const populateCanvas = (cardKey, autoOpen = false) => {
    if (!cardKey || !RICH_CARDS[cardKey] || !el.duetCanvasBody) return;
    const meta = CANVAS_META[cardKey] || ['Live Canvas', 'Interactive brief'];
    if (el.canvasTitle) el.canvasTitle.textContent = meta[0];
    if (el.canvasSubtitle) el.canvasSubtitle.textContent = meta[1];
    el.duetCanvasBody.innerHTML = RICH_CARDS[cardKey]();
    if (autoOpen && window.innerWidth > 1160) setCanvasOpen(true);
  };

  const createThinkingEl = (topicKey) => {
    const row = document.createElement('article');
    row.className = 'msg msg-assistant msg-thinking';
    const checkSvg =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>';
    const topicLabel =
      topicKey && CANVAS_META[topicKey]
        ? `Pulling ${CANVAS_META[topicKey][0]} brief`
        : 'Checking Gurukul Intelligence';

    row.innerHTML = `
      <div class="msg-avatar" aria-hidden="true">
        <img src="gi-logo.png" alt="GI" class="gi-logo-img" decoding="sync" loading="eager" />
      </div>
      <div class="msg-body">
        <div class="duet-progress" role="status" aria-label="GI Desk is working">
          <div class="duet-progress-head">
            <span class="duet-progress-badge">
              <span class="duet-pulse-orb" aria-hidden="true"></span>
              <span>On it</span>
            </span>
            <span class="duet-progress-eta">Live</span>
          </div>
          <ul class="duet-steps">
            <li class="duet-step is-active"><span class="duet-step-ico">${checkSvg}</span><span>Understanding your question</span></li>
            <li class="duet-step"><span class="duet-step-ico">${checkSvg}</span><span>${escapeHtml(topicLabel)}</span></li>
            <li class="duet-step"><span class="duet-step-ico">${checkSvg}</span><span>Preparing a grounded reply</span></li>
          </ul>
        </div>
      </div>`;

    const steps = qsa('.duet-step', row);
    const advance = (fromIdx, toIdx) => {
      if (steps[fromIdx]) {
        steps[fromIdx].classList.remove('is-active');
        steps[fromIdx].classList.add('is-done');
      }
      if (steps[toIdx]) steps[toIdx].classList.add('is-active');
    };
    row._stepTimers = [
      window.setTimeout(() => advance(0, 1), 420),
      window.setTimeout(() => advance(1, 2), 980)
    ];
    return row;
  };

  const streamRevealAssistant = (msg, msgIndex, onDone) => {
    const article = createMessageEl({ ...msg, text: '', card: null, followups: null }, msgIndex);
    const contentEl = qs('.msg-content', article);
    const bodyEl = qs('.msg-body', article);
    const actionsEl = qs('.msg-actions', article);
    if (el.messages) el.messages.appendChild(article);

    const finalizeExtras = () => {
      const stick = isNearBottom();
      if (contentEl) {
        contentEl.classList.remove('is-streaming');
        contentEl.innerHTML = renderMarkdown(msg.text);
      }
      if (msg.card && RICH_CARDS[msg.card]) {
        populateCanvas(msg.card, true);
        if (bodyEl) {
          const cardWrap = document.createElement('div');
          cardWrap.innerHTML = RICH_CARDS[msg.card]();
          const cardEl = cardWrap.firstElementChild;
          if (cardEl) {
            cardEl.classList.add('is-reveal-in');
            bodyEl.insertBefore(cardEl, actionsEl || null);
          }
        }
      }
      if (msg.followups && bodyEl) {
        appendFollowups(bodyEl, msg.followups);
        const chipsEl = qs('.followup-chips', bodyEl);
        if (chipsEl) chipsEl.classList.add('is-reveal-in');
      }
      if (stick) {
        scrollToBottom(true);
      } else {
        syncScrollBottomBtn();
      }
      onDone();
    };

    if (prefersReducedMotion() || msg.text.length < 18) {
      finalizeExtras();
      return;
    }

    // Human-paced character-by-character typewriter reveal with natural pauses
    const chars = Array.from(msg.text);
    let idx = 0;
    let wordsSincePause = 0;
    let nextPauseAt = 7 + Math.floor(Math.random() * 6);
    let acc = '';
    if (contentEl) contentEl.classList.add('is-streaming');

    const step = () => {
      if (!state.isGenerating) {
        state.typingTimer = null;
        if (contentEl) contentEl.classList.remove('is-streaming');
        return;
      }

      const stick = isNearBottom();
      const ch = chars[idx] || '';
      acc += ch;
      idx += 1;

      if (contentEl) {
        // Gently auto-close any unclosed **, *, or ` mid-stream so raw markers don't flicker
        let preview = acc;
        const backticks = (preview.match(/`/g) || []).length;
        if (backticks % 2 === 1) preview += '`';
        const stars = (preview.match(/\*\*/g) || []).length;
        if (stars % 2 === 1) preview += '**';
        const single = (preview.replace(/\*\*/g, '').match(/\*/g) || []).length;
        if (single % 2 === 1) preview += '*';
        contentEl.innerHTML = renderMarkdown(preview);
      }

      if (stick) {
        scrollToBottom(false);
      } else {
        syncScrollBottomBtn();
      }

      if (idx >= chars.length) {
        state.typingTimer = window.setTimeout(() => {
          state.typingTimer = null;
          finalizeExtras();
        }, 130);
        return;
      }

      // Smooth, human-like typing cadence per character
      const rand = (min, max) => min + Math.random() * (max - min);
      const prev = idx >= 2 ? chars[idx - 2] : '';
      let delay = rand(7, 15);

      if (ch === '\n') {
        delay = rand(145, 225);
        wordsSincePause = 0;
        nextPauseAt = 11 + Math.floor(Math.random() * 7);
      } else if ((ch === '.' || ch === '!' || ch === '?') && (chars[idx] === ' ' || chars[idx] === '\n' || idx === chars.length - 1)) {
        delay = rand(130, 210);
        wordsSincePause = 0;
        nextPauseAt = 11 + Math.floor(Math.random() * 7);
      } else if ((ch === ',' || ch === ';' || ch === ':' || ch === '—') && (chars[idx] === ' ' || chars[idx] === '\n')) {
        delay = rand(70, 115);
      } else if (ch === ' ' && prev && prev !== ' ') {
        wordsSincePause += 1;
        delay = rand(12, 23);
        if (wordsSincePause >= nextPauseAt) {
          delay += rand(115, 195);
          wordsSincePause = 0;
          nextPauseAt = 11 + Math.floor(Math.random() * 7);
        }
      }

      state.typingTimer = window.setTimeout(step, Math.round(delay));
    };

    state.typingTimer = window.setTimeout(step, 80);
  };

  const generateReplyForActiveConv = async (conv, promptText) => {
    setGenerating(true);
    const topicKey = detectTopicKey(promptText);
    const localPreset = RESPONSES[topicKey] || RESPONSES.fallback;
    const thinking = createThinkingEl(localPreset.card);
    if (el.messages) el.messages.appendChild(thinking);
    scrollToBottom(true);

    let assistantMsg;

    if (isLiveReady()) {
      const controller = new AbortController();
      state.abortController = controller;
      const viaProxy = isUsingProxy();
      try {
        const apiReply = viaProxy
          ? await callProxyApi(conv.messages, controller.signal)
          : await callLiveApi(conv.messages, controller.signal);
        assistantMsg = {
          role: 'assistant',
          text: apiReply,
          ts: Date.now(),
          helpful: false,
          card:
            topicKey !== 'greeting' && topicKey !== 'thanks' && topicKey !== 'fallback'
              ? localPreset.card
              : null,
          followups: localPreset.followups
        };
      } catch (err) {
        if (err && err.name === 'AbortError') {
          thinking.remove();
          setGenerating(false);
          return;
        }
        assistantMsg = {
          role: 'assistant',
          text: localPreset.text,
          ts: Date.now(),
          helpful: false,
          card: localPreset.card,
          followups: localPreset.followups
        };
      } finally {
        state.abortController = null;
      }
    } else {
      await new Promise((resolve) => window.setTimeout(resolve, prefersReducedMotion() ? 60 : 300));
      if (!state.isGenerating) {
        thinking.remove();
        return;
      }
      assistantMsg = {
        role: 'assistant',
        text: localPreset.text,
        ts: Date.now(),
        helpful: false,
        card: localPreset.card,
        followups: localPreset.followups
      };
    }

    if (thinking._stepTimers) thinking._stepTimers.forEach((t) => window.clearTimeout(t));
    thinking.remove();
    const msgIndex = conv.messages.push(assistantMsg) - 1;
    saveThreads();

    streamRevealAssistant(assistantMsg, msgIndex, () => {
      setGenerating(false);
      renderHistory();
      el.promptInput?.focus();
    });
  };

  const handleSend = async (rawText) => {
    const text = String(rawText ?? el.promptInput?.value ?? '').trim();
    if (!text || state.isGenerating) return;

    stopSpeech();
    const conv = getActiveConv();
    if (conv.messages.length === 0) {
      conv.title = text.length > 42 ? `${text.slice(0, 42).trim()}…` : text;
    }

    const userMsg = { role: 'user', text, ts: Date.now() };
    conv.messages.push(userMsg);
    saveThreads();

    if (el.promptInput) {
      el.promptInput.value = '';
      resizeTextarea();
      syncComposerTextState();
    }

    if (el.shell) el.shell.classList.add('has-messages');
    if (el.welcomeState) el.welcomeState.hidden = true;
    if (el.activeChatTitle) el.activeChatTitle.textContent = conv.title;
    if (el.messages) el.messages.appendChild(createMessageEl(userMsg, conv.messages.length - 1));
    renderHistory();
    scrollToBottom(true);

    await generateReplyForActiveConv(conv, text);
  };

  const handleRegenerate = async (assistantIndex) => {
    if (state.isGenerating) return;
    stopSpeech();
    const conv = getActiveConv();
    if (assistantIndex < 1 || assistantIndex >= conv.messages.length) return;
    const prevUser = conv.messages[assistantIndex - 1];
    if (!prevUser || prevUser.role !== 'user') return;

    // Trim from assistantIndex onward to regenerate cleanly
    conv.messages = conv.messages.slice(0, assistantIndex);
    saveThreads();
    renderConversation();
    await generateReplyForActiveConv(conv, prevUser.text);
  };

  /* ------------------------------------------------------------------
   * 8. Transcript Export (Markdown Download)
   * ------------------------------------------------------------------ */
  const exportTranscript = () => {
    const conv = getActiveConv();
    if (!conv.messages.length) {
      showToast('Start a conversation to export');
      return;
    }
    const header = [
      `# GI Desk — ${conv.title}`,
      `_Shree Swaminarayan Gurukul International School · Exported ${new Date().toLocaleString()}_`,
      '',
      '---',
      ''
    ];
    const body = conv.messages.map((m) => {
      const who = m.role === 'user' ? 'You' : 'GI Desk';
      const stamp = m.ts ? ` (${formatTime(m.ts)})` : '';
      return `### ${who}${stamp}\n\n${m.text}\n`;
    });
    const md = header.concat(body).join('\n');
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'GI-Desk-Transcript.md';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Transcript exported');
  };

  /* ------------------------------------------------------------------
   * 9. Event Delegation for Interactive Inline Rich Cards
   * ------------------------------------------------------------------ */
  const initRichCardInteractions = () => {
    const handleCardClick = (e) => {
      // GI Exam seal toggle
      const sealBtn = e.target.closest('.rich-seal-btn');
      if (sealBtn) {
        const card = sealBtn.closest('.rich-card');
        const q = card ? qs('.rich-paper-q', card) : null;
        if (!q) return;
        const nowSealed = q.classList.toggle('is-sealed');
        sealBtn.setAttribute('aria-pressed', String(nowSealed));
        sealBtn.textContent = nowSealed ? 'Reveal sample' : 'Seal question';
        return;
      }

      // GI Evaluation teacher verify lock
      const verifyBtn = e.target.closest('.rich-verify-btn');
      if (verifyBtn) {
        const verified = verifyBtn.classList.toggle('is-verified');
        verifyBtn.setAttribute('aria-pressed', String(verified));
        verifyBtn.textContent = verified ? '✓ Verified by teacher' : 'Verify as teacher';
        return;
      }

      // GI Analysis Student/Parent dual lens
      const segBtn = e.target.closest('.rich-seg-btn[data-lens]');
      if (segBtn) {
        const lens = segBtn.getAttribute('data-lens');
        const copy = ANALYSIS_LENS_DATA[lens];
        const card = segBtn.closest('.rich-card');
        if (!copy || !card) return;
        qsa('.rich-seg-btn', card).forEach((b) => {
          const active = b === segBtn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        const copyEl = qs('.rich-lens-copy', card);
        if (copyEl) copyEl.textContent = copy;
        return;
      }

      // GI Result 4-page booklet tabs
      const tabBtn = e.target.closest('.rich-tab[data-bk]');
      if (tabBtn) {
        const idx = Number(tabBtn.getAttribute('data-bk'));
        const page = RESULT_BOOKLET_DATA[idx];
        const card = tabBtn.closest('.rich-card');
        if (!page || !card) return;
        qsa('.rich-tab', card).forEach((b) => {
          const active = b === tabBtn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        const bodyEl = qs('.rich-bk-body', card);
        if (bodyEl) bodyEl.innerHTML = renderResultMetricsHtml(page);
      }
    };

    el.messages?.addEventListener('click', handleCardClick);
    el.duetCanvasBody?.addEventListener('click', handleCardClick);
  };

  /* ------------------------------------------------------------------
   * 10. Quick Jump Command Palette (Ctrl+K / Cmd+K)
   * ------------------------------------------------------------------ */
  const initCommandPalette = (openPrefs) => {
    const palette = el.commandPalette;
    const input = el.cmdInput;
    const list = el.cmdList;
    if (!palette || !input || !list) return;

    let activeIndex = 0;
    let currentItems = [];
    let lastFocused = null;

    const getPaletteItems = () => {
      const actions = [
        {
          group: 'Actions',
          title: 'Heritage Timeline (1781–2026)',
          hint: 'Explore',
          run: () => window.__openTimeline?.()
        },
        {
          group: 'Actions',
          title: 'New conversation',
          hint: 'Reset thread',
          run: () => startFreshChat()
        },
        {
          group: 'Actions',
          title: 'Toggle Light / Dark theme',
          hint: 'Appearance',
          run: () => el.themeToggle?.click()
        },
        {
          group: 'Actions',
          title: 'Export transcript (.md)',
          hint: 'Download',
          run: () => exportTranscript()
        },
        {
          group: 'Actions',
          title: 'Clear current conversation',
          hint: 'Empty view',
          run: () => el.clearChatBtn?.click()
        },
        {
          group: 'Actions',
          title: 'Preferences',
          hint: 'Settings',
          run: () => openPrefs?.()
        },
        {
          group: 'Actions',
          title: 'Visit gurukul.org',
          hint: '↗',
          run: () => window.open('https://gurukul.org', '_blank', 'noopener,noreferrer')
        },
        {
          group: 'Actions',
          title: 'Admissions at Gurukul',
          hint: '↗',
          run: () => window.open('https://gurukul.org/admissions', '_blank', 'noopener,noreferrer')
        }
      ];

      const topics = qsa('.topic-btn[data-prompt]').map((btn) => ({
        group: 'Topics',
        title: btn.textContent.trim(),
        hint: 'Ask',
        run: () => {
          closeMobileSidebar();
          handleSend(btn.getAttribute('data-prompt'));
        }
      }));

      const recents = state.conversations
        .filter((c) => c.messages.length > 0)
        .slice(0, 6)
        .map((conv) => ({
          group: 'Recent Chats',
          title: conv.title,
          hint: 'Open',
          run: () => {
            if (state.isGenerating) stopGeneration();
            stopSpeech();
            state.activeId = conv.id;
            renderConversation();
            closeMobileSidebar();
          }
        }));

      return [...actions, ...topics, ...recents];
    };

    const renderList = () => {
      const q = input.value.trim().toLowerCase();
      const all = getPaletteItems();
      currentItems = q
        ? all.filter(
            (item) =>
              item.title.toLowerCase().includes(q) ||
              item.group.toLowerCase().includes(q) ||
              item.hint.toLowerCase().includes(q)
          )
        : all;

      if (activeIndex >= currentItems.length) activeIndex = Math.max(0, currentItems.length - 1);

      list.innerHTML = '';
      if (!currentItems.length) {
        const empty = document.createElement('p');
        empty.className = 'cmd-empty';
        empty.textContent = 'No matching actions or topics.';
        list.appendChild(empty);
        return;
      }

      let lastGroup = '';
      currentItems.forEach((item, idx) => {
        if (item.group !== lastGroup) {
          lastGroup = item.group;
          const label = document.createElement('div');
          label.className = 'cmd-group-label';
          label.textContent = item.group;
          list.appendChild(label);
        }

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `cmd-item${idx === activeIndex ? ' is-active' : ''}`;
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', String(idx === activeIndex));
        btn.innerHTML = `<span>${escapeHtml(item.title)}</span><kbd class="kbd-hint">${escapeHtml(
          item.hint
        )}</kbd>`;
        btn.addEventListener('mouseenter', () => {
          activeIndex = idx;
          qsa('.cmd-item', list).forEach((elItem, i) => {
            elItem.classList.toggle('is-active', i === activeIndex);
            elItem.setAttribute('aria-selected', String(i === activeIndex));
          });
        });
        btn.addEventListener('click', () => {
          close();
          item.run();
        });
        list.appendChild(btn);
      });
    };

    const open = () => {
      if (!el.settingsModal?.hidden) return;
      lastFocused = document.activeElement;
      input.value = '';
      activeIndex = 0;
      renderList();
      palette.hidden = false;
      palette.setAttribute('aria-hidden', 'false');
      window.requestAnimationFrame(() => palette.classList.add('is-open'));
      input.focus();
    };

    const close = () => {
      if (palette.hidden) return;
      palette.classList.remove('is-open');
      palette.setAttribute('aria-hidden', 'true');
      window.setTimeout(() => {
        palette.hidden = true;
        if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
      }, prefersReducedMotion() ? 0 : 160);
    };

    input.addEventListener('input', () => {
      activeIndex = 0;
      renderList();
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!currentItems.length) return;
        activeIndex = (activeIndex + 1) % currentItems.length;
        renderList();
        qs('.cmd-item.is-active', list)?.scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!currentItems.length) return;
        activeIndex = (activeIndex - 1 + currentItems.length) % currentItems.length;
        renderList();
        qs('.cmd-item.is-active', list)?.scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const chosen = currentItems[activeIndex];
        if (chosen) {
          close();
          chosen.run();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    });

    palette.addEventListener('click', (e) => {
      if (e.target === palette) close();
    });

    el.cmdKBtn?.addEventListener('click', open);

    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (palette.hidden) {
          open();
        } else {
          close();
        }
      } else if (e.key === 'Escape' && !palette.hidden) {
        e.preventDefault();
        close();
      }
    });
  };

  /* ------------------------------------------------------------------
   * 11. Sidebar, Theme, Textarea, Spotlight & Preferences Modal
   * ------------------------------------------------------------------ */
  const resizeTextarea = () => {
    if (!el.promptInput) return;
    el.promptInput.style.height = 'auto';
    el.promptInput.style.height = `${Math.min(el.promptInput.scrollHeight, 180)}px`;
  };

  const closeMobileSidebar = () => {
    el.shell?.classList.remove('sidebar-open');
    el.sidebar?.classList.remove('is-open');
    if (el.sidebarBackdrop) el.sidebarBackdrop.hidden = true;
    el.mobileMenuBtn?.setAttribute('aria-expanded', 'false');
  };

  const openMobileSidebar = () => {
    el.shell?.classList.add('sidebar-open');
    el.sidebar?.classList.add('is-open');
    if (el.sidebarBackdrop) el.sidebarBackdrop.hidden = false;
    el.mobileMenuBtn?.setAttribute('aria-expanded', 'true');
  };

  const initTheme = () => {
    const apply = (theme) => {
      const dark = theme === 'dark';
      root.classList.toggle('gx-dark', dark);
      root.classList.toggle('gx-light', !dark);
      if (el.themeToggle) {
        el.themeToggle.setAttribute('aria-pressed', String(dark));
        el.themeToggle.setAttribute(
          'aria-label',
          dark ? 'Switch to light mode' : 'Switch to dark mode'
        );
      }
    };

    const saved = storageGet(window.localStorage, 'gi-chat-theme');
    apply(saved === 'dark' || saved === 'light' ? saved : 'light');

    el.themeToggle?.addEventListener('click', (e) => {
      const next = root.classList.contains('gx-dark') ? 'light' : 'dark';
      apply(next);
      storageSet(window.localStorage, 'gi-chat-theme', next);
      window.__giBgPulse?.(e?.clientX, e?.clientY);
    });
  };

  const initSettingsModal = () => {
    if (!el.settingsModal) return () => {};

    let lastFocused = null;
    const dialog = qs('.modal-dialog', el.settingsModal);

    const setStatus = (text, tone = '') => {
      if (!el.apiTestStatus) return;
      if (!text) {
        el.apiTestStatus.hidden = true;
        el.apiTestStatus.textContent = '';
        el.apiTestStatus.className = 'api-test-status';
        return;
      }
      el.apiTestStatus.hidden = false;
      el.apiTestStatus.textContent = text;
      el.apiTestStatus.className = `api-test-status${tone ? ` is-${tone}` : ''}`;
    };

    const syncProviderFields = () => {
      const provider = el.apiProvider?.value || 'local';
      const isLocal = provider === 'local';
      const isCustom = provider === 'custom';

      if (el.endpointGroup) el.endpointGroup.hidden = !isCustom;
      if (el.modelGroup) el.modelGroup.hidden = isLocal;
      if (el.apiKeyGroup) el.apiKeyGroup.hidden = isLocal;

      if (!isLocal && el.apiModel && !el.apiModel.value.trim()) {
        el.apiModel.placeholder = PROVIDER_DEFAULTS[provider]?.model || 'model-name';
      }
      if (el.testApiBtn) {
        el.testApiBtn.disabled = isLocal && !state.proxy.live;
      }
    };

    const openModal = () => {
      lastFocused = document.activeElement;
      if (el.apiProvider) el.apiProvider.value = state.config.provider;
      if (el.apiEndpoint) el.apiEndpoint.value = state.config.endpoint;
      if (el.apiModel) {
        el.apiModel.value =
          state.config.model || PROVIDER_DEFAULTS[state.config.provider]?.model || '';
      }
      if (el.apiKey) el.apiKey.value = state.apiKey;
      setStatus('');
      syncProviderFields();

      el.settingsModal.hidden = false;
      el.settingsModal.setAttribute('aria-hidden', 'false');
      window.requestAnimationFrame(() => el.settingsModal.classList.add('is-open'));
      el.settingsClose?.focus();
    };

    const closeModal = () => {
      el.settingsModal.classList.remove('is-open');
      el.settingsModal.setAttribute('aria-hidden', 'true');
      window.setTimeout(() => {
        el.settingsModal.hidden = true;
        if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
      }, prefersReducedMotion() ? 0 : 180);
    };

    el.settingsBtn?.addEventListener('click', () => {
      closeMobileSidebar();
      openModal();
    });
    el.settingsClose?.addEventListener('click', closeModal);
    el.settingsModal.addEventListener('click', (e) => {
      if (e.target === el.settingsModal) closeModal();
    });

    el.apiProvider?.addEventListener('change', () => {
      const p = el.apiProvider.value;
      if (el.apiModel) el.apiModel.value = PROVIDER_DEFAULTS[p]?.model || '';
      setStatus('');
      syncProviderFields();
    });

    el.resetSettingsBtn?.addEventListener('click', () => {
      state.config = { provider: 'local', model: '', endpoint: '' };
      state.apiKey = '';
      saveSettings();
      if (el.apiProvider) el.apiProvider.value = 'local';
      if (el.apiEndpoint) el.apiEndpoint.value = '';
      if (el.apiModel) el.apiModel.value = '';
      if (el.apiKey) el.apiKey.value = '';
      syncProviderFields();
      setStatus('Preferences reset.', 'ok');
    });

    el.saveSettingsBtn?.addEventListener('click', () => {
      const provider = el.apiProvider?.value || 'local';
      state.config = {
        provider,
        endpoint: (el.apiEndpoint?.value || '').trim(),
        model: (el.apiModel?.value || '').trim() || PROVIDER_DEFAULTS[provider]?.model || ''
      };
      state.apiKey = (el.apiKey?.value || '').trim();
      saveSettings();
      closeModal();
      showToast('Preferences saved');
    });

    el.testApiBtn?.addEventListener('click', async () => {
      const provider = el.apiProvider?.value || 'local';
      const testKey = (el.apiKey?.value || '').trim();
      const useProxyTest =
        state.proxy.live &&
        !testKey &&
        (provider === 'local' || provider === state.proxy.provider);

      if (provider === 'local' && !useProxyTest) return;

      const testCfg = {
        provider,
        endpoint: (el.apiEndpoint?.value || '').trim(),
        model: (el.apiModel?.value || '').trim() || PROVIDER_DEFAULTS[provider]?.model || ''
      };
      setStatus('Testing connection…', 'loading');
      el.testApiBtn.disabled = true;

      try {
        const reply = useProxyTest
          ? await callProxyApi(
              [{ role: 'user', text: 'Reply with the single word OK.' }],
              undefined,
              testCfg.model
            )
          : await callLiveApi(
              [{ role: 'user', text: 'Reply with the single word OK.' }],
              undefined,
              testCfg,
              testKey
            );
        setStatus(`Connected! Response: "${reply.trim().slice(0, 40)}"`, 'ok');
      } catch (err) {
        setStatus(`Connection failed: ${err?.message || 'Check settings.'}`, 'error');
      } finally {
        el.testApiBtn.disabled = false;
      }
    });

    document.addEventListener('keydown', (e) => {
      if (el.settingsModal.hidden) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key === 'Tab' && dialog) {
        const focusable = qsa(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
          dialog
        ).filter((node) => node.offsetParent !== null);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    return openModal;
  };

  const initCardSpotlight = () => {
    const scope = el.chatMain || el.chatThread;
    if (!scope || !finePointerQuery.matches || prefersReducedMotion()) return;

    let rafId = null;
    let activeCard = null;
    let latestX = 0;
    let latestY = 0;

    scope.addEventListener('pointermove', (e) => {
      const card = e.target.closest('.starter-card, .rich-card');
      if (!card) return;
      activeCard = card;
      latestX = e.clientX;
      latestY = e.clientY;
      if (rafId !== null) return;

      rafId = window.requestAnimationFrame(() => {
        if (activeCard) {
          const rect = activeCard.getBoundingClientRect();
          activeCard.style.setProperty('--mx', `${(latestX - rect.left).toFixed(1)}px`);
          activeCard.style.setProperty('--my', `${(latestY - rect.top).toFixed(1)}px`);
        }
        rafId = null;
      });
    });

    scope.addEventListener('pointerleave', () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      activeCard = null;
    });
  };

  const startFreshChat = () => {
    if (state.isGenerating) stopGeneration();
    stopSpeech();
    setCanvasOpen(false);
    const active = getActiveConv();
    if (active.messages.length > 0) createConversation();
    renderConversation();
    closeMobileSidebar();
    el.promptInput?.focus();
  };

  const LANG_KEY = 'gi-desk-lang';
  const LANG_PACK = {
    en: {
      promptRule: '',
      greeting: (h) => `${h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'} · Jay Swaminarayan`,
      kickerRight: 'Shree Swaminarayan Gurukul',
      titleHtml: 'Dialogue with<br /><span class="serif spec-text">Gurukul Intelligence.</span>',
      placeholder: 'Ask GI Desk anything…',
      wisdomLabel: 'Daily Wisdom',
      explore: 'Explore →',
      foot: ['Est. 1948', 'Grades 3–9', 'Teacher-Verified', 'Zero Extra Fees'],
      pills: [
        'All 9 modules',
        'Inside a GI Class',
        'Sealed exam vault',
        'Teacher-led grading',
        'Vidya · Sadvidya · Brahmavidya',
        'Fees & admissions'
      ]
    },
    gu: {
      promptRule: '\n\nLANGUAGE REQUIREMENT: Respond strictly in natural, clear, respectful Gujarati (ગુજરાતી script). Start with "જય સ્વામિનારાયણ!" and keep GI module names clear (e.g., GI Class, GI Exam).',
      greeting: (h) => `${h < 12 ? 'શુભ સવાર' : h < 17 ? 'શુભ બપોર' : 'શુભ સાંજ'} · જય સ્વામિનારાયણ`,
      kickerRight: 'શ્રી સ્વામિનારાયણ ગુરુકુલ',
      titleHtml: 'સંવાદ કરો<br /><span class="serif spec-text">Gurukul Intelligence.</span>',
      placeholder: 'GI Desk ને કંઈપણ પૂછો…',
      wisdomLabel: 'આજનો સુવિચાર',
      explore: 'વધુ જાણો →',
      foot: ['સ્થા. ૧૯૪૮', 'ધોરણ ૩–૯', 'શિક્ષક-ચકાસાયેલ', 'કોઈ વધારાની ફી નહીં'],
      pills: [
        'બધા ૯ મોડ્યુલ',
        'GI Class અંદર',
        'સુરક્ષિત પરીક્ષા',
        'શિક્ષક-નેતૃત્વ મૂલ્યાંકન',
        'વિદ્યા · સદ્વિદ્યા · બ્રહ્મવિદ્યા',
        'ફી અને પ્રવેશ'
      ]
    },
    hi: {
      promptRule: '\n\nLANGUAGE REQUIREMENT: Respond strictly in natural, clear, respectful Hindi (हिन्दी / देवनागरी script). Start with "जय स्वामीनारायण!" and keep GI module names clear (e.g., GI Class, GI Exam).',
      greeting: (h) => `${h < 12 ? 'सुप्रभात' : h < 17 ? 'शुभ दोपहर' : 'शुभ संध्या'} · जय स्वामीनारायण`,
      kickerRight: 'श्री स्वामीनारायण गुरुकुल',
      titleHtml: 'संवाद करें<br /><span class="serif spec-text">Gurukul Intelligence.</span>',
      placeholder: 'GI Desk से कुछ भी पूछें…',
      wisdomLabel: 'आज का सुविचार',
      explore: 'और जानें →',
      foot: ['स्था. १९४८', 'कक्षा ३–९', 'शिक्षक-सत्यापित', 'कोई अतिरिक्त शुल्क नहीं'],
      pills: [
        'सभी 9 मॉड्यूल',
        'GI Class की झलक',
        'सुरक्षित परीक्षा वॉल्ट',
        'शिक्षक-नेतृत्व मूल्यांकन',
        'विद्या · सद्विद्या · ब्रह्मविद्या',
        'शुल्क व प्रवेश'
      ]
    },
    kn: {
      promptRule: '\n\nLANGUAGE REQUIREMENT: Respond strictly in natural, clear, respectful Kannada (ಕನ್ನಡ script). Start with "ಜಯ ಸ್ವಾಮಿನಾರಾಯಣ!" and keep GI module names clear (e.g., GI Class, GI Exam).',
      greeting: (h) => `${h < 12 ? 'ಶುಭೋದಯ' : h < 17 ? 'ಶುಭ ಮಧ್ಯಾಹ್ನ' : 'ಶುಭ ಸಂಜೆ'} · ಜಯ ಸ್ವಾಮಿನಾರಾಯಣ`,
      kickerRight: 'ಶ್ರೀ ಸ್ವಾಮಿನಾರಾಯಣ ಗುರುಕುಲ',
      titleHtml: 'ಸಂವಾದ ನಡೆಸಿ<br /><span class="serif spec-text">Gurukul Intelligence.</span>',
      placeholder: 'GI Desk ನಲ್ಲಿ ಏನಾದರೂ ಕೇಳಿ…',
      wisdomLabel: 'ಇಂದಿನ ಸುಭಾಷಿತ',
      explore: 'ಇನ್ನಷ್ಟು ತಿಳಿಯಿರಿ →',
      foot: ['ಸ್ಥಾ. ೧೯೪೮', 'ತರಗತಿ ೩–೯', 'ಶಿಕ್ಷಕ-ಪರಿಶೀಲಿತ', 'ಹೆಚ್ಚುವರಿ ಶುಲ್ಕವಿಲ್ಲ'],
      pills: [
        'ಎಲ್ಲಾ 9 ಮಾಡ್ಯೂಲ್‌ಗಳು',
        'GI Class ಒಳಗೆ',
        'ಸುರಕ್ಷಿತ ಪರೀಕ್ಷಾ ವಾಲ್ಟ್',
        'ಶಿಕ್ಷಕ-ನೇತೃತ್ವದ ಮೌಲ್ಯಮಾಪನ',
        'ವಿದ್ಯಾ · ಸದ್ವಿದ್ಯಾ · ಬ್ರಹ್ಮವಿದ್ಯಾ',
        'ಶುಲ್ಕ ಮತ್ತು ಪ್ರವೇಶ'
      ]
    }
  };

  const WISDOM_QUOTES = [
    {
      source: 'Hitopadeśa',
      verse: 'विद्या ददाति विनयम्',
      en: '“Knowledge gives humility.”',
      gu: '“વિદ્યા વિનય આપે છે.”',
      hi: '“विद्या विनम्रता देती है।”',
      kn: '“ವಿದ್ಯೆಯು ವಿನಯವನ್ನು ನೀಡುತ್ತದೆ.”',
      ask: 'Explain the meaning of Vidya dadati vinayam and how Gurukul practices it.'
    },
    {
      source: 'Viṣṇu Purāṇa',
      verse: 'सा विद्या या विमुक्तये',
      en: '“True knowledge is that which liberates.”',
      gu: '“સાચી વિદ્યા તે છે જે મુક્તિ અપાવે.”',
      hi: '“सच्ची विद्या वही है जो मुक्त करे।”',
      kn: '“ನಿಜವಾದ ವಿದ್ಯೆಯೇ ಮುಕ್ತಿಯನ್ನು ನೀಡುತ್ತದೆ.”',
      ask: 'Explain Sa vidya ya vimuktaye in the context of Vidya, Sadvidya, and Brahmavidya.'
    },
    {
      source: 'Shikshapatri (1826)',
      verse: 'सद्विद्या · शुद्धाचरणम्',
      en: 'Daily conduct rooted in non-violence, honesty, purity, and respect builds lifelong peace.',
      gu: 'અહિંસા, સત્ય, પવિત્રતા અને આદર પર આધારિત દૈનિક આચરણ જીવનમાં શાંતિ લાવે છે.',
      hi: 'अहिंसा, सत्य, पवित्रता और सम्मान पर आधारित आचरण जीवन में शांति लाता है।',
      kn: 'ಅಹಿಂಸೆ, ಸತ್ಯ, ಪವಿತ್ರತೆ ಮತ್ತು ಗೌರವದ ಮೇಲೆ ಆಧಾರಿತ ದಿನಚರಿಯು ಜೀವನದಲ್ಲಿ ಶಾಂತಿ ತರುತ್ತದೆ.',
      ask: 'Tell me about the Shikshapatri (1826) and Panch Vartman in the Swaminarayan Sampraday.'
    },
    {
      source: 'Vachanamrut',
      verse: 'धर्म · ज्ञान · वैराग्य · भक्ति',
      en: 'Ekantik Dharma unites righteousness, spiritual wisdom, detachment, and pure devotion.',
      gu: 'એકાંતિક ધર્મ ધર્મ, જ્ઞાન, વૈરાગ્ય અને શુદ્ધ ભક્તિનો સંગમ છે.',
      hi: 'एकांतिक धर्म — धर्म, ज्ञान, वैराग्य और शुद्ध भक्ति का संगम है।',
      kn: 'ಏಕಾಂತಿಕ ಧರ್ಮವು ಧರ್ಮ, ಜ್ಞಾನ, ವೈರಾಗ್ಯ ಮತ್ತು ಶುದ್ಧ ಭಕ್ತಿಯ ಸಂಗಮವಾಗಿದೆ.',
      ask: 'Explain the Vachanamrut and Ekantik Dharma in simple words.'
    },
    {
      source: 'Rajkot Gurukul · 1948',
      verse: 'शिक्षा सह संस्कारः',
      en: 'Modern education sharpens the mind; Sadvidya and Brahmavidya shape a steady, grateful heart.',
      gu: 'આધુનિક શિક્ષણ બુદ્ધિને તેજ કરે છે; સદ્વિદ્યા અને બ્રહ્મવિદ્યા હૃદયને સંસ્કારી બનાવે છે.',
      hi: 'आधुनिक शिक्षा बुद्धि को निखारती है; सद्विद्या और ब्रह्मविद्या हृदय को संस्कारित करती हैं।',
      kn: 'ಆಧುನಿಕ ಶಿಕ್ಷಣವು ಬುದ್ಧಿಯನ್ನು ಚುರುಕುಗೊಳಿಸುತ್ತದೆ; ಸದ್ವಿದ್ಯೆ ಮತ್ತು ಬ್ರಹ್ಮವಿದ್ಯೆ ಹೃದಯವನ್ನು ಸಂಸ್ಕಾರಗೊಳಿಸುತ್ತವೆ.',
      ask: 'How does Shree Swaminarayan Gurukul combine modern education with sanskar since 1948?'
    },
    {
      source: 'Gurukul Intelligence',
      verse: 'सद्गुरु · मार्गदर्शकः',
      en: 'Technology assists quietly behind the scenes — the teacher always leads and decides.',
      gu: 'ટેકનોલોજી શાંતિથી સહાય કરે છે — અંતિમ નિર્ણય હંમેશા શિક્ષકનો જ રહે છે.',
      hi: 'तकनीक शांत रहकर सहायता करती है — अंतिम निर्णय सदैव शिक्षक का होता है।',
      kn: 'ತಂತ್ರಜ್ಞಾನವು ಶಾಂತವಾಗಿ ಸಹಾಯ ಮಾಡುತ್ತದೆ — ಅಂತಿಮ ನಿರ್ಧಾರ ಯಾವಾಗಲೂ ಶಿಕ್ಷಕರದ್ದೇ ಆಗಿರುತ್ತದೆ.',
      ask: 'How does Gurukul Intelligence keep teachers at the centre of learning?'
    }
  ];

  let activeLang = storageGet(window.localStorage, LANG_KEY);
  if (!LANG_PACK[activeLang]) activeLang = 'en';
  let wisdomIndex = new Date().getDate() % WISDOM_QUOTES.length;

  const getEffectiveSystemPrompt = () => GI_SYSTEM_PROMPT + (LANG_PACK[activeLang]?.promptRule || '');

  const applyLanguageUI = () => {
    const pack = LANG_PACK[activeLang] || LANG_PACK.en;
    root.lang = activeLang;
    qsa('#langSwitch .lang-btn').forEach((btn) => {
      const on = btn.getAttribute('data-lang') === activeLang;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    if (el.welcomeKicker) {
      el.welcomeKicker.innerHTML = `<span>${escapeHtml(pack.greeting(new Date().getHours()))}</span><span class="dot-sep" aria-hidden="true"></span><span>${escapeHtml(pack.kickerRight)}</span>`;
    }
    const titleEl = qs('.welcome-title');
    if (titleEl) titleEl.innerHTML = pack.titleHtml;
    if (el.promptInput) el.promptInput.placeholder = pack.placeholder;
    const wLabel = qs('#wisdomLabel');
    if (wLabel) wLabel.textContent = pack.wisdomLabel;
    const wAsk = qs('#wisdomAskBtn');
    if (wAsk) wAsk.textContent = pack.explore;
    const footSpans = qsa('.welcome-foot span');
    pack.foot.forEach((txt, i) => {
      if (footSpans[i]) footSpans[i].textContent = txt;
    });
    const pillBtns = qsa('.prompt-pills-wrap .starter-card');
    pack.pills.forEach((txt, i) => {
      const labelSpan = pillBtns[i]?.querySelector('span:last-child');
      if (labelSpan) labelSpan.textContent = txt;
    });
    renderWisdom(false);
  };

  const renderWisdom = (animate = true) => {
    const card = qs('#wisdomCard');
    const q = WISDOM_QUOTES[wisdomIndex % WISDOM_QUOTES.length];
    if (!card || !q) return;
    const write = () => {
      const src = qs('#wisdomSource');
      const verse = qs('#wisdomVerse');
      const txt = qs('#wisdomText');
      if (src) src.textContent = q.source;
      if (verse) verse.textContent = q.verse;
      if (txt) txt.textContent = q[activeLang] || q.en;
      card.classList.remove('is-swapping');
    };
    if (!animate || prefersReducedMotion()) {
      write();
    } else {
      card.classList.add('is-swapping');
      window.setTimeout(write, 180);
    }
  };

  const applyTimeGreeting = () => {
    applyLanguageUI();
  };

  const initCustomCursor = () => {
    const dot = qs('#giCursorDot');
    const ring = qs('#giCursorRing');
    if (!dot || !ring) return;
    const hoverCapable = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
    if (!hoverCapable || prefersReducedMotion()) return;

    root.classList.add('has-custom-cursor');

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let started = false;
    let rafId = null;

    const INTERACTIVE_SEL =
      'a, button, [role="button"], [role="option"], [role="tab"], select, .starter-card, .topic-btn, .history-item, .followup-chip, .rich-card';
    const TEXT_SEL = 'input, textarea, [contenteditable="true"]';

    const updateStates = (target) => {
      if (!target || typeof target.closest !== 'function') return;
      const isText = Boolean(target.closest(TEXT_SEL));
      const isInteractive = !isText && Boolean(target.closest(INTERACTIVE_SEL));
      dot.classList.toggle('is-text', isText);
      ring.classList.toggle('is-text', isText);
      dot.classList.toggle('is-hover', isInteractive);
      ring.classList.toggle('is-hover', isInteractive);
    };

    const tick = () => {
      ringX += (targetX - ringX) * 0.46;
      ringY += (targetY - ringY) * 0.46;
      ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;

      if (Math.abs(targetX - ringX) > 0.08 || Math.abs(targetY - ringY) > 0.08) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ringX = targetX;
        ringY = targetY;
        ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
        rafId = null;
      }
    };

    document.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
        targetX = e.clientX;
        targetY = e.clientY;
        if (!started) {
          started = true;
          ringX = targetX;
          ringY = targetY;
        }
        dot.classList.remove('is-hidden');
        ring.classList.remove('is-hidden');
        dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
        updateStates(e.target);
        if (rafId === null) rafId = window.requestAnimationFrame(tick);
      },
      { passive: true }
    );

    document.addEventListener('pointerdown', () => ring.classList.add('is-down'), { passive: true });
    document.addEventListener('pointerup', () => ring.classList.remove('is-down'), { passive: true });
    document.addEventListener('mouseleave', () => {
      dot.classList.add('is-hidden');
      ring.classList.add('is-hidden');
    });
    document.addEventListener('mouseenter', () => {
      if (started) {
        dot.classList.remove('is-hidden');
        ring.classList.remove('is-hidden');
      }
    });
  };

  /* ------------------------------------------------------------------
   * Neural Circuit — Animated Canvas Background (Light & Dark aware)
   * ------------------------------------------------------------------ */
  const initNeuralCircuit = () => {
    const c = qs('#neural-canvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    let W = 0;
    let H = 0;
    let clock = 0;
    let last = 0;
    let frame = 0;
    let traces = [];
    let nodes = [];
    let links = [];
    let stars = [];
    const shockwaves = [];
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, px: -999, py: -999, active: false };
    const rnd = (a, b) => a + Math.random() * (b - a);
    const tau = Math.PI * 2;

    const triggerBgPulse = (originX, originY) => {
      const pulseEl = qs('.studio-pulse');
      if (pulseEl && !prefersReducedMotion()) {
        if (typeof originX === 'number' && typeof originY === 'number') {
          pulseEl.style.left = `${originX}px`;
          pulseEl.style.top = `${originY}px`;
        } else {
          pulseEl.style.left = '50%';
          pulseEl.style.top = '50%';
        }
        pulseEl.classList.remove('is-pulsing');
        void pulseEl.offsetWidth;
        pulseEl.classList.add('is-pulsing');
      }
      if (!prefersReducedMotion()) {
        shockwaves.push({
          x: typeof originX === 'number' ? originX : W * 0.5,
          y: typeof originY === 'number' ? originY : H * 0.45,
          born: clock,
          maxR: Math.hypot(W, H) * 0.62,
          side: Math.random() > 0.5 ? 1 : -1
        });
      }
    };
    window.__giBgPulse = triggerBgPulse;

    const sampleTracePoint = (tr, dist) => {
      const clamped = ((dist % tr.total) + tr.total) % tr.total;
      const k = tr.lengths.findIndex((l) => l >= clamped);
      if (k < 0) return null;
      const prev = k === 0 ? 0 : tr.lengths[k - 1];
      const f = (clamped - prev) / (tr.lengths[k] - prev || 1);
      const a = tr.points[k];
      const b = tr.points[k + 1];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    };

    const makeTrace = (points, i, side) => {
      const lengths = [];
      let total = 0;
      for (let j = 1; j < points.length; j += 1) {
        total += Math.hypot(points[j][0] - points[j - 1][0], points[j][1] - points[j - 1][1]);
        lengths.push(total);
      }
      return { points, lengths, total, phase: rnd(0, 1), speed: rnd(46, 96), side, i };
    };

    const line = (p) => {
      ctx.beginPath();
      p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    };

    const color = (side, a, m = 0.5) => {
      const isDark = root.classList.contains('gx-dark');
      const from = side < 0 ? [255, 158, 9] : [185, 70, 255];
      const to = side < 0 ? [247, 45, 149] : [55, 116, 255];
      const rgb = from.map((v, i) => Math.round(v + (to[i] - v) * m));
      const alpha = isDark ? a : a * 0.78;
      return `rgba(${rgb.join(',')},${alpha})`;
    };

    const drawTrace = (t, tr) => {
      ctx.lineWidth = tr.i % 5 === 0 ? 1.45 : 0.8;
      ctx.strokeStyle = color(tr.side, tr.i % 5 === 0 ? 0.3 : 0.16, tr.i / 17);
      line(tr.points);
      const end = tr.points[tr.points.length - 1];
      ctx.strokeStyle = color(tr.side, 0.44, tr.i / 17);
      ctx.lineWidth = 0.85;
      ctx.strokeRect(end[0] - 2.2, end[1] - 2.2, 4.4, 4.4);

      const headDist = tr.phase * tr.total + t * tr.speed;
      // Glowing comet trail behind the pulse head
      for (let s = 4; s >= 1; s -= 1) {
        const pt = sampleTracePoint(tr, headDist - s * 8);
        if (!pt) continue;
        ctx.fillStyle = color(tr.side, (0.48 - s * 0.1), tr.i / 17);
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 1.55 - s * 0.22, 0, tau);
        ctx.fill();
      }

      const head = sampleTracePoint(tr, headDist);
      if (!head) return;
      ctx.shadowColor = color(tr.side, 0.98, tr.i / 17);
      ctx.shadowBlur = 12;
      ctx.fillStyle = color(tr.side, 0.96, tr.i / 17);
      ctx.beginPath();
      ctx.arc(head[0], head[1], 1.85, 0, tau);
      ctx.fill();
      ctx.shadowBlur = 0;
    };

    const ring = (x, y, r, t, side) => {
      ctx.lineWidth = 0.85;
      ctx.strokeStyle = color(side, 0.15);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, tau);
      ctx.stroke();

      ctx.setLineDash([2, 7]);
      ctx.beginPath();
      ctx.arc(x, y, r * 0.86, 0, tau);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let j = 0; j < 4; j += 1) {
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = color(side, 0.3);
        ctx.beginPath();
        ctx.arc(x, y, r * 1.06, t * 0.14 + (j * tau) / 4, t * 0.14 + (j * tau) / 4 + 0.68);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.strokeStyle = color(side, 0.13);
      ctx.arc(x, y, r * 0.62, -t * 0.22, -t * 0.22 + 2.7);
      ctx.stroke();

      // Gentle sonar ring expanding outward
      const sonarPhase = ((t * 0.22 + (side > 0 ? 0.5 : 0)) % 1);
      const sonarR = r * (0.45 + sonarPhase * 1.08);
      const sonarA = (1 - sonarPhase) * 0.18;
      ctx.lineWidth = 1;
      ctx.strokeStyle = color(side, sonarA, sonarPhase);
      ctx.beginPath();
      ctx.arc(x, y, sonarR, 0, tau);
      ctx.stroke();
    };

    const draw = (t) => {
      ctx.clearRect(0, 0, W, H);

      // Subtle diagonal spectral light sweep every ~7s
      const sweepPhase = (t % 7) / 7;
      if (sweepPhase < 0.48) {
        const p = sweepPhase / 0.48;
        const sx = -W * 0.35 + p * W * 1.7;
        const isDark = root.classList.contains('gx-dark');
        const grad = ctx.createLinearGradient(sx - 220, 0, sx + 220, H * 0.5);
        grad.addColorStop(0, 'rgba(155, 63, 214, 0)');
        grad.addColorStop(0.5, isDark ? 'rgba(195, 120, 255, 0.11)' : 'rgba(155, 63, 214, 0.095)');
        grad.addColorStop(1, 'rgba(10, 124, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
      }

      ring(W * 0.025, H * 0.07, Math.min(W, H) * 0.21, t, -1);
      ring(W * 0.975, H * 0.92, Math.min(W, H) * 0.23, t, 1);
      for (const tr of traces) drawTrace(t, tr);

      // Active click / transition shockwaves
      for (let w = shockwaves.length - 1; w >= 0; w -= 1) {
        const sw = shockwaves[w];
        const age = t - sw.born;
        if (age > 1.35) {
          shockwaves.splice(w, 1);
          continue;
        }
        const prog = age / 1.35;
        const ease = 1 - Math.pow(1 - prog, 3);
        const rad = sw.maxR * ease;
        ctx.lineWidth = 1.6 * (1 - prog) + 0.4;
        ctx.strokeStyle = color(sw.side, (1 - prog) * 0.36, prog);
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, rad, 0, tau);
        ctx.stroke();
      }

      const shiftX = pointer.x * 8;
      const shiftY = pointer.y * 8;
      for (const [i, j, d] of links) {
        const a = nodes[i];
        const b = nodes[j];
        ctx.strokeStyle = color(a.side, 0.12 * (1 - d / 180), a.y / H);
        ctx.lineWidth = 0.85;
        line([
          [a.x + shiftX, a.y + shiftY],
          [b.x + shiftX, b.y + shiftY]
        ]);
      }
      for (const n of nodes) {
        const nx = n.x + shiftX;
        const ny = n.y + shiftY;
        let boost = 0;

        if (pointer.active) {
          const pd = Math.hypot(nx - pointer.px, ny - pointer.py);
          if (pd < 185) {
            boost = (1 - pd / 185) * 0.65;
            ctx.strokeStyle = color(n.side, boost * 0.42, n.y / H);
            ctx.lineWidth = 0.8;
            line([
              [nx, ny],
              [pointer.px, pointer.py]
            ]);
          }
        }

        // Light up nodes as a shockwave ring sweeps past them
        for (const sw of shockwaves) {
          const age = t - sw.born;
          const prog = Math.min(1, age / 1.35);
          const rad = sw.maxR * (1 - Math.pow(1 - prog, 3));
          const dist = Math.hypot(nx - sw.x, ny - sw.y);
          if (Math.abs(dist - rad) < 42) {
            boost = Math.max(boost, (1 - Math.abs(dist - rad) / 42) * (1 - prog) * 0.8);
          }
        }

        const alpha = Math.min(1, 0.27 + 0.2 * Math.sin(t * 1.05 + n.p) + boost);
        if (boost > 0.15) {
          ctx.shadowColor = color(n.side, 0.9, n.y / H);
          ctx.shadowBlur = 10 * boost;
        }
        ctx.fillStyle = color(n.side, alpha, n.y / H);
        ctx.beginPath();
        ctx.arc(nx, ny, n.r + boost * 1.6, 0, tau);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      const isDark = root.classList.contains('gx-dark');
      const starRgb = isDark ? '222,175,255' : '155,63,214';
      for (const s of stars) {
        // Gentle orbital drift across the whole canvas
        const sx = (s.x + t * s.vx + W * 2) % W;
        const sy = (s.y + t * s.vy + H * 2) % H;
        const fade = Math.min(1, 0.32 + Math.abs(sx - W / 2) / (W * 0.55) + Math.abs(sy - H / 2) / (H * 0.78));
        const pulse = 0.08 + 0.14 * (1 + Math.sin(t * 1.15 + s.p));
        ctx.fillStyle = `rgba(${starRgb},${pulse * fade * (isDark ? 1 : 0.85)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, tau);
        ctx.fill();
      }
    };

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      const d = Math.min(window.devicePixelRatio || 1, 1.5);
      c.width = Math.round(W * d);
      c.height = Math.round(H * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      traces = [];
      nodes = [];
      links = [];
      stars = [];

      for (const side of [-1, 1]) {
        const flip = (x) => (side < 0 ? x : W - x);
        for (let i = 0; i < 18; i += 1) {
          const edgeY = H * (0.055 + i * 0.052);
          const depth = W * rnd(0.09, 0.22);
          const run = W * rnd(0.015, 0.08);
          const dir = i % 2 ? 1 : -1;
          const bend = Math.min(46, H * 0.035);
          const x0 = flip(-10);
          const x1 = flip(depth * 0.46);
          const x2 = flip(depth * 0.46 + bend);
          const x3 = flip(depth);
          traces.push(
            makeTrace(
              [
                [x0, edgeY],
                [x1, edgeY],
                [x2, edgeY + dir * bend],
                [x3, edgeY + dir * bend],
                [flip(depth + run), edgeY + dir * bend + dir * run]
              ],
              i,
              side
            )
          );
        }
        const start = nodes.length;
        for (let i = 0; i < 24; i += 1) {
          nodes.push({ x: flip(W * rnd(0.022, 0.27)), y: H * rnd(0.03, 0.96), r: rnd(1, 2.5), p: rnd(0, tau), side });
        }
        for (let i = start; i < nodes.length; i += 1) {
          for (let j = i + 1; j < nodes.length; j += 1) {
            const a = nodes[i];
            const b = nodes[j];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < Math.min(W * 0.12, 150) && Math.random() > 0.35) {
              links.push([i, j, dist]);
            }
          }
        }
      }
      for (let i = 0; i < 84; i += 1) {
        stars.push({
          x: rnd(0, W),
          y: rnd(0, H),
          p: rnd(0, tau),
          r: rnd(0.8, 2.2),
          vx: rnd(-12, 12),
          vy: rnd(-10, -3)
        });
      }
      draw(clock);
    };

    const loop = (now) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      clock += dt;
      pointer.x += (pointer.tx - pointer.x) * 0.035;
      pointer.y += (pointer.ty - pointer.y) * 0.035;
      draw(clock);
      frame = window.requestAnimationFrame(loop);
    };

    const reset = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      if (!document.hidden && !prefersReducedMotion()) {
        frame = window.requestAnimationFrame(loop);
      } else {
        draw(clock);
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener(
      'pointermove',
      (e) => {
        if (!W || !H) return;
        pointer.tx = e.clientX / W - 0.5;
        pointer.ty = e.clientY / H - 0.5;
        pointer.px = e.clientX;
        pointer.py = e.clientY;
        pointer.active = true;
      },
      { passive: true }
    );
    document.addEventListener('pointerleave', () => {
      pointer.active = false;
    });
    document.addEventListener('visibilitychange', reset);
    reducedMotionQuery.addEventListener?.('change', reset);
    resize();
    reset();
  };

  const initMandalaParallaxAndRipples = () => {
    if (prefersReducedMotion()) return;
    const mandala = qs('.ambient-mandala');
    if (mandala && finePointerQuery.matches) {
      let rafId = null;
      let mx = 0;
      let my = 0;
      document.addEventListener(
        'pointermove',
        (e) => {
          mx = (e.clientX / window.innerWidth - 0.5) * 2;
          my = (e.clientY / window.innerHeight - 0.5) * 2;
          if (rafId !== null) return;
          rafId = window.requestAnimationFrame(() => {
            mandala.style.setProperty('--px', `${(-mx * 18).toFixed(1)}px`);
            mandala.style.setProperty('--py', `${(-my * 14).toFixed(1)}px`);
            mandala.style.setProperty('--pr', `${(mx * 6).toFixed(2)}deg`);
            rafId = null;
          });
        },
        { passive: true }
      );
    }

    // Subtle temple-pond spectral ripple when clicking open canvas space
    el.chatMain?.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a, input, textarea, select, .rich-card, .wisdom-card, .starter-card, .composer-box, .chat-topbar, .duet-canvas')) {
        return;
      }
      const r = document.createElement('span');
      r.className = 'gi-ripple';
      r.style.left = `${e.clientX}px`;
      r.style.top = `${e.clientY}px`;
      document.body.appendChild(r);
      window.setTimeout(() => r.remove(), 950);
      window.__giBgPulse?.(e.clientX, e.clientY);
    });
  };

  const TIMELINE_DATA = [
    {
      year: '1781',
      heading: 'Birth of Bhagwan Shree Swaminarayan',
      body: 'Born as Ghanshyam Pande on April 3, 1781 (Ram Navami) in Chhapaiya near Ayodhya. As teenage ascetic Nilkanth Varni, he walked across India before arriving in Loj, Gujarat and receiving diksha from Ramanand Swami.',
      prompt: 'Tell me about Bhagwan Shree Swaminarayan, his birth in 1781 at Chhapaiya, and his journey as Nilkanth Varni.'
    },
    {
      year: '1822–24',
      heading: 'First Mandirs & Dual Gadis',
      body: 'The first Swaminarayan mandir rose in Ahmedabad in 1822 (Nar Narayan Dev Gadi), followed by Bhuj and the grand Vadtal mandir in 1824 (Laxmi Narayan Dev Gadi), anchoring spiritual and moral life across Gujarat.',
      prompt: 'Explain the Ahmedabad and Vadtal Gadis and the historic temples built between 1822 and 1826.'
    },
    {
      year: '1826',
      heading: 'Shikshapatri & Desh Vibhag Lekh',
      body: 'Bhagwan Swaminarayan penned the Shikshapatri — a concise Sanskrit guide to ethical living, non-violence, and daily conduct — alongside the Desh Vibhag Lekh establishing enduring administration.',
      prompt: 'Tell me about the Shikshapatri (1826), Vachanamrut, and Panch Vartman.'
    },
    {
      year: '1948',
      heading: 'First Shree Swaminarayan Gurukul, Rajkot',
      body: 'Inspired on a Himalayan foot pilgrimage, Sadguru Shastriji Maharaj Shri Dharmajivandasji Swami founded the first Gurukul in Rajkot with just 7 students, uniting Vidya, Sadvidya, and Brahmavidya.',
      prompt: 'How did Shastriji Maharaj establish the first Shree Swaminarayan Gurukul in Rajkot in 1948?'
    },
    {
      year: '1974',
      heading: 'Leadership & Global Expansion',
      body: 'H.H. Guruvarya Mahant Shri Devkrushnadasji Swami was entrusted leadership of Rajkot Gurukul — expanding into schools, saint-guided hostels, Sadvidya magazine, Shri Swaminarayan Hospital (1.8M+ patients), and Gauseva.',
      prompt: 'Tell me about H.H. Guruvarya Mahant Shri Devkrushnadasji Swami, Shri Swaminarayan Hospital, and Sadvidya magazine.'
    },
    {
      year: '75 Years',
      heading: 'Amrut Mahotsav & 60+ Centres',
      body: 'Celebrating decades of "Shiksha with Sanskar", Shree Swaminarayan Gurukul now serves families across India and internationally in the USA, UK, Canada, Australia, and Africa.',
      prompt: 'Tell me about the 75th Amrut Mahotsav and Shree Swaminarayan Gurukul branches worldwide.'
    },
    {
      year: '2026',
      heading: 'Gurukul Intelligence (GI)',
      body: 'Modern intelligence, timeless Gurukul values — 9 connected home-grown tools (GI Class through GI Result, GI Verse & GI Memories), teacher-verified at every step and offered at zero extra fees.',
      prompt: 'Give me a concise tour of all 9 Gurukul Intelligence modules.'
    }
  ];

  const initTimelineModal = () => {
    const modal = qs('#timelineModal');
    const track = qs('#timelineTrack');
    const stage = qs('#timelineStage');
    const yearEl = qs('#tlYear');
    const headEl = qs('#tlHeading');
    const bodyEl = qs('#tlBody');
    const askBtn = qs('#tlAskBtn');
    const closeBtn = qs('#timelineClose');
    const openBtn = qs('#timelineOpenBtn');
    if (!modal || !track || !stage) return;

    let activeIdx = 3; // Open on 1948 Rajkot Gurukul
    const renderMilestone = (idx, animate = true) => {
      activeIdx = idx;
      const m = TIMELINE_DATA[idx];
      if (!m) return;
      qsa('.tl-chip', track).forEach((b, i) => {
        const on = i === idx;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
      });
      const fill = () => {
        if (yearEl) yearEl.textContent = m.year;
        if (headEl) headEl.textContent = m.heading;
        if (bodyEl) bodyEl.textContent = m.body;
        stage.classList.remove('is-swapping');
      };
      if (!animate || prefersReducedMotion()) {
        fill();
      } else {
        stage.classList.add('is-swapping');
        window.setTimeout(fill, 150);
      }
    };

    track.innerHTML = TIMELINE_DATA.map(
      (m, i) => `<button type="button" class="tl-chip${i === activeIdx ? ' active' : ''}" role="tab" aria-selected="${i === activeIdx}" data-tl="${i}">${escapeHtml(m.year)}</button>`
    ).join('');
    renderMilestone(activeIdx, false);

    track.addEventListener('click', (e) => {
      const btn = e.target.closest('.tl-chip[data-tl]');
      if (btn) renderMilestone(Number(btn.getAttribute('data-tl')), true);
    });

    const open = () => {
      closeMobileSidebar();
      modal.hidden = false;
      modal.setAttribute('aria-hidden', 'false');
      window.requestAnimationFrame(() => modal.classList.add('is-open'));
      closeBtn?.focus();
    };
    const close = () => {
      if (modal.hidden) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      window.setTimeout(() => { modal.hidden = true; }, prefersReducedMotion() ? 0 : 180);
    };

    window.__openTimeline = open;
    openBtn?.addEventListener('click', open);
    closeBtn?.addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    askBtn?.addEventListener('click', () => {
      const m = TIMELINE_DATA[activeIdx];
      close();
      if (m) handleSend(m.prompt);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) {
        e.preventDefault();
        close();
      }
    });
  };

  /* ------------------------------------------------------------------
   * 12. Boot
   * ------------------------------------------------------------------ */
  const boot = () => {
    // Preload official GI logo so thinking avatars paint instantly
    const preloadLogo = new Image();
    preloadLogo.src = 'gi-logo.png';

    loadSettings();
    loadThreads();
    initTheme();
    initCustomCursor();
    initNeuralCircuit();
    initMandalaParallaxAndRipples();
    initTimelineModal();
    applyTimeGreeting();
    createConversation();
    renderConversation();
    const openPrefs = initSettingsModal();
    initCommandPalette(openPrefs);
    initRichCardInteractions();
    initCardSpotlight();
    syncComposerTextState();
    syncScrollBottomBtn();
    checkProxyStatus();

    // Multilingual switcher (EN / ગુજરાતી / हिन्दी)
    qsa('#langSwitch .lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.getAttribute('data-lang');
        if (!LANG_PACK[next] || next === activeLang) return;
        activeLang = next;
        storageSet(window.localStorage, LANG_KEY, activeLang);
        applyLanguageUI();
        showToast(next === 'gu' ? 'ગુજરાતી પસંદ કર્યું' : next === 'hi' ? 'हिन्दी चुनी गई' : next === 'kn' ? 'ಕನ್ನಡ ಆಯ್ಕೆಯಾಗಿದೆ' : 'Language: English');
      });
    });

    // Daily Wisdom card controls
    qs('#wisdomRefreshBtn')?.addEventListener('click', () => {
      wisdomIndex = (wisdomIndex + 1) % WISDOM_QUOTES.length;
      renderWisdom(true);
    });
    qs('#wisdomAskBtn')?.addEventListener('click', () => {
      const q = WISDOM_QUOTES[wisdomIndex % WISDOM_QUOTES.length];
      if (q) handleSend(q.ask);
    });

    // Live Canvas toggle & close
    el.canvasToggleBtn?.addEventListener('click', () => {
      setCanvasOpen(!el.shell?.classList.contains('canvas-open'));
    });
    el.canvasCloseBtn?.addEventListener('click', () => setCanvasOpen(false));

    // Floating scroll-to-bottom button
    el.chatThread?.addEventListener('scroll', syncScrollBottomBtn, { passive: true });
    el.scrollToBottomBtn?.addEventListener('click', () => scrollToBottom(true));
    window.addEventListener('resize', syncScrollBottomBtn, { passive: true });

    // Unified floating drawer toggle (desktop & mobile)
    el.sidebarToggle?.addEventListener('click', closeMobileSidebar);
    el.sidebarExpandBtn?.addEventListener('click', () => {
      if (el.sidebar?.classList.contains('is-open')) {
        closeMobileSidebar();
      } else {
        openMobileSidebar();
      }
    });

    // Drawer trigger (mobile)
    el.mobileMenuBtn?.addEventListener('click', openMobileSidebar);
    el.mobileSidebarClose?.addEventListener('click', closeMobileSidebar);
    el.sidebarBackdrop?.addEventListener('click', closeMobileSidebar);

    // New chat / Home / Export / Clear
    el.newChatBtn?.addEventListener('click', startFreshChat);
    el.brandHome?.addEventListener('click', (e) => {
      e.preventDefault();
      startFreshChat();
    });
    el.brandHomeTop?.addEventListener('click', (e) => {
      e.preventDefault();
      startFreshChat();
    });
    el.exportChatBtn?.addEventListener('click', exportTranscript);

    el.clearChatBtn?.addEventListener('click', () => {
      if (state.isGenerating) stopGeneration();
      stopSpeech();
      const active = getActiveConv();
      active.messages = [];
      active.title = 'GI Desk';
      saveThreads();
      renderConversation();
      el.promptInput?.focus();
    });

    // Topic & Starter prompts
    qsa('[data-prompt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prompt = btn.getAttribute('data-prompt');
        if (!prompt) return;
        restartClass(btn, 'is-pressed');
        closeMobileSidebar();
        handleSend(prompt);
      });
    });

    // Composer form
    el.chatForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      handleSend();
    });

    el.stopBtn?.addEventListener('click', stopGeneration);

    el.promptInput?.addEventListener('input', () => {
      resizeTextarea();
      syncComposerTextState();
    });
    el.promptInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (el.shell?.classList.contains('sidebar-open')) closeMobileSidebar();
        else if (el.shell?.classList.contains('canvas-open')) setCanvasOpen(false);
      }
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
