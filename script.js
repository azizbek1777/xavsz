/* ==========================================================================
   CYBER SECURITY - Interactive Education & Synthetic Telemetry Demo Platform
   Note: All telemetry, logs, and diagrams are fictional educational simulations.
   ========================================================================== */

// 1. DEFAULT STATE & LOCALSTORAGE MANAGEMENT
const STORAGE_KEY = 'cyber_security_demo_state_v1';

const defaultState = {
  theme: 'dark',
  profile: {
    name: 'Cyber Operative',
    role: 'Blue Team Defender'
  },
  xp: 0,
  completedCourses: [],
  readArticles: [],
  bestQuizScore: 0
};

let appState = loadState();

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return { ...defaultState, ...JSON.parse(saved) };
    }
  } catch (e) {
    console.warn('LocalStorage unavailable, using session memory.');
  }
  return { ...defaultState };
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (e) {
    console.warn('Could not persist state to LocalStorage.');
  }
  updateAllUI();
}

// 2. EDUCATIONAL DATASET (COURSES, QUIZZES, ARTICLES, DIAGRAMS)
const COURSES = [
  {
    id: 'c-zero-trust',
    title: 'Zero-Trust Network Architecture',
    category: 'Network Defense',
    level: 'Intermediate',
    duration: '25 mins',
    xp: 150,
    summary: 'Learn how continuous verification, micro-segmentation, and least-privilege access replace outdated perimeter-only security.',
    lessons: [
      'Core Tenet: Never trust, always verify regardless of network location.',
      'Identity-Aware Proxies: Authenticating both user and device posture before granting session tokens.',
      'Micro-Segmentation: Containing lateral movement by isolating workloads into granular security zones.'
    ]
  },
  {
    id: 'c-crypto-modern',
    title: 'Applied Modern Cryptography',
    category: 'Cryptography',
    level: 'Intermediate',
    duration: '30 mins',
    xp: 150,
    summary: 'Understand symmetric vs. asymmetric encryption, TLS 1.3 key exchange, and cryptographic hashing integrity.',
    lessons: [
      'Authenticated Encryption (AES-GCM): Ensuring both confidentiality and tamper detection.',
      'Elliptic Curve Diffie-Hellman (ECDHE): Achieving Perfect Forward Secrecy in web sessions.',
      'Password Hashing: Why Argon2id and bcrypt outperform raw SHA-256 against GPU cracking.'
    ]
  },
  {
    id: 'c-phishing-defense',
    title: 'Cognitive Defense & Phishing Analysis',
    category: 'Social Engineering',
    level: 'Beginner',
    duration: '15 mins',
    xp: 100,
    summary: 'Identify spear-phishing lures, typosquatted domains, and MFA fatigue tactics before compromise occurs.',
    lessons: [
      'Header & Domain Inspection: Detecting homoglyph attacks and mismatched Reply-To addresses.',
      'Urgency & Authority Triggers: Recognizing psychological manipulation in business email compromise.',
      'Phishing-Resistant MFA: How FIDO2/WebAuthn binds authentication to the legitimate origin domain.'
    ]
  },
  {
    id: 'c-owasp-top10',
    title: 'Web Application Defense (OWASP)',
    category: 'AppSec',
    level: 'Advanced',
    duration: '35 mins',
    xp: 200,
    summary: 'Defend web applications against injection flaws, broken access controls, and cross-site scripting.',
    lessons: [
      'Parameterized Queries: Eliminating SQL injection by separating code from user-supplied data.',
      'Content Security Policy (CSP): Mitigating Cross-Site Scripting (XSS) impact in modern browsers.',
      'Object-Level Authorization: Preventing IDOR vulnerabilities on REST and GraphQL endpoints.'
    ]
  },
  {
    id: 'c-incident-triage',
    title: 'SOC Alert Triage & Containment',
    category: 'Network Defense',
    level: 'Intermediate',
    duration: '20 mins',
    xp: 150,
    summary: 'Walk through the NIST incident response lifecycle: Preparation, Detection, Containment, and Recovery.',
    lessons: [
      'Indicator Correlation: Distinguishing benign administrative anomalies from true malicious persistence.',
      'Host Isolation Playbooks: Safely quarantining endpoints while preserving volatile forensic evidence.',
      'Blameless Post-Mortems: Turning incident timelines into durable detection rules.'
    ]
  },
  {
    id: 'c-secrets-mgmt',
    title: 'API Keys & Cloud Secrets Hygiene',
    category: 'AppSec',
    level: 'Beginner',
    duration: '20 mins',
    xp: 100,
    summary: 'Prevent accidental credential leaks in Git repositories and adopt short-lived ephemeral cloud tokens.',
    lessons: [
      'Pre-Commit Secret Scanning: Blocking API tokens before they enter version control history.',
      'Short-Lived OIDC Tokens: Replacing static cloud access keys in CI/CD pipelines.',
      'Automated Key Rotation: Minimizing blast radius through scheduled credential lifecycle policies.'
    ]
  }
];

