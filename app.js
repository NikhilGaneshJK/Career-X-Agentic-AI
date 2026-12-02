/**
 * CareerX Application Controller
 * Manages navigation, state, Chart.js visualizations, and all interactive features.
 */

const VIEW_TITLES = {
  landing: 'Welcome to CareerX',
  auth: 'Login & Registration',
  profile: 'Student Profile',
  analysis: 'AI Career Analysis',
  recommendations: 'Top 5 Career Recommendations',
  gaps: 'Find Your Gaps & Fix Them',
  roadmap: 'Personalized Learning Roadmap',
  resume: 'AI Resume & Profile Builder',
  interview: 'Interview Preparation',
  dashboard: 'Career Progress Dashboard',
  mentor: 'CareerX AI Mentor'
};

const INTERVIEW_BANK = {
  technical: [
    'Explain the difference between synchronous and asynchronous programming with a real-world example.',
    'How do you design a RESTful API for a student attendance system? What endpoints and status codes would you use?',
    'What is the difference between SQL and NoSQL databases, and when would you choose one over the other?',
    'Walk me through the most challenging technical bug you fixed in one of your projects.'
  ],
  hr: [
    'Tell me about yourself and why you are interested in this career field.',
    'Describe a time you worked in a team and faced a disagreement. How did you resolve it?',
    'What is your biggest technical or professional weakness, and what are you doing to improve it?',
    'Where do you see yourself in the next 2–3 years?'
  ],
  aptitude: [
    {
      q: 'A train 150m long passes a pole in 15 seconds. What is its speed in km/hr?',
      options: ['36 km/hr', '40 km/hr', '45 km/hr', '54 km/hr'],
      answer: 0,
      explanation: 'Speed = 150m / 15s = 10 m/s. Multiply by 18/5 = 36 km/hr.'
    },
    {
      q: 'If 6 developers can build a module in 12 days, how many days will 9 developers take at the same rate?',
      options: ['6 days', '8 days', '9 days', '10 days'],
      answer: 1,
      explanation: 'Total work = 6 × 12 = 72 developer-days. 72 / 9 = 8 days.'
    },
    {
      q: 'What is the next number in the series: 2, 6, 12, 20, 30, ...?',
      options: ['36', '40', '42', '44'],
      answer: 2,
      explanation: 'Differences are +4, +6, +8, +10, so next is +12 → 30 + 12 = 42.'
    }
  ]
};

let state = {
  user: null,
  profile: null,
  analysis: null,
  gaps: [],
  charts: { radar: null, bar: null, progress: null },
  interviewIdx: 0,
  selectedAptitude: null,
  lastOptimizedSummary: ''
};

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3200);
}

function navigate(viewId) {
  document.querySelectorAll('.view-section').forEach(el => el.classList.remove('active'));
  const target = document.getElementById(`view-${viewId}`);
  if (target) target.classList.add('active');

  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.nav === viewId);
  });

  document.getElementById('pageTitle').textContent = VIEW_TITLES[viewId] || 'CareerX';
  document.getElementById('sidebar').classList.remove('open');

  // Refresh view-specific content
  if (viewId === 'analysis') renderAnalysis();
  if (viewId === 'recommendations') renderRecommendations();
  if (viewId === 'gaps') renderGaps();
  if (viewId === 'roadmap') renderRoadmap();
  if (viewId === 'dashboard') renderDashboard();
  if (viewId === 'mentor') renderMentor();
}

function updateUserUI() {
  const session = CareerDB.getSession();
  state.user = session;
  const avatar = document.getElementById('userAvatar');
  const nameEl = document.getElementById('userNameDisplay');
  const statusEl = document.getElementById('userStatusDisplay');
  const logoutBtn = document.getElementById('logoutBtn');

  if (session) {
    avatar.textContent = session.name.charAt(0).toUpperCase();
    nameEl.textContent = session.name;
    statusEl.textContent = session.email;
    logoutBtn.style.display = 'inline-flex';
    loadUserData();
  } else {
    avatar.textContent = '?';
    nameEl.textContent = 'Guest Student';
    statusEl.textContent = 'Not signed in';
    logoutBtn.style.display = 'none';
    state.profile = null;
    state.analysis = null;
    document.getElementById('readinessPill').textContent = 'Readiness: --%';
  }
}

