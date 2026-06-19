// ══════════════════════════════════════════════════
//  AUTH — Login / Signup / Google / Session
// ══════════════════════════════════════════════════

let currentUser    = null;
let currentProfile = null;

/* ─────────────────────────────────────────
   TAB SWITCHER
───────────────────────────────────────── */
function switchTab(tab) {
  ['login','signup'].forEach(t => {
    document.getElementById('form-'  + t).classList.toggle('hidden', t !== tab);
    document.getElementById('tab-'   + t).classList.toggle('active', t === tab);
  });
  document.getElementById('login-error').textContent  = '';
  document.getElementById('signup-error').textContent = '';
}

/* ─────────────────────────────────────────
   HELPERS
───────────────────────────────────────── */
function setBtnLoading(btnId, on) {
  const btn = document.getElementById(btnId);
  btn.disabled = on;
  btn.querySelector('.btn-loader').style.display = on ? 'inline-block' : 'none';
  btn.querySelector('.btn-text').style.opacity   = on ? '0.4' : '1';
}

function setGoogleBtnsLoading(on) {
  document.querySelectorAll('.google-btn').forEach(btn => {
    btn.disabled = on;
    btn.innerHTML = on
      ? `<i class="fas fa-spinner fa-spin"></i>&nbsp; Connecting to Google...`
      : `<svg viewBox="0 0 24 24" width="18" height="18" style="flex-shrink:0">
           <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
           <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
           <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
           <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
         </svg>
         Continue with Google`;
  });
}

/* ─────────────────────────────────────────
   SUPABASE HELPERS
───────────────────────────────────────── */
async function loadProfile() {
  if (!currentUser) return;
  const { data } = await supabaseClient
    .from('profiles').select('*')
    .eq('id', currentUser.id).maybeSingle();
  if (data) currentProfile = data;
}

async function createProfile(username) {
  if (!currentUser) return;
  // Try username, then username1, username2 … if taken
  for (let i = 0; i < 5; i++) {
    const name = i === 0 ? username : username + i;
    const { error } = await supabaseClient.from('profiles').insert({
      id: currentUser.id, username: name,
      total_wins: 0, total_goals: 0,
      total_win_streak: 0, total_missed_goals: 0,
    });
    if (!error) break;
    if (!error.message?.includes('unique')) break;
  }
  await loadProfile();
}

function defaultUsername() {
  return (
    currentUser?.user_metadata?.username ||
    currentUser?.user_metadata?.full_name?.replace(/\s+/g,'_') ||
    currentUser?.email?.split('@')[0] ||
    'Player'
  ).slice(0, 20);
}

/* ─────────────────────────────────────────
   EMAIL / PASSWORD LOGIN
───────────────────────────────────────── */
async function handleLogin() {
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const errEl    = document.getElementById('login-error');
  errEl.textContent = '';

  if (!email || !password) { errEl.textContent = 'Please fill in all fields.'; return; }

  setBtnLoading('login-btn', true);
  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
  setBtnLoading('login-btn', false);

  if (error) { errEl.textContent = error.message; return; }

  currentUser = data.user;
  await loadProfile();
  if (!currentProfile) await createProfile(defaultUsername());
  enterGame();
}

/* ─────────────────────────────────────────
   EMAIL / PASSWORD SIGNUP
───────────────────────────────────────── */
async function handleSignup() {
  const username = document.getElementById('signup-username').value.trim();
  const email    = document.getElementById('signup-email').value.trim();
  const password = document.getElementById('signup-password').value;
  const errEl    = document.getElementById('signup-error');
  errEl.textContent = '';

  if (!username || !email || !password) { errEl.textContent = 'Please fill in all fields.'; return; }
  if (username.length < 2)  { errEl.textContent = 'Username needs at least 2 characters.'; return; }
  if (password.length < 6)  { errEl.textContent = 'Password needs at least 6 characters.'; return; }

  setBtnLoading('signup-btn', true);

  // Check username available
  const { data: taken } = await supabaseClient
    .from('profiles').select('id').eq('username', username).maybeSingle();
  if (taken) {
    setBtnLoading('signup-btn', false);
    errEl.textContent = 'That username is already taken.';
    return;
  }

  const { data, error } = await supabaseClient.auth.signUp({
    email, password,
    options: { data: { username } },
  });

  setBtnLoading('signup-btn', false);

  if (error) { errEl.textContent = error.message; return; }

  // Email confirmation required (user is null when confirmation is on)
  if (!data.user || !data.session) {
    document.getElementById('form-signup').innerHTML = `
      <div style="text-align:center;padding:24px 0">
        <div style="margin-bottom:16px;display:flex;justify-content:center"><svg viewBox="0 0 24 24" width="44" height="44" fill="none"><rect x="2" y="5" width="20" height="14" rx="2" stroke="#00d4ff" stroke-width="1.5"/><path d="M2 7l10 7 10-7" stroke="#00d4ff" stroke-width="1.5" stroke-linecap="round"/></svg></div>
        <div style="font-family:'Orbitron',monospace;font-weight:700;font-size:12px;
             color:#00d4ff;letter-spacing:3px;margin-bottom:14px">CHECK YOUR EMAIL</div>
        <div style="font-family:'Rajdhani',sans-serif;font-size:14px;
             color:rgba(255,255,255,0.5);line-height:1.8">
          Confirmation link sent to<br>
          <strong style="color:#fff">${email}</strong><br><br>
          Click the link then come back to Sign In.
        </div>
      </div>`;
    return;
  }

  // Email confirmation is OFF — user + session returned immediately
  currentUser = data.user;
  await new Promise(r => setTimeout(r, 800)); // wait for DB trigger
  await loadProfile();
  if (!currentProfile) await createProfile(username);
  enterGame();
}