const QUIZ_QUESTIONS = [
  {
    q: 'Which authentication method provides the strongest protection against real-time adversary-in-the-middle phishing proxies?',
    options: [
      'SMS One-Time Passcodes (OTP)',
      'FIDO2 / WebAuthn Hardware Passkeys',
      'Time-based 6-digit Authenticator App codes',
      'Security Questions with randomized answers'
    ],
    answer: 1,
    explanation: 'FIDO2/WebAuthn cryptographically binds the authentication challenge to the exact TLS origin domain, preventing phishing proxies from relaying credentials.'
  },
  {
    q: 'What is the primary security benefit of Perfect Forward Secrecy (PFS) in TLS 1.3?',
    options: [
      'It compresses HTTP headers to prevent DDoS attacks',
      'Compromising a server’s long-term private key later cannot decrypt past recorded sessions',
      'It eliminates the need for Certificate Authorities',
      'It automatically blocks SQL injection payloads'
    ],
    answer: 1,
    explanation: 'PFS uses ephemeral session keys (via ECDHE) that are discarded after the session ends, protecting historical traffic even if long-term keys are later exposed.'
  },
  {
    q: 'When storing user passwords in a database, which approach follows modern cryptographic best practices?',
    options: [
      'Encrypting passwords with AES-256 using a single shared key',
      'Hashing with unsalted SHA-512 for maximum speed',
      'Hashing with a unique per-user salt using a memory-hard algorithm like Argon2id',
      'Encoding passwords with Base64 before storage'
    ],
    answer: 2,
    explanation: 'Memory-hard functions like Argon2id paired with unique cryptographic salts resist rainbow tables and massively parallel GPU/ASIC brute-force attacks.'
  },
  {
    q: 'In a Zero-Trust architecture, what determines whether a request is granted access to an internal microservice?',
    options: [
      'Whether the request originates from the corporate office Wi-Fi',
      'Continuous verification of user identity, device health, and explicit policy context',
      'Whether the user connected via a legacy split-tunnel VPN',
      'Static IP address allow-listing alone'
    ],
    answer: 1,
    explanation: 'Zero-Trust removes implicit trust based on network location, evaluating identity, device posture, and least-privilege policies per request.'
  },
  {
    q: 'Which defense most reliably prevents SQL Injection vulnerabilities in application code?',
    options: [
      'Client-side JavaScript input validation',
      'Blocking the word "SELECT" using a regex filter',
      'Using parameterized queries (prepared statements)',
      'Hiding database error messages in production'
    ],
    answer: 2,
    explanation: 'Parameterized queries ensure the database interpreter treats user input strictly as literal data rather than executable SQL syntax.'
  }
];

const ARTICLES = [
  {
    id: 'a-post-quantum',
    title: 'Preparing for Post-Quantum Cryptography (PQC)',
    category: 'Cryptography',
    readTime: '4 min read',
    date: 'Intel Briefing #104',
    excerpt: 'How NIST-standardized lattice algorithms like ML-KEM protect long-lived sensitive data against future quantum decryption.',
    content: `
      <p>While large-scale fault-tolerant quantum computers remain in active research, adversaries can capture encrypted traffic today to decrypt years later—a threat model known as <strong>Harvest Now, Decrypt Later</strong>.</p>
      <h4>Hybrid Key Exchange</h4>
      <p>Modern browsers and TLS libraries are deploying hybrid key exchanges that combine classical elliptic curves (X25519) with post-quantum lattice mechanisms (ML-KEM-768). Even if one mathematical problem is weakened, the session remains secure.</p>
      <h4>Actionable Readiness Steps</h4>
      <ul>
        <li>Inventory where asymmetric cryptography (RSA, ECC) is used across TLS endpoints and code signing.</li>
        <li>Prioritize crypto-agility in internal services so algorithms can be upgraded via configuration rather than code rewrites.</li>
      </ul>
    `
  },
  {
    id: 'a-sbom-supply',
    title: 'Software Supply Chain Integrity & SBOMs',
    category: 'AppSec',
    readTime: '5 min read',
    date: 'Intel Briefing #109',
    excerpt: 'Why modern engineering teams generate Software Bills of Materials and sign build artifacts to stop dependency tampering.',
    content: `
      <p>Modern applications often inherit over 80% of their codebase from open-source packages. Attackers increasingly target upstream maintainers and build pipelines rather than hardened production firewalls.</p>
      <h4>Defense-in-Depth for Builds</h4>
      <ul>
        <li><strong>SBOM Generation:</strong> Maintain machine-readable inventories (CycloneDX or SPDX) to rapidly identify exposure when a new CVE drops.</li>
        <li><strong>Artifact Provenance:</strong> Follow SLSA guidelines to cryptographically attest that binaries were built from verified source commits.</li>
        <li><strong>Dependency Pinning:</strong> Lock package hashes and verify checksums during CI builds.</li>
      </ul>
    `
  },
  {
    id: 'a-cloud-iam',
    title: 'Eliminating Over-Privileged Cloud IAM Roles',
    category: 'Cloud Security',
    readTime: '4 min read',
    date: 'Intel Briefing #112',
    excerpt: 'Using permission boundaries and access analyzer telemetry to shrink cloud blast radius.',
    content: `
      <p>Wildcard permissions (<code>*:*</code>) attached to compute instances remain one of the most frequent root causes of cloud data exposure.</p>
      <h4>Practical Least Privilege</h4>
      <p>Start with scoped read/write permissions tied to specific resource ARNs, enforce Multi-Factor Authentication for destructive API calls, and continuously prune unused IAM roles using 90-day activity logs.</p>
    `
  },
  {
    id: 'a-ransomware-resilience',
    title: 'Immutable Backups & Ransomware Resilience',
    category: 'Incident Response',
    readTime: '6 min read',
    date: 'Intel Briefing #118',
    excerpt: 'Architecting offline, write-once-read-many (WORM) recovery vaults that survive administrative credential compromise.',
    content: `
      <p>Modern extortion groups routinely target online backup consoles before deploying encryption payloads. If backups share the same identity provider as production servers, recovery can be jeopardized.</p>
      <h4>The 3-2-1-1-0 Rule</h4>
      <ul>
        <li>Maintain <strong>3</strong> copies of critical data across <strong>2</strong> different media types.</li>
        <li>Store <strong>1</strong> copy offsite and <strong>1</strong> copy in immutable Object Lock storage (WORM).</li>
        <li>Verify <strong>0</strong> recovery errors through automated quarterly restore drills.</li>
      </ul>
    `
  }
];

