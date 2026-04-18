import PptxGenJS from 'pptxgenjs';

const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5 inches

// ── THEME COLOURS ─────────────────────────────────────────────────────────────
const C = {
  bg:       '0D1117',   // slide background (GitHub-dark)
  card:     '161B22',   // card / accent panel
  accent1:  '3B82F6',   // blue-500
  accent2:  '6366F1',   // indigo-500
  accent3:  '10B981',   // emerald
  accent4:  'F59E0B',   // amber
  accent5:  '8B5CF6',   // violet
  white:    'FFFFFF',
  muted:    '8B949E',
  border:   '30363D',
};

// ── MASTER SLIDE LAYOUT HELPER ────────────────────────────────────────────────
function setSlide(slide, title, subtitle = null) {
  slide.background = { color: C.bg };

  // Decorative top gradient bar
  slide.addShape(pptx.ShapeType.rect, {
    x: 0, y: 0, w: '100%', h: 0.06,
    fill: { type: 'grad', stops: [{ pos: 0, color: C.accent1 }, { pos: 100, color: C.accent2 }] },
    line: { color: C.accent1, size: 0 },
  });

  if (title) {
    slide.addText(title, {
      x: 0.4, y: 0.15, w: 12.5, h: 0.55,
      fontSize: 24, bold: true, color: C.white, fontFace: 'Segoe UI',
    });
    if (subtitle) {
      slide.addText(subtitle, {
        x: 0.4, y: 0.72, w: 12.5, h: 0.3,
        fontSize: 12, color: C.muted, fontFace: 'Segoe UI',
      });
    }
    // Divider line under title
    slide.addShape(pptx.ShapeType.rect, {
      x: 0.4, y: subtitle ? 1.05 : 0.78, w: 12.5, h: 0.02,
      fill: { color: C.border }, line: { color: C.border },
    });
  }
}

function chip(slide, x, y, w, h, text, bg = C.accent1) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h, rectRadius: 0.12,
    fill: { color: bg + '33' }, line: { color: bg, size: 1 },
  });
  slide.addText(text, {
    x, y, w, h,
    fontSize: 9.5, bold: true, color: bg, align: 'center', valign: 'middle', fontFace: 'Segoe UI',
  });
}

function card(slide, x, y, w, h, opts = {}) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h, rectRadius: 0.15,
    fill: { color: opts.bg || C.card },
    line: { color: opts.border || C.border, size: 1 },
    shadow: opts.shadow ? { type: 'outer', color: '000000', blur: 10, offset: 4, angle: 45, opacity: 0.4 } : undefined,
  });
}

function iconCard(slide, x, y, w, icon, label, value, accentColor) {
  const h = 1.25;
  card(slide, x, y, w, h, { shadow: true });
  slide.addShape(pptx.ShapeType.roundRect, {
    x: x + 0.18, y: y + 0.18, w: 0.55, h: 0.55, rectRadius: 0.1,
    fill: { color: accentColor + '33' }, line: { color: accentColor, size: 1 },
  });
  slide.addText(icon, { x: x + 0.18, y: y + 0.18, w: 0.55, h: 0.55, fontSize: 20, align: 'center', valign: 'middle' });
  slide.addText(value, { x: x + 0.82, y: y + 0.18, w: w - 1.0, h: 0.32, fontSize: 22, bold: true, color: C.white, fontFace: 'Segoe UI', valign: 'middle' });
  slide.addText(label, { x: x + 0.82, y: y + 0.68, w: w - 1.0, h: 0.22, fontSize: 9, color: C.muted, fontFace: 'Segoe UI' });
}

// ─────────────────────────────────────────────────────────────────────────────
// SLIDE 1 — TITLE SLIDE
// ─────────────────────────────────────────────────────────────────────────────
{
  const s = pptx.addSlide();
  s.background = { color: C.bg };

  // Big gradient glow
  s.addShape(pptx.ShapeType.ellipse, {
    x: 3.5, y: 0.5, w: 6, h: 6,
    fill: { type: 'grad', stops: [{ pos: 0, color: C.accent1 + '20' }, { pos: 100, color: C.accent2 + '05' }] },
    line: { color: C.bg, size: 0 },
  });

  // Top-left accent bar
  s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: '100%', h: 0.07, fill: { type: 'grad', stops: [{ pos: 0, color: C.accent1 }, { pos: 100, color: C.accent2 }] }, line: { size: 0 } });

  // Logo box
  s.addShape(pptx.ShapeType.roundRect, { x: 5.85, y: 0.75, w: 1.6, h: 1.6, rectRadius: 0.3, fill: { type: 'grad', stops: [{ pos: 0, color: C.accent1 }, { pos: 100, color: C.accent2 }] }, line: { size: 0 } });
  s.addText('✓', { x: 5.85, y: 0.75, w: 1.6, h: 1.6, fontSize: 48, color: C.white, align: 'center', valign: 'middle' });

  s.addText('SmartExam', { x: 1, y: 2.5, w: 11.3, h: 1.1, fontSize: 54, bold: true, color: C.white, align: 'center', fontFace: 'Segoe UI' });
  s.addText('Smart Online Examination System with AI-Based Anti-Cheating', {
    x: 1, y: 3.55, w: 11.3, h: 0.55, fontSize: 18, color: C.accent1, align: 'center', fontFace: 'Segoe UI',
  });

  // Tags
  const tags = [['⚛ React + Vite', C.accent1], ['🔥 Firebase', C.accent4], ['🤖 AI Proctoring', C.accent5], ['🛡 Anti-Cheat', C.accent3]];
  tags.forEach(([t, c], i) => chip(s, 1.9 + i * 2.4, 4.3, 2.2, 0.44, t, c));

  s.addText('Project Report  ·  2026', { x: 1, y: 5.5, w: 11.3, h: 0.35, fontSize: 12, color: C.muted, align: 'center', fontFace: 'Segoe UI' });
}

