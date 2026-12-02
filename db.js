/**
 * CareerX Local Database Layer
 * Persists user accounts, student profiles, analysis history, gap trackers,
 * roadmap progress, interview scores, and CareerX Mentor chat history.
 */

const DB_KEYS = {
  USERS: 'careerx_users',
  SESSION: 'careerx_session',
  PROFILES: 'careerx_profiles',
  ANALYSES: 'careerx_analyses',
  GAP_PROGRESS: 'careerx_gap_progress',
  ROADMAP_PROGRESS: 'careerx_roadmap_progress',
  INTERVIEW_HISTORY: 'careerx_interview_history',
  MENTOR_CHAT: 'careerx_mentor_chat',
  AI_SETTINGS: 'careerx_ai_settings'
};

const CareerDB = {
  _get(key, fallback = {}) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },

  _set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },

  // --- Auth ---
  registerUser({ name, email, password }) {
    const users = this._get(DB_KEYS.USERS, {});
    const normalizedEmail = email.trim().toLowerCase();
    if (users[normalizedEmail]) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    users[normalizedEmail] = {
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: btoa(unescape(encodeURIComponent(password))),
      createdAt: new Date().toISOString()
    };
    this._set(DB_KEYS.USERS, users);
    this._set(DB_KEYS.SESSION, { email: normalizedEmail, name: name.trim() });
    return { ok: true, user: { email: normalizedEmail, name: name.trim() } };
  },

  loginUser({ email, password }) {
    const users = this._get(DB_KEYS.USERS, {});
    const normalizedEmail = email.trim().toLowerCase();
    const user = users[normalizedEmail];
    if (!user) {
      return { ok: false, error: 'Account not found. Please register first.' };
    }
    const hash = btoa(unescape(encodeURIComponent(password)));
    if (user.passwordHash !== hash) {
      return { ok: false, error: 'Incorrect password.' };
    }
    this._set(DB_KEYS.SESSION, { email: user.email, name: user.name });
    return { ok: true, user: { email: user.email, name: user.name } };
  },

  loginDemo() {
    const demoEmail = 'alex.student@careerx.edu';
    const users = this._get(DB_KEYS.USERS, {});
    if (!users[demoEmail]) {
      users[demoEmail] = {
        name: 'Alex Rivera',
        email: demoEmail,
        passwordHash: btoa('demo1234'),
        createdAt: new Date().toISOString()
      };
      this._set(DB_KEYS.USERS, users);
    }
    this._set(DB_KEYS.SESSION, { email: demoEmail, name: 'Alex Rivera' });

    if (!this.getProfile(demoEmail)) {
      this.saveProfile(demoEmail, {
        studentName: 'Alex Rivera',
        collegeName: 'National Institute of Technology',
        degreeDepartment: 'B.Tech in Computer Science & Engineering',
        graduationYear: '2026',
        cgpa: '7.8 CGPA',
        technicalSkills: ['Python', 'HTML/CSS', 'JavaScript', 'SQL', 'Git'],
        softSkills: ['Teamwork', 'Time Management'],
        areasOfInterest: 'Full-Stack Web Development, AI & Machine Learning, Cloud Computing',
        certifications: 'Python for Everybody (Coursera)',
        internshipExperience: 'None yet',
        projectsCompleted: 'Personal Portfolio Website, Student Attendance Tracker (CLI)',
        preferredCareerField: 'Full-Stack Software Engineering',
        currentCareerGoal: 'Land a Software Engineer role at a product-based tech company within 6 months',
        resumeFileName: 'Alex_Rivera_Resume.txt',
        resumeText: 'Alex Rivera - B.Tech CSE 2026. Skills: Python, HTML, CSS, JavaScript, SQL, Git. Projects: Personal Portfolio Website, Student Attendance Tracker.'
      });
    }
    return { ok: true, user: { email: demoEmail, name: 'Alex Rivera' } };
  },

  getSession() {
    return this._get(DB_KEYS.SESSION, null);
  },

  logout() {
    localStorage.removeItem(DB_KEYS.SESSION);
  },

  // --- Profile ---
  saveProfile(email, profileData) {
    const profiles = this._get(DB_KEYS.PROFILES, {});
    profiles[email] = {
      ...profileData,
      updatedAt: new Date().toISOString()
    };
    this._set(DB_KEYS.PROFILES, profiles);
  },

  getProfile(email) {
    const profiles = this._get(DB_KEYS.PROFILES, {});
    return profiles[email] || null;
  },

  // --- Analysis History ---
  saveAnalysis(email, analysis) {
    const all = this._get(DB_KEYS.ANALYSES, {});
    if (!all[email]) all[email] = [];
    all[email].unshift({
      ...analysis,
      timestamp: new Date().toISOString()
    });
    // Keep last 10 snapshots
    all[email] = all[email].slice(0, 10);
    this._set(DB_KEYS.ANALYSES, all);
  },

  getAnalyses(email) {
    const all = this._get(DB_KEYS.ANALYSES, {});
    return all[email] || [];
  },

  // --- Gap Progress ---
  setGapStatus(email, gapId, status) {
    const all = this._get(DB_KEYS.GAP_PROGRESS, {});
    if (!all[email]) all[email] = {};
    all[email][gapId] = status;
    this._set(DB_KEYS.GAP_PROGRESS, all);
  },

  getGapProgress(email) {
    const all = this._get(DB_KEYS.GAP_PROGRESS, {});
    return all[email] || {};
  },

  // --- Roadmap Progress ---
  saveRoadmapState(email, state) {
    const all = this._get(DB_KEYS.ROADMAP_PROGRESS, {});
    all[email] = state;
    this._set(DB_KEYS.ROADMAP_PROGRESS, all);
  },

  getRoadmapState(email) {
    const all = this._get(DB_KEYS.ROADMAP_PROGRESS, {});
    return all[email] || { duration: 30, completedIds: [] };
  },

  // --- Interview History ---
  saveInterviewResult(email, result) {
    const all = this._get(DB_KEYS.INTERVIEW_HISTORY, {});
    if (!all[email]) all[email] = [];
    all[email].unshift({ ...result, timestamp: new Date().toISOString() });
    all[email] = all[email].slice(0, 20);
    this._set(DB_KEYS.INTERVIEW_HISTORY, all);
  },

  getInterviewHistory(email) {
    const all = this._get(DB_KEYS.INTERVIEW_HISTORY, {});
    return all[email] || [];
  },

  // --- Mentor Chat ---
  saveMentorChat(email, messages) {
    const all = this._get(DB_KEYS.MENTOR_CHAT, {});
    all[email] = messages.slice(-40);
    this._set(DB_KEYS.MENTOR_CHAT, all);
  },

  getMentorChat(email) {
    const all = this._get(DB_KEYS.MENTOR_CHAT, {});
    return all[email] || [];
  },

  // --- AI Settings ---
  saveAISettings(settings) {
    this._set(DB_KEYS.AI_SETTINGS, settings);
  },

  getAISettings() {
    return this._get(DB_KEYS.AI_SETTINGS, { geminiApiKey: '' });
  }
};