const BADGES = [
  { id: 'b-first-step', icon: '🛡️', name: 'First Line of Defense', desc: 'Complete 1 Academy Course', check: s => s.completedCourses.length >= 1 },
  { id: 'b-scholar', icon: '🎓', name: 'Cyber Scholar', desc: 'Complete 3 Academy Courses', check: s => s.completedCourses.length >= 3 },
  { id: 'b-quiz-ace', icon: '⚡', name: 'Threat Spotter', desc: 'Score 80%+ on Awareness Quiz', check: s => s.bestQuizScore >= 80 },
  { id: 'b-intel', icon: '📡', name: 'Intel Analyst', desc: 'Read 2 Threat Briefings', check: s => s.readArticles.length >= 2 }
];

// 3. SYNTHETIC TELEMETRY DATA (FICTIONAL DEMO ONLY)
const THREAT_VECTORS = [
  { label: 'Simulated Credential Stuffing', count: 6420, pct: 84, color: 'var(--accent-cyan)' },
  { label: 'Synthetic Phishing Lures', count: 4180, pct: 62, color: 'var(--accent-purple)' },
  { label: 'Mock API Rate-Limit Triggers', count: 2790, pct: 45, color: 'var(--accent-blue)' },
  { label: 'Sandbox Malformed Payloads', count: 1502, pct: 28, color: 'var(--accent-amber)' }
];

const SAMPLE_LOGS = [
  { type: 'BLOCKED', msg: 'SIM-WAF: Blocked synthetic SQLi pattern on /api/v1/demo-login' },
  { type: 'VERIFIED', msg: 'SIM-IAM: FIDO2 Passkey assertion verified for Operative session' },
  { type: 'MITIGATED', msg: 'SIM-EDGE: Rate-limited simulated credential spray (420 req/s)' },
  { type: 'INFO', msg: 'SIM-TLS: Negotiated TLS 1.3 (X25519 + AES-256-GCM) handshake' },
  { type: 'QUARANTINE', msg: 'SIM-MAIL: Isolated mock typosquatted invoice attachment' }
];

// 4. INITIALIZATION & NAVIGATION
document.addEventListener('DOMContentLoaded', () => {
  applyTheme(appState.theme);
  setupNavigation();
  setupDashboard();
  renderCourses();
  setupQuiz();
  setupPasswordAnalyzer();
  setupDiagrams();
  renderArticles();
  setupProfile();
  setupSearch();
  setupModal();
  updateAllUI();
});

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  appState.theme = theme;
}

function setupNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  const views = document.querySelectorAll('.view-section');
  const sidebar = document.getElementById('sidebar');

  function switchView(viewName) {
    navItems.forEach(btn => btn.classList.toggle('active', btn.dataset.view === viewName));
    views.forEach(sec => sec.classList.toggle('active', sec.id === `view-${viewName}`));
    sidebar.classList.remove('open');
  }

  navItems.forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.querySelector('[data-view-trigger="profile"]').addEventListener('click', () => {
    switchView('profile');
  });

  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    sidebar.classList.toggle('open');
  });

  document.getElementById('themeToggle').addEventListener('click', () => {
    const next = appState.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    saveState();
    showToast(`Switched to ${next.toUpperCase()} mode`);
  });
}

// 5. COMMAND DASHBOARD (FICTIONAL DATA)
function setupDashboard() {
  renderThreatChart();
  renderEventLogs();

  document.getElementById('simulateAlertBtn').addEventListener('click', () => {
    const blockedEl = document.getElementById('kpiBlocked');
    const current = parseInt(blockedEl.textContent.replace(/,/g, ''), 10);
    const delta = Math.floor(Math.random() * 45) + 12;
    blockedEl.textContent = (current + delta).toLocaleString();

    const randomEvent = SAMPLE_LOGS[Math.floor(Math.random() * SAMPLE_LOGS.length)];
    prependEventLog(randomEvent);
    showToast(`Demo telemetry updated (+${delta} simulated blocks)`);
  });
}