function loadUserData() {
  if (!state.user) return;
  const profile = CareerDB.getProfile(state.user.email);
  state.profile = profile;
  if (profile) {
    populateProfileForm(profile);
    const analyses = CareerDB.getAnalyses(state.user.email);
    if (analyses.length > 0) {
      state.analysis = analyses[0];
    } else {
      state.analysis = CareerAI.analyzeProfile(profile);
      CareerDB.saveAnalysis(state.user.email, state.analysis);
    }
    state.gaps = CareerAI.generateGaps(profile, state.analysis);
    document.getElementById('readinessPill').textContent = `Readiness: ${state.analysis.readinessScore}%`;
    if (profile.resumeText && !document.getElementById('resumeInputText').value) {
      document.getElementById('resumeInputText').value = profile.resumeText;
    }
  }
}

function populateProfileForm(p) {
  document.getElementById('pName').value = p.studentName || '';
  document.getElementById('pCollege').value = p.collegeName || '';
  document.getElementById('pDegree').value = p.degreeDepartment || '';
  document.getElementById('pGradYear').value = p.graduationYear || '';
  document.getElementById('pCgpa').value = p.cgpa || '';
  document.getElementById('pField').value = p.preferredCareerField || 'Full-Stack Software Engineering';
  document.getElementById('pTechSkills').value = CareerAI.normalizeList(p.technicalSkills).join(', ');
  document.getElementById('pSoftSkills').value = CareerAI.normalizeList(p.softSkills).join(', ');
  document.getElementById('pInterests').value = p.areasOfInterest || '';
  document.getElementById('pCerts').value = p.certifications || '';
  document.getElementById('pInternships').value = p.internshipExperience || '';
  document.getElementById('pGoal').value = p.currentCareerGoal || '';
  document.getElementById('pProjects').value = p.projectsCompleted || '';
  document.getElementById('resumeFileStatus').textContent = p.resumeFileName ? `Uploaded: ${p.resumeFileName}` : '';
  const aiSettings = CareerDB.getAISettings();
  document.getElementById('pGeminiKey').value = aiSettings.geminiApiKey || '';
}

function renderAnalysis() {
  const empty = document.getElementById('analysisEmpty');
  const content = document.getElementById('analysisContent');
  if (!state.analysis) {
    empty.style.display = 'block';
    content.style.display = 'none';
    return;
  }
  empty.style.display = 'none';
  content.style.display = 'block';

  const a = state.analysis;
  document.getElementById('anScore').textContent = `${a.readinessScore}%`;
  document.getElementById('anScoreBar').style.width = `${a.readinessScore}%`;
  document.getElementById('anLevel').textContent = a.skillLevel;
  document.getElementById('anTopRole').textContent = a.recommendedRoles[0]?.role || '--';
  document.getElementById('anMissingCount').textContent = a.missingIndustrySkills.length;
  document.getElementById('anSummary').innerHTML = a.summary.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  document.getElementById('anStrongest').innerHTML = a.strongestSkills.map(s => `<span class="badge badge-green">${s}</span>`).join('');
  document.getElementById('anWeaknesses').innerHTML = a.weaknesses.map(w => `<li style="margin-bottom:0.4rem;">${w}</li>`).join('');
  document.getElementById('anMissing').innerHTML = a.missingIndustrySkills.length
    ? a.missingIndustrySkills.map(s => `<span class="badge badge-rose">${s}</span>`).join('')
    : '<span class="badge badge-green">No major gaps!</span>';

  // Radar Chart
  const radarCtx = document.getElementById('radarChart').getContext('2d');
  if (state.charts.radar) state.charts.radar.destroy();
  state.charts.radar = new Chart(radarCtx, {
    type: 'radar',
    data: {
      labels: Object.keys(a.dimensions),
      datasets: [{
        label: 'Your Profile',
        data: Object.values(a.dimensions),
        backgroundColor: 'rgba(6, 182, 212, 0.22)',
        borderColor: '#06b6d4',
        pointBackgroundColor: '#7c3aed',
        borderWidth: 2
      }]
    },
    options: {
      scales: {
        r: {
          min: 0, max: 100,
          grid: { color: 'rgba(148, 163, 184, 0.15)' },
          angleLines: { color: 'rgba(148, 163, 184, 0.15)' },
          pointLabels: { color: '#cbd5e1', font: { size: 11 } },
          ticks: { display: false }
        }
      },
      plugins: { legend: { display: false } }
    }
  });

  // Bar Chart
  const barCtx = document.getElementById('rolesBarChart').getContext('2d');
  if (state.charts.bar) state.charts.bar.destroy();
  state.charts.bar = new Chart(barCtx, {
    type: 'bar',
    data: {
      labels: a.recommendedRoles.map(r => r.role.split(' ')[0] + ' ' + (r.role.split(' ')[1] || '')),
      datasets: [{
        label: 'Match %',
        data: a.recommendedRoles.map(r => r.match),
        backgroundColor: ['#2563eb', '#7c3aed', '#06b6d4', '#3b82f6', '#8b5cf6'],
        borderRadius: 6
      }]
    },
    options: {
      scales: {
        y: { min: 0, max: 100, grid: { color: 'rgba(148,163,184,0.1)' }, ticks: { color: '#94a3b8' } },
        x: { grid: { display: false }, ticks: { color: '#cbd5e1', font: { size: 11 } } }
      },
      plugins: { legend: { display: false } }
    }
  });
}

