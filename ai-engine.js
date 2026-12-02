/**
 * CareerX AI Engine
 * Provides personalized career analysis, top 5 career mapping, gap identification,
 * 30/60/90-day roadmap generation, resume optimization, interview feedback,
 * and CareerX Mentor responses based on the student's actual profile.
 * Supports optional Gemini API integration with a rich built-in engine fallback.
 */

const CAREER_DATABASE = [
  {
    id: 'swe-fullstack',
    role: 'Full-Stack Software Engineer',
    fields: ['Full-Stack Software Engineering', 'Software Development', 'Web Development'],
    qualifications: 'B.Tech / B.E. / B.Sc in CS, IT, or equivalent practical portfolio',
    requiredTech: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'SQL', 'Git', 'REST APIs', 'Docker'],
    requiredSoft: ['Problem Solving', 'Teamwork', 'Communication', 'Agile Collaboration'],
    demand: 'Very High (22% projected growth)',
    growth: 'Junior SWE → Senior SWE → Tech Lead → Engineering Manager / Principal Architect',
    resources: [
      { title: 'Full Stack Open (University of Helsinki)', url: 'https://fullstackopen.com/en/' },
      { title: 'roadmap.sh — Full Stack Developer', url: 'https://roadmap.sh/full-stack' },
      { title: 'MDN Web Docs', url: 'https://developer.mozilla.org/' }
    ]
  },
  {
    id: 'data-scientist',
    role: 'Data Scientist / ML Engineer',
    fields: ['Data Science & AI', 'Machine Learning', 'Artificial Intelligence', 'Analytics'],
    qualifications: 'B.Tech / B.Sc in CS, Data Science, Statistics, or Mathematics',
    requiredTech: ['Python', 'SQL', 'Pandas', 'Scikit-Learn', 'Machine Learning', 'Statistics', 'Data Visualization', 'PyTorch'],
    requiredSoft: ['Analytical Thinking', 'Storytelling with Data', 'Curiosity', 'Communication'],
    demand: 'Very High (35% projected growth)',
    growth: 'Junior Data Scientist → ML Engineer → Senior AI Scientist → Head of AI',
    resources: [
      { title: 'Kaggle Learn — Intro to Machine Learning', url: 'https://www.kaggle.com/learn' },
      { title: 'fast.ai — Practical Deep Learning', url: 'https://course.fast.ai/' },
      { title: 'StatQuest with Josh Starmer', url: 'https://statquest.org/' }
    ]
  },
  {
    id: 'cloud-devops',
    role: 'Cloud & DevOps Engineer',
    fields: ['Cloud Computing', 'DevOps', 'Infrastructure', 'Site Reliability'],
    qualifications: 'B.Tech / B.E. in CS/IT + Cloud Certifications (AWS/Azure/GCP)',
    requiredTech: ['Linux', 'Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Terraform', 'Python', 'Git'],
    requiredSoft: ['Troubleshooting', 'Ownership', 'Cross-Team Collaboration', 'Documentation'],
    demand: 'High (20% projected growth)',
    growth: 'Cloud Associate → DevOps Engineer → Site Reliability Engineer → Cloud Architect',
    resources: [
      { title: 'AWS Skill Builder (Free Tier)', url: 'https://explore.skillbuilder.aws/' },
      { title: 'roadmap.sh — DevOps', url: 'https://roadmap.sh/devops' },
      { title: 'KodeKloud Free Labs', url: 'https://kodekloud.com/' }
    ]
  },
  {
    id: 'backend-eng',
    role: 'Backend & API Engineer',
    fields: ['Backend Engineering', 'Full-Stack Software Engineering', 'Software Development'],
    qualifications: 'B.Tech / B.E. / MCA in CS or IT',
    requiredTech: ['Python', 'Java', 'Node.js', 'SQL', 'PostgreSQL', 'Redis', 'REST APIs', 'System Design'],
    requiredSoft: ['Logical Reasoning', 'Attention to Detail', 'Communication', 'Time Management'],
    demand: 'High (19% projected growth)',
    growth: 'Backend Developer → Senior Backend Engineer → Staff Engineer → System Architect',
    resources: [
      { title: 'roadmap.sh — Backend Developer', url: 'https://roadmap.sh/backend' },
      { title: 'System Design Primer (GitHub)', url: 'https://github.com/donnemartin/system-design-primer' }
    ]
  },
  {
    id: 'cybersecurity',
    role: 'Cybersecurity Analyst',
    fields: ['Cybersecurity', 'Network Security', 'Information Security'],
    qualifications: 'B.Tech / B.Sc in CS, IT, or Cybersecurity + Security+ / CEH',
    requiredTech: ['Linux', 'Networking', 'Python', 'SIEM', 'Vulnerability Assessment', 'OWASP', 'Firewalls'],
    requiredSoft: ['Ethical Judgment', 'Analytical Thinking', 'Incident Communication', 'Adaptability'],
    demand: 'Very High (32% projected growth)',
    growth: 'SOC Analyst → Penetration Tester → Security Engineer → CISO',
    resources: [
      { title: 'TryHackMe — Pre-Security Path', url: 'https://tryhackme.com/' },
      { title: 'OWASP Top 10 Guide', url: 'https://owasp.org/www-project-top-ten/' }
    ]
  },
  {
    id: 'product-analyst',
    role: 'Product & Business Analyst',
    fields: ['Product Management', 'Business Analytics', 'Data Science & AI'],
    qualifications: 'Any Engineering / Management / Analytics degree with strong data skills',
    requiredTech: ['SQL', 'Excel', 'Tableau', 'Power BI', 'Python', 'A/B Testing', 'Product Metrics'],
    requiredSoft: ['Communication', 'Stakeholder Management', 'Critical Thinking', 'Presentation'],
    demand: 'High (18% projected growth)',
    growth: 'Business Analyst → Product Analyst → Associate Product Manager → Product Manager',
    resources: [
      { title: 'Mode SQL Tutorial', url: 'https://mode.com/sql-tutorial/' },
      { title: 'Product School Free Resources', url: 'https://productschool.com/resources' }
    ]
  },
  {
    id: 'ui-ux-frontend',
    role: 'Frontend & UI/UX Engineer',
    fields: ['UI/UX Design', 'Frontend Development', 'Full-Stack Software Engineering'],
    qualifications: 'B.Tech / B.Des / B.Sc with a strong interactive portfolio',
    requiredTech: ['HTML/CSS', 'JavaScript', 'React', 'TypeScript', 'Figma', 'Responsive Design', 'Accessibility'],
    requiredSoft: ['Empathy', 'Visual Storytelling', 'Collaboration', 'Attention to Detail'],
    demand: 'High (16% projected growth)',
    growth: 'Frontend Developer → Senior UI Engineer → Design Technologist → Staff Frontend',
    resources: [
      { title: 'web.dev by Google', url: 'https://web.dev/learn' },
      { title: 'Figma Learn Design', url: 'https://www.figma.com/resource-library/design-basics/' }
    ]
  }
];

