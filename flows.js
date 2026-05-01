/* ═══════════════ FLOWS — Onboarding, Learning, Action, Q&A ═══════════════ */

/* ── Onboarding ── */
async function startOnboarding() {
  setMode('onboarding');
  await botSay(`<h3>Hey! 👋 Welcome to your Election Guide</h3>
    <p>I'll walk you through everything about voting — step by step, at your pace.</p>
    <p style="margin-top:8px;"><strong>What do you want to do today?</strong></p>`, 800);

  setChips([
    { label: '🧭 Understand elections', action: () => askContext('learn') },
    { label: '🗳️ I want to vote', action: () => askContext('action') },
    { label: '📅 See important dates', action: openTimeline },
    { label: '📍 Find my local info', action: () => askContext('local') },
    { label: '❓ Ask anything', action: () => startQA() }
  ]);
}

async function askContext(nextMode) {
  clearChips();
  await botSay(`<p>Great choice! First, a couple of quick questions so I can personalize your experience.</p>
    <p style="margin-top:8px;"><strong>Which country or region are you in?</strong></p>`, 500);

  setChips([
    { label: '🇺🇸 United States', action: () => setRegionAndContinue('United States', nextMode) },
    { label: '🇮🇳 India', action: () => setRegionAndContinue('India', nextMode) },
    { label: '🇬🇧 United Kingdom', action: () => setRegionAndContinue('United Kingdom', nextMode) },
    { label: '🌍 Other', action: () => setRegionAndContinue('Other', nextMode) }
  ]);
}

async function setRegionAndContinue(region, nextMode) {
  clearChips();
  state.region = region;
  
  // Simulation: Random city and days left
  const cityList = CITIES[region] || CITIES['Other'];
  state.simulatedCity = cityList[Math.floor(Math.random() * cityList.length)];
  state.simulatedDaysLeft = Math.floor(Math.random() * 7) + 1; // 1-7 days
  
  document.getElementById('user-meta').textContent = `${region} • ${state.simulatedCity}`;
  saveState();

  await botSay(`<p>Got it — <strong>${region}</strong>! 🌟</p>
    <p>I\'ve detected you are near <strong>${state.simulatedCity}</strong>. 📍</p>
    <p style="margin-top:8px;"><strong>Are you currently registered to vote?</strong></p>`, 500);

  setChips([
    { label: '✅ Yes, I am', action: () => setRegistrationAndContinue(true, nextMode) },
    { label: '❌ No, not yet', action: () => setRegistrationAndContinue(false, nextMode) },
    { label: '🤔 I\'m not sure', action: () => setRegistrationAndContinue(null, nextMode) }
  ]);
}

async function setRegistrationAndContinue(isRegistered, nextMode) {
  clearChips();
  state.isRegistered = isRegistered;
  saveState();

  await botSay(`<p>Thanks for letting me know! One last thing...</p>
    <p><strong>Is this your first time voting?</strong></p>`, 500);

  setChips([
    { label: '✋ Yes, first time!', action: () => finishOnboarding(true, nextMode) },
    { label: '👍 No, I\'ve voted before', action: () => finishOnboarding(false, nextMode) }
  ]);
}

async function finishOnboarding(firstTime, nextMode) {
  clearChips();
  state.firstTime = firstTime;
  state.onboarded = true;
  state.smartPathActive = true; // Activate smart path after onboarding
  saveState();

  unlockAchievement('started', '🚀', 'Started your journey!');
  setConfidence(15);
  randomTip();

  // If already registered, mark first two steps (status & register) as done
  if (state.isRegistered === true) {
    state.checklist[0] = true;
    state.checklist[1] = true;
  }

  const extra = firstTime
    ? `<div class="highlight">🌱 <strong>First-timer mode activated!</strong> I'll use simpler explanations and extra guidance throughout.</div>`
    : '';

  document.getElementById('user-display-name').textContent = firstTime ? 'First-Time Voter' : 'Returning Voter';

  await botSay(`<p>Awesome! You're all set. ${extra}</p>
    <p>I've generated a <strong>🎯 Smart Voting Path</strong> just for you. Let's make your vote count! 🚀</p>`, 600);

  if (nextMode === 'learn') startLearning();
  else if (nextMode === 'action') startActionMode();
  else if (nextMode === 'local') showLocalInfo();
  else startLearning();
}

/* ── Learning Flow ── */
async function startLearning() {
  setMode('learn');
  state.currentStage = 0;
  updateProgress();
  await showStage(0);
}