function renderThreatChart() {
  const container = document.getElementById('threatChart');
  container.innerHTML = THREAT_VECTORS.map(item => `
    <div class="chart-row">
      <div class="chart-row-meta">
        <span>${item.label}</span>
        <span style="font-family: var(--font-mono); color: ${item.color}">${item.count.toLocaleString()}</span>
      </div>
      <div class="chart-track">
        <div class="chart-bar-fill" style="width: ${item.pct}%; background: ${item.color};"></div>
      </div>
    </div>
  `).join('');
}

function renderEventLogs() {
  const list = document.getElementById('eventLogList');
  list.innerHTML = '';
  SAMPLE_LOGS.forEach(log => prependEventLog(log));
}

function prependEventLog(log) {
  const list = document.getElementById('eventLogList');
  const now = new Date().toTimeString().split(' ')[0];
  const item = document.createElement('div');
  item.className = 'log-item';
  item.innerHTML = `
    <span class="badge badge-cyan">${log.type}</span>
    <span class="log-msg">${log.msg}</span>
    <span class="log-time">${now}</span>
  `;
  list.prepend(item);
  if (list.children.length > 8) list.lastChild.remove();
}

// 6. ACADEMY COURSES
let activeCourseCategory = 'all';

function renderCourses(searchQuery = '') {
  const grid = document.getElementById('coursesGrid');
  const filtered = COURSES.filter(c => {
    const matchCat = activeCourseCategory === 'all' || c.category === activeCourseCategory;
    const matchSearch = c.title.toLowerCase().includes(searchQuery) || c.summary.toLowerCase().includes(searchQuery);
    return matchCat && matchSearch;
  });

  grid.innerHTML = filtered.map(course => {
    const isDone = appState.completedCourses.includes(course.id);
    return `
      <article class="glass-card course-card">
        <div>
          <div class="card-meta-top">
            <span class="badge badge-cyan">${course.category}</span>
            <span class="badge ${isDone ? 'badge-success' : 'badge-purple'}">${isDone ? 'COMPLETED ✓' : `+${course.xp} XP`}</span>
          </div>
          <h3 class="course-title">${course.title}</h3>
          <p class="course-desc">${course.summary}</p>
        </div>
        <div class="card-footer-row">
          <span>${course.level} • ${course.duration}</span>
          <button class="btn btn-sm ${isDone ? 'btn-outline' : 'btn-primary'}" onclick="openCourseModal('${course.id}')">
            ${isDone ? 'Review Module' : 'Start Module'}
          </button>
        </div>
      </article>
    `;
  }).join('');
}

document.getElementById('courseFilters').addEventListener('click', e => {
  if (!e.target.classList.contains('pill')) return;
  document.querySelectorAll('#courseFilters .pill').forEach(p => p.classList.remove('active'));
  e.target.classList.add('active');
  activeCourseCategory = e.target.dataset.category;
  renderCourses(document.getElementById('globalSearchInput').value.toLowerCase());
});

window.openCourseModal = function(courseId) {
  const course = COURSES.find(c => c.id === courseId);
  if (!course) return;

  const isDone = appState.completedCourses.includes(course.id);
  document.getElementById('modalCategory').textContent = `${course.category} • ${course.level}`;
  document.getElementById('modalTitle').textContent = course.title;
  document.getElementById('modalBody').innerHTML = `
    <p>${course.summary}</p>
    <h4>Key Defensive Takeaways</h4>
    <ul>
      ${course.lessons.map(l => `<li>${l}</li>`).join('')}
    </ul>
  `;

  const footer = document.getElementById('modalFooter');
  footer.innerHTML = isDone
    ? `<button class="btn btn-outline" onclick="closeModal()">Close</button>`
    : `<button class="btn btn-primary" onclick="completeCourse('${course.id}')">Mark Complete (+${course.xp} XP)</button>`;

  document.getElementById('contentModal').classList.add('open');
};

window.completeCourse = function(courseId) {
  const course = COURSES.find(c => c.id === courseId);
  if (course && !appState.completedCourses.includes(courseId)) {
    appState.completedCourses.push(courseId);
    appState.xp += course.xp;
    saveState();
    renderCourses();
    showToast(`Module completed! Earned +${course.xp} XP`);
  }
  closeModal();
};

// 7. INTERACTIVE SECURITY AWARENESS QUIZ
let quizIndex = 0;
let quizScore = 0;
let quizAnswered = false;

function setupQuiz() {
  renderQuizQuestion();
}