function renderRecommendations() {
  const container = document.getElementById('recommendationsList');
  if (!state.analysis) {
    container.innerHTML = `<div class="glass-card"><p>Please complete your <a href="#" onclick="navigate('profile');return false;" style="color:var(--cyan);">Student Profile</a> first.</p></div>`;
    return;
  }
  container.innerHTML = state.analysis.top5Careers.map((c, idx) => `
    <div class="glass-card">
      <div class="card-header">
        <div>
          <span class="badge badge-purple" style="margin-bottom:0.4rem;">#${idx + 1} Career Match</span>
          <h3>${c.role}</h3>
        </div>
        <span class="badge badge-cyan" style="font-size:0.95rem; padding:0.4rem 0.9rem;">${c.matchScore}% Match</span>
      </div>
      <div class="grid-2" style="font-size:0.9rem; color:var(--text-secondary);">
        <div>
          <p><strong>🎓 Qualifications:</strong> ${c.qualifications}</p>
          <p style="margin-top:0.4rem;"><strong>📈 Industry Demand:</strong> ${c.demand}</p>
          <p style="margin-top:0.4rem;"><strong>🚀 Career Growth:</strong> ${c.growth}</p>
        </div>
        <div>
          <p><strong>🛠️ Required Tech Skills:</strong> ${c.requiredTech.join(', ')}</p>
          <p style="margin-top:0.4rem;"><strong>🤝 Soft Skills:</strong> ${c.requiredSoft.join(', ')}</p>
          <p style="margin-top:0.4rem;"><strong>⚠️ Skills You're Missing:</strong> ${c.missingTech.length ? `<span style="color:var(--rose);">${c.missingTech.join(', ')}</span>` : '<span style="color:var(--emerald);">None!</span>'}</p>
        </div>
      </div>
      <div style="margin-top:0.85rem; padding-top:0.75rem; border-top:1px solid rgba(255,255,255,0.06); display:flex; gap:0.6rem; flex-wrap:wrap; align-items:center;">
        <span style="font-size:0.82rem; color:var(--text-secondary);">📚 Resources:</span>
        ${c.resources.map(r => `<a href="${r.url}" target="_blank" rel="noopener" class="badge badge-blue" style="text-decoration:none;">${r.title} ↗</a>`).join('')}
      </div>
    </div>
  `).join('');
}