async function showStage(index) {
  if (index >= STAGES.length) { await journeyComplete(); return; }
  state.currentStage = index;
  updateProgress();
  const s = STAGES[index];
  const isFirst = state.firstTime;

  await botSay(`<div class="step-badge">${s.icon} Stage ${s.id} of 5</div>
    <h3>${s.name}</h3>
    <p>${s.simple}</p>
    <div class="analogy">${s.analogy}</div>
    ${isFirst ? '<div class="highlight">💡 <strong>Why this matters:</strong> Understanding this step is key to making your voice heard!</div>' : ''}
    <p style="margin-top:8px;font-size:13px;color:var(--text2);">${s.quiz}</p>`, 700);

  addXP(5);
  setConfidence(state.confidence + 10);

  setChips([
    { label: '📖 Explain in detail', action: () => explainDetail(index) },
    { label: '➡️ Next step', primary: true, action: () => completeAndNext(index) },
    { label: '🏠 Main menu', action: showMainMenu }
  ]);
}

async function explainDetail(index) {
  clearChips();
  const s = STAGES[index];
  await botSay(`<h3>${s.icon} ${s.name} — Deep Dive</h3><p>${s.detail}</p>`, 600);
  addXP(10);
  setConfidence(state.confidence + 5);

  if (index === 0 && !state.achievements.registered)
    unlockAchievement('registered', '📋', 'Learned about registration!');

  setChips([
    { label: '➡️ Next step', primary: true, action: () => completeAndNext(index) },
    { label: '🏠 Main menu', action: showMainMenu }
  ]);
}

async function completeAndNext(index) {
  clearChips();
  state.stagesCompleted[index] = true;
  updateProgress();
  saveState();

  if (index === 0 && !state.achievements.registered)
    unlockAchievement('registered', '📋', 'Learned about registration!');

  await botSayRaw(`<p>✅ <strong>Stage ${index + 1} complete!</strong> Great progress! ${index < 4 ? 'Let\'s move to the next stage.' : 'You\'ve completed the full journey!'}</p>`, 400);
  await showStage(index + 1);
}

async function journeyComplete() {
  setConfidence(100);
  await botSay(`<h3>🎉 Congratulations! You've completed the Election Journey!</h3>
    <p>You now understand all 5 stages of the election process. You're ready to make your vote count!</p>
    <div class="highlight">🏆 <strong>+50 XP</strong> — Journey Master achievement unlocked!</div>`, 700);
  addXP(50);
  setChips([
    { label: '🗳️ Start voting checklist', primary: true, action: startActionMode },
    { label: '💡 Bust some myths', action: openMythBuster },
    { label: '🏠 Main menu', action: showMainMenu }
  ]);
}

/* ── Action Mode (Smart Voting Path) ── */
async function startActionMode() {
  setMode('action');
  state.smartPathActive = true;
  document.getElementById('checklist-panel').style.display = 'block';
  updateChecklist();

  if (!state.achievements.voter) unlockAchievement('voter', '🗳️', 'Activated voter mode!');

  const done = state.checklist.filter(Boolean).length;
  const nextIdx = state.checklist.indexOf(false);
  
  if (nextIdx === -1) {
    await botSay(`<h3>🎉 Your Smart Voting Path is Complete!</h3>
      <p>You've checked all <strong>6/6</strong> boxes. You are 100% prepared to vote. Go make history!</p>`, 600);
    setChips([{ label: '🏠 Main menu', action: showMainMenu }]);
    return;
  }

  // Generate the plan summary
  let planHtml = `<h3>🎯 Your Personal Voting Plan</h3>
    <p>Based on your context, I've mapped out your journey. You are <strong>${done}/6</strong> steps through.</p>
    <div class="smart-plan-list">`;
  
  CHECKLIST_STEPS.forEach((step, i) => {
    const isDone = state.checklist[i];
    const isNext = (i === nextIdx);
    const icon = isDone ? '✅' : (isNext ? '🔜' : '⬜');
    const urgency = (!isDone && step.id === 'register' && state.isRegistered === false) ? ' ⚠️' : '';
    planHtml += `<div class="plan-item ${isNext ? 'active' : ''} ${isDone ? 'done' : ''}">
      <span>${icon} ${step.label}${urgency}</span>
    </div>`;
  });
  planHtml += `</div>`;

  await botSayRaw(planHtml, 600);
  
  const step = CHECKLIST_STEPS[nextIdx];
  await botSay(`<p>Your current focus: <strong>${step.label}</strong></p>`, 400);

  showChecklistStep(nextIdx);
}

function showChecklistStep(index) {
  const step = CHECKLIST_STEPS[index];
  setChips([
    { label: `🔍 Explain: ${step.label}`, primary: true, action: () => guideChecklistStep(index) },
    { label: '✅ Mark as done', action: () => markChecklistDone(index) },
    { label: '⏰ Remind me later', action: showMainMenu },
    { label: '🏠 Main menu', action: showMainMenu }
  ]);
}