function renderQuizQuestion() {
  const container = document.getElementById('quizContainer');

  if (quizIndex >= QUIZ_QUESTIONS.length) {
    const pct = Math.round((quizScore / QUIZ_QUESTIONS.length) * 100);
    if (pct > appState.bestQuizScore) {
      appState.bestQuizScore = pct;
      appState.xp += 120;
      saveState();
    }
    container.innerHTML = `
      <div style="text-align: center; padding: 20px 0;">
        <span class="badge badge-success">DRILL COMPLETE</span>
        <h2 style="margin: 14px 0 8px; font-family: var(--font-display);">Accuracy Score: ${pct}%</h2>
        <p class="subtitle" style="margin-bottom: 22px;">You answered ${quizScore} out of ${QUIZ_QUESTIONS.length} security scenarios correctly.</p>
        <button class="btn btn-primary" id="restartQuizBtn">Retake Awareness Drill</button>
      </div>
    `;
    document.getElementById('restartQuizBtn').addEventListener('click', () => {
      quizIndex = 0;
      quizScore = 0;
      quizAnswered = false;
      renderQuizQuestion();
    });
    return;
  }

  const q = QUIZ_QUESTIONS[quizIndex];
  quizAnswered = false;

  container.innerHTML = `
    <div class="quiz-header-bar">
      <span class="badge badge-cyan">QUESTION ${quizIndex + 1} OF ${QUIZ_QUESTIONS.length}</span>
      <span style="font-family: var(--font-mono); font-size: 0.85rem;">Score: ${quizScore}</span>
    </div>
    <div class="quiz-question">${q.q}</div>
    <div class="quiz-options">
      ${q.options.map((opt, idx) => `
        <button class="quiz-option" data-idx="${idx}">${opt}</button>
      `).join('')}
    </div>
    <div id="quizFeedbackArea"></div>
    <div style="display: flex; justify-content: flex-end;">
      <button class="btn btn-primary" id="nextQuestionBtn" style="display: none;">
        ${quizIndex === QUIZ_QUESTIONS.length - 1 ? 'Finish Drill' : 'Next Scenario →'}
      </button>
    </div>
  `;

  container.querySelectorAll('.quiz-option').forEach(btn => {
    btn.addEventListener('click', () => handleQuizAnswer(parseInt(btn.dataset.idx, 10)));
  });

  document.getElementById('nextQuestionBtn').addEventListener('click', () => {
    quizIndex++;
    renderQuizQuestion();
  });
}

function handleQuizAnswer(selectedIdx) {
  if (quizAnswered) return;
  quizAnswered = true;

  const q = QUIZ_QUESTIONS[quizIndex];
  const options = document.querySelectorAll('.quiz-option');
  options.forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === q.answer) btn.classList.add('correct');
    else if (idx === selectedIdx) btn.classList.add('wrong');
  });

  if (selectedIdx === q.answer) {
    quizScore++;
    appState.xp += 25;
    saveState();
  }

  document.getElementById('quizFeedbackArea').innerHTML = `
    <div class="quiz-feedback">
      <strong>${selectedIdx === q.answer ? '✓ Accurate Assessment:' : '✕ Defensive Note:'}</strong> ${q.explanation}
    </div>
  `;
  document.getElementById('nextQuestionBtn').style.display = 'inline-flex';
}

// 8. LOCAL JAVASCRIPT PASSWORD STRENGTH ANALYZER
function setupPasswordAnalyzer() {
  const input = document.getElementById('passwordInput');
  const toggleBtn = document.getElementById('togglePasswordVis');
  const genBtn = document.getElementById('generatePassBtn');

  input.addEventListener('input', () => evaluatePassword(input.value));

  toggleBtn.addEventListener('click', () => {
    input.type = input.type === 'password' ? 'text' : 'password';
  });

  genBtn.addEventListener('click', () => {
    const words = ['Cobalt', 'Nebula', 'Cipher', 'Vortex', 'Quasar', 'Falcon', 'Zenith', 'Prism'];
    const pick = () => words[Math.floor(Math.random() * words.length)];
    const num = Math.floor(100 + Math.random() * 900);
    const symbols = ['!', '#', '$', '%', '@'];
    const sym = symbols[Math.floor(Math.random() * symbols.length)];
    const generated = `${pick()}-${pick()}-${num}${sym}`;
    input.value = generated;
    input.type = 'text';
    evaluatePassword(generated);
  });
}