const CareerAI = {
  normalizeList(input) {
    if (Array.isArray(input)) return input.map(s => s.trim()).filter(Boolean);
    if (!input) return [];
    return input.split(/[,;\n]+/).map(s => s.trim()).filter(Boolean);
  },

  hasSkill(userSkills, target) {
    const t = target.toLowerCase();
    return userSkills.some(s => {
      const sl = s.toLowerCase();
      return sl === t || sl.includes(t) || t.includes(sl);
    });
  },

  analyzeProfile(profile) {
    const techSkills = this.normalizeList(profile.technicalSkills);
    const softSkills = this.normalizeList(profile.softSkills);
    const hasInternship = profile.internshipExperience &&
      !/^(none|no|nil|n\/a|na|-)$/i.test(profile.internshipExperience.trim());
    const projectsList = this.normalizeList(profile.projectsCompleted);
    const certsList = this.normalizeList(profile.certifications).filter(
      c => !/^(none|no|nil|n\/a|na|-)$/i.test(c)
    );
    const hasResume = Boolean(profile.resumeText && profile.resumeText.trim().length > 40);

    // Score each career path
    const scoredCareers = CAREER_DATABASE.map(career => {
      const matchedTech = career.requiredTech.filter(req => this.hasSkill(techSkills, req));
      const missingTech = career.requiredTech.filter(req => !this.hasSkill(techSkills, req));
      const matchedSoft = career.requiredSoft.filter(req => this.hasSkill(softSkills, req));
      const fieldBoost = career.fields.some(f =>
        (profile.preferredCareerField || '').toLowerCase().includes(f.toLowerCase()) ||
        (profile.areasOfInterest || '').toLowerCase().includes(f.toLowerCase())
      ) ? 18 : 0;

      const techRatio = matchedTech.length / career.requiredTech.length;
      const softRatio = matchedSoft.length / career.requiredSoft.length;
      const matchScore = Math.min(96, Math.round(techRatio * 62 + softRatio * 20 + fieldBoost + (projectsList.length > 0 ? 6 : 0)));

      return {
        ...career,
        matchedTech,
        missingTech,
        matchedSoft,
        matchScore
      };
    }).sort((a, b) => b.matchScore - a.matchScore);

    const top5Careers = scoredCareers.slice(0, 5);
    const primaryCareer = top5Careers[0];

    // Calculate readiness dimensions (0-100)
    const techDepth = Math.min(100, Math.round((techSkills.length / 8) * 75 + (primaryCareer.matchedTech.length / primaryCareer.requiredTech.length) * 25));
    const practicalProjects = Math.min(100, projectsList.length * 28 + (hasInternship ? 30 : 0));
    const softScore = Math.min(100, softSkills.length * 18 + 20);
    const industryReadiness = Math.min(100, Math.round(primaryCareer.matchScore * 0.7 + (hasInternship ? 20 : 0) + (certsList.length > 0 ? 10 : 0)));
    const problemSolving = Math.min(100, 35 + (this.hasSkill(techSkills, 'Python') || this.hasSkill(techSkills, 'Java') || this.hasSkill(techSkills, 'C++') || this.hasSkill(techSkills, 'JavaScript') ? 25 : 0) + projectsList.length * 12);
    const profileResume = Math.min(100, (hasResume ? 45 : 15) + (certsList.length > 0 ? 25 : 0) + (profile.currentCareerGoal ? 20 : 0) + (profile.cgpa ? 10 : 0));

    const readinessScore = Math.round(
      (techDepth * 0.25) +
      (practicalProjects * 0.25) +
      (softScore * 0.15) +
      (industryReadiness * 0.15) +
      (problemSolving * 0.10) +
      (profileResume * 0.10)
    );

    let skillLevel = 'Beginner';
    if (readinessScore >= 80) skillLevel = 'Industry-Ready';
    else if (readinessScore >= 60) skillLevel = 'Intermediate';
    else if (readinessScore >= 40) skillLevel = 'Emerging';

    const strongestSkills = [...techSkills.slice(0, 4), ...softSkills.slice(0, 2)];
    const missingIndustrySkills = primaryCareer.missingTech.slice(0, 6);

    const weaknesses = [];
    if (projectsList.length < 2) weaknesses.push('Limited practical, deployed portfolio projects');
    if (!hasInternship) weaknesses.push('No prior industry internship or real-world team experience');
    if (missingIndustrySkills.length > 2) weaknesses.push(`Missing key ${primaryCareer.role} tools (${missingIndustrySkills.slice(0, 3).join(', ')})`);
    if (softSkills.length < 3) weaknesses.push('Under-documented soft skills & communication readiness');
    if (!hasResume) weaknesses.push('Resume not uploaded or lacks detailed impact metrics');
    if (certsList.length === 0) weaknesses.push('No verified industry certifications listed');
    if (weaknesses.length === 0) weaknesses.push('Continue deepening system design & mock interview fluency');

    return {
      readinessScore,
      skillLevel,
      strongestSkills: strongestSkills.length ? strongestSkills : ['Foundational Academic Knowledge'],
      weaknesses,
      missingIndustrySkills,
      suitableOpportunities: top5Careers.slice(0, 3).map(c => c.role),
      recommendedRoles: top5Careers.map(c => ({ role: c.role, match: c.matchScore })),
      dimensions: {
        'Technical Depth': techDepth,
        'Practical Projects': practicalProjects,
        'Soft Skills': softScore,
        'Industry Readiness': industryReadiness,
        'Problem Solving': problemSolving,
        'Profile & Resume': profileResume
      },
      top5Careers,
      summary: `Based on your ${profile.degreeDepartment || 'academic'} background and ${techSkills.length} technical skills, you are currently at the **${skillLevel}** stage (${readinessScore}% Career Readiness). Your strongest alignment is with **${primaryCareer.role}** (${primaryCareer.matchScore}% match).`
    };
  },

  generateGaps(profile, analysis) {
    const gaps = [];
    const techSkills = this.normalizeList(profile.technicalSkills);
    const softSkills = this.normalizeList(profile.softSkills);
    const projectsList = this.normalizeList(profile.projectsCompleted);
    const certsList = this.normalizeList(profile.certifications).filter(c => !/^(none|no|nil|n\/a|na|-)$/i.test(c));
    const hasResume = Boolean(profile.resumeText && profile.resumeText.trim().length > 40);
    const primary = analysis.top5Careers[0];

    if (analysis.missingIndustrySkills.length > 0) {
      gaps.push({
        id: 'gap-tech-stack',
        title: `Missing Core ${primary.role} Skills`,
        whatToImprove: `Build hands-on proficiency in ${analysis.missingIndustrySkills.slice(0, 3).join(', ')}.`,
        whyImportant: `Hiring managers for ${primary.role} roles expect candidates to know these tools to contribute from week one.`,
        howToImprove: `Follow a structured project-based tutorial, build one mini-app using ${analysis.missingIndustrySkills[0]}, and push clean code to GitHub.`,
        resources: primary.resources,
        practicalTask: `Build and deploy a small working feature using ${analysis.missingIndustrySkills[0]} and document it in a README.`,
        deadline: '14 Days'
      });
    }

    if (projectsList.length < 2) {
      gaps.push({
        id: 'gap-projects',
        title: 'Insufficient Practical Portfolio Projects',
        whatToImprove: 'Create at least 2–3 end-to-end, deployed projects that solve real problems.',
        whyImportant: 'For final-year students without internships, projects are the #1 proof of your engineering ability.',
        howToImprove: 'Pick a real-world problem, design the architecture, build it with version control, and deploy it live.',
        resources: [
          { title: 'Frontend Mentor Challenges', url: 'https://www.frontendmentor.io/' },
          { title: 'Build Your Own X (GitHub)', url: 'https://github.com/codecrafters-io/build-your-own-x' }
        ],
        practicalTask: 'Deploy 1 full-stack or data project with a live demo link and architecture diagram.',
        deadline: '21 Days'
      });
    }

    if (softSkills.length < 3 || !this.hasSkill(softSkills, 'Communication')) {
      gaps.push({
        id: 'gap-communication',
        title: 'Communication & Interview Storytelling',
        whatToImprove: 'Strengthen structured verbal communication using the STAR (Situation, Task, Action, Result) framework.',
        whyImportant: 'Technical skills get you the interview; clear communication and confidence get you the offer.',
        howToImprove: 'Practice explaining your projects in 90 seconds without jargon, and record yourself answering HR questions.',
        resources: [
          { title: 'CareerX Interview Prep Module', url: '#interview' }
        ],
        practicalTask: 'Write and rehearse 3 STAR stories based on your college projects or teamwork.',
        deadline: '10 Days'
      });
    }

    if (certsList.length === 0) {
      gaps.push({
        id: 'gap-certifications',
        title: 'Missing Industry-Recognized Certifications',
        whatToImprove: 'Earn 1–2 credible, role-relevant certifications to validate your foundational knowledge.',
        whyImportant: 'Certifications help your resume pass automated ATS filters and signal initiative to recruiters.',
        howToImprove: 'Complete a free or low-cost verified track from AWS, Google, Coursera, or freeCodeCamp.',
        resources: [
          { title: 'freeCodeCamp Certifications', url: 'https://www.freecodecamp.org/' },
          { title: 'Google Career Certificates', url: 'https://grow.google/certificates/' }
        ],
        practicalTask: 'Enroll in one targeted certification and complete the first 2 modules this week.',
        deadline: '30 Days'
      });
    }

    if (!hasResume) {
      gaps.push({
        id: 'gap-profile-resume',
        title: 'Incomplete Resume & Professional Profile',
        whatToImprove: 'Upload your resume and craft an impact-driven summary with quantified project outcomes.',
        whyImportant: 'Recruiters spend an average of 6–8 seconds scanning a resume before deciding to shortlist.',
        howToImprove: 'Use the CareerX Resume Builder to structure your education, skills, and projects with strong action verbs.',
        resources: [
          { title: 'CareerX Resume Builder', url: '#resume' }
        ],
        practicalTask: 'Generate your updated Career Summary and refine 3 project bullet points.',
        deadline: '5 Days'
      });
    }

    gaps.push({
      id: 'gap-interview-prep',
      title: 'Technical & Aptitude Interview Readiness',
      whatToImprove: 'Practice timed problem-solving, core CS/domain fundamentals, and mock HR interviews.',
      whyImportant: 'Consistent timed practice reduces anxiety and builds the speed needed for campus placements.',
      howToImprove: 'Solve 2–3 problems daily and use the CareerX Interview Prep tab for instant feedback.',
      resources: [
        { title: 'NeetCode Roadmap', url: 'https://neetcode.io/' },
        { title: 'IndiaBIX Aptitude Practice', url: 'https://www.indiabix.com/' }
      ],
      practicalTask: 'Complete 1 Technical, 1 HR, and 1 Aptitude session in CareerX Interview Prep.',
      deadline: '7 Days'
    });

    return gaps;
  },

  generateRoadmap(profile, analysis, duration = 30) {
    const primary = analysis.top5Careers[0];
    const missing = analysis.missingIndustrySkills.length ? analysis.missingIndustrySkills : ['System Design', 'Testing'];
    const scale = duration === 90 ? '90-Day Mastery' : duration === 60 ? '60-Day Accelerator' : '30-Day Sprint';

    return {
      title: `${duration}-Day Personalized ${primary.role} Roadmap (${scale})`,
      sections: [
        {
          category: 'Daily Learning Activities',
          items: [
            { id: `rm-${duration}-d1`, text: `Dedicate 60 mins daily to mastering ${missing[0]} fundamentals & syntax` },
            { id: `rm-${duration}-d2`, text: 'Solve 2–3 problem-solving / aptitude questions under a 30-minute timer' },
            { id: `rm-${duration}-d3`, text: 'Read 1 engineering blog post or official documentation page' }
          ]
        },
        {
          category: 'Weekly Challenges',
          items: [
            { id: `rm-${duration}-w1`, text: `Week 1: Build a mini-module using ${missing[0]} and push to GitHub` },
            { id: `rm-${duration}-w2`, text: `Week 2: Integrate ${missing[1] || 'REST APIs'} and write clean unit tests` },
            { id: `rm-${duration}-w3`, text: 'Week 3: Complete 2 full mock interviews (Technical + HR) in CareerX' },
            { id: `rm-${duration}-w4`, text: `Week 4+: Deploy capstone project & apply to 10+ ${primary.role} roles` }
          ]
        },
        {
          category: 'Practical Projects',
          items: [
            { id: `rm-${duration}-p1`, text: `Build a ${primary.role} portfolio project featuring ${missing[0]} & ${profile.technicalSkills[0] || 'Git'}` },
            { id: `rm-${duration}-p2`, text: 'Write a clear README with screenshots, setup steps, and architecture notes' }
          ]
        },
        {
          category: 'Skill Development Exercises',
          items: [
            { id: `rm-${duration}-s1`, text: `Complete hands-on labs for ${missing.slice(0, 2).join(' and ')}` },
            { id: `rm-${duration}-s2`, text: 'Practice explaining your code decisions aloud for 5 minutes' }
          ]
        },
        {
          category: 'Interview Preparation',
          items: [
            { id: `rm-${duration}-i1`, text: 'Prepare 5 STAR-method behavioral answers for HR rounds' },
            { id: `rm-${duration}-i2`, text: `Review top 20 ${primary.role} technical interview questions` }
          ]
        },
        {
          category: 'Resume Improvement',
          items: [
            { id: `rm-${duration}-r1`, text: 'Update Resume Career Summary & quantify project achievements' },
            { id: `rm-${duration}-r2`, text: 'Optimize LinkedIn headline, About section, and featured project links' }
          ]
        }
      ]
    };
  },

  optimizeResume(profile, rawResumeText) {
    const tech = this.normalizeList(profile.technicalSkills);
    const soft = this.normalizeList(profile.softSkills);
    const projects = this.normalizeList(profile.projectsCompleted);
    const text = (rawResumeText || profile.resumeText || '').trim();

    const missingSections = [];
    if (!/summary|objective|about/i.test(text)) missingSections.push('Professional Career Summary');
    if (!/project/i.test(text) && projects.length === 0) missingSections.push('Detailed Projects Section');
    if (!/github|linkedin|portfolio/i.test(text)) missingSections.push('GitHub / LinkedIn / Portfolio Links');
    if (!/\d+%|\d+\+/.test(text)) missingSections.push('Quantified Impact Metrics (e.g., latency reduced, users served)');

    const careerSummary = `${profile.degreeDepartment || 'Final-year'} student at ${profile.collegeName || 'University'} (Class of ${profile.graduationYear || '2026'}) aiming for ${profile.preferredCareerField || 'Software Engineering'} roles. Skilled in ${tech.slice(0, 5).join(', ') || 'core programming'}, with hands-on experience building ${projects[0] || 'academic and personal projects'}. Passionate about ${profile.areasOfInterest || 'solving real-world problems with technology'}.`;

    const improvedBullets = projects.length
      ? projects.map(p => `• Designed and built "${p}" using ${tech.slice(0, 3).join(', ') || 'modern tools'}, focusing on clean architecture and usability.`)
      : ['• Add your academic or personal projects here with the tools used and the problem solved (never invent fake projects).'];

    const linkedinTips = [
      `Headline: "${profile.degreeDepartment || 'CS'} '26 | Aspiring ${profile.preferredCareerField || 'Software Engineer'} | ${tech.slice(0, 3).join(' • ')}"`,
      'Add a custom banner and a clear, friendly headshot.',
      'Pin your top 2 GitHub repositories or live project demos in the "Featured" section.',
      `List your verified skills (${tech.slice(0, 6).join(', ')}) and ask a teammate or professor for 1–2 endorsements.`
    ];

    return {
      missingSections: missingSections.length ? missingSections : ['No major structural sections missing — focus on quantifying impact!'],
      careerSummary,
      improvedBullets,
      linkedinTips
    };
  },

  evaluateInterviewAnswer(question, answer) {
    const trimmed = (answer || '').trim();
    if (trimmed.length < 20) {
      return {
        score: 35,
        feedback: 'Your answer is quite brief. Try expanding with a specific example, the tools or approach you used, and the final outcome (aim for 4–6 sentences).'
      };
    }
    let score = 60;
    const tips = [];
    if (trimmed.length > 120) score += 15;
    else tips.push('Add a bit more detail on your thought process.');

    if (/situation|task|action|result|built|designed|implemented|solved|improved/i.test(trimmed)) {
      score += 15;
    } else {
      tips.push('Use strong action verbs (e.g., "designed", "implemented", "resolved") and mention the result.');
    }

    if (/\d+|percent|%|faster|reduced|team/i.test(trimmed)) {
      score += 10;
    } else {
      tips.push('Where possible, include a concrete metric or team outcome.');
    }

    return {
      score: Math.min(98, score),
      feedback: tips.length === 0
        ? 'Great structured response! Clear, confident, and outcome-focused.'
        : `Good start! To make this interview-ready: ${tips.join(' ')}`
    };
  },

  async askMentor(question, profile, analysis, apiKey = '') {
    // Optional live Gemini API call if user provided a key
    if (apiKey && apiKey.trim().length > 10) {
      try {
        const prompt = `You are CareerX Mentor, a supportive, realistic AI career coach for a final-year student.
Student Profile:
- Name: ${profile.studentName}
- Degree: ${profile.degreeDepartment} (${profile.graduationYear})
- Technical Skills: ${this.normalizeList(profile.technicalSkills).join(', ')}
- Soft Skills: ${this.normalizeList(profile.softSkills).join(', ')}
- Projects: ${profile.projectsCompleted}
- Preferred Field: ${profile.preferredCareerField}
- Goal: ${profile.currentCareerGoal}
- Career Readiness Score: ${analysis.readinessScore}%
- Missing Skills: ${analysis.missingIndustrySkills.join(', ')}

Student Question: "${question}"
Give a concise, encouraging, actionable answer (max 150 words) tailored to their exact profile. Never invent fake qualifications.`;

        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey.trim())}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });
        if (res.ok) {
          const data = await res.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) return text;
        }
      } catch (e) {
        console.warn('Gemini API fallback to built-in mentor:', e);
      }
    }

    // Built-in intelligent profile-aware mentor
    const q = question.toLowerCase();
    const primary = analysis.top5Careers[0];
    const missing = analysis.missingIndustrySkills.slice(0, 3).join(', ') || 'System Design & Testing';

    if (q.includes('suitable') || q.includes('which career')) {
      return `Based on your ${profile.degreeDepartment || 'academic'} background and skills (${this.normalizeList(profile.technicalSkills).slice(0, 4).join(', ')}), your strongest match is **${primary.role}** (${primary.matchScore}% match), followed by **${analysis.top5Careers[1].role}** (${analysis.top5Careers[1].matchScore}%). You already have a solid foundation—focusing on ${missing} will make you highly competitive.`;
    }
    if (q.includes('missing') || q.includes('gap')) {
      return `Right now, your biggest skill gaps for **${primary.role}** are **${missing}**. Additionally, ${analysis.weaknesses[0].toLowerCase()}. Check the **Find Your Gaps & Fix Them** tab for a step-by-step action plan with deadlines!`;
    }
    if (q.includes('weakness') || q.includes('improve')) {
      return `To turn your weaknesses into strengths: 1) Pick **${analysis.missingIndustrySkills[0] || 'a core framework'}** and build one small feature this week. 2) Practice explaining your projects using the STAR method in the **Interview Prep** tab. Consistency beats intensity—30 minutes a day will raise your ${analysis.readinessScore}% readiness score fast.`;
    }
    if (q.includes('next') || q.includes('learn')) {
      return `Your #1 next step is learning **${analysis.missingIndustrySkills[0] || primary.requiredTech[0]}**. Follow your **Learning Roadmap** (30/60/90-day plan) and pair it with a practical mini-project so you can showcase it on GitHub and your resume.`;
    }
    if (q.includes('placement') || q.includes('interview')) {
      return `For placements: 1) Solve 2–3 aptitude/coding problems daily. 2) Prepare 5 STAR stories from your projects (${profile.projectsCompleted || 'college work'}). 3) Use the **Interview Prep** tab here to practice Technical & HR questions and get instant feedback.`;
    }
    if (q.includes('project')) {
      return `Build a **${primary.role}** capstone project that combines your current skills (${this.normalizeList(profile.technicalSkills).slice(0, 2).join(', ') || 'Python/JS'}) with **${analysis.missingIndustrySkills[0] || 'a modern database & API'}**. Deploy it live and add a clean README with screenshots.`;
    }
    return `Hi ${profile.studentName || 'there'}! Your current Career Readiness is **${analysis.readinessScore}%** (${analysis.skillLevel}) for **${primary.role}**. Focus on closing your top gap (**${missing}**), completing your weekly roadmap tasks, and refining your resume. Ask me about missing skills, projects, placements, or what to learn next!`;
  }
};