async function guideChecklistStep(index) {
  clearChips();
  const step = CHECKLIST_STEPS[index];
  const isFirst = state.firstTime;
  
  let content = `<div class="step-badge">Step ${index + 1} of 6</div>
    <h3>📋 ${step.label}</h3>
    <p>${step.guidance}</p>`;

  if (state.isRegistered === false && step.id === 'register') {
    content += `<div class="highlight" style="border-left-color:var(--red);background:rgba(239,68,68,0.1);">⏳ <strong>URGENT:</strong> ${step.urgentGuidance}</div>`;
  }

  if (isFirst) {
    const tip = FIRST_TIME_TIPS[index % FIRST_TIME_TIPS.length];
    content += `<div class="highlight">🌱 <strong>First-Timer Tip:</strong> ${tip}</div>`;
  }

  await botSay(content, 600);

  setChips([
    { label: '✅ I\'ve done this!', primary: true, action: () => markChecklistDone(index) },
    { label: '👉 What\'s next?', action: () => { clearChips(); startActionMode(); } },
    { label: '🏠 Main menu', action: showMainMenu }
  ]);
}

async function markChecklistDone(index) {
  clearChips();
  state.checklist[index] = true;
  
  // If user marks 'Check registration status' and they are registered, also mark 'Register to vote'
  if (index === 0 && state.isRegistered === true) {
    state.checklist[1] = true;
  }

  updateChecklist();
  updateProgress();
  addXP(10);
  setConfidence(state.confidence + 8);
  saveState();

  const nextIdx = state.checklist.indexOf(false);

  if (nextIdx === -1) {
    await botSay(`<h3>🎉 That was the final step!</h3><p>You're fully prepared. Go make your voice count! 🗳️</p>`, 500);
    setChips([{ label: '🏠 Main menu', action: showMainMenu }]);
  } else {
    await botSayRaw(`<p>✅ Step marked as done! You're making great progress.</p>`, 400);
    startActionMode();
  }
}

/* ── Q&A Mode ── */
async function startQA() {
  setMode('qa');
  await botSay(`<h3>❓ Ask Me Anything</h3>
    <p>Type your question below, or pick a common one:</p>`, 500);

  setChips([
    { label: '🪪 Do I need ID?', action: () => answerQA('id') },
    { label: '⏰ What if I miss registration?', action: () => answerQA('miss') },
    { label: '🔢 What age can I vote?', action: () => answerQA('age') },
    { label: '📍 Where do I vote?', action: () => answerQA('where') },
    { label: '📬 Can I vote by mail?', action: () => answerQA('mail') },
    { label: '🏠 Main menu', action: showMainMenu }
  ]);
}

async function answerQA(key) {
  clearChips();
  const qa = QA_RESPONSES[key];
  if (!qa) { await botSay(`<p>I'm not sure about that one. Try asking in a different way, or pick from the suggestions!</p>`, 400); startQA(); return; }
  await botSay(`<h3>${qa.q}</h3><p>${qa.a}</p>
    ${state.region ? '<div class="highlight">📍 Remember to check the specific rules for <strong>' + state.region + '</strong>.</div>' : ''}`, 600);
  addXP(5);

  setChips([
    { label: '❓ Ask another question', action: startQA },
    { label: '🏠 Main menu', action: showMainMenu }
  ]);
}

/* ── Local Info ── */
async function showLocalInfo() {
  const region = state.region || 'your area';
  const city = state.simulatedCity || 'near you';
  await botSay(`<h3>📍 Local Voting Information — ${city}</h3>
    <p>Polling stations are available near <strong>${city}, ${region}</strong>.</p>
    <ul>
      <li><strong>Assigned Station:</strong> ${city} Community Center</li>
      <li><strong>Hours:</strong> 7:00 AM – 8:30 PM</li>
    </ul>`, 700);

  await botSay(`<h3>📝 What to Expect at the Polls</h3>
    <ul>
      <li>Fast-track check-in with your mobile registration</li>
      <li>Expect moderate queues (est. 15-20 mins)</li>
      <li>Poll workers available for assistance</li>
    </ul>
    <div class="highlight">⚠️ <strong>Pro Tip:</strong> Arrive before 10 AM or after 4 PM to avoid the lunch and evening rush.</div>`, 700);

  setChips([
    { label: '🗳️ Smart Voting Path', primary: true, action: startActionMode },
    { label: '🧭 Learn about elections', action: startLearning },
    { label: '🏠 Main menu', action: showMainMenu }
  ]);
}

/* ── Main Menu ── */
async function showMainMenu() {
  clearChips();
  setMode('onboarding');
  await botSay(`<h3>What would you like to do next?</h3>
    <p>Choose an option below to continue your journey:</p>`, 400);

  setChips([
    { label: '🧭 Learn about elections', action: startLearning },
    { label: '🗳️ Voting checklist', action: startActionMode },
    { label: '📅 Timeline', action: openTimeline },
    { label: '📍 Local info', action: showLocalInfo },
    { label: '💡 Myth buster', action: openMythBuster },
    { label: '❓ Ask a question', action: startQA }
  ]);
}