function evaluatePassword(pwd) {
  const segs = [document.getElementById('seg1'), document.getElementById('seg2'), document.getElementById('seg3'), document.getElementById('seg4')];
  const labelEl = document.getElementById('strengthLabel');
  const entropyEl = document.getElementById('entropyScore');
  const crackEl = document.getElementById('crackTimeDisplay');

  const checks = {
    length: pwd.length >= 12,
    upper: /[A-Z]/.test(pwd),
    lower: /[a-z]/.test(pwd),
    number: /[0-9]/.test(pwd),
    symbol: /[^A-Za-z0-9]/.test(pwd),
    pattern: pwd.length > 0 && !/(1234|password|qwerty|admin|letmein)/i.test(pwd)
  };

  document.querySelectorAll('#passwordCriteria li').forEach(li => {
    const key = li.dataset.check;
    const ok = checks[key];
    li.classList.toggle('met', ok);
    li.querySelector('.check-icon').textContent = ok ? '✓' : '○';
  });

  if (!pwd) {
    segs.forEach(s => s.style.background = 'rgba(148, 163, 184, 0.2)');
    labelEl.textContent = 'Awaiting Input';
    entropyEl.textContent = '0 bits of entropy';
    crackEl.textContent = '—';
    return;
  }

  let poolSize = 0;
  if (checks.lower) poolSize += 26;
  if (checks.upper) poolSize += 26;
  if (checks.number) poolSize += 10;
  if (checks.symbol) poolSize += 32;

  let entropy = Math.round(pwd.length * Math.log2(poolSize || 1));
  if (!checks.pattern) entropy = Math.min(entropy, 28);

  entropyEl.textContent = `${entropy} bits of entropy`;

  let tier = 1;
  let label = 'Weak — Vulnerable';
  let color = 'var(--accent-red)';

  if (entropy >= 80 && checks.pattern) {
    tier = 4;
    label = 'Fortress Grade — Cryptographically Strong';
    color = 'var(--accent-green)';
  } else if (entropy >= 60 && checks.pattern) {
    tier = 3;
    label = 'Strong — Good Resistance';
    color = 'var(--accent-cyan)';
  } else if (entropy >= 40) {
    tier = 2;
    label = 'Moderate — Increase Length';
    color = 'var(--accent-amber)';
  }

  segs.forEach((s, idx) => {
    s.style.background = idx < tier ? color : 'rgba(148, 163, 184, 0.2)';
  });
  labelEl.textContent = label;
  labelEl.style.color = color;

  // Estimate offline crack time at 10^11 guesses/sec
  const combinations = Math.pow(2, Math.min(entropy, 128));
  const seconds = combinations / 1e11;
  crackEl.textContent = formatDuration(seconds);
}

function formatDuration(sec) {
  if (sec < 1) return 'Instant (< 1 second)';
  if (sec < 60) return `${Math.round(sec)} seconds`;
  if (sec < 3600) return `${Math.round(sec / 60)} minutes`;
  if (sec < 86400) return `${Math.round(sec / 3600)} hours`;
  if (sec < 31536000) return `${Math.round(sec / 86400)} days`;
  const years = sec / 31536000;
  if (years > 1e9) return 'Billions of years';
  if (years > 1e6) return `${Math.round(years / 1e6)} million years`;
  return `${Math.round(years).toLocaleString()} years`;
}

// 9. INTERACTIVE NETWORK SECURITY DIAGRAMS
const DIAGRAMS = {
  zerotrust: {
    nodes: [
      { id: 'edge', x: 30, y: 140, w: 120, h: 70, title: 'Edge WAF & DDoS Shield', desc: 'Filters volumetric floods, bot traffic, and malformed HTTP requests before packets reach internal infrastructure.', specs: ['Layer 7 TLS Termination', 'Geo & ASN Rate Limiting', 'OWASP CRS Rule Engine'] },
      { id: 'idp', x: 200, y: 50, w: 130, h: 70, title: 'Identity & Policy Engine', desc: 'Evaluates user MFA posture, device compliance certificates, and session risk prior to issuing short-lived access tokens.', specs: ['FIDO2 / WebAuthn Enforcement', 'Device Posture Verification', '5-Minute Ephemeral JWTs'] },
      { id: 'proxy', x: 200, y: 230, w: 130, h: 70, title: 'Identity-Aware Proxy', desc: 'Enforces mutual TLS (mTLS) and routes authenticated requests only to explicitly authorized microservices.', specs: ['mTLS X.509 Client Certs', 'Zero Implicit Network Trust', 'Full Request Audit Logging'] },
      { id: 'vault', x: 400, y: 140, w: 140, h: 70, title: 'Micro-Segmented Data Tier', desc: 'Isolated database cluster encrypted at rest with hardware-backed keys and strict query parameterization.', specs: ['AES-256-GCM Encryption at Rest', 'Dynamic Ephemeral DB Credentials', 'Egress Traffic Blocked'] }
    ],
    renderSVG() {
      return `
        <svg class="diagram-svg" viewBox="0 0 580 350">
          <!-- Animated Flow Lines -->
          <line x1="150" y1="175" x2="200" y2="85" stroke="var(--accent-cyan)" stroke-width="2" class="packet-flow"/>
          <line x1="150" y1="175" x2="200" y2="265" stroke="var(--accent-cyan)" stroke-width="2" class="packet-flow"/>
          <line x1="265" y1="120" x2="265" y2="230" stroke="var(--accent-purple)" stroke-width="2" class="packet-flow"/>
          <line x1="330" y1="265" x2="400" y2="175" stroke="var(--accent-green)" stroke-width="2" class="packet-flow"/>

          ${this.nodes.map(n => `
            <g class="svg-node" data-node="${n.id}" transform="translate(${n.x}, ${n.y})">
              <rect width="${n.w}" height="${n.h}" rx="10" fill="var(--bg-secondary)" stroke="var(--border-strong)" stroke-width="1.5"/>
              <text x="${n.w / 2}" y="${n.h / 2 + 4}" fill="var(--text-primary)" font-size="11" font-weight="600" text-anchor="middle">${n.title.split(' ')[0]} ${n.title.split(' ')[1] || ''}</text>
            </g>
          `).join('')}
        </svg>
      `;
    }
  },
  tls: {
    nodes: [
      { id: 'client', x: 40, y: 140, w: 130, h: 70, title: 'Client (Browser)', desc: 'Initiates TLS 1.3 ClientHello with supported cipher suites and an ephemeral X25519 key share in a single round-trip.', specs: ['1-RTT Fast Handshake', 'Ephemeral ECDHE Key Share', 'SNI Extension'] },
      { id: 'server', x: 230, y: 140, w: 130, h: 70, title: 'TLS 1.3 Server', desc: 'Responds with ServerHello, selects AEAD cipher, and sends encrypted X.509 certificate chain.', specs: ['CertificateVerify Signature', 'Encrypted Handshake Extensions', 'Legacy Weak Ciphers Removed'] },
      { id: 'channel', x: 420, y: 140, w: 130, h: 70, title: 'AEAD Encrypted Tunnel', desc: 'Application data flows over symmetric keys derived via HKDF, guaranteeing confidentiality and integrity.', specs: ['TLS_AES_256_GCM_SHA384', 'Perfect Forward Secrecy', 'Replay Attack Protection'] }
    ],
    renderSVG() {
      return `
        <svg class="diagram-svg" viewBox="0 0 580 350">
          <line x1="170" y1="165" x2="230" y2="165" stroke="var(--accent-cyan)" stroke-width="2.5" class="packet-flow"/>
          <line x1="230" y1="185" x2="170" y2="185" stroke="var(--accent-purple)" stroke-width="2.5" class="packet-flow"/>
          <line x1="360" y1="175" x2="420" y2="175" stroke="var(--accent-green)" stroke-width="2.5" class="packet-flow"/>

          ${this.nodes.map(n => `
            <g class="svg-node" data-node="${n.id}" transform="translate(${n.x}, ${n.y})">
              <rect width="${n.w}" height="${n.h}" rx="10" fill="var(--bg-secondary)" stroke="var(--border-strong)" stroke-width="1.5"/>
              <text x="${n.w / 2}" y="${n.h / 2 + 4}" fill="var(--text-primary)" font-size="11" font-weight="600" text-anchor="middle">${n.title}</text>
            </g>
          `).join('')}
        </svg>
      `;
    }
  }
};

