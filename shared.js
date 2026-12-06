const SB = supabase.createClient(
  'https://vhgdiwrnvjfxplhcdulw.supabase.co',
  'sb_publishable_0GpN4dmQn-b8CHxg_DovTg_rzzUoEaw'
);
const $ = i => document.getElementById(i);
const esc = s => s ? String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c])) : '';
const safeUrl = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : '#' } catch { return '#' } };
const norm = s => String(s || '').trim().toLowerCase();
const SUN = '\u2600\uFE0F', MOON = '\u{1F319}', FIRE = '\u{1F525}';

document.documentElement.dataset.theme = localStorage.getItem('theme') || 'dark';

function toggleTheme() {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t;
  localStorage.setItem('theme', t);
  if ($('themeBtn')) $('themeBtn').textContent = t === 'dark' ? SUN : MOON;
}

let isSignUp = false, fails = 0, lockUntil = 0;

function authModal(show) {
  const m = $('authModal');
  if (!m) return;
  m.classList.toggle('hidden', !show);
  m.style.display = show ? 'flex' : 'none';
}

function switchAuth() {
  isSignUp = !isSignUp;
  $('authTitle').textContent = isSignUp ? 'Create account' : 'Sign in';
  $('authBtn').textContent = isSignUp ? 'Create account' : 'Sign in';
  $('authSwitch').textContent = isSignUp ? 'Have an account? Sign in' : 'No account? Sign up';
  $('signupFields').style.display = isSignUp ? 'block' : 'none';
  ['authName', 'authSchool', 'authCountry'].forEach(id => { $(id).required = isSignUp; });
  $('authPass').autocomplete = isSignUp ? 'new-password' : 'current-password';
}

async function signOut() {
  try { await SB.auth.signOut(); } catch (_) {}
  location.reload();
}

async function initShared() {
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
    ['quiz.html', 'Quiz'],
    ['submit.html', 'Share']
  ];
  if (staff) links.push(['admin.html', 'Dashboard']);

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
            <button id="themeBtn" onclick="toggleTheme()" class="px-3 py-1.5 rounded-lg border border-purple-200 dark:border-purple-900/50">${document.documentElement.dataset.theme === 'dark' ? SUN : MOON}</button>
            ${user
              ? `<button onclick="signOut()" class="px-3 py-1.5 rounded-lg text-sm border border-purple-300 dark:border-purple-800">Sign out</button>`
              : `<button onclick="authModal(true)" class="px-4 py-1.5 rounded-lg text-sm font-semibold bg-purple-600 text-white">Sign in</button>`
            }
          </div>
        </div>
        <nav class="max-w-6xl mx-auto px-4 pb-2 flex gap-2 overflow-x-auto text-sm">
          ${links.map(([h, l]) => `<a href="${h}" class="whitespace-nowrap px-3 py-1 rounded-full ${h === here ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-purple-200'}">${l}</a>`).join('')}
        </nav>
      </header>
      <div id="authModal" class="hidden fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" style="display:none">
        <div class="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 relative">
          <button onclick="authModal(false)" class="absolute top-3 right-4 text-2xl">&times;</button>
          <h3 id="authTitle" class="text-xl font-bold mb-4">Sign in</h3>
          <form id="authForm" class="space-y-3">
            <div id="signupFields" class="space-y-3" style="display:none">
              <input id="authName" type="text" maxlength="80" autocomplete="name" placeholder="Full name" class="w-full bg-slate-50 dark:bg-slate-950 border border-purple-200 dark:border-purple-900/50 rounded-xl px-4 py-3 text-sm">
              <input id="authSchool" type="text" maxlength="120" placeholder="School name" class="w-full bg-slate-50 dark:bg-slate-950 border border-purple-200 dark:border-purple-900/50 rounded-xl px-4 py-3 text-sm">
              <input id="authCountry" type="text" maxlength="80" autocomplete="country-name" placeholder="Country" class="w-full bg-slate-50 dark:bg-slate-950 border border-purple-200 dark:border-purple-900/50 rounded-xl px-4 py-3 text-sm">
            </div>
            <input id="authEmail" type="email" required maxlength="254" autocomplete="email" placeholder="Email" class="w-full bg-slate-50 dark:bg-slate-950 border border-purple-200 dark:border-purple-900/50 rounded-xl px-4 py-3 text-sm">
            <input id="authPass" type="password" minlength="8" maxlength="72" required autocomplete="current-password" placeholder="Password (8+ characters)" class="w-full bg-slate-50 dark:bg-slate-950 border border-purple-200 dark:border-purple-900/50 rounded-xl px-4 py-3 text-sm">
            <button id="authBtn" class="w-full bg-purple-600 text-white font-semibold py-3 rounded-xl">Sign in</button>
          </form>
          <p id="authMsg" class="text-sm text-red-500 mt-3"></p>
          <button id="authSwitch" onclick="switchAuth()" class="text-sm text-purple-600 dark:text-purple-400 mt-3">No account? Sign up</button>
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
    const password = $('authPass').value;
    const meta = isSignUp ? { full_name: $('authName').value.trim(), school_name: $('authSchool').value.trim(), country: $('authCountry').value.trim() } : null;
    const r = isSignUp ? await SB.auth.signUp({ email, password, options: { data: meta } }) : await SB.auth.signInWithPassword({ email, password });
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

  return { user, role };
}

(function () {
  if (sessionStorage.getItem('introShown')) return;
  sessionStorage.setItem('introShown', '1');
  const st = document.createElement('style');
  st.textContent = '@keyframes bPop{0%{opacity:0;transform:scale(.4)}60%{opacity:1;transform:scale(1.12)}100%{opacity:1;transform:scale(1)}}@keyframes bSub{0%,45%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}';
  const d = document.createElement('div');
  d.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(135deg,#3b0764,#581c87,#6b21a8);transition:opacity .5s ease;font-family:system-ui,sans-serif';
  d.innerHTML = '<div style="font-size:64px;font-weight:900;color:#fff;animation:bPop .8s cubic-bezier(.34,1.56,.64,1) both">Begin</div><div style="margin-top:10px;font-size:12px;letter-spacing:.25em;text-transform:uppercase;color:#d8b4fe;animation:bSub 1.2s ease both">Your First Step</div>';
  document.documentElement.append(st, d);
  setTimeout(() => { d.style.opacity = '0'; setTimeout(() => d.remove(), 500); }, 1800);
})();