/* ─────────────────────────────────────────
   GOOGLE LOGIN
───────────────────────────────────────── */
async function handleGoogleLogin() {
  setGoogleBtnsLoading(true);

  const { error } = await supabaseClient.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin + window.location.pathname,
    },
  });

  if (error) {
    setGoogleBtnsLoading(false);
    // Show error under whichever form tab is active
    const loginVisible = !document.getElementById('form-login').classList.contains('hidden');
    const errEl = document.getElementById(loginVisible ? 'login-error' : 'signup-error');
    errEl.style.whiteSpace = 'normal';
    errEl.textContent = error.message.includes('provider')
      ? 'Google login not set up yet. Enable it in Supabase → Authentication → Providers → Google.'
      : error.message;
  }
  // If no error: browser redirects to Google — nothing else runs here
}

/* ─────────────────────────────────────────
   SIGN OUT
───────────────────────────────────────── */
async function signOut() {
  await supabaseClient.auth.signOut();
  currentUser = null; currentProfile = null;
  window.gameInitialized = false;
  document.getElementById('game-page').classList.add('hidden');
  const lp = document.getElementById('landing-page');
  lp.classList.remove('hidden');
  lp.style.opacity = '0';
  lp.style.transition = 'opacity 0.3s';
  requestAnimationFrame(() => requestAnimationFrame(() => lp.style.opacity = '1'));
}

/* ─────────────────────────────────────────
   PAGE NAVIGATION
───────────────────────────────────────── */
function goToLanding() {
  const ap = document.getElementById('auth-page');
  const lp = document.getElementById('landing-page');
  ap.style.transition = 'opacity 0.3s'; ap.style.opacity = '0';
  setTimeout(() => {
    ap.classList.add('hidden'); ap.style.opacity = '';
    lp.classList.remove('hidden'); lp.style.opacity = '0';
    lp.style.transition = 'opacity 0.3s';
    requestAnimationFrame(() => requestAnimationFrame(() => lp.style.opacity = '1'));
  }, 300);
}

function enterGame() {
  document.getElementById('landing-page').classList.add('hidden');
  document.getElementById('auth-page').classList.add('hidden');
  document.getElementById('game-page').classList.remove('hidden');

  const name = currentProfile?.username || defaultUsername();
  document.getElementById('user-display-name').textContent = name;
  document.getElementById('player-stat-name').textContent  = name.slice(0,8).toUpperCase();
  document.getElementById('user-avatar').textContent       = name.charAt(0).toUpperCase();
  document.getElementById('user-wins-label').textContent   = `${currentProfile?.total_wins||0} wins`;
  const mn = document.getElementById('mobile-stat-name-p');
  if (mn) mn.textContent = name.slice(0,6).toUpperCase();

  if (typeof startGame === 'function' && !window.gameInitialized) {
    window.gameInitialized = true;
    startGame();
  }
}

/* ─────────────────────────────────────────
   SAVE GAME RESULT
───────────────────────────────────────── */
async function saveGameResult({ playerWon, playerGoals, missedGoals, playerStreak }) {
  if (!currentUser) return false;

  await loadProfile();
  if (!currentProfile) { await createProfile(defaultUsername()); }
  if (!currentProfile) return false;

  const { data, error } = await supabaseClient
    .from('profiles')
    .update({
      total_wins:         currentProfile.total_wins         + (playerWon ? 1 : 0),
      total_goals:        currentProfile.total_goals        + playerGoals,
      total_missed_goals: currentProfile.total_missed_goals + missedGoals,
      total_win_streak:   Math.max(currentProfile.total_win_streak, playerStreak),
    })
    .eq('id', currentUser.id)
    .select();

  if (error || !data?.length) {
    console.error('[Save] Failed:', error?.message || '0 rows — check RLS in supabase_setup.sql');
    return false;
  }

  currentProfile = data[0];
  document.getElementById('user-wins-label').textContent = `${data[0].total_wins} wins`;
  return true;
}

/* ─────────────────────────────────────────
   INIT — runs on every page load
───────────────────────────────────────── */
async function initAuth() {
  // ── Handle Google redirect callback ──
  // After Google login, Supabase puts #access_token=... in the URL
  if (window.location.hash.includes('access_token')) {
    history.replaceState(null, '', window.location.pathname); // clean URL
    // getSession() now returns the Google session
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (session?.user) {
      currentUser = session.user;
      await loadProfile();
      if (!currentProfile) await createProfile(defaultUsername());
      enterGame();
      return;
    }
  }

  // ── Handle Google error callback ──
  if (window.location.hash.includes('error=')) {
    const params  = new URLSearchParams(window.location.hash.slice(1));
    const msg     = (params.get('error_description') || 'Google sign-in failed').replace(/\+/g,' ');
    history.replaceState(null, '', window.location.pathname);
    document.getElementById('landing-page').classList.add('hidden');
    document.getElementById('auth-page').classList.remove('hidden');
    document.getElementById('login-error').textContent = msg;
    return;
  }

  // ── Restore existing session (e.g. user refreshes page) ──
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (session?.user) {
    currentUser = session.user;
    await loadProfile();
    if (!currentProfile) await createProfile(defaultUsername());
    document.getElementById('landing-page').classList.add('hidden');
    enterGame();
    return;
  }

  // ── No session → show landing page (already visible by default) ──
}

/* ─────────────────────────────────────────
   ENTER KEY SUPPORT
───────────────────────────────────────── */
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  if (!document.getElementById('auth-page').classList.contains('hidden')) {
    const loginVisible = !document.getElementById('form-login').classList.contains('hidden');
    loginVisible ? handleLogin() : handleSignup();
  }
});

initAuth();