let currentDiagramKey = 'zerotrust';

function setupDiagrams() {
  renderDiagram(currentDiagramKey);

  document.querySelectorAll('.diagram-tabs .pill').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.diagram-tabs .pill').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      currentDiagramKey = btn.dataset.diagram;
      renderDiagram(currentDiagramKey);
    });
  });
}

function renderDiagram(key) {
  const diagram = DIAGRAMS[key];
  const canvas = document.getElementById('diagramCanvas');
  canvas.innerHTML = diagram.renderSVG();

  canvas.querySelectorAll('.svg-node').forEach(nodeEl => {
    nodeEl.addEventListener('click', () => {
      canvas.querySelectorAll('.svg-node').forEach(n => n.classList.remove('selected'));
      nodeEl.classList.add('selected');
      const nodeData = diagram.nodes.find(n => n.id === nodeEl.dataset.node);
      if (nodeData) inspectNode(nodeData);
    });
  });

  // Auto-select first node
  const firstEl = canvas.querySelector('.svg-node');
  if (firstEl) firstEl.dispatchEvent(new Event('click'));
}

function inspectNode(node) {
  document.getElementById('inspectorTitle').textContent = node.title;
  document.getElementById('inspectorDesc').textContent = node.desc;
  document.getElementById('inspectorSpecs').innerHTML = node.specs
    .map(s => `<span class="spec-pill">✓ ${s}</span>`)
    .join('');
}

// 10. SECURITY KNOWLEDGE ARTICLES
let activeArticleCategory = 'all';

function renderArticles(searchQuery = '') {
  const grid = document.getElementById('articlesGrid');
  const filtered = ARTICLES.filter(a => {
    const matchCat = activeArticleCategory === 'all' || a.category === activeArticleCategory;
    const matchSearch = a.title.toLowerCase().includes(searchQuery) || a.excerpt.toLowerCase().includes(searchQuery);
    return matchCat && matchSearch;
  });

  grid.innerHTML = filtered.map(art => {
    const isRead = appState.readArticles.includes(art.id);
    return `
      <article class="glass-card article-card">
        <div>
          <div class="card-meta-top">
            <span class="badge badge-purple">${art.category}</span>
            <span style="font-family: var(--font-mono); font-size: 0.74rem; color: var(--text-muted);">${art.date}</span>
          </div>
          <h3 class="article-title">${art.title}</h3>
          <p class="article-excerpt">${art.excerpt}</p>
        </div>
        <div class="card-footer-row">
          <span>${art.readTime} ${isRead ? '• Read ✓' : ''}</span>
          <button class="btn btn-sm btn-outline" onclick="openArticleModal('${art.id}')">Read Briefing</button>
        </div>
      </article>
    `;
  }).join('');
}

