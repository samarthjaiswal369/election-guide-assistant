/* ═══════════════ ENGINE — State & Core Logic ═══════════════ */

const state = {
  region: null,
  simulatedCity: null,
  simulatedDaysLeft: 0,
  firstTime: null,
  isRegistered: null,
  onboarded: false,
  mode: 'onboarding',
  currentStage: 0,
  stagesCompleted: [false, false, false, false, false],
  checklist: [false, false, false, false, false, false],
  smartPathActive: false,
  xp: 0,
  achievements: { started: false, registered: false, voter: false, timeline: false, myth: false, complete: false },
  confidence: 10
};

/* ── Helpers ── */
function saveState() { localStorage.setItem('election_guide_state', JSON.stringify(state)); }
function loadState() {
  const s = localStorage.getItem('election_guide_state');
  if (s) Object.assign(state, JSON.parse(s));
}

function addXP(n) {
  state.xp += n;
  document.getElementById('xp-count').textContent = state.xp + ' XP';
  saveState();
}

function setConfidence(val) {
  state.confidence = Math.min(100, Math.max(0, val));
  document.getElementById('conf-fill').style.width = state.confidence + '%';
  const labels = [
    [0, 'Just getting started!'], [20, 'Building knowledge...'],
    [40, 'Getting the hang of it!'], [60, 'Feeling more confident!'],
    [80, 'Almost an expert!'], [95, 'Ready to vote! 🎉']
  ];
  let lbl = labels[0][1];
  for (const [t, l] of labels) { if (state.confidence >= t) lbl = l; }
  document.getElementById('conf-label').textContent = lbl;
  saveState();
}

function updateProgress() {
  // Combine learning stages + checklist for a unified progress metric
  const stagesDone = state.stagesCompleted.filter(Boolean).length;
  const checkDone = state.checklist.filter(Boolean).length;
  const totalDone = stagesDone + checkDone;
  const totalItems = 5 + 6; // 5 stages + 6 checklist
  const pct = Math.round((totalDone / totalItems) * 100);
  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('progress-pct').textContent = pct + '%';

  document.querySelectorAll('.stage-item').forEach((el, i) => {
    el.classList.remove('active', 'done', 'locked');
    if (state.stagesCompleted[i]) {
      el.classList.add('done');
      el.querySelector('.stage-status').textContent = 'Complete ✓';
    } else if (i === state.currentStage && state.mode === 'learn') {
      el.classList.add('active');
      el.querySelector('.stage-status').textContent = 'In progress...';
    } else if (i <= state.currentStage || state.onboarded) {
      el.querySelector('.stage-status').textContent = 'Available';
    } else {
      el.classList.add('locked');
      el.querySelector('.stage-status').textContent = 'Locked';
    }
  });

  if (stagesDone === 5 && !state.achievements.complete) unlockAchievement('complete', '🏁', 'Journey Complete!');
}

function updateChecklist() {
  const done = state.checklist.filter(Boolean).length;
  const pct = Math.round((done / 6) * 100);
  document.getElementById('checklist-fill').style.width = pct + '%';
  document.getElementById('checklist-fraction').textContent = `${done} / 6 steps (${pct}%)`;
  document.querySelectorAll('.check-item').forEach((el, i) => {
    const cb = el.querySelector('input');
    if (cb) {
      cb.checked = state.checklist[i];
      el.classList.toggle('done', state.checklist[i]);
    }
  });
}

function getUrgencyHTML() {
  const days = state.simulatedDaysLeft;
  if (days <= 2) return `<span class="urgency-badge urgent">⚠️ Only ${days} days left — act immediately!</span>`;
  if (days <= 5) return `<span class="urgency-badge medium">⏳ ${days} days left to complete this step</span>`;
  return `<span class="urgency-badge low">🟢 You have ${days} days — but don’t delay</span>`;
}

function getNextStepLabel() {
  const nextIdx = state.checklist.indexOf(false);
  if (nextIdx === -1) return "You're all set to vote! 🎉";
  return CHECKLIST_STEPS[nextIdx].label;
}

function setMode(mode) {
  state.mode = mode;
  const labels = { onboarding: 'Onboarding', learn: 'Learning Journey', action: 'Voter Action Mode', qa: 'Q&A Mode' };
  document.getElementById('mode-value').textContent = labels[mode] || mode;
  saveState();
}

function unlockAchievement(key, icon, desc) {
  if (state.achievements[key]) return;
  state.achievements[key] = true;
  const map = { started:'ach-started', registered:'ach-registered', voter:'ach-voter', timeline:'ach-timeline', myth:'ach-myth', complete:'ach-complete' };
  const el = document.getElementById(map[key]);
  if (el) { el.classList.remove('locked'); el.classList.add('unlocked'); }
  addXP(20);
  // show toast
  const toast = document.getElementById('achievement-toast');
  document.getElementById('toast-icon').textContent = icon;
  document.getElementById('toast-desc').textContent = desc;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
  saveState();
}

function randomTip() {
  document.getElementById('tip-text').textContent = TIPS[Math.floor(Math.random() * TIPS.length)];
}

/* ── Message Rendering ── */
const chatEl = document.getElementById('chat-messages');
const chipsEl = document.getElementById('quick-chips');

function addMsg(type, html) {
  const wrapper = document.createElement('div');
  wrapper.className = 'msg ' + type;
  const avatar = document.createElement('div');
  avatar.className = 'msg-avatar';
  avatar.textContent = type === 'bot' ? '🗳️' : '👤';
  const bubble = document.createElement('div');
  bubble.className = 'msg-bubble';
  bubble.innerHTML = html;
  wrapper.appendChild(avatar);
  wrapper.appendChild(bubble);
  chatEl.appendChild(wrapper);
  chatEl.scrollTop = chatEl.scrollHeight;
}

function showTyping() {
  const wrapper = document.createElement('div');
  wrapper.className = 'msg bot';
  wrapper.id = 'typing-msg';
  wrapper.innerHTML = '<div class="msg-avatar">🗳️</div><div class="typing-indicator"><span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span></div>';
  chatEl.appendChild(wrapper);
  chatEl.scrollTop = chatEl.scrollHeight;
}
function removeTyping() {
  const el = document.getElementById('typing-msg');
  if (el) el.remove();
}

function botSay(html, delay) {
  delay = delay || 600;
  showTyping();
  
  // Append next step banner if smart path is active
  if (state.smartPathActive && state.mode !== 'onboarding') {
    const nextStep = getNextStepLabel();
    const urgency = getUrgencyHTML();
    html += `<div class="next-step-banner">
      ${urgency}
      <div style="margin-top:8px;">🎯 <strong>Your next step:</strong> ${nextStep}</div>
    </div>`;
  }

  return new Promise(resolve => {
    setTimeout(() => { removeTyping(); addMsg('bot', html); resolve(); }, delay);
  });
}

// Raw bot message without the next-step banner (for intermediate messages)
function botSayRaw(html, delay) {
  delay = delay || 600;
  showTyping();
  return new Promise(resolve => {
    setTimeout(() => { removeTyping(); addMsg('bot', html); resolve(); }, delay);
  });
}

function setChips(chips) {
  chipsEl.innerHTML = '';
  chips.forEach(c => {
    const btn = document.createElement('button');
    btn.className = 'chip' + (c.primary ? ' primary' : '');
    btn.textContent = c.label;
    btn.addEventListener('click', () => { addMsg('user', c.label); c.action(); });
    chipsEl.appendChild(btn);
  });
}
function clearChips() { chipsEl.innerHTML = ''; }
