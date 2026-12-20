const SB = supabase.createClient(
  'https://vhgdiwrnvjfxplhcdulw.supabase.co',
  'sb_publishable_0GpN4dmQn-b8CHxg_DovTg_rzzUoEaw'
);
const $ = i => document.getElementById(i);
const esc = s => s ? String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c])) : '';
const safeUrl = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : '#' } catch { return '#' } };
const norm = s => String(s || '').trim().toLowerCase();
const SUN = '\u2600\uFE0F', MOON = '\u{1F319}', FIRE = '\u{1F525}';

const THEME_KEY = 'begin_theme';
const INTRO_KEY = 'begin_seen_intro';
const COOKIE_KEY = 'begin_cookie_consent';

let currentTheme = (() => {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
})();
document.documentElement.dataset.theme = currentTheme;

function applyTheme(t) {
  currentTheme = t === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = currentTheme;
  try { localStorage.setItem(THEME_KEY, currentTheme); } catch {}
  if ($('themeBtn')) $('themeBtn').textContent = currentTheme === 'dark' ? SUN : MOON;
}

function toggleTheme() {
  applyTheme(currentTheme === 'light' ? 'dark' : 'light');
}

function playIntroPopup() {
  try {
    if (sessionStorage.getItem(INTRO_KEY) === '1') return;
    sessionStorage.setItem(INTRO_KEY, '1');
  } catch {}

  if (document.getElementById('beginIntroOverlay')) return;

  const st = document.createElement('style');
  st.textContent = '@keyframes bPop{0%{opacity:0;transform:scale(.4)}60%{opacity:1;transform:scale(1.12)}100%{opacity:1;transform:scale(1)}}@keyframes bSub{0%,45%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}';

  const d = document.createElement('div');
  d.id = 'beginIntroOverlay';
  d.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(135deg,#3b0764,#581c87,#6b21a8);transition:opacity .5s ease;font-family:system-ui,sans-serif';
  d.innerHTML = '<div style="font-size:64px;font-weight:900;color:#fff;animation:bPop .8s cubic-bezier(.34,1.56,.64,1) both">Begin</div><div style="margin-top:10px;font-size:12px;letter-spacing:.25em;text-transform:uppercase;color:#d8b4fe;animation:bSub 1.2s ease both">Your First Step</div>';

  document.documentElement.append(st, d);
  setTimeout(() => {
    d.style.opacity = '0';
    setTimeout(() => d.remove(), 500);
  }, 1800);
}

// Show the intro immediately, before the page content appears
playIntroPopup();

function renderCookieBanner() {
  if (!document.body || $('beginCookieBanner')) return;
  let saved = '';
  try { saved = localStorage.getItem(COOKIE_KEY) || ''; } catch {}
  if (saved === 'accepted' || saved === 'declined') return;

  const b = document.createElement('div');
  b.id = 'beginCookieBanner';
  b.className = 'fixed bottom-4 inset-x-4 sm:inset-x-auto sm:right-6 sm:left-6 sm:max-w-xl sm:mx-auto z-50 rounded-2xl border border-purple-200 dark:border-purple-800/60 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-4 sm:p-5 shadow-xl';
  b.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <p class="font-bold text-slate-900 dark:text-white mb-0.5">We value your privacy</p>
        <p>
          We use essential cookies and local storage to keep Begin running smoothly. Read our
          <a href="privacy.html" class="text-purple-600 dark:text-purple-400 font-semibold hover:underline">Privacy Policy</a>.
        </p>
      </div>
      <div class="flex items-center gap-2.5 shrink-0">
        <button id="declineCookiesBtn" type="button" class="px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
          Decline
        </button>
        <button id="acceptCookiesBtn" type="button" class="px-4 py-2 rounded-xl text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white shadow-sm transition">
          Accept
        </button>
      </div>
    </div>`;

  document.body.appendChild(b);

  const setConsent = val => {
    try { localStorage.setItem(COOKIE_KEY, val); } catch {}
    b.remove();
  };

  $('acceptCookiesBtn')?.addEventListener('click', () => setConsent('accepted'));
  $('declineCookiesBtn')?.addEventListener('click', () => setConsent('declined'));
}

// ---- Footer (appears on every page) ----
// Put your real profile links between the quotes. Empty = icon hidden.
const SOCIAL = { facebook: '', instagram: 'https://www.instagram.com/begin._edu', tiktok: 'https://www.tiktok.com/@beginsuccesss' };
const SOCIAL_ICONS = {
  facebook: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  tiktok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c0 2.2 1.8 4 4 4"/></svg>'
};

function renderFooter(staff, user) {
  if (!document.body || $('beginFooter')) return;
  const socials = Object.entries(SOCIAL).filter(([, u]) => u).map(([k, u]) =>
    `<a href="${esc(safeUrl(u))}" target="_blank" rel="noopener noreferrer" aria-label="${k}" class="w-12 h-12 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:border-purple-500 transition"><span class="block w-5 h-5">${SOCIAL_ICONS[k]}</span></a>`
  ).join('');
  const link = (h, l) => `<a href="${h}" class="block py-1.5 text-xs tracking-[.2em] uppercase hover:text-purple-600 dark:hover:text-purple-400">${l}</a>`;

  const f = document.createElement('footer');
  f.id = 'beginFooter';
  f.className = 'mt-16 border-t border-purple-200 dark:border-purple-900/30 bg-white dark:bg-slate-950 text-center px-6 py-12';
  f.innerHTML = `
    <div class="max-w-md mx-auto">
      <h3 class="text-sm tracking-[.3em] uppercase">Join Begin</h3>
      <form id="joinForm" class="mt-6">
        <input id="joinEmail" type="email" required maxlength="254" autocomplete="email" placeholder="Email" class="w-full bg-transparent border-0 border-b border-slate-400 dark:border-slate-600 px-1 py-3 text-sm focus:outline-none focus:border-purple-500">
        <button type="submit" class="mt-4 text-xs tracking-[.25em] uppercase font-semibold text-purple-600 dark:text-purple-400">Subscribe</button>
      </form>
      <p id="joinMsg" class="mt-3 text-xs"></p>
      ${socials ? `<div class="mt-8 flex justify-center gap-4">${socials}</div>` : ''}
      <h3 class="mt-12 text-sm tracking-[.3em] uppercase">Explore</h3>
      <div class="mt-4">${link('opportunities.html', 'Opportunities')}${link('advisor.html', 'AI Advisor')}${link('plan.html', 'Planner')}${link('quiz.html', 'Field Quiz')}</div>
      <h3 class="mt-10 text-sm tracking-[.3em] uppercase">Begin</h3>
      <div class="mt-4">${link('index.html', 'Home')}${link('submit.html', 'Share an opportunity')}${link('privacy.html', 'Privacy Policy')}${user ? link('dashboard.html', 'Dashboard') : ''}${staff ? link('admin.html', 'Admin') : ''}</div>
      <p class="mt-10 text-[11px] text-slate-500 dark:text-slate-400">&copy; ${new Date().getFullYear()} Begin &middot; Your first step</p>
    </div>`;
  document.body.appendChild(f);

  $('joinForm').addEventListener('submit', async e => {
    e.preventDefault();
    const msg = $('joinMsg');
    const email = $('joinEmail').value.trim();
    const { error } = await SB.from('subscribers').insert([{ email }]);
    if (error && error.code !== '23505') {
      msg.className = 'mt-3 text-xs text-red-500';
      msg.textContent = 'Could not subscribe right now. Please try again.';
      return;
    }
    msg.className = 'mt-3 text-xs text-emerald-600 dark:text-emerald-400';
    msg.textContent = 'Thanks for joining Begin!';
    $('joinForm').reset();
  });
}

let authMode = 'signin', fails = 0, lockUntil = 0;

function authModal(show, mode = 'signin') {
  const m = $('authModal');
  if (!m) return;
  if (show) {
    setAuthMode(mode);
    m.classList.remove('hidden');
    m.style.display = 'flex';
  } else {
    m.classList.add('hidden');
    m.style.display = 'none';
  }
}

function setAuthMode(mode) {
  authMode = mode;
  const isUp = mode === 'signup';
  const isForgot = mode === 'forgot';
  const passWrap = $('authPassWrap');
  const passInput = $('authPass');
  const forgotBtn = $('forgotBtn');
  const msg = $('authMsg');
  if (msg) msg.textContent = '';

  if ($('signupFields')) $('signupFields').style.display = isUp ? 'block' : 'none';
  ['authName', 'authSchool', 'authCountry'].forEach(id => {
    if ($(id)) $(id).required = isUp;
  });

  if (passWrap) passWrap.style.display = isForgot ? 'none' : 'block';
  if (passInput) {
    passInput.required = !isForgot;
    passInput.autocomplete = isUp ? 'new-password' : 'current-password';
  }
  if (forgotBtn) forgotBtn.style.display = mode === 'signin' ? 'inline-block' : 'none';

  if (isForgot) {
    $('authTitle').textContent = 'Reset password';
    $('authBtn').textContent = 'Send reset link';
    $('authSwitch').textContent = 'Back to Sign in';
  } else if (isUp) {
    $('authTitle').textContent = 'Create account';
    $('authBtn').textContent = 'Create account';
    $('authSwitch').textContent = 'Have an account? Sign in';
  } else {
    $('authTitle').textContent = 'Sign in';
    $('authBtn').textContent = 'Sign in';
    $('authSwitch').textContent = 'No account? Sign up';
  }
}

function switchAuth() {
  setAuthMode(authMode === 'signin' ? 'signup' : 'signin');
}

async function signOut() {
  try { await SB.auth.signOut(); } catch (_) {}
  location.reload();
}

async function initShared() {
  applyTheme(currentTheme);
  playIntroPopup();

  let user = null;
  let role = 'student';
  let streak = null;

  try {
    const { data: { session } } = await SB.auth.getSession();
    user = session?.user || null;

    if (user) {
      const { data } = await SB.from('user_roles').select('role').eq('user_id', user.id);
      const r = (data || []).map(x => x.role);
      role = r.includes('admin') ? 'admin' : r.includes('editor') ? 'editor' : 'student';

      const s = await SB.rpc('touch_streak');
      if (!s.error && s.data) streak = s.data;
    }
  } catch (err) {
    console.warn('Shared init warning:', err);
  }

  const staff = role !== 'student';
  const links = [
    ['index.html', 'Home'],
    ['opportunities.html', 'Opportunities'],
    ['advisor.html', 'Advisor'],
    ['plan.html', 'Planner'],
    ['quiz.html', 'Quiz'],
    ['submit.html', 'Share']
  ];
  if (user) links.push(['dashboard.html', 'Dashboard']);
  if (staff) links.push(['admin.html', 'Admin']);

  const here = location.pathname.split('/').pop() || 'index.html';
  const fire = streak
    ? `<span title="Day streak (best: ${esc(streak.best)})" class="px-3 py-1.5 rounded-lg border border-orange-300 text-sm font-semibold">${FIRE} ${esc(streak.streak)}</span>`
    : '';

  if ($('nav')) {
    $('nav').innerHTML = `
      <header class="sticky top-0 z-40 border-b border-purple-200 dark:border-purple-900/30 bg-white/90 dark:bg-slate-950/90 backdrop-blur">
        <div class="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <a href="index.html" class="text-2xl font-black text-purple-600 dark:text-purple-400">Begin</a>
          <div class="flex items-center gap-2">
            ${fire}
            <button id="themeBtn" type="button" onclick="toggleTheme()" class="px-3 py-1.5 rounded-lg border border-purple-200 dark:border-purple-900/50">${currentTheme === 'dark' ? SUN : MOON}</button>
            ${user
              ? `<button type="button" onclick="signOut()" class="px-3 py-1.5 rounded-lg text-sm border border-purple-300 dark:border-purple-800">Sign out</button>`
              : `<button type="button" onclick="authModal(true, 'signin')" class="px-4 py-1.5 rounded-lg text-sm font-semibold bg-purple-600 text-white">Sign in</button>`
            }
          </div>
        </div>
        <nav class="max-w-6xl mx-auto px-4 pb-2 flex gap-2 overflow-x-auto text-sm">
          ${links.map(([h, l]) => `<a href="${h}" class="whitespace-nowrap px-3 py-1 rounded-full ${h === here ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-purple-200'}">${l}</a>`).join('')}
        </nav>
      </header>
      <div id="authModal" class="hidden fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" style="display:none">
        <div class="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 relative border border-purple-200 dark:border-purple-900/50">
          <button type="button" onclick="authModal(false)" class="absolute top-3 right-4 text-2xl">&times;</button>
          <h3 id="authTitle" class="text-xl font-bold mb-4">Sign in</h3>
          <form id="authForm" class="space-y-3">
            <div id="signupFields" class="space-y-3" style="display:none">
              <input id="authName" type="text" maxlength="80" autocomplete="name" placeholder="Full name" class="w-full bg-slate-50 dark:bg-slate-950 border border-purple-200 dark:border-purple-900/50 rounded-xl px-4 py-3 text-sm">
              <input id="authSchool" type="text" maxlength="120" placeholder="School name" class="w-full bg-slate-50 dark:bg-slate-950 border border-purple-200 dark:border-purple-900/50 rounded-xl px-4 py-3 text-sm">
              <input id="authCountry" type="text" maxlength="80" autocomplete="country-name" placeholder="Country" class="w-full bg-slate-50 dark:bg-slate-950 border border-purple-200 dark:border-purple-900/50 rounded-xl px-4 py-3 text-sm">
            </div>
            <input id="authEmail" type="email" required maxlength="254" autocomplete="email" placeholder="Email" class="w-full bg-slate-50 dark:bg-slate-950 border border-purple-200 dark:border-purple-900/50 rounded-xl px-4 py-3 text-sm">
            <div id="authPassWrap">
              <input id="authPass" type="password" minlength="8" maxlength="72" required autocomplete="current-password" placeholder="Password (8+ characters)" class="w-full bg-slate-50 dark:bg-slate-950 border border-purple-200 dark:border-purple-900/50 rounded-xl px-4 py-3 text-sm">
              <div class="text-right mt-1.5">
                <button type="button" id="forgotBtn" onclick="setAuthMode('forgot')" class="text-xs text-purple-600 dark:text-purple-400 hover:underline">Forgot password?</button>
              </div>
            </div>
            <button id="authBtn" type="submit" class="w-full bg-purple-600 hover:bg-purple-500 text-white font-semibold py-3 rounded-xl transition">Sign in</button>
          </form>
          <p id="authMsg" class="text-sm text-red-500 mt-3"></p>
          <button id="authSwitch" type="button" onclick="switchAuth()" class="text-sm text-purple-600 dark:text-purple-400 mt-3 hover:underline">No account? Sign up</button>
        </div>
      </div>`;
  }

  $('authForm')?.addEventListener('submit', async e => {
    e.preventDefault();
    const m = $('authMsg');
    m.className = 'text-sm text-red-500 mt-3';
    m.textContent = '';

    if (Date.now() < lockUntil) {
      m.textContent = 'Too many attempts. Please wait a minute and try again.';
      return;
    }

    const email = $('authEmail').value.trim();
    const password = $('authPass')?.value || '';

    if (authMode === 'forgot') {
      const redirectTo = new URL('reset.html', location.href).href;
      const { error } = await SB.auth.resetPasswordForEmail(email, { redirectTo });
      if (error) {
        m.textContent = error.message;
        return;
      }
      m.className = 'text-sm text-emerald-600 dark:text-emerald-400 mt-3';
      m.textContent = 'Password reset link sent! Check your email inbox.';
      return;
    }

    const isSignUp = authMode === 'signup';
    const meta = isSignUp ? {
      full_name: $('authName').value.trim(),
      school_name: $('authSchool').value.trim(),
      country: $('authCountry').value.trim()
    } : null;

    const r = isSignUp
      ? await SB.auth.signUp({ email, password, options: { data: meta } })
      : await SB.auth.signInWithPassword({ email, password });

    if (r.error) {
      if (++fails >= 5) { lockUntil = Date.now() + 60000; fails = 0; }
      m.textContent = r.error.message;
      return;
    }

    if (isSignUp && !r.data.session) {
      m.className = 'text-sm text-green-600 mt-3';
      m.textContent = 'Account created. Check your email to confirm it, then sign in.';
      return;
    }

    location.reload();
  });

  renderFooter(staff, user);
  renderCookieBanner();

  return { user, role };
}