function renderGaps() {
  const container = document.getElementById('gapsList');
  if (!state.analysis || !state.user) {
    container.innerHTML = `<div class="glass-card"><p>Please complete your Student Profile first.</p></div>`;
    return;
  }
  const progress = CareerDB.getGapProgress(state.user.email);
  container.innerHTML = state.gaps.map(g => {
    const status = progress[g.id] || 'pending';
    const badgeClass = status === 'completed' ? 'badge-green' : status === 'in_progress' ? 'badge-amber' : 'badge-rose';
    return `
      <div class="glass-card">
        <div class="card-header">
          <h3 class="card-title">${g.title}</h3>
          <span class="badge ${badgeClass}">${status.replace('_', ' ').toUpperCase()}</span>
        </div>
        <div style="font-size:0.88rem; color:var(--text-secondary); display:flex; flex-direction:column; gap:0.45rem;">
          <p><strong>1. What to improve:</strong> ${g.whatToImprove}</p>
          <p><strong>2. Why it matters:</strong> ${g.whyImportant}</p>
          <p><strong>3. How to improve:</strong> ${g.howToImprove}</p>
          <p><strong>4. Practical Task:</strong> <span style="color:var(--cyan);">${g.practicalTask}</span></p>
          <p><strong>5. Target Deadline:</strong> ${g.deadline}</p>
        </div>
        <div style="margin-top:1rem; display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button class="btn btn-secondary btn-sm" onclick="updateGap('${g.id}', 'in_progress')">Mark In Progress</button>
          <button class="btn btn-success btn-sm" onclick="updateGap('${g.id}', 'completed')">✓ Mark Completed</button>
        </div>
      </div>
    `;
  }).join('');
}

window.updateGap = function(gapId, status) {
  if (!state.user) return;
  CareerDB.setGapStatus(state.user.email, gapId, status);
  renderGaps();
  showToast(`Gap status updated to ${status.replace('_', ' ')}!`);
};

function renderRoadmap() {
  const container = document.getElementById('roadmapSections');
  if (!state.analysis || !state.user) {
    container.innerHTML = `<div class="glass-card"><p>Please complete your Student Profile first.</p></div>`;
    return;
  }
  const rmState = CareerDB.getRoadmapState(state.user.email);
  const roadmap = CareerAI.generateRoadmap(state.profile, state.analysis, rmState.duration || 30);
  document.getElementById('roadmapSubtitle').textContent = roadmap.title;

  document.querySelectorAll('.roadmap-dur-btn').forEach(btn => {
    btn.classList.toggle('btn-primary', Number(btn.dataset.dur) === (rmState.duration || 30));
    btn.classList.toggle('btn-secondary', Number(btn.dataset.dur) !== (rmState.duration || 30));
  });

  let total = 0;
  let done = 0;
  container.innerHTML = roadmap.sections.map(sec => `
    <div class="glass-card">
      <h3 class="card-title" style="margin-bottom:0.85rem;">📌 ${sec.category}</h3>
      <div style="display:flex; flex-direction:column; gap:0.65rem;">
        ${sec.items.map(item => {
          total++;
          const checked = rmState.completedIds.includes(item.id);
          if (checked) done++;
          return `
            <label style="display:flex; align-items:flex-start; gap:0.6rem; cursor:pointer; font-size:0.9rem; color:${checked ? 'var(--text-muted)' : 'var(--text-primary)'}; text-decoration:${checked ? 'line-through' : 'none'};">
              <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleRoadmapTask('${item.id}')" style="margin-top:4px; accent-color:var(--cyan);" />
              <span>${item.text}</span>
            </label>
          `;
        }).join('')}
      </div>
    </div>
  `).join('');

  const pct = total ? Math.round((done / total) * 100) : 0;
  document.getElementById('roadmapProgressText').textContent = `${pct}% (${done}/${total} tasks)`;
  document.getElementById('roadmapProgressBar').style.width = `${pct}%`;
}

window.toggleRoadmapTask = function(taskId) {
  if (!state.user) return;
  const rmState = CareerDB.getRoadmapState(state.user.email);
  const idx = rmState.completedIds.indexOf(taskId);
  if (idx >= 0) rmState.completedIds.splice(idx, 1);
  else rmState.completedIds.push(taskId);
  CareerDB.saveRoadmapState(state.user.email, rmState);
  renderRoadmap();
};

