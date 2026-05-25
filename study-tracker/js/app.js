import { DEFAULT_SUBJECTS, MOTIVATIONAL_QUOTES, BADGES } from './data.js';

// Application State
let state = {
  subjects: JSON.parse(JSON.stringify(DEFAULT_SUBJECTS)), // deep copy initial configuration
  streak: { count: 0, lastStudyDate: null },
  examDate: null,
  theme: 'dark', // default to premium dark mode
  unlockedBadges: [],
  currentQuoteIndex: 0
};

// Keep track of subjects completed in this session to prevent double confetti on reload
let sessionCompletedSubjects = new Set();

// Initialize the Application
function init() {
  loadState();
  initTheme();
  selectRandomQuote();
  checkStreakValidity();
  renderApp();
  setupGlobalEventListeners();
}

// Load state from localStorage
function loadState() {
  const savedState = localStorage.getItem('study_tracker_state');
  if (savedState) {
    try {
      const parsed = JSON.parse(savedState);
      
      // Merge subjects to ensure new structure compatibility
      Object.keys(state.subjects).forEach(key => {
        if (parsed.subjects && parsed.subjects[key]) {
          state.subjects[key].chapters = parsed.subjects[key].chapters || [];
        }
      });
      
      if (parsed.streak) state.streak = parsed.streak;
      if (parsed.examDate) state.examDate = parsed.examDate;
      if (parsed.theme) state.theme = parsed.theme;
      if (parsed.unlockedBadges) state.unlockedBadges = parsed.unlockedBadges;
    } catch (e) {
      console.error("Error parsing saved state:", e);
    }
  } else {
    // If no state, set a default exam date 30 days from now
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 30);
    state.examDate = defaultDate.toISOString().split('T')[0];
  }
}

// Save state to localStorage
function saveState() {
  localStorage.setItem('study_tracker_state', JSON.stringify(state));
}

// Initialize Theme
function initTheme() {
  if (state.theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

// Select a random quote on startup
function selectRandomQuote() {
  state.currentQuoteIndex = Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length);
}

// Check if streak is still active or expired (more than 48 hours since last study)
function checkStreakValidity() {
  if (!state.streak.lastStudyDate) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lastDate = new Date(state.streak.lastStudyDate);
  lastDate.setHours(0, 0, 0, 0);

  const diffTime = Math.abs(today - lastDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  // If more than 1 day has passed (e.g. day after yesterday), streak resets to 0
  if (diffDays > 1) {
    state.streak.count = 0;
    saveState();
  }
}

// Calculate Overall Statistics
function getOverallStats() {
  let totalChaptersGenerated = 0;
  let totalChaptersCompleted = 0;

  Object.values(state.subjects).forEach(sub => {
    if (sub.chapters && sub.chapters.length > 0) {
      totalChaptersGenerated += sub.chapters.length;
      totalChaptersCompleted += sub.chapters.filter(ch => ch.completed).length;
    }
  });

  const pendingChapters = totalChaptersGenerated - totalChaptersCompleted;
  const progressPercent = totalChaptersGenerated > 0 
    ? Math.round((totalChaptersCompleted / totalChaptersGenerated) * 100) 
    : 0;

  return {
    totalGenerated: totalChaptersGenerated,
    totalCompleted: totalChaptersCompleted,
    pending: pendingChapters,
    progress: progressPercent
  };
}

// Check and unlock new badges dynamically
function checkBadges(stats) {
  let newUnlocks = [];

  // Helper to add badge
  const unlock = (badgeId) => {
    if (!state.unlockedBadges.includes(badgeId)) {
      state.unlockedBadges.push(badgeId);
      newUnlocks.push(badgeId);
    }
  };

  // Badge 1: First Step (At least 1 chapter completed)
  if (stats.totalCompleted >= 1) {
    unlock("first_step");
  }

  // Badge 2: Halfway Hero (Overall completion >= 50% AND at least 5 chapters total generated)
  if (stats.progress >= 50 && stats.totalGenerated >= 5) {
    unlock("halfway_hero");
  }

  // Badge 3: Streak Starter (Streak >= 3)
  if (state.streak.count >= 3) {
    unlock("streak_starter");
  }

  // Badges 4 & 5: Subject Masters (Maths, Science completed 100%)
  const mathsCh = state.subjects.maths.chapters;
  if (mathsCh.length > 0 && mathsCh.every(c => c.completed)) {
    unlock("maths_master");
  }

  const scienceCh = state.subjects.science.chapters;
  if (scienceCh.length > 0 && scienceCh.every(c => c.completed)) {
    unlock("science_sage");
  }

  // Badge 6: Perfect Score (100% completed on ALL generated subjects - must have at least 2 subjects generated)
  const generatedSubjects = Object.values(state.subjects).filter(sub => sub.chapters.length > 0);
  if (generatedSubjects.length >= 2 && generatedSubjects.every(sub => sub.chapters.every(c => c.completed))) {
    unlock("perfect_score");
  }

  if (newUnlocks.length > 0) {
    saveState();
    newUnlocks.forEach(badgeId => {
      const b = BADGES.find(x => x.id === badgeId);
      showBadgeToast(b);
    });
  }
}

// Show a beautiful toast notification when a badge is unlocked
function showBadgeToast(badge) {
  const toastContainer = document.getElementById('toast-container');
  if (!toastContainer) return;

  const toast = document.createElement('div');
  toast.className = `glass-panel animate-fade-in-up flex items-center p-4 mb-3 rounded-2xl shadow-xl border border-yellow-500/30 max-w-sm transition-all duration-500 ease-out transform opacity-0`;
  
  toast.innerHTML = `
    <div class="mr-4 flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-yellow-500/20">
      <i data-lucide="award" class="w-6 h-6"></i>
    </div>
    <div class="flex-grow">
      <h4 class="font-bold text-slate-800 dark:text-white text-sm">Achievement Unlocked! 🎉</h4>
      <p class="text-xs text-yellow-600 dark:text-yellow-400 font-semibold">${badge.name}</p>
      <p class="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">${badge.description}</p>
    </div>
    <button class="ml-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none" onclick="this.parentElement.remove()">
      <i data-lucide="x" class="w-4 h-4"></i>
    </button>
  `;

  toastContainer.appendChild(toast);
  lucide.createIcons({ attrs: { class: 'lucide-custom' } });
  
  // Force reflow and show
  setTimeout(() => {
    toast.classList.remove('opacity-0');
    toast.classList.add('opacity-100');
  }, 50);

  // Play a soft sound if possible (or trigger canvas confetti)
  triggerConfetti();

  // Auto remove after 6 seconds
  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-[-10px]');
    setTimeout(() => toast.remove(), 500);
  }, 6000);
}

