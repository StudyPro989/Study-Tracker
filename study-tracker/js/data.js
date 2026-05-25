// Subject configurations with beautiful, harmonious color palettes, gradients, and Lucide icons
export const DEFAULT_SUBJECTS = {
  maths: {
    name: "Maths",
    icon: "calculator",
    gradient: "from-violet-500/10 to-indigo-500/10 dark:from-violet-500/20 dark:to-indigo-500/20",
    border: "border-indigo-500/30 dark:border-indigo-500/40",
    accent: "bg-indigo-600 dark:bg-indigo-500",
    textAccent: "text-indigo-600 dark:text-indigo-400",
    glow: "shadow-indigo-500/10 dark:shadow-indigo-500/20",
    chapters: []
  },
  science: {
    name: "Science",
    icon: "flask-conical",
    gradient: "from-emerald-500/10 to-teal-500/10 dark:from-emerald-500/20 dark:to-teal-500/20",
    border: "border-teal-500/30 dark:border-teal-500/40",
    accent: "bg-teal-600 dark:bg-teal-500",
    textAccent: "text-teal-600 dark:text-teal-400",
    glow: "shadow-teal-500/10 dark:shadow-teal-500/20",
    chapters: []
  },
  sst: {
    name: "SST",
    icon: "globe",
    gradient: "from-amber-500/10 to-orange-500/10 dark:from-amber-500/20 dark:to-orange-500/20",
    border: "border-orange-500/30 dark:border-orange-500/40",
    accent: "bg-orange-600 dark:bg-orange-500",
    textAccent: "text-orange-600 dark:text-orange-400",
    glow: "shadow-orange-500/10 dark:shadow-orange-500/20",
    chapters: []
  },
  hindi: {
    name: "Hindi",
    icon: "pen-tool", // Lucide doesn't have Devanagari, so we use a beautiful pen tool
    gradient: "from-rose-500/10 to-pink-500/10 dark:from-rose-500/20 dark:to-pink-500/20",
    border: "border-rose-500/30 dark:border-rose-500/40",
    accent: "bg-rose-600 dark:bg-rose-500",
    textAccent: "text-rose-600 dark:text-rose-400",
    glow: "shadow-rose-500/10 dark:shadow-rose-500/20",
    chapters: []
  },
  english: {
    name: "English",
    icon: "book-open",
    gradient: "from-sky-500/10 to-blue-500/10 dark:from-sky-500/20 dark:to-blue-500/20",
    border: "border-blue-500/30 dark:border-blue-500/40",
    accent: "bg-blue-600 dark:bg-blue-500",
    textAccent: "text-blue-600 dark:text-blue-400",
    glow: "shadow-blue-500/10 dark:shadow-blue-500/20",
    chapters: []
  },
  sanskrit: {
    name: "Sanskrit",
    icon: "flower", // represents cultural heritage/lotus
    gradient: "from-orange-500/10 to-red-500/10 dark:from-orange-500/20 dark:to-red-500/20",
    border: "border-red-500/30 dark:border-red-500/40",
    accent: "bg-red-600 dark:bg-red-500",
    textAccent: "text-red-600 dark:text-red-400",
    glow: "shadow-red-500/10 dark:shadow-red-500/20",
    chapters: []
  }
};

// Selection of student-focused and highly motivational quotes
export const MOTIVATIONAL_QUOTES = [
  { quote: "Arise, awake, and stop not until the goal is reached.", author: "Swami Vivekananda" },
  { quote: "Learning gives creativity, creativity leads to thinking, thinking provides knowledge, knowledge makes you great.", author: "Dr. A.P.J. Abdul Kalam" },
  { quote: "Education is the most powerful weapon which you can use to change the world.", author: "Nelson Mandela" },
  { quote: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { quote: "Don't let what you cannot do interfere with what you can do.", author: "John Wooden" },
  { quote: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { quote: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
  { quote: "The beautiful thing about learning is that no one can take it away from you.", author: "B.B. King" },
  { quote: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
  { quote: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" }
];

// Badge accomplishments with descriptions and custom design metrics
export const BADGES = [
  {
    id: "first_step",
    name: "First Step",
    description: "Marked your very first study chapter as completed!",
    icon: "footprints",
    color: "from-cyan-400 to-blue-500 text-cyan-500 dark:text-cyan-400",
    glow: "shadow-cyan-500/30"
  },
  {
    id: "halfway_hero",
    name: "Halfway Hero",
    description: "Completed 50% or more of your overall study goals!",
    icon: "award",
    color: "from-purple-400 to-indigo-500 text-purple-500 dark:text-purple-400",
    glow: "shadow-purple-500/30"
  },
  {
    id: "streak_starter",
    name: "Streak Starter",
    description: "Earned a 3-day active study streak!",
    icon: "zap",
    color: "from-amber-400 to-orange-500 text-amber-500 dark:text-amber-400",
    glow: "shadow-amber-500/30"
  },
  {
    id: "maths_master",
    name: "Maths Wizard",
    description: "Fully completed 100% of the Maths syllabus!",
    icon: "binary",
    color: "from-indigo-400 to-violet-500 text-indigo-500 dark:text-indigo-400",
    glow: "shadow-indigo-500/30",
    subject: "maths"
  },
  {
    id: "science_sage",
    name: "Science Sage",
    description: "Fully completed 100% of the Science syllabus!",
    icon: "beaker",
    color: "from-teal-400 to-emerald-500 text-teal-500 dark:text-teal-400",
    glow: "shadow-teal-500/30",
    subject: "science"
  },
  {
    id: "perfect_score",
    name: "Academic Champion",
    description: "Accomplished 100% completion in all generated subjects!",
    icon: "trophy",
    color: "from-yellow-400 to-amber-500 text-yellow-500 dark:text-yellow-400",
    glow: "shadow-yellow-500/30"
  }
];
