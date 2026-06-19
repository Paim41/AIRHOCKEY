// ══════════════════════════════════════════════════
//  RANKING SYSTEM
//  Leaderboard tabs: wins, goals, streak, missed
// ══════════════════════════════════════════════════

let currentRankTab = 'wins';

async function showRanking() {
  document.getElementById('ranking-modal').classList.remove('hidden');
  await loadRankingTab(currentRankTab);
  await loadMyStats();
}

function hideRanking() {
  document.getElementById('ranking-modal').classList.add('hidden');
}

async function switchRankTab(tab) {
  currentRankTab = tab;
  document.querySelectorAll('.modal-tab').forEach((t, i) => {
    const tabs = ['wins','goals','streak','missed'];
    t.classList.toggle('active', tabs[i] === tab);
  });
  await loadRankingTab(tab);
}

async function loadRankingTab(tab) {
  const list = document.getElementById('ranking-list');
  list.innerHTML = '<div class="rank-loading"><i class="fas fa-spinner fa-spin"></i> Loading...</div>';

  const colMap = {
    wins:   { col: 'total_wins',         label: 'WINS',         suffix: '' },
    goals:  { col: 'total_goals',        label: 'GOALS',        suffix: '' },
    streak: { col: 'total_win_streak',   label: 'BEST STREAK',  suffix: '' },
    missed: { col: 'total_missed_goals', label: 'MISSED',       suffix: '' },
  };
  const { col } = colMap[tab];

  const { data, error } = await supabaseClient
    .from('profiles')
    .select(`id, username, ${col}`)
    .order(col, { ascending: tab === 'missed' ? true : false })
    .limit(20);

  if (error || !data) {
    list.innerHTML = '<div class="rank-empty">Could not load rankings.</div>';
    return;
  }

  if (data.length === 0) {
    list.innerHTML = '<div class="rank-empty">No records yet — be the first to play!</div>';
    return;
  }

  list.innerHTML = data.map((row, i) => {
    const pos = i + 1;
    const isMe = currentUser && row.id === currentUser.id;
    const posClass = pos === 1 ? 'gold' : pos === 2 ? 'silver' : pos === 3 ? 'bronze' : 'other';
    const medal = pos === 1
      ? `<svg viewBox="0 0 24 24" width="20" height="20" fill="none"><circle cx="12" cy="14" r="7" fill="#ffc940" opacity=".15" stroke="#ffc940" stroke-width="1.5"/><path d="M12 10l1.5 3.5H17l-2.8 2 1.1 3.5L12 17l-3.3 2 1.1-3.5L7 11.5h3.5z" fill="#ffc940"/><path d="M9 2l1 3h-4l3 2-1 3 3-2 3 2-1-3 3-2h-4z" fill="#ffc940" opacity=".7"/></svg>`
      : pos === 2
      ? `<svg viewBox="0 0 24 24" width="20" height="20" fill="none"><circle cx="12" cy="14" r="7" fill="#c0c0c0" opacity=".15" stroke="#c0c0c0" stroke-width="1.5"/><path d="M12 10l1.5 3.5H17l-2.8 2 1.1 3.5L12 17l-3.3 2 1.1-3.5L7 11.5h3.5z" fill="#c0c0c0"/><path d="M9 2l1 3h-4l3 2-1 3 3-2 3 2-1-3 3-2h-4z" fill="#c0c0c0" opacity=".7"/></svg>`
      : pos === 3
      ? `<svg viewBox="0 0 24 24" width="20" height="20" fill="none"><circle cx="12" cy="14" r="7" fill="#cd7f32" opacity=".15" stroke="#cd7f32" stroke-width="1.5"/><path d="M12 10l1.5 3.5H17l-2.8 2 1.1 3.5L12 17l-3.3 2 1.1-3.5L7 11.5h3.5z" fill="#cd7f32"/><path d="M9 2l1 3h-4l3 2-1 3 3-2 3 2-1-3 3-2h-4z" fill="#cd7f32" opacity=".7"/></svg>`
      : `<span style="font-family:'Orbitron',monospace;font-size:13px;color:rgba(255,255,255,0.3)">${pos}</span>`;
    const val = row[col] ?? 0;
    const name = row.username || 'Anonymous';

    return `
      <div class="rank-row ${isMe ? 'me' : ''}">
        <div class="rank-pos ${posClass}">${medal}</div>
        <div class="rank-avatar">${name.charAt(0).toUpperCase()}</div>
        <div class="rank-name">${escapeHtml(name)}${isMe ? ' <span style="color:var(--blue);font-size:10px">YOU</span>' : ''}</div>
        <div class="rank-val">${val.toLocaleString()}</div>
      </div>
    `;
  }).join('');
}

async function loadMyStats() {
  if (!currentUser) return;

  const { data, error } = await supabaseClient
    .from('profiles')
    .select('total_wins, total_goals, total_win_streak, total_missed_goals')
    .eq('id', currentUser.id)
    .single();

  if (!error && data) {
    document.getElementById('ms-wins').textContent   = data.total_wins ?? 0;
    document.getElementById('ms-goals').textContent  = data.total_goals ?? 0;
    document.getElementById('ms-streak').textContent = data.total_win_streak ?? 0;
    document.getElementById('ms-missed').textContent = data.total_missed_goals ?? 0;
  }
}

// Close modal on overlay click
document.getElementById('ranking-modal').addEventListener('click', function(e) {
  if (e.target === this) hideRanking();
});

// Escape key closes modal
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') hideRanking();
});

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