// Trigger standard Canvas Confetti explosion
function triggerConfetti() {
  if (typeof confetti === 'function') {
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.75 },
      colors: ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#3b82f6', '#f43f5e']
    });
  }
}

// Main Render Function
export function renderApp() {
  const stats = getOverallStats();
  
  // Check achievements after state modifications
  checkBadges(stats);

  renderNavbar();
  renderDashboard(stats);
  renderQuoteBanner();
  renderSubjectGrid();
  renderBadgesPanel();

  // Replace Lucide Icon placeholders with rich SVGs
  lucide.createIcons();
}

// 1. Render Header/Navbar
function renderNavbar() {
  const navbar = document.getElementById('navbar-container');
  if (!navbar) return;

  navbar.innerHTML = `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
          <i data-lucide="sparkles" class="w-5 h-5"></i>
        </div>
        <div>
          <span class="font-extrabold text-xl tracking-tight bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">Antigravity Study Tracker</span>
          <span class="hidden sm:inline-block ml-2 text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-full font-medium">Class 9</span>
        </div>
      </div>

      <div class="flex items-center gap-4">
        <!-- Daily Streak Counter -->
        <div class="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 font-semibold text-sm">
          <i data-lucide="zap" class="w-4 h-4 fill-amber-500 streak-pulse"></i>
          <span>${state.streak.count} Day Streak</span>
        </div>

        <!-- Light/Dark Mode Toggle -->
        <button id="theme-toggle" class="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-400">
          <i data-lucide="${state.theme === 'dark' ? 'sun' : 'moon'}" class="w-4 h-4"></i>
        </button>
      </div>
    </div>
  `;

  // Attach event listener for theme toggle
  document.getElementById('theme-toggle').addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    saveState();
    initTheme();
    renderApp();
  });
}