function renderInterviewQuestion() {
  const cat = document.getElementById('interviewCategory').value;
  const badge = document.getElementById('interviewQBadge');
  const qText = document.getElementById('interviewQuestionText');
  const aptBox = document.getElementById('aptitudeOptions');
  const textWrap = document.getElementById('interviewTextAreaWrap');

  badge.textContent = cat.toUpperCase();
  state.selectedAptitude = null;

  if (cat === 'aptitude') {
    const item = INTERVIEW_BANK.aptitude[state.interviewIdx % INTERVIEW_BANK.aptitude.length];
    qText.textContent = item.q;
    textWrap.style.display = 'none';
    aptBox.style.display = 'flex';
    aptBox.innerHTML = item.options.map((opt, i) => `
      <button type="button" class="btn btn-secondary btn-sm" style="justify-content:flex-start;" onclick="selectAptitude(${i}, this)">${String.fromCharCode(65 + i)}. ${opt}</button>
    `).join('');
  } else {
    const list = INTERVIEW_BANK[cat];
    qText.textContent = list[state.interviewIdx % list.length];
    aptBox.style.display = 'none';
    textWrap.style.display = 'block';
    document.getElementById('interviewAnswerInput').value = '';
  }
}

window.selectAptitude = function(idx, btn) {
  state.selectedAptitude = idx;
  document.querySelectorAll('#aptitudeOptions button').forEach(b => b.classList.remove('btn-primary'));
  btn.classList.add('btn-primary');
};

function renderDashboard() {
  if (!state.user || !state.analysis) return;
  const gapProg = CareerDB.getGapProgress(state.user.email);
  const resolved = Object.values(gapProg).filter(s => s === 'completed').length;
  const rmState = CareerDB.getRoadmapState(state.user.email);
  const interviews = CareerDB.getInterviewHistory(state.user.email);
  const analyses = CareerDB.getAnalyses(state.user.email);

  document.getElementById('dashReadiness').textContent = `${state.analysis.readinessScore}%`;
  document.getElementById('dashGapsResolved').textContent = `${resolved} / ${state.gaps.length}`;
  document.getElementById('dashTasksDone').textContent = rmState.completedIds.length;
  document.getElementById('dashInterviews').textContent = interviews.length;

  const historyList = document.getElementById('analysisHistoryList');
  historyList.innerHTML = analyses.map((a, i) => `
    <div style="display:flex; justify-content:space-between; padding:0.65rem 0.85rem; background:rgba(255,255,255,0.04); border-radius:var(--radius-sm); font-size:0.85rem;">
      <span>${i === 0 ? '🟢 Latest' : '⚪ Snapshot'} — ${a.skillLevel}</span>
      <span style="color:var(--cyan); font-weight:700;">${a.readinessScore}%</span>
    </div>
  `).join('');

  const ctx = document.getElementById('progressChart').getContext('2d');
  if (state.charts.progress) state.charts.progress.destroy();
  const ordered = [...analyses].reverse();
  state.charts.progress = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ordered.map((_, i) => `Check ${i + 1}`),
      datasets: [{
        label: 'Readiness %',
        data: ordered.map(a => a.readinessScore),
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6, 182, 212, 0.15)',
        fill: true,
        tension: 0.35
      }]
    },
    options: {
      scales: {
        y: { min: 0, max: 100, grid: { color: 'rgba(148,163,184,0.1)' }, ticks: { color: '#94a3b8' } },
        x: { grid: { display: false }, ticks: { color: '#cbd5e1' } }
      }
    }
  });
}

function renderMentor() {
  const box = document.getElementById('mentorMessages');
  if (!state.user) {
    box.innerHTML = `<div class="chat-bubble ai">Please sign in or launch the Demo Account to chat with CareerX Mentor using your profile!</div>`;
    return;
  }
  let history = CareerDB.getMentorChat(state.user.email);
  if (history.length === 0) {
    history = [{
      role: 'ai',
      text: `Hi ${state.user.name}! I'm **CareerX Mentor**. Ask me anything about your career path, missing skills, projects, or placement preparation.`
    }];
    CareerDB.saveMentorChat(state.user.email, history);
  }
  box.innerHTML = history.map(m => `
    <div class="chat-bubble ${m.role}">${m.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</div>
  `).join('');
  box.scrollTop = box.scrollHeight;
}

