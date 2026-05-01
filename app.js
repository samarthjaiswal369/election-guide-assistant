/* ═══════════════ APP INIT — Modals, Events, Boot ═══════════════ */

/* ── Timeline Modal ── */
function openTimeline() {
  if (!state.achievements.timeline) unlockAchievement('timeline', '📅', 'Viewed the timeline!');
  const container = document.getElementById('timeline-content');
  container.innerHTML = '<div class="timeline-track">' + TIMELINE_ITEMS.map(item => `
    <div class="tl-item ${item.urgent ? 'urgent' : ''}">
      <div class="tl-dot"></div>
      <div class="tl-label">${item.label}</div>
      <div class="tl-event">${item.event}</div>
      <div class="tl-date">${item.date}</div>
      <div class="tl-note">${item.note}</div>
      ${item.urgent ? '<div class="tl-countdown">⏰ Don\'t miss this!</div>' : ''}
    </div>
  `).join('') + '</div>';
  document.getElementById('timeline-modal').classList.add('open');
}

/* ── Myth Buster Modal ── */
function openMythBuster() {
  if (!state.achievements.myth) unlockAchievement('myth', '💡', 'Busted a myth!');
  const container = document.getElementById('myth-content');
  container.innerHTML = MYTHS.map(m => `
    <div class="myth-card">
      <div class="myth-false">
        <div class="myth-false-label">❌ Myth</div>
        <div class="myth-text">"${m.myth}"</div>
      </div>
      <div class="myth-true">
        <div class="myth-true-label">✅ Truth</div>
        <div class="myth-text">${m.truth}</div>
      </div>
    </div>
  `).join('');
  document.getElementById('myth-modal').classList.add('open');
}

/* ── Free-text input handling ── */
function handleUserInput(text) {
  text = text.trim();
  if (!text) return;
  addMsg('user', text);
  const lower = text.toLowerCase();

  // Try to match Q&A
  const keywords = {
    id: ['id', 'identification', 'document', 'papers'],
    miss: ['miss', 'late', 'deadline', 'forgot'],
    age: ['age', 'old', 'young', '18', '16'],
    where: ['where', 'polling', 'station', 'location', 'place'],
    mail: ['mail', 'postal', 'absentee', 'post'],
    change: ['change', 'undo', 'switch']
  };

  for (const [key, words] of Object.entries(keywords)) {
    if (words.some(w => lower.includes(w))) { answerQA(key); return; }
  }

  // Try to match intents
  if (lower.includes('register') || lower.includes('registration')) { answerQA('id'); return; }
  if (lower.includes('vote') && lower.includes('want')) { startActionMode(); return; }
  if (lower.includes('learn') || lower.includes('understand') || lower.includes('explain')) { startLearning(); return; }
  if (lower.includes('timeline') || lower.includes('date') || lower.includes('deadline') || lower.includes('when')) { openTimeline(); return; }
  if (lower.includes('myth') || lower.includes('true') || lower.includes('false') || lower.includes('fact')) { openMythBuster(); return; }
  if (lower.includes('local') || lower.includes('near') || lower.includes('polling')) { showLocalInfo(); return; }
  if (lower.includes('checklist') || lower.includes('ready') || lower.includes('prepare')) { startActionMode(); return; }
  if (lower.includes('menu') || lower.includes('home') || lower.includes('start')) { showMainMenu(); return; }
  if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
    botSay('<p>Hello! 👋 Great to see you. How can I help you today?</p>', 400).then(showMainMenu);
    return;
  }

  // Fallback
  botSay(`<p>I'm not sure I understood that. Let me show you what I can help with!</p>`, 400).then(showMainMenu);
}

/* ── Wire up events ── */
function initEvents() {
  // Send button & enter key
  document.getElementById('send-btn').addEventListener('click', () => {
    const input = document.getElementById('chat-input');
    handleUserInput(input.value);
    input.value = '';
  });
  document.getElementById('chat-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const input = document.getElementById('chat-input');
      handleUserInput(input.value);
      input.value = '';
    }
  });

  // Nav buttons
  document.getElementById('timeline-btn').addEventListener('click', openTimeline);
  document.getElementById('myth-buster-btn').addEventListener('click', openMythBuster);
  document.getElementById('reset-btn').addEventListener('click', () => {
    localStorage.removeItem('election_guide_state');
    location.reload();
  });

  // Modal close buttons
  document.getElementById('close-timeline').addEventListener('click', () => {
    document.getElementById('timeline-modal').classList.remove('open');
  });
  document.getElementById('close-myth').addEventListener('click', () => {
    document.getElementById('myth-modal').classList.remove('open');
  });

  // Close modals on overlay click
  ['timeline-modal', 'myth-modal'].forEach(id => {
    document.getElementById(id).addEventListener('click', e => {
      if (e.target.classList.contains('modal-overlay')) e.target.classList.remove('open');
    });
  });

  // Checklist checkbox events
  document.querySelectorAll('.check-item input[type="checkbox"]').forEach((cb, i) => {
    cb.addEventListener('change', () => {
      state.checklist[i] = cb.checked;
      updateChecklist();
      if (cb.checked) { addXP(5); setConfidence(state.confidence + 5); }
      saveState();
    });
  });

  // Stage items click
  document.querySelectorAll('.stage-item').forEach((el, i) => {
    el.addEventListener('click', () => {
      if (el.classList.contains('locked')) return;
      setMode('learn');
      showStage(i);
    });
  });
}

/* ── Boot sequence ── */
function boot() {
  // Show splash, then app
  setTimeout(() => {
    document.getElementById('splash-screen').style.display = 'none';
    document.getElementById('app').classList.remove('hidden');

    loadState();

    // Restore visual state
    document.getElementById('xp-count').textContent = state.xp + ' XP';
    setConfidence(state.confidence);
    updateProgress();
    if (state.region) {
      const meta = state.simulatedCity ? `${state.region} • ${state.simulatedCity}` : state.region;
      document.getElementById('user-meta').textContent = meta;
    }
    if (state.firstTime !== null) {
      document.getElementById('user-display-name').textContent = state.firstTime ? 'First-Time Voter' : 'Returning Voter';
    }
    // Restore achievements
    const achMap = { started:'ach-started', registered:'ach-registered', voter:'ach-voter', timeline:'ach-timeline', myth:'ach-myth', complete:'ach-complete' };
    for (const [key, id] of Object.entries(achMap)) {
      if (state.achievements[key]) {
        const el = document.getElementById(id);
        if (el) { el.classList.remove('locked'); el.classList.add('unlocked'); }
      }
    }
    // Restore checklist
    if (state.checklist.some(Boolean)) {
      document.getElementById('checklist-panel').style.display = 'block';
      updateChecklist();
    }

    randomTip();
    initEvents();

    if (state.onboarded) {
      showMainMenu();
    } else {
      startOnboarding();
    }
  }, 3200);
}

document.addEventListener('DOMContentLoaded', boot);