// 2. Render Dashboard Overview
function renderDashboard(stats) {
  const dashboard = document.getElementById('dashboard-container');
  if (!dashboard) return;

  // Countdown calculations
  let countdownHTML = '';
  if (state.examDate) {
    const exam = new Date(state.examDate);
    exam.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const diffTime = exam - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let countdownText = "";
    let alertColor = "text-indigo-600 dark:text-indigo-400";
    
    if (diffDays > 0) {
      countdownText = `${diffDays} Day${diffDays > 1 ? 's' : ''} Left`;
      if (diffDays <= 7) alertColor = "text-rose-500 dark:text-rose-400 animate-pulse";
    } else if (diffDays === 0) {
      countdownText = "Exams Start Today! 🚀";
      alertColor = "text-amber-500 font-bold animate-bounce";
    } else {
      countdownText = "Exams Completed!";
      alertColor = "text-slate-500";
    }

    countdownHTML = `
      <div class="flex flex-col items-center sm:items-start">
        <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider">Exam Countdown</span>
        <div class="flex items-center gap-2 mt-1">
          <i data-lucide="calendar" class="w-5 h-5 text-indigo-500"></i>
          <span class="font-extrabold text-2xl ${alertColor}">${countdownText}</span>
        </div>
        <button id="btn-edit-exam" class="mt-2 text-xs font-semibold text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300 flex items-center gap-1 hover:underline">
          <i data-lucide="edit-3" class="w-3 h-3"></i> Set target date
        </button>
      </div>
    `;
  } else {
    countdownHTML = `
      <div class="flex flex-col items-center sm:items-start">
        <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider">Exam Countdown</span>
        <button id="btn-edit-exam" class="mt-2 px-3 py-1 text-xs font-semibold bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-500/20 transition-all flex items-center gap-1">
          <i data-lucide="calendar-plus" class="w-3.5 h-3.5"></i> Set Exam Date
        </button>
      </div>
    `;
  }

  // Draw circle ring metrics SVG
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (stats.progress / 100) * circumference;

  dashboard.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-12 gap-6">
      
      <!-- Progress Ring Segment -->
      <div class="md:col-span-4 glass-panel rounded-3xl p-6 flex items-center gap-6 justify-center md:justify-start">
        <div class="relative w-24 h-24 flex-shrink-0">
          <svg class="w-full h-full transform -rotate-90">
            <!-- Background circle -->
            <circle cx="48" cy="48" r="${radius}" stroke="currentColor" stroke-width="8" class="text-slate-100 dark:text-slate-800" fill="transparent" />
            <!-- Foreground circle with gradient stroke -->
            <circle cx="48" cy="48" r="${radius}" stroke="url(#progress-gradient)" stroke-width="8" stroke-dasharray="${circumference}" stroke-dashoffset="${strokeDashoffset}" stroke-linecap="round" fill="transparent" class="transition-all duration-1000 ease-out" />
          </svg>
          <!-- Gradient Definition -->
          <svg class="w-0 h-0 absolute">
            <defs>
              <linearGradient id="progress-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#818cf8" />
                <stop offset="100%" stop-color="#c084fc" />
              </linearGradient>
            </defs>
          </svg>
          <div class="absolute inset-0 flex items-center justify-center flex-col">
            <span class="font-extrabold text-2xl text-slate-800 dark:text-white">${stats.progress}%</span>
            <span class="text-[9px] text-slate-400 uppercase tracking-widest font-bold">Done</span>
          </div>
        </div>

        <div>
          <h3 class="font-bold text-lg text-slate-800 dark:text-white leading-tight">Overall Progress</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            You've completed <span class="font-bold text-indigo-600 dark:text-indigo-400">${stats.totalCompleted}</span> out of <span class="font-bold text-slate-700 dark:text-slate-300">${stats.totalGenerated}</span> chapters. Keep going!
          </p>
        </div>
      </div>

      <!-- Stats Grid Segment -->
      <div class="md:col-span-5 grid grid-cols-2 gap-4">
        <div class="glass-panel rounded-3xl p-5 flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-500">
            <i data-lucide="check-circle-2" class="w-6 h-6"></i>
          </div>
          <div>
            <span class="block text-2xl font-extrabold text-slate-800 dark:text-white">${stats.totalCompleted}</span>
            <span class="text-xs text-slate-500 dark:text-slate-400 font-medium">Completed Chapters</span>
          </div>
        </div>

        <div class="glass-panel rounded-3xl p-5 flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500">
            <i data-lucide="clock" class="w-6 h-6"></i>
          </div>
          <div>
            <span class="block text-2xl font-extrabold text-slate-800 dark:text-white">${stats.pending}</span>
            <span class="text-xs text-slate-500 dark:text-slate-400 font-medium">Pending Chapters</span>
          </div>
        </div>
      </div>

      <!-- Countdown Segment -->
      <div class="md:col-span-3 glass-panel rounded-3xl p-6 flex flex-col justify-center items-center sm:items-start">
        ${countdownHTML}
      </div>

    </div>
  `;

  // Bind Target Exam Date Picker Listener
  const editExamBtn = document.getElementById('btn-edit-exam');
  if (editExamBtn) {
    editExamBtn.addEventListener('click', (e) => {
      // Replace button with an inline date selector
      const parent = editExamBtn.parentElement;
      const originalContent = parent.innerHTML;
      
      parent.innerHTML = `
        <div class="flex items-center gap-2 mt-2 w-full">
          <input type="date" id="exam-date-picker" value="${state.examDate || ''}" class="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-2 py-1 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-white w-full" />
          <button id="exam-date-save" class="px-2.5 py-1 bg-indigo-500 text-white rounded-lg text-xs font-semibold hover:bg-indigo-600 transition-colors">Save</button>
        </div>
      `;
      
      const picker = document.getElementById('exam-date-picker');
      const saveBtn = document.getElementById('exam-date-save');
      
      // Auto focus on date input
      picker.focus();

      saveBtn.addEventListener('click', () => {
        if (picker.value) {
          state.examDate = picker.value;
          saveState();
          renderApp();
        } else {
          parent.innerHTML = originalContent;
          renderApp();
        }
      });
      
      // Also save on Enter press
      picker.addEventListener('keydown', (evt) => {
        if (evt.key === 'Enter') {
          if (picker.value) {
            state.examDate = picker.value;
            saveState();
            renderApp();
          }
        }
      });
    });
  }
}

// 3. Render Motivational Quote Banner
function renderQuoteBanner() {
  const quoteContainer = document.getElementById('quote-container');
  if (!quoteContainer) return;

  const current = MOTIVATIONAL_QUOTES[state.currentQuoteIndex];

  quoteContainer.innerHTML = `
    <div class="glass-panel rounded-3xl p-5 border border-indigo-500/10 dark:border-indigo-500/20 relative overflow-hidden flex items-center justify-between">
      <!-- Background glowing decorative blobs -->
      <div class="absolute -right-16 -top-16 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl"></div>
      <div class="absolute -left-16 -bottom-16 w-32 h-32 bg-violet-500/10 rounded-full blur-2xl"></div>
      
      <div class="flex items-center gap-4 relative z-10 w-full sm:w-auto">
        <div class="w-10 h-10 rounded-2xl bg-indigo-500/10 dark:bg-indigo-500/25 flex items-center justify-center text-indigo-500 dark:text-indigo-400 flex-shrink-0">
          <i data-lucide="quote" class="w-5 h-5"></i>
        </div>
        <div class="pr-6">
          <blockquote class="italic text-slate-700 dark:text-slate-300 font-medium text-sm leading-relaxed">
            "${current.quote}"
          </blockquote>
          <cite class="block text-xs font-bold text-slate-400 dark:text-slate-500 mt-1 not-italic">— ${current.author}</cite>
        </div>
      </div>

      <button id="btn-next-quote" class="flex-shrink-0 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" title="Get another motivating quote">
        <i data-lucide="refresh-cw" class="w-4 h-4"></i>
      </button>
    </div>
  `;

  // Attach next quote listener
  document.getElementById('btn-next-quote').addEventListener('click', () => {
    let nextIdx = state.currentQuoteIndex;
    // ensure we don't repeat the same quote consecutively
    while (nextIdx === state.currentQuoteIndex) {
      nextIdx = Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length);
    }
    state.currentQuoteIndex = nextIdx;
    renderQuoteBanner();
    lucide.createIcons();
  });
}

// 4. Render Subject Cards Grid
function renderSubjectGrid() {
  const grid = document.getElementById('subjects-grid');
  if (!grid) return;

  grid.innerHTML = '';

  Object.entries(state.subjects).forEach(([key, sub]) => {
    const card = document.createElement('div');
    // Combine responsive layout borders, animations, custom theme glows
    card.className = `glass-panel rounded-3xl p-6 border-2 ${sub.border} ${sub.gradient} ${sub.glow} card-glow relative flex flex-col h-full min-h-[380px] shadow-sm animate-fade-in-up`;
    
    // Calculate subject completed stats
    const totalChapters = sub.chapters ? sub.chapters.length : 0;
    const completedChapters = totalChapters > 0 ? sub.chapters.filter(ch => ch.completed).length : 0;
    const progress = totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0;

    // Check if fully completed and celebrate with session state
    if (totalChapters > 0 && completedChapters === totalChapters) {
      if (!sessionCompletedSubjects.has(key)) {
        sessionCompletedSubjects.add(key);
        // Delay slightly for render transition and explosion!
        setTimeout(() => triggerConfetti(), 150);
      }
    } else {
      sessionCompletedSubjects.delete(key);
    }

    // Dynamic layout inside cards depending on whether chapters are generated
    let innerContent = '';
    if (totalChapters === 0) {
      // Empty/Landing checklist state - input box to generate
      innerContent = `
        <div class="flex-grow flex flex-col justify-center items-center py-6 text-center">
          <div class="w-14 h-14 rounded-full bg-slate-200/50 dark:bg-slate-800/50 flex items-center justify-center text-slate-400 dark:text-slate-500 mb-4">
            <i data-lucide="plus-circle" class="w-7 h-7"></i>
          </div>
          <h4 class="font-bold text-sm text-slate-700 dark:text-slate-300">Set Syllabus Chapters</h4>
          <p class="text-xs text-slate-400 dark:text-slate-500 max-w-[200px] mt-1 leading-relaxed">Enter the total number of chapters to auto-create a checklist.</p>
          
          <div class="flex items-center gap-2 mt-4 w-full max-w-[220px]">
            <input type="number" id="input-total-${key}" min="1" max="100" placeholder="e.g. 10" class="custom-input bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs px-3 py-2 rounded-xl text-center font-bold text-slate-800 dark:text-white flex-grow min-w-0" />
            <button data-subject="${key}" class="btn-generate-checklist px-3 py-2 ${sub.accent} text-white rounded-xl text-xs font-bold shadow-md hover:opacity-95 transition-all">Go</button>
          </div>
        </div>
      `;
    } else {
      // Active Checklist state
      const isComplete = progress === 100;
      
      // Render chapter list elements
      let checklistHTML = '';
      sub.chapters.forEach(ch => {
        checklistHTML += `
          <div class="flex items-center justify-between p-2 rounded-xl bg-white/40 dark:bg-slate-900/30 border border-slate-200/10 hover:bg-white/60 dark:hover:bg-slate-900/50 transition-colors group">
            <div class="flex items-center gap-2.5 flex-grow min-w-0">
              <label class="custom-checkbox flex items-center flex-shrink-0" style="color: ${isComplete ? '#10b981' : getAccentColorHex(key)}">
                <input type="checkbox" class="chapter-chk-box" data-subject="${key}" data-chapter-id="${ch.id}" ${ch.completed ? 'checked' : ''} />
                <span class="checkmark"></span>
              </label>
              
              <!-- Editable Chapter Title Span -->
              <span class="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate cursor-pointer hover:text-indigo-500 dark:hover:text-indigo-400 hover:underline flex-grow pr-2 py-0.5 chapter-title-span" data-subject="${key}" data-chapter-id="${ch.id}" title="Double click to rename">
                ${ch.name}
              </span>
            </div>
            
            <div class="flex items-center gap-1.5 flex-shrink-0 opacity-40 group-hover:opacity-100 transition-opacity">
              <!-- Edit Button -->
              <button class="btn-rename-chapter p-1 text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400 focus:outline-none" data-subject="${key}" data-chapter-id="${ch.id}">
                <i data-lucide="edit-2" class="w-3 h-3"></i>
              </button>
            </div>
          </div>
        `;
      });

      innerContent = `
        <!-- Stats summary row -->
        <div class="flex items-center justify-between text-xs font-semibold mb-3">
          <span class="text-slate-400">${completedChapters}/${totalChapters} Chapters Done</span>
          <span class="${sub.textAccent} font-bold">${progress}%</span>
        </div>

        <!-- Subject Progress Bar -->
        <div class="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-4 border border-slate-200/10">
          <div class="h-full rounded-full transition-all duration-700 ease-out ${sub.accent}" style="width: ${progress}%"></div>
        </div>

        <!-- Checklist Container -->
        <div class="flex-grow overflow-y-auto pr-1 space-y-2 max-h-[220px]">
          ${checklistHTML}
        </div>

        <!-- Footer / Reset Control -->
        <div class="mt-4 pt-3 border-t border-slate-200/40 dark:border-slate-800/40 flex items-center justify-between">
          <div class="text-[10px] text-slate-400 font-medium">Double-click names to rename</div>
          <button data-subject="${key}" class="btn-reset-subject text-xs font-bold text-rose-500 hover:text-rose-600 flex items-center gap-1 hover:underline">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Clear Chapters
          </button>
        </div>
      `;
    }

    card.innerHTML = `
      <!-- Subject Header -->
      <div class="flex items-center justify-between mb-4">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-2xl ${sub.accent} bg-opacity-10 flex items-center justify-center ${sub.textAccent}">
            <i data-lucide="${sub.icon}" class="w-5.5 h-5.5"></i>
          </div>
          <div>
            <h3 class="font-extrabold text-slate-800 dark:text-white text-base">${sub.name}</h3>
            <p class="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">Class 9 Syllabus</p>
          </div>
        </div>

        <!-- Completion Medal -->
        ${progress === 100 && totalChapters > 0 ? `
          <div class="w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500 animate-bounce" title="Subject completed! 🎉">
            <i data-lucide="award" class="w-4 h-4"></i>
          </div>
        ` : ''}
      </div>

      <!-- Core Content -->
      ${innerContent}
    `;

    grid.appendChild(card);
  });

  // Attach button event listeners to new subject elements
  attachSubjectCardListeners();
}

// Helper to translate subject theme color name to standard hex code
function getAccentColorHex(subKey) {
  const map = {
    maths: '#6366f1',
    science: '#14b8a6',
    sst: '#f97316',
    hindi: '#f43f5e',
    english: '#3b82f6',
    sanskrit: '#ef4444'
  };
  return map[subKey] || '#6366f1';
}

// 5. Render Achievement Badges Panel
function renderBadgesPanel() {
  const badgesContainer = document.getElementById('badges-container');
  if (!badgesContainer) return;

  badgesContainer.innerHTML = '';

  BADGES.forEach(badge => {
    const isUnlocked = state.unlockedBadges.includes(badge.id);
    const item = document.createElement('div');
    
    item.className = `glass-panel rounded-2xl p-4 flex items-center gap-4 relative overflow-hidden transition-all duration-300 ${
      isUnlocked 
        ? `border border-yellow-500/30 bg-gradient-to-br from-yellow-500/5 to-amber-500/5 ${badge.glow}` 
        : 'opacity-40 select-none border border-slate-200/30 dark:border-slate-800/30'
    }`;

    item.innerHTML = `
      ${isUnlocked ? '<div class="absolute inset-0 badge-shine pointer-events-none"></div>' : ''}
      
      <div class="w-12 h-12 rounded-full flex-shrink-0 flex items-center justify-center text-white ${
        isUnlocked 
          ? 'bg-gradient-to-br from-yellow-400 to-amber-500 shadow-md shadow-yellow-500/20' 
          : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
      }">
        <i data-lucide="${badge.icon}" class="w-6 h-6"></i>
      </div>

      <div>
        <div class="flex items-center gap-1.5">
          <h4 class="font-extrabold text-sm ${isUnlocked ? 'text-slate-800 dark:text-white' : 'text-slate-400 dark:text-slate-500'}">${badge.name}</h4>
          ${isUnlocked ? `
            <span class="text-[9px] bg-yellow-500/20 text-yellow-600 dark:text-yellow-400 font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider">Unlocked</span>
          ` : ''}
        </div>
        <p class="text-[11px] ${isUnlocked ? 'text-slate-500 dark:text-slate-400' : 'text-slate-400 dark:text-slate-600'} leading-snug mt-0.5">${badge.description}</p>
      </div>
    `;

    badgesContainer.appendChild(item);
  });
}

// Bind active dynamic elements inside Subject Cards
function attachSubjectCardListeners() {
  // A. Generate Checklist Click
  document.querySelectorAll('.btn-generate-checklist').forEach(btn => {
    btn.addEventListener('click', () => {
      const subjectKey = btn.getAttribute('data-subject');
      const input = document.getElementById(`input-total-${subjectKey}`);
      if (!input) return;

      const numVal = parseInt(input.value);
      if (isNaN(numVal) || numVal < 1 || numVal > 100) {
        alert("Please enter a valid number of chapters between 1 and 100!");
        return;
      }

      // Generate chapters
      const chapters = [];
      for (let i = 1; i <= numVal; i++) {
        chapters.push({
          id: i,
          name: `Chapter ${i}`,
          completed: false
        });
      }

      state.subjects[subjectKey].chapters = chapters;
      saveState();
      renderApp();
    });
  });

  // B. Chapter Checkbox Change Event
  document.querySelectorAll('.chapter-chk-box').forEach(chk => {
    chk.addEventListener('change', () => {
      const subKey = chk.getAttribute('data-subject');
      const chId = parseInt(chk.getAttribute('data-chapter-id'));
      const isChecked = chk.checked;

      // Find and update chapter status
      const chapter = state.subjects[subKey].chapters.find(c => c.id === chId);
      if (chapter) {
        chapter.completed = isChecked;
        
        // Calculate / update daily study streak if checked
        if (isChecked) {
          updateDailyStreak();
        }
      }

      saveState();
      renderApp();
    });
  });

  // C. Reset Subject (Clear syllabus structure)
  document.querySelectorAll('.btn-reset-subject').forEach(btn => {
    btn.addEventListener('click', () => {
      const subKey = btn.getAttribute('data-subject');
      const confirmReset = confirm(`Are you sure you want to clear all chapters for ${state.subjects[subKey].name}? All names and completion progress will be reset!`);
      if (confirmReset) {
        state.subjects[subKey].chapters = [];
        saveState();
        renderApp();
      }
    });
  });

  // D. Inline Rename Chapter (Triggered via double click or edit button)
  const initiateRename = (subKey, chId, titleSpan) => {
    const parent = titleSpan.parentElement;
    const currentName = titleSpan.innerText.trim();
    
    // Create inline rename input
    const input = document.createElement('input');
    input.type = 'text';
    input.value = currentName;
    input.className = 'text-xs font-semibold px-2 py-0.5 bg-white dark:bg-slate-800 border border-indigo-500 rounded-lg text-slate-800 dark:text-white flex-grow min-w-0 focus:outline-none';
    
    // Replace span with input
    titleSpan.replaceWith(input);
    input.focus();
    input.select();

    const saveRename = () => {
      const newName = input.value.trim();
      if (newName) {
        const chapter = state.subjects[subKey].chapters.find(c => c.id === chId);
        if (chapter) {
          chapter.name = newName;
          saveState();
        }
      }
      renderApp();
    };

    // Save on Blur or Enter
    input.addEventListener('blur', saveRename);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') saveRename();
      if (e.key === 'Escape') renderApp(); // discard
    });
  };

  // Bind double click renaming on spans
  document.querySelectorAll('.chapter-title-span').forEach(span => {
    span.addEventListener('dblclick', () => {
      const subKey = span.getAttribute('data-subject');
      const chId = parseInt(span.getAttribute('data-chapter-id'));
      initiateRename(subKey, chId, span);
    });
  });

  // Bind edit icon rename click
  document.querySelectorAll('.btn-rename-chapter').forEach(btn => {
    btn.addEventListener('click', () => {
      const subKey = btn.getAttribute('data-subject');
      const chId = parseInt(btn.getAttribute('data-chapter-id'));
      const span = btn.closest('div.group').querySelector('.chapter-title-span');
      if (span) initiateRename(subKey, chId, span);
    });
  });
}

// Streak Increment Logic
function updateDailyStreak() {
  const todayStr = new Date().toISOString().split('T')[0];
  
  if (!state.streak.lastStudyDate) {
    // First time studying ever
    state.streak.count = 1;
    state.streak.lastStudyDate = todayStr;
  } else if (state.streak.lastStudyDate === todayStr) {
    // Already studied today, don't increment
    return;
  } else {
    // Check if yesterday
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const lastDate = new Date(state.streak.lastStudyDate);
    lastDate.setHours(0, 0, 0, 0);
    
    const diffTime = Math.abs(today - lastDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      // Consecutive days!
      state.streak.count += 1;
    } else {
      // Streak broken, start fresh
      state.streak.count = 1;
    }
    
    state.streak.lastStudyDate = todayStr;
  }
  
  saveState();
}

// Global Event Listeners Setup
function setupGlobalEventListeners() {
  // Optional: Global hotkeys or triggers could be added here
}

// Kickstart on DOM Content Loaded
document.addEventListener('DOMContentLoaded', init);