// --- Event Listeners ---
document.addEventListener('DOMContentLoaded', () => {
  updateUserUI();
  renderInterviewQuestion();

  document.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', () => navigate(el.dataset.nav));
  });

  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });

  const handleDemo = () => {
    CareerDB.loginDemo();
    updateUserUI();
    showToast('Signed in as Demo Student (Alex Rivera)!');
    navigate('analysis');
  };
  document.getElementById('landingDemoBtn').addEventListener('click', handleDemo);
  document.getElementById('authDemoBtn').addEventListener('click', handleDemo);

  document.getElementById('logoutBtn').addEventListener('click', () => {
    CareerDB.logout();
    updateUserUI();
    navigate('landing');
    showToast('Signed out.');
  });

  document.getElementById('registerForm').addEventListener('submit', e => {
    e.preventDefault();
    const res = CareerDB.registerUser({
      name: document.getElementById('regName').value,
      email: document.getElementById('regEmail').value,
      password: document.getElementById('regPassword').value
    });
    if (!res.ok) return showToast(res.error);
    updateUserUI();
    showToast('Account created! Now complete your Student Profile.');
    navigate('profile');
  });

  document.getElementById('loginForm').addEventListener('submit', e => {
    e.preventDefault();
    const res = CareerDB.loginUser({
      email: document.getElementById('loginEmail').value,
      password: document.getElementById('loginPassword').value
    });
    if (!res.ok) return showToast(res.error);
    updateUserUI();
    showToast(`Welcome back, ${res.user.name}!`);
    navigate(state.profile ? 'analysis' : 'profile');
  });

  // Resume file upload
  document.getElementById('pResumeFile').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    document.getElementById('resumeFileStatus').textContent = `Selected: ${file.name}`;
    if (file.name.endsWith('.txt') || file.name.endsWith('.md')) {
      const reader = new FileReader();
      reader.onload = ev => {
        document.getElementById('resumeInputText').value = ev.target.result;
        if (state.profile) state.profile.resumeText = ev.target.result;
      };
      reader.readAsText(file);
    }
  });

  // Save Profile & Run Analysis
  document.getElementById('profileForm').addEventListener('submit', e => {
    e.preventDefault();
    if (!state.user) {
      showToast('Please sign in or use the Demo Account first.');
      return navigate('auth');
    }
    const fileInput = document.getElementById('pResumeFile');
    const profile = {
      studentName: document.getElementById('pName').value,
      collegeName: document.getElementById('pCollege').value,
      degreeDepartment: document.getElementById('pDegree').value,
      graduationYear: document.getElementById('pGradYear').value,
      cgpa: document.getElementById('pCgpa').value,
      preferredCareerField: document.getElementById('pField').value,
      technicalSkills: CareerAI.normalizeList(document.getElementById('pTechSkills').value),
      softSkills: CareerAI.normalizeList(document.getElementById('pSoftSkills').value),
      areasOfInterest: document.getElementById('pInterests').value,
      certifications: document.getElementById('pCerts').value,
      internshipExperience: document.getElementById('pInternships').value,
      currentCareerGoal: document.getElementById('pGoal').value,
      projectsCompleted: document.getElementById('pProjects').value,
      resumeFileName: fileInput.files[0]?.name || state.profile?.resumeFileName || '',
      resumeText: document.getElementById('resumeInputText').value || state.profile?.resumeText || ''
    };

    CareerDB.saveAISettings({ geminiApiKey: document.getElementById('pGeminiKey').value.trim() });
    CareerDB.saveProfile(state.user.email, profile);
    const analysis = CareerAI.analyzeProfile(profile);
    CareerDB.saveAnalysis(state.user.email, analysis);
    loadUserData();
    showToast('Profile saved & AI Career Analysis generated!');
    navigate('analysis');
  });

  document.getElementById('reanalyzeBtn').addEventListener('click', () => {
    if (!state.profile || !state.user) return;
    const analysis = CareerAI.analyzeProfile(state.profile);
    CareerDB.saveAnalysis(state.user.email, analysis);
    loadUserData();
    renderAnalysis();
    showToast('Analysis refreshed & snapshot saved!');
  });

  document.querySelectorAll('.roadmap-dur-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!state.user) return;
      const rmState = CareerDB.getRoadmapState(state.user.email);
      rmState.duration = Number(btn.dataset.dur);
      CareerDB.saveRoadmapState(state.user.email, rmState);
      renderRoadmap();
    });
  });

  document.getElementById('optimizeResumeBtn').addEventListener('click', () => {
    if (!state.profile) return showToast('Please complete your Student Profile first.');
    const raw = document.getElementById('resumeInputText').value;
    const res = CareerAI.optimizeResume(state.profile, raw);
    state.lastOptimizedSummary = res.careerSummary;
    document.getElementById('resumeOutput').innerHTML = `
      <div>
        <strong style="color:var(--amber);">⚠️ Missing Information Detected:</strong>
        <ul style="padding-left:1.2rem; margin-top:0.3rem; color:var(--text-secondary);">
          ${res.missingSections.map(m => `<li>${m}</li>`).join('')}
        </ul>
      </div>
      <div>
        <strong style="color:var(--cyan);">✨ Generated Career Summary:</strong>
        <p style="margin-top:0.3rem; background:rgba(6,11,25,0.6); padding:0.75rem; border-radius:8px;">${res.careerSummary}</p>
      </div>
      <div>
        <strong style="color:var(--emerald);">🛠️ Project Highlights:</strong>
        <p style="margin-top:0.3rem; color:var(--text-secondary);">${res.improvedBullets.join('<br>')}</p>
      </div>
      <div>
        <strong style="color:var(--purple);">💼 LinkedIn Optimization Tips:</strong>
        <ul style="padding-left:1.2rem; margin-top:0.3rem; color:var(--text-secondary);">
          ${res.linkedinTips.map(t => `<li>${t}</li>`).join('')}
        </ul>
      </div>
    `;
  });

  document.getElementById('copySummaryBtn').addEventListener('click', () => {
    if (!state.lastOptimizedSummary) return showToast('Generate a summary first!');
    navigator.clipboard?.writeText(state.lastOptimizedSummary);
    showToast('Career Summary copied to clipboard!');
  });

  document.getElementById('interviewCategory').addEventListener('change', () => {
    state.interviewIdx = 0;
    renderInterviewQuestion();
  });

  document.getElementById('nextQuestionBtn').addEventListener('click', () => {
    state.interviewIdx++;
    renderInterviewQuestion();
  });

  document.getElementById('submitInterviewBtn').addEventListener('click', () => {
    const cat = document.getElementById('interviewCategory').value;
    const fbBox = document.getElementById('interviewFeedbackBox');
    let result;
    if (cat === 'aptitude') {
      if (state.selectedAptitude === null) return showToast('Select an option first!');
      const item = INTERVIEW_BANK.aptitude[state.interviewIdx % INTERVIEW_BANK.aptitude.length];
      const correct = state.selectedAptitude === item.answer;
      result = {
        score: correct ? 100 : 0,
        feedback: `${correct ? '✅ Correct!' : '❌ Incorrect.'} ${item.explanation}`
      };
    } else {
      const q = document.getElementById('interviewQuestionText').textContent;
      const ans = document.getElementById('interviewAnswerInput').value;
      result = CareerAI.evaluateInterviewAnswer(q, ans);
    }
    fbBox.innerHTML = `
      <div style="margin-bottom:0.5rem;"><span class="badge badge-cyan">Score: ${result.score}/100</span></div>
      <p style="color:var(--text-primary);">${result.feedback}</p>
    `;
    if (state.user) CareerDB.saveInterviewResult(state.user.email, { category: cat, score: result.score });
  });

  // Mentor Chat
  const sendMentorMessage = async (text) => {
    if (!state.user || !state.profile) {
      showToast('Please sign in and complete your profile first.');
      return;
    }
    const history = CareerDB.getMentorChat(state.user.email);
    history.push({ role: 'user', text });
    CareerDB.saveMentorChat(state.user.email, history);
    renderMentor();

    const apiKey = CareerDB.getAISettings().geminiApiKey;
    const reply = await CareerAI.askMentor(text, state.profile, state.analysis, apiKey);
    history.push({ role: 'ai', text: reply });
    CareerDB.saveMentorChat(state.user.email, history);
    renderMentor();
  };

  document.getElementById('mentorForm').addEventListener('submit', e => {
    e.preventDefault();
    const input = document.getElementById('mentorInput');
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    sendMentorMessage(text);
  });

  document.querySelectorAll('.mentor-chip').forEach(chip => {
    chip.addEventListener('click', () => sendMentorMessage(chip.textContent));
  });
});