document.getElementById('articleFilters').addEventListener('click', e => {
  if (!e.target.classList.contains('pill')) return;
  document.querySelectorAll('#articleFilters .pill').forEach(p => p.classList.remove('active'));
  e.target.classList.add('active');
  activeArticleCategory = e.target.dataset.category;
  renderArticles(document.getElementById('globalSearchInput').value.toLowerCase());
});

window.openArticleModal = function(articleId) {
  const art = ARTICLES.find(a => a.id === articleId);
  if (!art) return;

  if (!appState.readArticles.includes(articleId)) {
    appState.readArticles.push(articleId);
    appState.xp += 40;
    saveState();
    renderArticles();
  }

  document.getElementById('modalCategory').textContent = `${art.category} • ${art.readTime}`;
  document.getElementById('modalTitle').textContent = art.title;
  document.getElementById('modalBody').innerHTML = art.content;
  document.getElementById('modalFooter').innerHTML = `<button class="btn btn-primary" onclick="closeModal()">Done Reading</button>`;
  document.getElementById('contentModal').classList.add('open');
};

// 11. USER PROFILE & GLOBAL UI SYNC
function setupProfile() {
  const nameInput = document.getElementById('operativeNameInput');
  const roleInput = document.getElementById('operativeRoleInput');

  nameInput.value = appState.profile.name;
  roleInput.value = appState.profile.role;

  document.getElementById('profileForm').addEventListener('submit', e => {
    e.preventDefault();
    appState.profile.name = nameInput.value.trim() || 'Cyber Operative';
    appState.profile.role = roleInput.value;
    saveState();
    showToast('Operative profile saved to LocalStorage');
  });

  document.getElementById('resetProgressBtn').addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    appState = { ...defaultState, completedCourses: [], readArticles: [] };
    nameInput.value = appState.profile.name;
    roleInput.value = appState.profile.role;
    saveState();
    renderCourses();
    renderArticles();
    showToast('Local demo progress has been reset');
  });
}

function getRankInfo(xp) {
  if (xp >= 900) return { title: 'Principal Architect', short: 'Architect', next: 1500 };
  if (xp >= 500) return { title: 'Senior Cyber Analyst', short: 'Analyst', next: 900 };
  if (xp >= 250) return { title: 'Security Specialist', short: 'Specialist', next: 500 };
  return { title: 'Tier 1: Recruit', short: 'Recruit', next: 250 };
}

function updateAllUI() {
  const rank = getRankInfo(appState.xp);
  const initials = appState.profile.name
    .split(' ')
    .map(w => w[0])
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'OP';

  // Header
  document.getElementById('headerXp').textContent = appState.xp;
  document.getElementById('headerInitials').textContent = initials;
  document.getElementById('headerRank').textContent = rank.short;

  // Dashboard Training KPI
  const totalCourses = COURSES.length;
  const doneCourses = appState.completedCourses.length;
  document.getElementById('kpiTraining').textContent = `${doneCourses} / ${totalCourses}`;
  document.getElementById('kpiTrainingBar').style.width = `${(doneCourses / totalCourses) * 100}%`;

  // Profile View
  document.getElementById('profileAvatarLarge').textContent = initials;
  document.getElementById('profileDisplayName').textContent = appState.profile.name;
  document.getElementById('profileDisplayRank').textContent = `${rank.title} • ${appState.profile.role}`;

  document.getElementById('xpCurrentText').textContent = `${appState.xp} XP`;
  document.getElementById('xpNextText').textContent = `Next Milestone: ${rank.next} XP`;
  const xpPct = Math.min(100, Math.round((appState.xp / rank.next) * 100));
  document.getElementById('profileXpBar').style.width = `${xpPct}%`;

  document.getElementById('statCoursesDone').textContent = doneCourses;
  document.getElementById('statBestQuiz').textContent = `${appState.bestQuizScore}%`;
  document.getElementById('statArticlesRead').textContent = appState.readArticles.length;

  // Badges
  document.getElementById('badgesGrid').innerHTML = BADGES.map(b => {
    const unlocked = b.check(appState);
    return `
      <div class="badge-tile ${unlocked ? 'unlocked' : ''}">
        <div class="badge-icon">${b.icon}</div>
        <span class="badge-name">${b.name}</span>
        <span class="badge-req">${b.desc}</span>
      </div>
    `;
  }).join('');
}

// 12. SEARCH, MODAL & TOAST HELPERS
function setupSearch() {
  const searchInput = document.getElementById('globalSearchInput');
  searchInput.addEventListener('input', e => {
    const q = e.target.value.toLowerCase().trim();
    renderCourses(q);
    renderArticles(q);
  });
}

function setupModal() {
  const modal = document.getElementById('contentModal');
  document.getElementById('closeModalBtn').addEventListener('click', closeModal);
  modal.addEventListener('click', e => {
    if (e.target === modal) closeModal();
  });
}

window.closeModal = function() {
  document.getElementById('contentModal').classList.remove('open');
};

let toastTimer;
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}