// ─────────────────────────────────────────────────────────────────────────────
// SLIDE 2 — TABLE OF CONTENTS
// ─────────────────────────────────────────────────────────────────────────────
{
  const s = pptx.addSlide();
  setSlide(s, 'Table of Contents', 'What we will cover in this presentation');

  const items = [
    ['01', 'Project Overview', 'Introduction, objectives, and scope', C.accent1],
    ['02', 'Technology Stack', 'Frameworks, services, and libraries used', C.accent2],
    ['03', 'System Architecture', 'High-level design and data flow', C.accent3],
    ['04', 'Key Features', 'Admin & student capabilities', C.accent4],
    ['05', 'AI Anti-Cheat System', 'Detection mechanisms and logging', C.accent5],
    ['06', 'Database Design', 'Firestore collections and schema', C.accent1],
    ['07', 'Screenshots & UI', 'Application interface walkthrough', C.accent2],
    ['08', 'Future Scope & Conclusion', 'Enhancements and summary', C.accent3],
  ];

  items.forEach(([num, title, desc, color], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 0.4 + col * 6.55;
    const y = 1.2 + row * 1.5;
    card(s, x, y, 6.2, 1.3, { shadow: true });
    s.addShape(pptx.ShapeType.roundRect, { x: x + 0.15, y: y + 0.3, w: 0.55, h: 0.55, rectRadius: 0.1, fill: { color: color + '33' }, line: { color, size: 1 } });
    s.addText(num, { x: x + 0.15, y: y + 0.3, w: 0.55, h: 0.55, fontSize: 11, bold: true, color, align: 'center', valign: 'middle', fontFace: 'Segoe UI' });
    s.addText(title, { x: x + 0.85, y: y + 0.18, w: 5.2, h: 0.38, fontSize: 13, bold: true, color: C.white, fontFace: 'Segoe UI' });
    s.addText(desc, { x: x + 0.85, y: y + 0.62, w: 5.2, h: 0.3, fontSize: 9.5, color: C.muted, fontFace: 'Segoe UI' });
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// SLIDE 3 — PROJECT OVERVIEW
// ─────────────────────────────────────────────────────────────────────────────
{
  const s = pptx.addSlide();
  setSlide(s, '01  Project Overview', 'Introduction, problem statement, and objectives');

  // Problem card
  card(s, 0.4, 1.2, 5.8, 2.5, { shadow: true });
  s.addText('🎯  Problem Statement', { x: 0.6, y: 1.3, w: 5.4, h: 0.4, fontSize: 13, bold: true, color: C.accent1, fontFace: 'Segoe UI' });
  const problems = [
    'Traditional pen-and-paper exams are impractical for remote learning',
    'Existing online systems lack robust anti-cheating measures',
    'No real-time monitoring of student behavior during exams',
    'Difficult to manage, schedule, and analyze exam results at scale',
  ];
  problems.forEach((p, i) => {
    s.addShape(pptx.ShapeType.ellipse, { x: 0.65, y: 1.82 + i * 0.43, w: 0.12, h: 0.12, fill: { color: C.accent1 }, line: { size: 0 } });
    s.addText(p, { x: 0.9, y: 1.76 + i * 0.43, w: 5.1, h: 0.35, fontSize: 10, color: C.muted, fontFace: 'Segoe UI' });
  });

  // Solution card
  card(s, 6.8, 1.2, 5.8, 2.5, { shadow: true });
  s.addText('✅  Our Solution', { x: 7.0, y: 1.3, w: 5.4, h: 0.4, fontSize: 13, bold: true, color: C.accent3, fontFace: 'Segoe UI' });
  const solutions = [
    'Full-stack web app with real-time Firebase backend',
    'AI-powered webcam proctoring using face detection',
    'Browser-level anti-cheat: tab-switch, copy/paste blocking',
    'Admin dashboard with live monitoring and reporting',
  ];
  solutions.forEach((p, i) => {
    s.addShape(pptx.ShapeType.ellipse, { x: 7.05, y: 1.82 + i * 0.43, w: 0.12, h: 0.12, fill: { color: C.accent3 }, line: { size: 0 } });
    s.addText(p, { x: 7.3, y: 1.76 + i * 0.43, w: 5.1, h: 0.35, fontSize: 10, color: C.muted, fontFace: 'Segoe UI' });
  });

  // Objectives bar
  card(s, 0.4, 3.85, 12.2, 2.85, { bg: C.card, shadow: true });
  s.addText('📌  Project Objectives', { x: 0.6, y: 3.95, w: 11.8, h: 0.38, fontSize: 13, bold: true, color: C.white, fontFace: 'Segoe UI' });
  const objs = [
    ['Secure Auth', 'Role-based login for Admin & Students'],
    ['Exam Builder', 'MCQ creation with configurable settings'],
    ['Live Proctoring', 'Webcam + behavior analysis'],
    ['Auto Grading', 'Real-time score computation'],
    ['Reporting', 'Admin analytics & violation logs'],
  ];
  objs.forEach(([title, desc], i) => {
    const x = 0.55 + i * 2.38;
    s.addShape(pptx.ShapeType.roundRect, { x, y: 4.4, w: 2.15, h: 1.95, rectRadius: 0.12, fill: { color: [C.accent1, C.accent2, C.accent5, C.accent3, C.accent4][i] + '22' }, line: { color: [C.accent1, C.accent2, C.accent5, C.accent3, C.accent4][i], size: 1 } });
    s.addText(['🔐', '📝', '📷', '⚡', '📊'][i], { x, y: 4.45, w: 2.15, h: 0.5, fontSize: 20, align: 'center' });
    s.addText(title, { x, y: 4.98, w: 2.15, h: 0.32, fontSize: 10, bold: true, color: C.white, align: 'center', fontFace: 'Segoe UI' });
    s.addText(desc, { x, y: 5.32, w: 2.15, h: 0.7, fontSize: 8, color: C.muted, align: 'center', fontFace: 'Segoe UI' });
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// SLIDE 4 — TECHNOLOGY STACK
// ─────────────────────────────────────────────────────────────────────────────
{
  const s = pptx.addSlide();
  setSlide(s, '02  Technology Stack', 'Tools, frameworks, and cloud services powering SmartExam');

  const techs = [
    { icon: '⚛', name: 'React 18', role: 'UI Framework', desc: 'Component-based SPA with hooks for state, effects, and context management', color: C.accent1 },
    { icon: '⚡', name: 'Vite', role: 'Build Tool', desc: 'Lightning-fast dev server and optimized production builds via ES modules', color: C.accent4 },
    { icon: '🌐', name: 'React Router v6', role: 'Navigation', desc: 'Client-side routing with protected routes and role-based redirects', color: C.accent2 },
    { icon: '🔥', name: 'Firebase Auth', role: 'Authentication', desc: 'Email/password auth with secure session management via onAuthStateChanged', color: C.accent4 },
    { icon: '🗄', name: 'Cloud Firestore', role: 'NoSQL Database', desc: 'Real-time document database for users, exams, results, and activity logs', color: C.accent3 },
    { icon: '🤖', name: 'face-api.js', role: 'AI Detection', desc: 'Browser-side face detection using TensorFlow.js models for live proctoring', color: C.accent5 },
    { icon: '🎨', name: 'Tailwind CSS', role: 'Styling', desc: 'Utility-first CSS with a custom dark design system and responsive layouts', color: C.accent1 },
    { icon: '🛡', name: 'Custom Anti-Cheat', role: 'Security Module', desc: 'Browser event listeners blocking tab-switch, copy, paste, DevTools, screenshots', color: C.accent3 },
  ];

  techs.forEach((t, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 0.4 + col * 3.22;
    const y = 1.2 + row * 2.85;
    card(s, x, y, 3.0, 2.65, { shadow: true });
    s.addShape(pptx.ShapeType.roundRect, { x: x + 0.15, y: y + 0.15, w: 0.6, h: 0.6, rectRadius: 0.12, fill: { color: t.color + '33' }, line: { color: t.color, size: 1 } });
    s.addText(t.icon, { x: x + 0.15, y: y + 0.15, w: 0.6, h: 0.6, fontSize: 22, align: 'center', valign: 'middle' });
    s.addText(t.name, { x: x + 0.82, y: y + 0.15, w: 2.05, h: 0.32, fontSize: 12, bold: true, color: C.white, fontFace: 'Segoe UI' });
    chip(s, x + 0.82, y + 0.5, 1.7, 0.28, t.role, t.color);
    s.addText(t.desc, { x: x + 0.12, y: y + 0.95, w: 2.75, h: 1.55, fontSize: 8.5, color: C.muted, fontFace: 'Segoe UI', wrap: true });
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// SLIDE 5 — SYSTEM ARCHITECTURE
// ─────────────────────────────────────────────────────────────────────────────
{
  const s = pptx.addSlide();
  setSlide(s, '03  System Architecture', 'High-level three-tier design and data flow');

  // Three layers
  const layers = [
    { label: 'Frontend Layer', color: C.accent1, items: ['React 18 + Vite', 'React Router v6', 'Tailwind CSS', 'Context API (Auth State)'] },
    { label: 'Service Layer', color: C.accent5, items: ['Firebase Auth', 'Cloud Firestore SDK', 'face-api.js (AI)', 'Anti-Cheat Module'] },
    { label: 'Backend / Cloud', color: C.accent3, items: ['Firebase Project', 'Firestore Database', 'Auth REST API', 'Suspicious Activity Logs'] },
  ];

  layers.forEach((layer, i) => {
    const x = 0.4 + i * 4.3;
    card(s, x, 1.2, 3.9, 4.5, { shadow: true });
    s.addShape(pptx.ShapeType.rect, { x, y: 1.2, w: 3.9, h: 0.45, fill: { color: layer.color + '33' }, line: { size: 0 } });
    s.addText(layer.label, { x, y: 1.2, w: 3.9, h: 0.45, fontSize: 12, bold: true, color: layer.color, align: 'center', valign: 'middle', fontFace: 'Segoe UI' });
    layer.items.forEach((item, j) => {
      s.addShape(pptx.ShapeType.roundRect, { x: x + 0.25, y: 1.82 + j * 0.78, w: 3.4, h: 0.6, rectRadius: 0.1, fill: { color: layer.color + '18' }, line: { color: layer.color + '55', size: 1 } });
      s.addText(item, { x: x + 0.25, y: 1.82 + j * 0.78, w: 3.4, h: 0.6, fontSize: 10, color: C.white, align: 'center', valign: 'middle', fontFace: 'Segoe UI' });
    });
    // Arrow between layers
    if (i < 2) {
      s.addShape(pptx.ShapeType.chevron, { x: x + 3.95, y: 3.1, w: 0.35, h: 0.55, fill: { color: C.border }, line: { size: 0 }, rotate: 0 });
    }
  });

  // Data flow description bottom
  card(s, 0.4, 5.85, 12.2, 1.0, { bg: C.card });
  s.addText('🔄  Data Flow:  User logs in → Firebase Auth validates credentials → Firestore fetches user role → React Router redirects to Admin/Student dashboard → Exam data loaded from Firestore sub-collection → Anti-cheat module activated → Results written to Firestore results collection', {
    x: 0.55, y: 5.95, w: 11.9, h: 0.75,
    fontSize: 9, color: C.muted, fontFace: 'Segoe UI', wrap: true,
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// SLIDE 6 — KEY FEATURES: ADMIN
// ─────────────────────────────────────────────────────────────────────────────
{
  const s = pptx.addSlide();
  setSlide(s, '04  Key Features — Admin Dashboard', 'Comprehensive exam management and student monitoring');

  const features = [
    { icon: '📊', title: 'Dashboard Overview', desc: 'Real-time KPI cards: total exams, registered students, submission count, and overall pass rate', color: C.accent1 },
    { icon: '📋', title: 'Exam Management', desc: 'Create, edit, and delete exams. Set title, description, duration, passing score, and question bank', color: C.accent2 },
    { icon: '👥', title: 'Student Management', desc: 'View all registered students with their name, email, and registration date in a sortable table', color: C.accent5 },
    { icon: '🏆', title: 'Results Analytics', desc: 'Full results table showing score, percentage, pass/fail status, and violation count per student', color: C.accent4 },
    { icon: '🛡', title: 'Suspicious Activity Log', desc: 'Timestamped log of all anti-cheat violations: tab-switch, no-face, multi-face, DevTools, copy attempts', color: C.accent3 },
    { icon: '✏', title: 'Question Builder', desc: 'Add MCQs with up to 4 options, mark correct answer, set question order — stored in Firestore sub-collections', color: C.accent1 },
  ];

  features.forEach((f, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 0.4 + col * 4.3;
    const y = 1.2 + row * 2.8;
    card(s, x, y, 4.0, 2.55, { shadow: true });
    s.addShape(pptx.ShapeType.roundRect, { x: x + 0.18, y: y + 0.18, w: 0.58, h: 0.58, rectRadius: 0.1, fill: { color: f.color + '33' }, line: { color: f.color, size: 1 } });
    s.addText(f.icon, { x: x + 0.18, y: y + 0.18, w: 0.58, h: 0.58, fontSize: 20, align: 'center', valign: 'middle' });
    s.addText(f.title, { x: x + 0.88, y: y + 0.18, w: 3.0, h: 0.38, fontSize: 11, bold: true, color: C.white, fontFace: 'Segoe UI' });
    chip(s, x + 0.88, y + 0.6, 1.5, 0.28, 'Admin Feature', f.color);
    s.addText(f.desc, { x: x + 0.15, y: y + 1.05, w: 3.7, h: 1.35, fontSize: 8.5, color: C.muted, fontFace: 'Segoe UI', wrap: true });
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// SLIDE 7 — KEY FEATURES: STUDENT
// ─────────────────────────────────────────────────────────────────────────────
{
  const s = pptx.addSlide();
  setSlide(s, '04  Key Features — Student Interface', 'Exam-taking experience with real-time proctoring');

  const features = [
    { icon: '🎓', title: 'Student Dashboard', desc: 'See available and completed exams, stats (available, completed, passed, total)', color: C.accent1 },
    { icon: '📋', title: 'Pre-Exam Briefing', desc: 'Exam metadata shown before start: duration, questions count, passing score, proctoring notice', color: C.accent2 },
    { icon: '🔀', title: 'Randomized Questions', desc: 'Fisher-Yates shuffle applied to question order on load—unique experience per attempt', color: C.accent5 },
    { icon: '⏱', title: 'Countdown Timer', desc: 'Visual countdown with auto-submit when time expires — prevents overtime submissions', color: C.accent4 },
    { icon: '🗺', title: 'Question Navigator', desc: 'On-screen navigator with color coded squares: answered (green), skipped (gray), current (blue)', color: C.accent3 },
    { icon: '📈', title: 'Instant Results', desc: 'Score, percentage, pass/fail verdict displayed immediately after submission with violation count', color: C.accent1 },
  ];

  features.forEach((f, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 0.4 + col * 4.3;
    const y = 1.2 + row * 2.8;
    card(s, x, y, 4.0, 2.55, { shadow: true });
    s.addShape(pptx.ShapeType.roundRect, { x: x + 0.18, y: y + 0.18, w: 0.58, h: 0.58, rectRadius: 0.1, fill: { color: f.color + '33' }, line: { color: f.color, size: 1 } });
    s.addText(f.icon, { x: x + 0.18, y: y + 0.18, w: 0.58, h: 0.58, fontSize: 20, align: 'center', valign: 'middle' });
    s.addText(f.title, { x: x + 0.88, y: y + 0.18, w: 3.0, h: 0.38, fontSize: 11, bold: true, color: C.white, fontFace: 'Segoe UI' });
    chip(s, x + 0.88, y + 0.6, 1.75, 0.28, 'Student Feature', f.color);
    s.addText(f.desc, { x: x + 0.15, y: y + 1.05, w: 3.7, h: 1.35, fontSize: 8.5, color: C.muted, fontFace: 'Segoe UI', wrap: true });
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// SLIDE 8 — AI ANTI-CHEAT SYSTEM
// ─────────────────────────────────────────────────────────────────────────────
{
  const s = pptx.addSlide();
  setSlide(s, '05  AI Anti-Cheat System', 'Multi-layered violation detection and real-time alerting');

  // Detection methods
  const detections = [
    { icon: '👁', event: 'Tab Switching', trigger: 'visibilitychange', severity: 'HIGH', color: C.accent4 },
    { icon: '🖥', event: 'Window Blur', trigger: 'window blur event', severity: 'HIGH', color: C.accent4 },
    { icon: '🖱', event: 'Right-Click', trigger: 'contextmenu event', severity: 'MED', color: C.accent2 },
    { icon: '📋', event: 'Copy / Paste / Cut', trigger: 'copy/paste/cut events', severity: 'MED', color: C.accent2 },
    { icon: '🔧', event: 'DevTools Open', trigger: 'F12 / Ctrl+Shift+I', severity: 'HIGH', color: C.accent4 },
    { icon: '📸', event: 'Screenshot', trigger: 'PrintScreen key', severity: 'MED', color: C.accent2 },
    { icon: '😶', event: 'No Face Detected', trigger: 'face-api.js webcam scan', severity: 'HIGH', color: 'EF4444' },
    { icon: '👥', event: 'Multiple Faces', trigger: 'face-api.js multi-detection', severity: 'HIGH', color: 'EF4444' },
  ];

  detections.forEach((d, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 0.35 + col * 3.2;
    const y = 1.15 + row * 1.75;
    card(s, x, y, 3.0, 1.55, { shadow: true });
    s.addText(d.icon, { x: x + 0.12, y: y + 0.15, w: 0.5, h: 0.5, fontSize: 20, align: 'center', valign: 'middle' });
    s.addText(d.event, { x: x + 0.68, y: y + 0.15, w: 2.2, h: 0.32, fontSize: 10.5, bold: true, color: C.white, fontFace: 'Segoe UI' });
    chip(s, x + 0.68, y + 0.5, 0.75, 0.25, d.severity, d.color);
    s.addText(d.trigger, { x: x + 0.15, y: y + 0.95, w: 2.72, h: 0.45, fontSize: 8, color: C.muted, fontFace: 'Segoe UI' });
  });

  // Flow description
  card(s, 0.35, 4.72, 12.3, 1.95, { bg: C.card });
  s.addText('🔄  Anti-Cheat Flow', { x: 0.55, y: 4.82, w: 11.9, h: 0.35, fontSize: 12, bold: true, color: C.white, fontFace: 'Segoe UI' });
  s.addText(
    'On exam start → setupAntiCheat() registers all browser event listeners → Each violation fires onWarning() (4-second overlay toast) + onViolation() → ' +
    'Violation count incremented in component state → logSuspiciousActivity() dynamically imports Firestore and writes record to suspicious_activity collection → ' +
    'Admin sees real-time violation log. On exam end → cleanup function removes all event listeners.',
    { x: 0.55, y: 5.22, w: 11.9, h: 1.3, fontSize: 9, color: C.muted, fontFace: 'Segoe UI', wrap: true }
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SLIDE 9 — DATABASE DESIGN
// ─────────────────────────────────────────────────────────────────────────────
{
  const s = pptx.addSlide();
  setSlide(s, '06  Database Design — Cloud Firestore', 'NoSQL document collections and their fields');

  const collections = [
    {
      name: 'users',
      color: C.accent1,
      icon: '👤',
      fields: ['uid: string', 'name: string', 'email: string', 'role: "admin" | "student"', 'createdAt: timestamp'],
    },
    {
      name: 'exams',
      color: C.accent2,
      icon: '📋',
      fields: ['title: string', 'description: string', 'duration: number (minutes)', 'passingScore: number (%)', 'status: "active" | "draft"', 'questionCount: number', 'createdAt: timestamp'],
      sub: 'questions (sub-collection)'
    },
    {
      name: 'results',
      color: C.accent3,
      icon: '🏆',
      fields: ['examId, examTitle: string', 'userId, userName: string', 'answers: map {qId → optIndex}', 'score, total, percentage', 'passed: boolean', 'violationCount: number', 'submittedAt: timestamp'],
    },
    {
      name: 'suspicious_activity',
      color: 'EF4444',
      icon: '🚨',
      fields: ['examId: string', 'userId: string', 'type: TAB_SWITCH | NO_FACE | …', 'timestamp: ISO string', 'createdAt: timestamp'],
    },
  ];

  collections.forEach((col, i) => {
    const x = 0.35 + i * 3.25;
    card(s, x, 1.15, 3.05, 5.5, { shadow: true });
    s.addShape(pptx.ShapeType.rect, { x, y: 1.15, w: 3.05, h: 0.45, fill: { color: col.color + '33' }, line: { size: 0 } });
    s.addText(`${col.icon}  ${col.name}`, { x, y: 1.15, w: 3.05, h: 0.45, fontSize: 11, bold: true, color: col.color, align: 'center', valign: 'middle', fontFace: 'Segoe UI Semibold' });
    col.fields.forEach((f, j) => {
      s.addShape(pptx.ShapeType.roundRect, { x: x + 0.12, y: 1.72 + j * 0.65, w: 2.82, h: 0.55, rectRadius: 0.08, fill: { color: col.color + '15' }, line: { color: col.color + '44', size: 1 } });
      s.addText(f, { x: x + 0.18, y: 1.72 + j * 0.65, w: 2.72, h: 0.55, fontSize: 8, color: C.muted, fontFace: 'Consolas', valign: 'middle' });
    });
    if (col.sub) {
      chip(s, x + 0.12, 6.2, 2.82, 0.3, '↳ ' + col.sub, col.color);
    }
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// SLIDE 10 — APPLICATION PAGES & ROUTING
// ─────────────────────────────────────────────────────────────────────────────
{
  const s = pptx.addSlide();
  setSlide(s, '07  Application Pages & Routing', 'All pages, their routes, and access control');

  const pages = [
    { route: '/login', page: 'Login.jsx', role: 'Public', desc: 'Email/password auth. Fetches Firestore role → redirects admin to /admin, student to /student' },
    { route: '/register', page: 'Register.jsx', role: 'Public', desc: 'New account creation. Selects role (Admin/Student). Writes user doc to Firestore on signup' },
    { route: '/student', page: 'StudentDashboard.jsx', role: 'Student', desc: 'Shows available & completed exams, 4 KPI stat cards, exam cards with start/result buttons' },
    { route: '/exam/:examId', page: 'ExamPage.jsx', role: 'Student', desc: 'Full exam interface: briefing → shuffled MCQs → timer → webcam monitor → sidebar navigator → submit' },
    { route: '/result/:examId', page: 'ResultPage.jsx', role: 'Student', desc: 'Post-exam results: score, percentage, pass/fail verdict, violation count, answer review' },
    { route: '/admin', page: 'AdminDashboard.jsx', role: 'Admin', desc: '5-tab dashboard: Overview, Exams CRUD, Students list, Results table, Suspicious Activity log' },
    { route: '/admin/create-exam', page: 'CreateExam.jsx', role: 'Admin', desc: 'Multi-step exam builder: settings form + question editor with add/remove/correct-answer marking' },
  ];

  const roleColors = { Public: C.accent4, Student: C.accent1, Admin: C.accent3 };

  pages.forEach((p, i) => {
    const y = 1.18 + i * 0.82;
    card(s, 0.35, y, 12.3, 0.72, {});
    s.addText(p.route, { x: 0.48, y: y + 0.08, w: 2.25, h: 0.55, fontSize: 9, color: C.accent1, fontFace: 'Consolas', valign: 'middle' });
    s.addText(p.page, { x: 2.85, y: y + 0.08, w: 2.2, h: 0.55, fontSize: 9, color: C.white, fontFace: 'Consolas', valign: 'middle' });
    chip(s, 5.15, y + 0.2, 1.1, 0.32, p.role, roleColors[p.role]);
    s.addText(p.desc, { x: 6.5, y: y + 0.08, w: 6.0, h: 0.55, fontSize: 8.5, color: C.muted, fontFace: 'Segoe UI', valign: 'middle', wrap: true });
    s.addShape(pptx.ShapeType.line, { x: 0.35, y: y + 0.72, w: 12.3, h: 0, line: { color: C.border, size: 0.5 } });
  });

  // Column headers
  s.addText('Route', { x: 0.48, y: 1.1, w: 2.25, h: 0.22, fontSize: 8, bold: true, color: C.muted, fontFace: 'Segoe UI' });
  s.addText('File', { x: 2.85, y: 1.1, w: 2.2, h: 0.22, fontSize: 8, bold: true, color: C.muted, fontFace: 'Segoe UI' });
  s.addText('Access', { x: 5.15, y: 1.1, w: 1.1, h: 0.22, fontSize: 8, bold: true, color: C.muted, fontFace: 'Segoe UI' });
  s.addText('Description', { x: 6.5, y: 1.1, w: 6.0, h: 0.22, fontSize: 8, bold: true, color: C.muted, fontFace: 'Segoe UI' });
}

// ─────────────────────────────────────────────────────────────────────────────
// SLIDE 11 — SECURITY & ANTI-CHEAT TECHNIQUES
// ─────────────────────────────────────────────────────────────────────────────
{
  const s = pptx.addSlide();
  setSlide(s, '05  Security & Implementation Details', 'How authentication, routing, and protection work');

  card(s, 0.35, 1.15, 5.95, 5.55, { shadow: true });
  s.addText('🔐  Authentication Flow', { x: 0.5, y: 1.25, w: 5.65, h: 0.38, fontSize: 13, bold: true, color: C.accent1, fontFace: 'Segoe UI' });
  const authFlow = [
    '1. Firebase Auth: signInWithEmailAndPassword()',
    '2. Firestore: getDoc("users", uid) → fetch role',
    '3. AuthContext: onAuthStateChanged → stores user + role in React Context',
    '4. ProtectedRoute: checks userRole before rendering any private page',
    '5. Mismatch → redirects to /login automatically',
  ];
  authFlow.forEach((step, i) => {
    s.addShape(pptx.ShapeType.roundRect, { x: 0.5, y: 1.75 + i * 0.88, w: 5.65, h: 0.75, rectRadius: 0.1, fill: { color: C.accent1 + '18' }, line: { color: C.accent1 + '55', size: 1 } });
    s.addText(step, { x: 0.65, y: 1.78 + i * 0.88, w: 5.38, h: 0.72, fontSize: 9, color: C.muted, fontFace: 'Segoe UI', valign: 'middle', wrap: true });
  });

  card(s, 6.7, 1.15, 5.95, 2.65, { shadow: true });
  s.addText('🛡  ProtectedRoute Component', { x: 6.85, y: 1.25, w: 5.65, h: 0.38, fontSize: 13, bold: true, color: C.accent3, fontFace: 'Segoe UI' });
  s.addText(
    'Wraps all private routes. Reads userRole from AuthContext.\nIf loading → shows spinner.\nIf not authenticated → Navigate to /login.\nIf wrong role → Navigate to /login.\nCorrect role → renders children component.',
    { x: 6.85, y: 1.7, w: 5.65, h: 1.85, fontSize: 9.5, color: C.muted, fontFace: 'Segoe UI', wrap: true }
  );

  card(s, 6.7, 3.95, 5.95, 2.75, { shadow: true });
  s.addText('💾  Offline Persistence', { x: 6.85, y: 4.05, w: 5.65, h: 0.38, fontSize: 13, bold: true, color: C.accent2, fontFace: 'Segoe UI' });
  s.addText(
    'enableIndexedDbPersistence(db) is called on Firestore init.\nThis caches Firestore data in the browser IndexedDB so the app remains functional during brief network outages.\nFailed-precondition (multi-tab) and unimplemented errors are gracefully caught and logged.',
    { x: 6.85, y: 4.5, w: 5.65, h: 2.0, fontSize: 9.5, color: C.muted, fontFace: 'Segoe UI', wrap: true }
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SLIDE 12 — FUTURE SCOPE & CONCLUSION
// ─────────────────────────────────────────────────────────────────────────────
{
  const s = pptx.addSlide();
  setSlide(s, '08  Future Scope & Conclusion', 'Planned enhancements and key takeaways');

  const future = [
    { icon: '🏗', title: 'Secure Full-Screen Mode', desc: 'Lock browser in kiosk/fullscreen mode with Screen Capture API to prevent external screen sharing', color: C.accent1 },
    { icon: '🤖', title: 'Advanced AI Proctoring', desc: 'Eye-gaze tracking, head-pose estimation, and audio monitoring for deeper behavioral analysis', color: C.accent5 },
    { icon: '📱', title: 'Mobile App', desc: 'React Native version for iOS and Android with native camera access', color: C.accent2 },
    { icon: '📊', title: 'AI Question Generation', desc: 'GPT-powered MCQ generation from syllabus PDFs to speed up exam creation', color: C.accent4 },
    { icon: '📝', title: 'Descriptive Answers', desc: 'Support for text-based long answers with AI-assisted auto-grading using NLP', color: C.accent3 },
    { icon: '📧', title: 'Notifications', desc: 'Email/SMS alerts to students for new exams, results, and to admins for violations', color: C.accent1 },
  ];

  future.forEach((f, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 0.35 + col * 4.32;
    const y = 1.15 + row * 2.3;
    card(s, x, y, 4.05, 2.1, { shadow: true });
    s.addShape(pptx.ShapeType.roundRect, { x: x + 0.15, y: y + 0.18, w: 0.52, h: 0.52, rectRadius: 0.1, fill: { color: f.color + '33' }, line: { color: f.color, size: 1 } });
    s.addText(f.icon, { x: x + 0.15, y: y + 0.18, w: 0.52, h: 0.52, fontSize: 18, align: 'center', valign: 'middle' });
    s.addText(f.title, { x: x + 0.78, y: y + 0.18, w: 3.15, h: 0.35, fontSize: 10.5, bold: true, color: C.white, fontFace: 'Segoe UI' });
    s.addText(f.desc, { x: x + 0.15, y: y + 0.75, w: 3.78, h: 1.2, fontSize: 8.5, color: C.muted, fontFace: 'Segoe UI', wrap: true });
  });

  // Conclusion footer
  card(s, 0.35, 5.75, 12.3, 1.5, { bg: C.card });
  s.addText('🎯  Conclusion', { x: 0.55, y: 5.82, w: 11.9, h: 0.32, fontSize: 12, bold: true, color: C.white, fontFace: 'Segoe UI' });
  s.addText(
    'SmartExam is a production-ready online examination platform that successfully combines React, Firebase, and AI-powered proctoring into a cohesive solution. It addresses the core challenges of remote examinations — integrity, scalability, and ease of management — while providing a polished experience for both administrators and students.',
    { x: 0.55, y: 6.15, w: 11.9, h: 1.0, fontSize: 9, color: C.muted, fontFace: 'Segoe UI', wrap: true }
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SLIDE 13 — THANK YOU
// ─────────────────────────────────────────────────────────────────────────────
{
  const s = pptx.addSlide();
  s.background = { color: C.bg };
  s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: '100%', h: 0.07, fill: { type: 'grad', stops: [{ pos: 0, color: C.accent1 }, { pos: 100, color: C.accent2 }] }, line: { size: 0 } });

  // Glow
  s.addShape(pptx.ShapeType.ellipse, { x: 3, y: 1, w: 7, h: 7, fill: { type: 'grad', stops: [{ pos: 0, color: C.accent1 + '18' }, { pos: 100, color: C.bg + '00' }] }, line: { size: 0 } });

  s.addText('Thank You!', { x: 1, y: 1.8, w: 11.3, h: 1.5, fontSize: 64, bold: true, color: C.white, align: 'center', fontFace: 'Segoe UI' });
  s.addText('SmartExam — AI-Powered Examination Platform', { x: 1, y: 3.4, w: 11.3, h: 0.55, fontSize: 16, color: C.accent1, align: 'center', fontFace: 'Segoe UI' });

  const chips = [['⚛ React 18', C.accent1], ['🔥 Firebase', C.accent4], ['🤖 face-api.js', C.accent5], ['🛡 Anti-Cheat', C.accent3], ['⚡ Vite', C.accent2]];
  chips.forEach(([t, c], i) => chip(s, 1.65 + i * 2.0, 4.2, 1.85, 0.42, t, c));

  s.addText('Questions & Discussion', { x: 1, y: 4.9, w: 11.3, h: 0.4, fontSize: 14, color: C.muted, align: 'center', fontFace: 'Segoe UI' });
  s.addShape(pptx.ShapeType.line, { x: 4.5, y: 5.35, w: 4.3, h: 0, line: { color: C.border, size: 1 } });
  s.addText('Built with ❤ using React + Firebase + AI', { x: 1, y: 5.5, w: 11.3, h: 0.35, fontSize: 10, color: C.border, align: 'center', fontFace: 'Segoe UI' });
}

// ─────────────────────────────────────────────────────────────────────────────
// WRITE FILE
// ─────────────────────────────────────────────────────────────────────────────
const outPath = 'SmartExam_Project_Report.pptx';
await pptx.writeFile({ fileName: outPath });
console.log(`✅  Presentation saved: ${outPath}`);
