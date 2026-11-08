import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Subtitles,
  Sparkles,
  Maximize2,
  Minimize2,
  FileText,
} from 'lucide-react';

export interface Scene {
  id: number;
  title: string;
  durationSec: number;
  subtitle: string;
  themeColor: string;
  visualType: string;
}

export interface LessonVideoData {
  lessonId: string;
  courseTitle: string;
  title: string;
  durationSec: number;
  scenes: Scene[];
}

export const ALL_LESSON_VIDEOS: Record<string, LessonVideoData> = {
  // ==========================================
  // 1. MATHEMATICS FOUNDATIONS
  // ==========================================
  'math-1': {
    lessonId: 'math-1',
    courseTitle: 'Mathematics Foundations',
    title: 'Understanding Numbers & Place Value',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'What Are Numbers?',
        durationSec: 15,
        subtitle: 'Numbers are symbols we use to count, measure, and describe our world.',
        themeColor: '#7c3aed',
        visualType: 'counting-dots',
      },
      {
        id: 1,
        title: 'Tens & Ones Place Value',
        durationSec: 15,
        subtitle: 'In 42, the 4 represents four groups of ten (40), and the 2 represents two ones.',
        themeColor: '#059669',
        visualType: 'place-value-blocks',
      },
      {
        id: 2,
        title: 'Counting in Real Life: Bookshelf',
        durationSec: 15,
        subtitle: 'Three stacks of 10 books make 30 books, plus 5 extra books equals 35 total books!',
        themeColor: '#2563eb',
        visualType: 'book-stacks',
      },
      {
        id: 3,
        title: 'Lesson Summary & Mastery',
        durationSec: 15,
        subtitle: 'Numbers provide a universal language to understand how much and how many.',
        themeColor: '#d97706',
        visualType: 'summary-math1',
      },
    ],
  },
  'math-2': {
    lessonId: 'math-2',
    courseTitle: 'Mathematics Foundations',
    title: 'Addition & Subtraction in Motion',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'Combining Groups (Addition)',
        durationSec: 15,
        subtitle: 'Addition combines amounts. 5 green blocks plus 3 purple blocks make 8 blocks!',
        themeColor: '#7c3aed',
        visualType: 'addition-merge',
      },
      {
        id: 1,
        title: 'Taking Away (Subtraction)',
        durationSec: 15,
        subtitle: 'Subtraction finds the difference. Starting with 10 stars and removing 4 leaves 6 stars.',
        themeColor: '#059669',
        visualType: 'subtraction-fade',
      },
      {
        id: 2,
        title: 'The Number Line Journey',
        durationSec: 15,
        subtitle: 'Addition hops forward to the right on a number line; subtraction hops backward to the left.',
        themeColor: '#2563eb',
        visualType: 'number-line',
      },
      {
        id: 3,
        title: 'Daily Math Superpower',
        durationSec: 15,
        subtitle: 'Both addition and subtraction are everyday tools that make problem-solving simple.',
        themeColor: '#d97706',
        visualType: 'summary-math2',
      },
    ],
  },
  'math-3': {
    lessonId: 'math-3',
    courseTitle: 'Mathematics Foundations',
    title: 'Multiplication Basics & Visual Grids',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'Multiplication is Repeated Addition',
        durationSec: 15,
        subtitle: 'Instead of adding 4 + 4 + 4 slowly, 4 times 3 instantly gives us 12!',
        themeColor: '#7c3aed',
        visualType: 'repeated-addition',
      },
      {
        id: 1,
        title: 'Classroom Desks Grid Array',
        durationSec: 15,
        subtitle: '5 rows of 6 desks each: 5 × 6 = 30 total desks without counting one by one.',
        themeColor: '#059669',
        visualType: 'grid-array',
      },
      {
        id: 2,
        title: 'Power Patterns: 0, 1, and 10',
        durationSec: 15,
        subtitle: 'Times 1 stays the same (7×1=7). Times 0 is always 0. Times 10 adds a zero (7×10=70)!',
        themeColor: '#2563eb',
        visualType: 'multiplication-rules',
      },
      {
        id: 3,
        title: 'Multiplication Mastery',
        durationSec: 15,
        subtitle: 'You can multiply in any order: 3 × 4 is the same as 4 × 3!',
        themeColor: '#d97706',
        visualType: 'summary-math3',
      },
    ],
  },
  'math-4': {
    lessonId: 'math-4',
    courseTitle: 'Mathematics Foundations',
    title: 'Introduction to Division & Equal Sharing',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'Equal Sharing (Division)',
        durationSec: 15,
        subtitle: 'Division means splitting an amount equally. 12 cookies shared among 3 plates gives 4 each.',
        themeColor: '#7c3aed',
        visualType: 'equal-sharing',
      },
      {
        id: 1,
        title: 'Division & Multiplication are Opposites',
        durationSec: 15,
        subtitle: 'If 4 × 3 = 12, then 12 ÷ 3 = 4! Knowing multiplication makes division easy.',
        themeColor: '#059669',
        visualType: 'inverse-math',
      },
      {
        id: 2,
        title: 'Equal Grouping in Practice',
        durationSec: 15,
        subtitle: '20 divided by 5: Think "5 times what equals 20?" The answer is 4!',
        themeColor: '#2563eb',
        visualType: 'group-practice',
      },
      {
        id: 3,
        title: 'Mathematics Foundations Complete!',
        durationSec: 15,
        subtitle: 'You now know all four core operations: Addition, Subtraction, Multiplication, and Division!',
        themeColor: '#d97706',
        visualType: 'summary-math4',
      },
    ],
  },

  // ==========================================
  // 2. ENGLISH COMMUNICATION SKILLS
  // ==========================================
  'eng-1': {
    lessonId: 'eng-1',
    courseTitle: 'English Communication Skills',
    title: 'Building Your Vocabulary in Motion',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'Words are Your Painting Brushes',
        durationSec: 15,
        subtitle: 'A rich vocabulary gives you precise words to express your unique feelings and thoughts.',
        themeColor: '#7c3aed',
        visualType: 'vocab-tree',
      },
      {
        id: 1,
        title: 'Prefixes & Suffixes in Action',
        durationSec: 15,
        subtitle: 'Adding "un-" makes words opposite. Adding "-ful" means full of: help becomes helpful!',
        themeColor: '#059669',
        visualType: 'prefix-suffix',
      },
      {
        id: 2,
        title: 'Context Clues Detective',
        durationSec: 15,
        subtitle: 'Look at the words around an unfamiliar word to discover its meaning naturally.',
        themeColor: '#2563eb',
        visualType: 'context-clues',
      },
      {
        id: 3,
        title: 'Vocabulary Superpower',
        durationSec: 15,
        subtitle: 'Reading just 10 minutes a day unlocks thousands of new words effortlessly!',
        themeColor: '#d97706',
        visualType: 'summary-eng1',
      },
    ],
  },
  'eng-2': {
    lessonId: 'eng-2',
    courseTitle: 'English Communication Skills',
    title: 'Reading Comprehension Strategies',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'The Active Reading Mind',
        durationSec: 15,
        subtitle: 'Comprehension means picturing what you read inside your imagination like a movie.',
        themeColor: '#7c3aed',
        visualType: 'reading-mind',
      },
      {
        id: 1,
        title: 'Finding the Main Idea',
        durationSec: 15,
        subtitle: 'Ask yourself: What is the single most important message the author is sharing?',
        themeColor: '#059669',
        visualType: 'main-idea',
      },
      {
        id: 2,
        title: 'Making Smart Predictions',
        durationSec: 15,
        subtitle: 'Use titles and illustrations as clues to guess what will happen next in the story.',
        themeColor: '#2563eb',
        visualType: 'story-prediction',
      },
      {
        id: 3,
        title: 'Comprehension Mastered',
        durationSec: 15,
        subtitle: 'Take your time, re-read whenever needed, and celebrate your reading journey!',
        themeColor: '#d97706',
        visualType: 'summary-eng2',
      },
    ],
  },
  'eng-3': {
    lessonId: 'eng-3',
    courseTitle: 'English Communication Skills',
    title: 'Writing Clear Sentences',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'The Anatomy of a Sentence',
        durationSec: 15,
        subtitle: 'Every complete sentence needs two essential building blocks: a Subject and a Verb.',
        themeColor: '#7c3aed',
        visualType: 'sentence-blocks',
      },
      {
        id: 1,
        title: 'Adding Vibrant Details',
        durationSec: 15,
        subtitle: 'Adjectives describe people and things. Instead of "The dog barked," write "The playful dog barked joyful yips!"',
        themeColor: '#059669',
        visualType: 'vibrant-words',
      },
      {
        id: 2,
        title: 'Capital Letters & Punctuation',
        durationSec: 15,
        subtitle: 'Start with a tall capital letter, and stop with a full stop, question mark, or exclamation mark!',
        themeColor: '#2563eb',
        visualType: 'punctuation-signs',
      },
      {
        id: 3,
        title: 'Sentence Champion',
        durationSec: 15,
        subtitle: 'Clear sentences turn your inner thoughts into words that inspire the world.',
        themeColor: '#d97706',
        visualType: 'summary-eng3',
      },
    ],
  },
  'eng-4': {
    lessonId: 'eng-4',
    courseTitle: 'English Communication Skills',
    title: 'Writing Paragraphs & Stories',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'The Paragraph Burger Model',
        durationSec: 15,
        subtitle: 'Top bun: Topic sentence. Meat & veggies: Supporting evidence. Bottom bun: Satisfying conclusion!',
        themeColor: '#7c3aed',
        visualType: 'paragraph-burger',
      },
      {
        id: 1,
        title: 'Smooth Transition Bridges',
        durationSec: 15,
        subtitle: 'Use transition words like "First", "Furthermore", and "Finally" to connect your ideas.',
        themeColor: '#059669',
        visualType: 'transition-bridges',
      },
      {
        id: 2,
        title: 'Storytelling Arc',
        durationSec: 15,
        subtitle: 'A good story has a beginning that introduces characters, a middle adventure, and a resolution.',
        themeColor: '#2563eb',
        visualType: 'story-arc',
      },
      {
        id: 3,
        title: 'English Foundations Complete!',
        durationSec: 15,
        subtitle: 'You are now an empowered reader, thinker, and creative writer!',
        themeColor: '#d97706',
        visualType: 'summary-eng4',
      },
    ],
  },

  // ==========================================
  // 3. EXPLORING OUR WORLD: SCIENCE
  // ==========================================
  'sci-1': {
    lessonId: 'sci-1',
    courseTitle: 'Exploring Our World: Science',
    title: 'Living Things Around Us',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'What Makes Something Alive?',
        durationSec: 15,
        subtitle: 'Living things grow, take in energy, breathe, and reproduce. Non-living objects like rocks do not!',
        themeColor: '#059669',
        visualType: 'living-nonliving',
      },
      {
        id: 1,
        title: 'Plant Photosynthesis Magic',
        durationSec: 15,
        subtitle: 'Plants use sunlight, water, and air to make their own food and release fresh oxygen for us.',
        themeColor: '#10b981',
        visualType: 'photosynthesis',
      },
      {
        id: 2,
        title: 'Animal Habitats & Adaptations',
        durationSec: 15,
        subtitle: 'From ocean depths to mountain peaks, living creatures adapt wonderfully to their homes.',
        themeColor: '#2563eb',
        visualType: 'habitats',
      },
      {
        id: 3,
        title: 'Ecosystem Harmony',
        durationSec: 15,
        subtitle: 'All living things rely on each other in nature’s beautiful interconnected web of life.',
        themeColor: '#d97706',
        visualType: 'summary-sci1',
      },
    ],
  },
  'sci-2': {
    lessonId: 'sci-2',
    courseTitle: 'Exploring Our World: Science',
    title: 'States of Matter in Motion',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'The 3 States of Matter',
        durationSec: 15,
        subtitle: 'Everything in the universe is made of matter in one of three states: Solid, Liquid, or Gas!',
        themeColor: '#2563eb',
        visualType: 'states-matter',
      },
      {
        id: 1,
        title: 'Molecules at Molecular Scale',
        durationSec: 15,
        subtitle: 'In solids, particles lock in place. In liquids, they slide around. In gases, they fly freely!',
        themeColor: '#059669',
        visualType: 'molecules-motion',
      },
      {
        id: 2,
        title: 'Phase Changes: Melting & Evaporation',
        durationSec: 15,
        subtitle: 'Add heat to ice and it melts into water. Add more heat and it evaporates into steam!',
        themeColor: '#d97706',
        visualType: 'phase-change',
      },
      {
        id: 3,
        title: 'Matter Transformation Master',
        durationSec: 15,
        subtitle: 'Matter cannot be destroyed—it changes form all around us every single second!',
        themeColor: '#7c3aed',
        visualType: 'summary-sci2',
      },
    ],
  },
  'sci-3': {
    lessonId: 'sci-3',
    courseTitle: 'Exploring Our World: Science',
    title: 'Energy & Motion in Our Lives',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'What Is Energy?',
        durationSec: 15,
        subtitle: 'Energy is the ability to do work, create movement, produce light, and generate warmth.',
        themeColor: '#d97706',
        visualType: 'energy-forms',
      },
      {
        id: 1,
        title: 'Kinetic vs Potential Energy',
        durationSec: 15,
        subtitle: 'A roller coaster at the peak holds potential energy. Racing down turns it into kinetic energy!',
        themeColor: '#2563eb',
        visualType: 'roller-coaster',
      },
      {
        id: 2,
        title: 'Renewable Clean Energy',
        durationSec: 15,
        subtitle: 'Solar panels harness sunlight, wind turbines catch the breeze, and rivers power water turbines.',
        themeColor: '#059669',
        visualType: 'clean-energy',
      },
      {
        id: 3,
        title: 'Energy Conservation Win',
        durationSec: 15,
        subtitle: 'Energy flows through our world, powering modern technology and biological wonders alike.',
        themeColor: '#7c3aed',
        visualType: 'summary-sci3',
      },
    ],
  },
  'sci-4': {
    lessonId: 'sci-4',
    courseTitle: 'Exploring Our World: Science',
    title: 'Caring for Our Planet Earth',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'Our Beautiful Shared Planet',
        durationSec: 15,
        subtitle: 'Earth is our home with breathable atmosphere, drinkable fresh water, and vibrant ecosystems.',
        themeColor: '#059669',
        visualType: 'earth-globe',
      },
      {
        id: 1,
        title: 'The 3 R’s: Reduce, Reuse, Recycle',
        durationSec: 15,
        subtitle: 'Reduce waste, reuse everyday items, and recycle materials so they don’t end up in landfills.',
        themeColor: '#10b981',
        visualType: 'three-rs',
      },
      {
        id: 2,
        title: 'Conserving Water & Wildlife',
        durationSec: 15,
        subtitle: 'Turn off the tap while brushing teeth, plant native wildflowers, and cherish wildlife habitats.',
        themeColor: '#2563eb',
        visualType: 'nature-conservation',
      },
      {
        id: 3,
        title: 'Science Foundations Complete!',
        durationSec: 15,
        subtitle: 'You are now a certified guardian of science, discovery, and our shared planet!',
        themeColor: '#d97706',
        visualType: 'summary-sci4',
      },
    ],
  },

  // ==========================================
  // 4. DIGITAL LITERACY & SAFETY
  // ==========================================
  'digi-1': {
    lessonId: 'digi-1',
    courseTitle: 'Digital Literacy & Safety',
    title: 'Getting Started with Computers',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'Computer Anatomy Explained',
        durationSec: 15,
        subtitle: 'Hardware is what you can touch (keyboard, screen); software is the programs and apps that run!',
        themeColor: '#2563eb',
        visualType: 'computer-hardware',
      },
      {
        id: 1,
        title: 'Input & Output Devices',
        durationSec: 15,
        subtitle: 'Keyboards and mice send input into the computer. Monitors and speakers send output back to you!',
        themeColor: '#059669',
        visualType: 'input-output',
      },
      {
        id: 2,
        title: 'Files & Folder Organization',
        durationSec: 15,
        subtitle: 'Just like physical folders on a desk, digital folders keep your drawings and homework neat.',
        themeColor: '#7c3aed',
        visualType: 'folders-files',
      },
      {
        id: 3,
        title: 'Digital Explorer',
        durationSec: 15,
        subtitle: 'Computers are tools built to empower your ideas, learning, and self-expression!',
        themeColor: '#d97706',
        visualType: 'summary-digi1',
      },
    ],
  },
  'digi-2': {
    lessonId: 'digi-2',
    courseTitle: 'Digital Literacy & Safety',
    title: 'Internet Safety & Cyber Privacy',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'Protecting Personal Information',
        durationSec: 15,
        subtitle: 'Never share your real address, full name, passwords, or phone number with strangers online.',
        themeColor: '#dc2626',
        visualType: 'privacy-shield',
      },
      {
        id: 1,
        title: 'Crafting Strong Passwords',
        durationSec: 15,
        subtitle: 'Mix capital letters, numbers, and symbols into a passphrase that is hard for robots to guess.',
        themeColor: '#d97706',
        visualType: 'password-vault',
      },
      {
        id: 2,
        title: 'Spotting Scams & Red Flags',
        durationSec: 15,
        subtitle: 'If a popup says you won a million dollars or pressures you to click fast, ask a trusted adult first!',
        themeColor: '#2563eb',
        visualType: 'scam-detector',
      },
      {
        id: 3,
        title: 'Safe Web Hero',
        durationSec: 15,
        subtitle: 'Kindness, privacy, and cautious clicks make your internet experience safe and joyful.',
        themeColor: '#059669',
        visualType: 'summary-digi2',
      },
    ],
  },
  'digi-3': {
    lessonId: 'digi-3',
    courseTitle: 'Digital Literacy & Safety',
    title: 'Using Digital Tools for Learning',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'Assistive Learning Tech',
        durationSec: 15,
        subtitle: 'Text-to-speech, speech-to-text, and screen highlighters adapt the digital world to your learning style.',
        themeColor: '#7c3aed',
        visualType: 'assistive-tools',
      },
      {
        id: 1,
        title: 'Searching with Search Engines',
        durationSec: 15,
        subtitle: 'Use specific keywords like "solar system outer planets" to find trusted, educational facts quickly.',
        themeColor: '#059669',
        visualType: 'search-engine',
      },
      {
        id: 2,
        title: 'Cloud Storage & Collaboration',
        durationSec: 15,
        subtitle: 'Cloud backups save your work safely so you can access your learning from any screen.',
        themeColor: '#2563eb',
        visualType: 'cloud-storage',
      },
      {
        id: 3,
        title: 'Technology Mastery Complete!',
        durationSec: 15,
        subtitle: 'You are now fluent in digital navigation, cyber security, and modern educational tools!',
        themeColor: '#d97706',
        visualType: 'summary-digi3',
      },
    ],
  },

  // ==========================================
  // 5. LIFE SKILLS & INDEPENDENCE
  // ==========================================
  'life-1': {
    lessonId: 'life-1',
    courseTitle: 'Life Skills & Independence',
    title: 'Managing Your Time & Routines',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'The Power of a Daily Rhythm',
        durationSec: 15,
        subtitle: 'Predictable daily routines reduce anxiety and give you plenty of time for learning and fun.',
        themeColor: '#d97706',
        visualType: 'clock-routine',
      },
      {
        id: 1,
        title: 'The 20-Minute Focus Block',
        durationSec: 15,
        subtitle: 'Work in comfortable 20-minute focus blocks, followed by a 5-minute sensory movement break!',
        themeColor: '#059669',
        visualType: 'focus-timer',
      },
      {
        id: 2,
        title: 'Visual Checklists & Agendas',
        durationSec: 15,
        subtitle: 'Crossing off finished tasks gives your brain a boost of dopamine and builds momentum.',
        themeColor: '#2563eb',
        visualType: 'checklist-win',
      },
      {
        id: 3,
        title: 'Time Management Champion',
        durationSec: 15,
        subtitle: 'You control your time—pacing yourself gently is the secret to lifelong success!',
        themeColor: '#7c3aed',
        visualType: 'summary-life1',
      },
    ],
  },
  'life-2': {
    lessonId: 'life-2',
    courseTitle: 'Life Skills & Independence',
    title: 'Understanding Money & Budgeting',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'What Is Money?',
        durationSec: 15,
        subtitle: 'Money is a medium of exchange we earn by providing work and skills to trade for goods and services.',
        themeColor: '#059669',
        visualType: 'money-basics',
      },
      {
        id: 1,
        title: 'Needs vs Wants',
        durationSec: 15,
        subtitle: 'Needs are essentials for living (healthy food, shelter, medicine). Wants are fun extras (video games).',
        themeColor: '#d97706',
        visualType: 'needs-wants',
      },
      {
        id: 2,
        title: 'The 3-Jar Savings System',
        durationSec: 15,
        subtitle: 'Divide your money into 3 jars: 1) Daily Spending, 2) Future Savings, and 3) Helping Others!',
        themeColor: '#2563eb',
        visualType: 'three-jars',
      },
      {
        id: 3,
        title: 'Financial Independence',
        durationSec: 15,
        subtitle: 'Smart saving habits today create security, choice, and independence tomorrow!',
        themeColor: '#7c3aed',
        visualType: 'summary-life2',
      },
    ],
  },
  'life-3': {
    lessonId: 'life-3',
    courseTitle: 'Life Skills & Independence',
    title: 'Making Good Decisions with Calm',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'Stop, Breathe, and Think',
        durationSec: 15,
        subtitle: 'When facing a tough decision, take a deep breath before reacting to let your executive brain lead.',
        themeColor: '#2563eb',
        visualType: 'breathe-calm',
      },
      {
        id: 1,
        title: 'Weighing Pros and Cons',
        durationSec: 15,
        subtitle: 'Draw a balance scale: Write the positive benefits on one side and the risks on the other.',
        themeColor: '#059669',
        visualType: 'balance-scale',
      },
      {
        id: 2,
        title: 'Asking for Trusted Guidance',
        durationSec: 15,
        subtitle: 'Talking through choices with a parent, mentor, or teacher gives you perspective and confidence.',
        themeColor: '#d97706',
        visualType: 'guidance-mentors',
      },
      {
        id: 3,
        title: 'Wise Decision Maker',
        durationSec: 15,
        subtitle: 'Every thoughtful choice is a step toward greater personal self-advocacy and freedom.',
        themeColor: '#7c3aed',
        visualType: 'summary-life3',
      },
    ],
  },
  'life-4': {
    lessonId: 'life-4',
    courseTitle: 'Life Skills & Independence',
    title: 'Effective Communication & Social Skills',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'The 2-Way Street of Communication',
        durationSec: 15,
        subtitle: 'Communication is equal parts speaking your authentic truth and actively listening with your heart.',
        themeColor: '#7c3aed',
        visualType: 'dialogue-bridge',
      },
      {
        id: 1,
        title: 'Active Listening in Action',
        durationSec: 15,
        subtitle: 'Nod, maintain comfortable eye contact, and summarize what you heard before responding.',
        themeColor: '#059669',
        visualType: 'active-listening',
      },
      {
        id: 2,
        title: 'Expressing Boundaries with Respect',
        durationSec: 15,
        subtitle: 'It is always okay to say: "I need a quiet sensory moment" or "Can you please rephrase that?"',
        themeColor: '#2563eb',
        visualType: 'boundary-shield',
      },
      {
        id: 3,
        title: 'Life Skills Foundations Complete!',
        durationSec: 15,
        subtitle: 'You possess the practical skills to navigate daily living, manage your time, and thrive socially!',
        themeColor: '#d97706',
        visualType: 'summary-life4',
      },
    ],
  },

  // ==========================================
  // 6. CREATIVE EXPRESSION & ARTS
  // ==========================================
  'art-1': {
    lessonId: 'art-1',
    courseTitle: 'Creative Expression & Arts',
    title: 'Discovering Your Creative Voice',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'Every Mind is Inherently Creative',
        durationSec: 15,
        subtitle: 'There is no right or wrong in art. Your personal perspective is your unique creative signature.',
        themeColor: '#ec4899',
        visualType: 'creative-spark',
      },
      {
        id: 1,
        title: 'Visual Freedom & Sensory Play',
        durationSec: 15,
        subtitle: 'Explore drawing, collages, music, and digital strokes without fear of being judged.',
        themeColor: '#8b5cf6',
        visualType: 'sensory-canvas',
      },
      {
        id: 2,
        title: 'Turning Feelings into Colors',
        durationSec: 15,
        subtitle: 'Calm feels like soft violet and ocean blue; excitement looks like radiant gold and warm amber!',
        themeColor: '#06b6d4',
        visualType: 'color-moods',
      },
      {
        id: 3,
        title: 'Creative Artist Awakening',
        durationSec: 15,
        subtitle: 'Your imagination is a limitless galaxy waiting to be painted onto the world.',
        themeColor: '#d97706',
        visualType: 'summary-art1',
      },
    ],
  },
  'art-2': {
    lessonId: 'art-2',
    courseTitle: 'Creative Expression & Arts',
    title: 'Color Wheels & Visual Design',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'The Harmonic Color Wheel',
        durationSec: 15,
        subtitle: 'Primary colors (Red, Blue, Yellow) blend smoothly to birth Secondary colors (Purple, Green, Orange).',
        themeColor: '#8b5cf6',
        visualType: 'color-wheel',
      },
      {
        id: 1,
        title: 'Warm vs Cool Palettes',
        durationSec: 15,
        subtitle: 'Warm colors (reds, yellows) bring energetic warmth. Cool colors (blues, greens) evoke tranquil peace.',
        themeColor: '#06b6d4',
        visualType: 'warm-cool',
      },
      {
        id: 2,
        title: 'Geometric & Organic Patterns',
        durationSec: 15,
        subtitle: 'Combine straight geometric lines with curvy organic nature shapes to compose captivating mandalas.',
        themeColor: '#ec4899',
        visualType: 'mandala-patterns',
      },
      {
        id: 3,
        title: 'Design Master',
        durationSec: 15,
        subtitle: 'You understand the visual grammar that brings beauty and emotion to visual art!',
        themeColor: '#d97706',
        visualType: 'summary-art2',
      },
    ],
  },
  'art-3': {
    lessonId: 'art-3',
    courseTitle: 'Creative Expression & Arts',
    title: 'Storytelling Through Visual Art',
    durationSec: 60,
    scenes: [
      {
        id: 0,
        title: 'A Picture is Worth a Thousand Words',
        durationSec: 15,
        subtitle: 'Long before written alphabets, humanity communicated stories through cave paintings and imagery.',
        themeColor: '#ec4899',
        visualType: 'visual-story',
      },
      {
        id: 1,
        title: 'The 3-Panel Visual Journey',
        durationSec: 15,
        subtitle: 'Panel 1 sets the scene, Panel 2 reveals a dramatic surprise, and Panel 3 brings resolution.',
        themeColor: '#8b5cf6',
        visualType: 'three-panels',
      },
      {
        id: 2,
        title: 'Character Emotion & Body Language',
        durationSec: 15,
        subtitle: 'Expressive eyebrows, eye shapes, and posture instantly convey courage, wonder, or humor.',
        themeColor: '#06b6d4',
        visualType: 'character-expressions',
      },
      {
        id: 3,
        title: 'Beyond Limits Artist Certified!',
        durationSec: 15,
        subtitle: 'Congratulations! You have completed the creative expression journey with artistic brilliance!',
        themeColor: '#d97706',
        visualType: 'summary-art3',
      },
    ],
  },
};

interface LessonVideoPlayerProps {
  lessonId: string;
  onComplete?: () => void;
}

export default function LessonVideoPlayer({ lessonId, onComplete }: LessonVideoPlayerProps) {
  const videoData = ALL_LESSON_VIDEOS[lessonId] || ALL_LESSON_VIDEOS['math-1'];

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<0.75 | 1 | 1.25>(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [showTranscript, setShowTranscript] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const currentSceneIndex = Math.min(
    Math.floor(currentTime / 15),
    videoData.scenes.length - 1
  );
  const currentScene = videoData.scenes[currentSceneIndex];
  const sceneProgress = (currentTime % 15) / 15;

  const speakCurrentSubtitle = useCallback(
    (text: string) => {
      if (isMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();

      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = playbackSpeed === 0.75 ? 0.85 : playbackSpeed === 1.25 ? 1.15 : 1.0;
      utter.pitch = 1.05;
      utteranceRef.current = utter;
      window.speechSynthesis.speak(utter);
    },
    [isMuted, playbackSpeed]
  );

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } else {
      if (currentTime >= videoData.durationSec) {
        setCurrentTime(0);
      }
      setIsPlaying(true);
      speakCurrentSubtitle(currentScene.subtitle);
    }
  };

  const handleRestart = () => {
    setCurrentTime(0);
    setIsPlaying(true);
    speakCurrentSubtitle(videoData.scenes[0].subtitle);
  };

  const jumpToScene = (sceneIdx: number) => {
    const targetTime = sceneIdx * 15;
    setCurrentTime(targetTime);
    speakCurrentSubtitle(videoData.scenes[sceneIdx].subtitle);
  };

  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const intervalMs = 100;
    const incrementSec = (intervalMs / 1000) * playbackSpeed;

    timerRef.current = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + incrementSec;
        if (next >= videoData.durationSec) {
          setIsPlaying(false);
          if (timerRef.current) clearInterval(timerRef.current);
          if (onComplete) onComplete();
          return videoData.durationSec;
        }

        const prevIdx = Math.floor(prev / 15);
        const nextIdx = Math.floor(next / 15);
        if (nextIdx !== prevIdx && nextIdx < videoData.scenes.length) {
          speakCurrentSubtitle(videoData.scenes[nextIdx].subtitle);
        }

        return next;
      });
    }, intervalMs);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, playbackSpeed, videoData, speakCurrentSubtitle, onComplete]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div
      ref={containerRef}
      className={`relative rounded-3xl overflow-hidden border-2 border-purple-400/50 bg-[#120324] text-white shadow-2xl transition-all ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none' : 'w-full'
      }`}
    >
      {/* 1. TOP VIDEO HEADER BAR */}
      <div className="flex items-center justify-between p-4 bg-purple-950/90 backdrop-blur-md border-b border-purple-800/60 z-20 relative">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-purple-700 text-amber-300 flex items-center justify-center font-bold text-xs shadow-xs">
            🎬
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 block">
              {videoData.courseTitle}
            </span>
            <h3 className="font-extrabold text-sm sm:text-base text-white leading-tight">
              {videoData.title}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Caption Toggle */}
          <button
            onClick={() => setShowCaptions(!showCaptions)}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
              showCaptions
                ? 'bg-amber-400 text-purple-950 border-amber-300 shadow-xs'
                : 'bg-white/10 text-purple-200 border-white/20 hover:text-white'
            }`}
            title="Toggle Subtitles / Closed Captions"
            aria-pressed={showCaptions}
          >
            <Subtitles className="w-3.5 h-3.5 inline mr-1" />
            CC
          </button>

          {/* Transcript Drawer Toggle */}
          <button
            onClick={() => setShowTranscript(!showTranscript)}
            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-purple-200 hover:text-white border border-white/20 text-xs font-bold transition-all cursor-pointer"
            title="View full lesson script transcript"
          >
            <FileText className="w-3.5 h-3.5 inline mr-1" />
            Transcript
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-purple-200 hover:text-white transition-all cursor-pointer"
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* 2. MAIN ANIMATED VIDEO CANVAS */}
      <div className="relative aspect-video w-full bg-gradient-to-b from-[#180430] via-[#240647] to-[#0f011d] flex flex-col items-center justify-center p-6 select-none overflow-hidden">
        {/* Subtle Ambient Cosmic Particles */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-48 h-48 bg-purple-600 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-teal rounded-full blur-3xl" />
        </div>

        {/* Scene Indicator Pill */}
        <div className="absolute top-4 left-4 z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-xs font-bold text-amber-300">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Chapter {currentSceneIndex + 1} of 4: {currentScene.title}
          </span>
        </div>

        {/* ============================================================ */}
        {/* DYNAMIC SCENE VISUAL RENDERERS                               */}
        {/* ============================================================ */}
        <div className="relative z-10 w-full max-w-xl h-full flex flex-col items-center justify-center">
          {/* MATHEMATICS VISUALS */}
          {currentScene.visualType === 'counting-dots' && (
            <div className="flex flex-col items-center gap-6 animate-fade-in">
              <span className="text-sm font-bold text-purple-200">Counting Fundamental Units (1 to 5)</span>
              <div className="flex items-center gap-3 sm:gap-5">
                {[1, 2, 3, 4, 5].map((num) => {
                  const visible = sceneProgress >= (num - 1) * 0.18;
                  return (
                    <div
                      key={num}
                      className={`flex flex-col items-center transition-all duration-500 ${
                        visible ? 'opacity-100 scale-100' : 'opacity-20 scale-75'
                      }`}
                    >
                      <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-amber-400 to-yellow-200 text-purple-950 font-black text-xl sm:text-2xl flex items-center justify-center shadow-lg shadow-amber-400/30 border-2 border-white">
                        {num}
                      </div>
                      <span className="text-[11px] font-bold text-purple-200 mt-1.5">
                        {num === 1 ? 'One' : num === 2 ? 'Two' : num === 3 ? 'Three' : num === 4 ? 'Four' : 'Five'}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="text-center px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white">
                💡 Each number symbol represents an exact, countable quantity!
              </div>
            </div>
          )}

          {currentScene.visualType === 'place-value-blocks' && (
            <div className="flex flex-col items-center gap-4 animate-fade-in w-full">
              <span className="text-sm font-bold text-purple-200">Visualizing the Number: <strong>42</strong></span>
              <div className="grid grid-cols-2 gap-6 w-full max-w-md bg-purple-950/60 p-5 rounded-2xl border-2 border-purple-400/40">
                <div className="flex flex-col items-center gap-2 border-r border-purple-800 pr-4">
                  <span className="text-xs font-black uppercase text-amber-300">Tens (4 Groups of 10)</span>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4].map((rod) => (
                      <div key={rod} className="w-4 h-24 bg-gradient-to-t from-teal to-emerald-400 rounded-md border border-white/40 flex flex-col justify-between py-1 items-center shadow-sm">
                        {[...Array(10)].map((_, i) => (
                          <div key={i} className="w-3 h-1.5 bg-black/20 rounded-xs" />
                        ))}
                      </div>
                    ))}
                  </div>
                  <span className="font-extrabold text-lg text-emerald-300">40</span>
                </div>
                <div className="flex flex-col items-center gap-2 pl-2">
                  <span className="text-xs font-black uppercase text-amber-300">Ones (2 Units)</span>
                  <div className="flex items-center gap-2 h-24">
                    {[1, 2].map((cube) => (
                      <div key={cube} className="w-6 h-6 rounded-lg bg-gradient-to-tr from-pink-500 to-rose-400 border border-white shadow-md flex items-center justify-center font-bold text-xs">
                        1
                      </div>
                    ))}
                  </div>
                  <span className="font-extrabold text-lg text-pink-300">2</span>
                </div>
              </div>
              <div className="text-base font-black text-amber-300 bg-black/50 px-4 py-1.5 rounded-full border border-amber-300/40">
                40 (Tens) + 2 (Ones) = 42
              </div>
            </div>
          )}

          {currentScene.visualType === 'addition-merge' && (
            <div className="flex flex-col items-center gap-5 animate-fade-in">
              <span className="text-sm font-bold text-purple-200">Combining Amounts: 5 + 3 = 8</span>
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5 p-3 rounded-2xl bg-emerald-950/70 border border-emerald-400/40">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="w-7 h-10 rounded-lg bg-emerald-400 border border-white/60 shadow-sm" />
                  ))}
                </div>
                <span className="text-2xl font-black text-amber-300">+</span>
                <div className="flex gap-1.5 p-3 rounded-2xl bg-fuchsia-950/70 border border-fuchsia-400/40">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="w-7 h-10 rounded-lg bg-fuchsia-400 border border-white/60 shadow-sm" />
                  ))}
                </div>
              </div>
              <div className="text-xl sm:text-2xl font-black text-amber-300 bg-black/60 px-6 py-2.5 rounded-2xl border-2 border-amber-300/40">
                5 + 3 = 8 Total
              </div>
            </div>
          )}

          {currentScene.visualType === 'repeated-addition' && (
            <div className="flex flex-col items-center gap-5 animate-fade-in">
              <span className="text-sm font-bold text-purple-200">Multiplication Shortcut: 4 + 4 + 4 = 12</span>
              <div className="flex items-center gap-4">
                {[1, 2, 3].map((grp) => (
                  <div key={grp} className="p-3 rounded-2xl bg-indigo-950/70 border border-indigo-400/40 flex flex-col items-center gap-1.5">
                    <span className="text-[10px] font-bold text-indigo-200">Group {grp}</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[1, 2, 3, 4].map((dot) => (
                        <div key={dot} className="w-4 h-4 rounded-full bg-cyan-400 shadow-sm" />
                      ))}
                    </div>
                    <span className="text-xs font-black text-amber-300">4 dots</span>
                  </div>
                ))}
              </div>
              <div className="text-xl font-black text-amber-300 bg-black/60 px-6 py-2 rounded-2xl border-2 border-amber-300/40">
                4 dots × 3 groups = 12 Total
              </div>
            </div>
          )}

          {currentScene.visualType === 'equal-sharing' && (
            <div className="flex flex-col items-center gap-5 animate-fade-in">
              <span className="text-sm font-bold text-purple-200">Equal Sharing: 12 Cookies Shared Among 3 Plates</span>
              <div className="flex items-center gap-5">
                {[1, 2, 3].map((plate) => (
                  <div key={plate} className="w-24 h-24 rounded-full bg-indigo-900/60 border-2 border-indigo-400/50 flex flex-col items-center justify-center p-2 shadow-lg">
                    <span className="text-[10px] font-bold text-indigo-200">Plate {plate}</span>
                    <div className="grid grid-cols-2 gap-1.5 mt-1">
                      {[1, 2, 3, 4].map((c) => (
                        <div key={c} className="w-4 h-4 rounded-full bg-amber-400 border border-white shadow-xs" />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-xl font-black text-amber-300 bg-black/60 px-6 py-2 rounded-2xl border-2 border-amber-300/40">
                12 ÷ 3 = 4 Cookies on Each Plate
              </div>
            </div>
          )}

          {/* ENGLISH VISUALS */}
          {currentScene.visualType === 'vocab-tree' && (
            <div className="flex flex-col items-center gap-4 animate-fade-in w-full">
              <span className="text-sm font-bold text-purple-200">Root Words Grow into Word Families</span>
              <div className="flex flex-col items-center gap-3 bg-purple-950/70 p-5 rounded-2xl border border-purple-400/40">
                <div className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 text-purple-950 font-black text-lg shadow-md">
                  PLAY (Root Word)
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-2.5 rounded-xl bg-purple-900 border border-purple-300/40 text-center text-xs font-bold text-cyan-300">
                    Re-play
                  </div>
                  <div className="p-2.5 rounded-xl bg-purple-900 border border-purple-300/40 text-center text-xs font-bold text-emerald-300">
                    Play-er
                  </div>
                  <div className="p-2.5 rounded-xl bg-purple-900 border border-purple-300/40 text-center text-xs font-bold text-pink-300">
                    Play-ful
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentScene.visualType === 'sentence-blocks' && (
            <div className="flex flex-col items-center gap-4 animate-fade-in">
              <span className="text-sm font-bold text-purple-200">Sentence Constructor Blocks</span>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <div className="px-4 py-2.5 rounded-xl bg-purple-700 text-white font-extrabold text-sm border-2 border-white shadow-md">
                  [Subject: The Friendly Cat]
                </div>
                <span className="text-xl font-bold text-amber-300">+</span>
                <div className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-extrabold text-sm border-2 border-white shadow-md">
                  [Verb: Jumps]
                </div>
                <span className="text-xl font-bold text-amber-300">+</span>
                <div className="px-4 py-2.5 rounded-xl bg-blue-600 text-white font-extrabold text-sm border-2 border-white shadow-md">
                  [Object: Into The Box.]
                </div>
              </div>
              <div className="text-sm font-black text-amber-300 bg-black/60 px-4 py-1.5 rounded-full border border-amber-300/30">
                A complete thought with subject and action!
              </div>
            </div>
          )}

          {currentScene.visualType === 'paragraph-burger' && (
            <div className="flex flex-col items-center gap-2 animate-fade-in w-full max-w-sm">
              <div className="w-full py-2 bg-amber-400 text-purple-950 text-center font-black rounded-t-2xl shadow-md text-xs">
                🍔 Top Bun: Topic Sentence
              </div>
              <div className="w-full py-2 bg-emerald-500 text-white text-center font-bold text-xs shadow-sm">
                🥬 Lettuce: Supporting Evidence & Details
              </div>
              <div className="w-full py-2 bg-rose-500 text-white text-center font-bold text-xs shadow-sm">
                🍅 Tomato: Real-World Example
              </div>
              <div className="w-full py-2 bg-amber-400 text-purple-950 text-center font-black rounded-b-2xl shadow-md text-xs">
                🍔 Bottom Bun: Satisfying Conclusion
              </div>
            </div>
          )}

          {/* SCIENCE VISUALS */}
          {currentScene.visualType === 'states-matter' && (
            <div className="grid grid-cols-3 gap-3 animate-fade-in w-full">
              <div className="p-3.5 rounded-2xl bg-blue-950/70 border border-blue-400/40 flex flex-col items-center gap-2 text-center">
                <span className="text-2xl">🧊</span>
                <strong className="text-xs font-bold text-cyan-300">SOLID</strong>
                <p className="text-[10px] text-purple-200">Locked molecules with fixed shape</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-teal-950/70 border border-teal-400/40 flex flex-col items-center gap-2 text-center">
                <span className="text-2xl">💧</span>
                <strong className="text-xs font-bold text-emerald-300">LIQUID</strong>
                <p className="text-[10px] text-purple-200">Flowing particles taking container shape</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-purple-950/70 border border-purple-400/40 flex flex-col items-center gap-2 text-center">
                <span className="text-2xl">💨</span>
                <strong className="text-xs font-bold text-fuchsia-300">GAS</strong>
                <p className="text-[10px] text-purple-200">Freely moving particles filling space</p>
              </div>
            </div>
          )}

          {currentScene.visualType === 'living-nonliving' && (
            <div className="flex items-center justify-center gap-6 animate-fade-in">
              <div className="p-4 rounded-2xl bg-emerald-950/70 border border-emerald-400/50 flex flex-col items-center gap-2 text-center">
                <span className="text-4xl animate-bounce">🌱</span>
                <strong className="text-sm font-black text-emerald-300">Living Plant</strong>
                <span className="text-[11px] text-emerald-100">Grows • Breathes • Drinks</span>
              </div>
              <span className="text-2xl font-black text-amber-300">VS</span>
              <div className="p-4 rounded-2xl bg-purple-950/70 border border-purple-400/50 flex flex-col items-center gap-2 text-center">
                <span className="text-4xl">🪨</span>
                <strong className="text-sm font-black text-purple-300">Non-Living Rock</strong>
                <span className="text-[11px] text-purple-200">Does not grow or breathe</span>
              </div>
            </div>
          )}

          {currentScene.visualType === 'three-rs' && (
            <div className="flex flex-col items-center gap-4 animate-fade-in">
              <div className="w-20 h-20 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-3xl shadow-xl shadow-emerald-500/30">
                ♻️
              </div>
              <div className="flex gap-3 text-xs font-bold">
                <span className="px-3 py-1 rounded-xl bg-emerald-900 border border-emerald-300/40 text-emerald-300">1. Reduce</span>
                <span className="px-3 py-1 rounded-xl bg-teal-900 border border-teal-300/40 text-teal-300">2. Reuse</span>
                <span className="px-3 py-1 rounded-xl bg-cyan-900 border border-cyan-300/40 text-cyan-300">3. Recycle</span>
              </div>
            </div>
          )}

          {/* DIGITAL LITERACY & SAFETY VISUALS */}
          {currentScene.visualType === 'privacy-shield' && (
            <div className="flex flex-col items-center gap-3 animate-fade-in text-center">
              <div className="w-16 h-16 rounded-2xl bg-rose-500 text-white flex items-center justify-center text-3xl shadow-xl shadow-rose-500/40">
                🛡️
              </div>
              <h4 className="text-base font-black text-rose-300">Cyber Privacy Shield</h4>
              <p className="text-xs text-purple-200 max-w-sm">
                Keep passwords, home address, and personal phone numbers private.
              </p>
            </div>
          )}

          {currentScene.visualType === 'computer-hardware' && (
            <div className="grid grid-cols-2 gap-3 animate-fade-in w-full max-w-sm">
              <div className="p-3 rounded-xl bg-purple-900/60 border border-purple-400/40 text-center">
                <span className="text-2xl">🖥️</span>
                <strong className="text-xs block mt-1 text-white">Monitor (Output)</strong>
              </div>
              <div className="p-3 rounded-xl bg-purple-900/60 border border-purple-400/40 text-center">
                <span className="text-2xl">⌨️</span>
                <strong className="text-xs block mt-1 text-white">Keyboard (Input)</strong>
              </div>
              <div className="p-3 rounded-xl bg-purple-900/60 border border-purple-400/40 text-center">
                <span className="text-2xl">🧠</span>
                <strong className="text-xs block mt-1 text-white">CPU (The Brain)</strong>
              </div>
              <div className="p-3 rounded-xl bg-purple-900/60 border border-purple-400/40 text-center">
                <span className="text-2xl">💾</span>
                <strong className="text-xs block mt-1 text-white">Hard Drive (Memory)</strong>
              </div>
            </div>
          )}

          {/* LIFE SKILLS VISUALS */}
          {currentScene.visualType === 'clock-routine' && (
            <div className="flex flex-col items-center gap-4 animate-fade-in">
              <div className="w-20 h-20 rounded-full bg-amber-400 text-purple-950 flex items-center justify-center text-3xl font-black shadow-xl shadow-amber-400/30 border-4 border-white">
                ⏰
              </div>
              <span className="text-sm font-bold text-amber-300">The 20-Minute Focus Block</span>
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className="badge badge-teal">20 min: Focus Study</span>
                <span className="text-white">+</span>
                <span className="badge badge-lavender">5 min: Sensory Reset</span>
              </div>
            </div>
          )}

          {currentScene.visualType === 'three-jars' && (
            <div className="grid grid-cols-3 gap-3 animate-fade-in">
              <div className="p-3.5 rounded-2xl bg-emerald-950/80 border border-emerald-400/40 flex flex-col items-center gap-1 text-center">
                <span className="text-2xl">🪙</span>
                <strong className="text-xs text-emerald-300">Spending</strong>
                <span className="text-[10px] text-emerald-100">Everyday needs</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-amber-950/80 border border-amber-400/40 flex flex-col items-center gap-1 text-center">
                <span className="text-2xl">🏦</span>
                <strong className="text-xs text-amber-300">Saving</strong>
                <span className="text-[10px] text-amber-100">Future goals</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-purple-950/80 border border-purple-400/40 flex flex-col items-center gap-1 text-center">
                <span className="text-2xl">🎁</span>
                <strong className="text-xs text-purple-300">Sharing</strong>
                <span className="text-[10px] text-purple-100">Helping community</span>
              </div>
            </div>
          )}

          {/* CREATIVE ARTS VISUALS */}
          {currentScene.visualType === 'color-wheel' && (
            <div className="flex flex-col items-center gap-3 animate-fade-in">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-rose-500 inline-block shadow-sm" title="Red" />
                <span className="w-8 h-8 rounded-full bg-amber-400 inline-block shadow-sm" title="Yellow" />
                <span className="w-8 h-8 rounded-full bg-blue-500 inline-block shadow-sm" title="Blue" />
              </div>
              <span className="text-xs font-bold text-amber-300">Primary Colors Blend Into:</span>
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-orange-500 inline-block shadow-sm" title="Orange" />
                <span className="w-8 h-8 rounded-full bg-emerald-500 inline-block shadow-sm" title="Green" />
                <span className="w-8 h-8 rounded-full bg-purple-600 inline-block shadow-sm" title="Purple" />
              </div>
            </div>
          )}

          {currentScene.visualType === 'creative-spark' && (
            <div className="flex flex-col items-center gap-4 text-center animate-fade-in">
              <span className="text-5xl animate-pulse">🎨</span>
              <h4 className="text-lg font-black text-white">Your Unique Creative Signature</h4>
              <p className="text-xs text-purple-200 max-w-sm">
                No mistakes exist in art—every stroke expresses your authentic perspective.
              </p>
            </div>
          )}

          {/* FALLBACK / SUMMARY VISUAL */}
          {(!currentScene.visualType || currentScene.visualType.startsWith('summary') || currentScene.visualType.includes('summary')) && (
            <div className="flex flex-col items-center gap-4 text-center animate-fade-in">
              <div className="w-16 h-16 rounded-2xl bg-amber-400 text-purple-950 flex items-center justify-center text-3xl shadow-xl shadow-amber-400/20">
                ⭐
              </div>
              <h4 className="text-xl sm:text-2xl font-black text-white">
                Lesson Video Complete!
              </h4>
              <p className="text-xs sm:text-sm text-purple-200 max-w-md">
                You have finished watching the core conceptual breakdown for {videoData.title}. Replay anytime or continue your learning journey!
              </p>
              <button
                onClick={handleRestart}
                className="btn btn-secondary btn-sm flex items-center gap-2 font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Watch Again</span>
              </button>
            </div>
          )}
        </div>

        {/* ============================================================ */}
        {/* SUBTITLES / CLOSED CAPTIONS (CC)                             */}
        {/* ============================================================ */}
        {showCaptions && (
          <div className="absolute bottom-4 left-6 right-6 z-20 pointer-events-none flex justify-center">
            <div className="bg-black/85 backdrop-blur-md px-4 py-2 rounded-xl border border-white/20 text-center max-w-2xl shadow-xl animate-fade-in">
              <p className="text-xs sm:text-sm font-bold text-amber-300 leading-snug">
                &ldquo;{currentScene.subtitle}&rdquo;
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 3. TIMELINE SCRUBBER & CHAPTER BAR */}
      <div className="px-4 pt-3 pb-2 bg-purple-950/95 border-t border-purple-800/60 space-y-2">
        <div
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const clickPos = (e.clientX - rect.left) / rect.width;
            const newTime = Math.min(Math.max(clickPos * videoData.durationSec, 0), videoData.durationSec);
            setCurrentTime(newTime);
            const sIdx = Math.floor(newTime / 15);
            if (sIdx < videoData.scenes.length) {
              speakCurrentSubtitle(videoData.scenes[sIdx].subtitle);
            }
          }}
          className="w-full bg-purple-900/60 h-2.5 rounded-full overflow-hidden cursor-pointer relative group"
          role="slider"
          aria-valuenow={Math.round(currentTime)}
          aria-valuemin={0}
          aria-valuemax={videoData.durationSec}
          aria-label="Video timeline scrubber"
        >
          <div
            className="h-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 rounded-full transition-all duration-100 group-hover:h-3"
            style={{ width: `${(currentTime / videoData.durationSec) * 100}%` }}
          />
        </div>

        {/* Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-3">
            <button
              onClick={togglePlay}
              className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-400 to-yellow-200 text-purple-950 font-black flex items-center justify-center shadow-md shadow-amber-400/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
              title={isPlaying ? 'Pause Video' : 'Play Video'}
              aria-label={isPlaying ? 'Pause Video' : 'Play Video'}
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-purple-950" /> : <Play className="w-5 h-5 fill-purple-950 ml-0.5" />}
            </button>

            <button
              onClick={handleRestart}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-purple-200 hover:text-white transition-all cursor-pointer"
              title="Restart from beginning"
              aria-label="Restart video"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <div className="text-xs font-bold text-purple-200 tracking-wider">
              <span>{formatTime(currentTime)}</span>
              <span className="text-purple-400"> / {formatTime(videoData.durationSec)}</span>
            </div>
          </div>

          {/* Chapter Jump Buttons */}
          <div className="hidden md:flex items-center gap-1.5 text-xs">
            {videoData.scenes.map((scene, idx) => (
              <button
                key={scene.id}
                onClick={() => jumpToScene(idx)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  currentSceneIndex === idx
                    ? 'bg-amber-400 text-purple-950 shadow-xs'
                    : 'bg-white/5 hover:bg-white/15 text-purple-200'
                }`}
                title={`Jump to Chapter ${idx + 1}: ${scene.title}`}
              >
                {idx + 1}. {scene.title.split(' ')[0]}
              </button>
            ))}
          </div>

          {/* Audio Narration & Speed Controls */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-white/10 rounded-lg p-0.5 text-xs font-bold">
              {[0.75, 1, 1.25].map((spd) => (
                <button
                  key={spd}
                  onClick={() => setPlaybackSpeed(spd as any)}
                  className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                    playbackSpeed === spd
                      ? 'bg-purple-700 text-white'
                      : 'text-purple-300 hover:text-white'
                  }`}
                  title={`Speed: ${spd}x`}
                >
                  {spd}x
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                if (!isMuted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                  window.speechSynthesis.cancel();
                }
                setIsMuted(!isMuted);
              }}
              className={`p-2 rounded-xl transition-all cursor-pointer ${
                isMuted
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  : 'bg-white/10 hover:bg-white/20 text-purple-200 hover:text-white'
              }`}
              title={isMuted ? 'Unmute voice narration' : 'Mute voice narration'}
              aria-label={isMuted ? 'Unmute voice narration' : 'Mute voice narration'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* 4. EXPANDABLE TRANSCRIPT DRAWER */}
      {showTranscript && (
        <div className="p-5 bg-purple-950/98 border-t border-purple-800 text-xs space-y-3 animate-fade-in max-h-60 overflow-y-auto">
          <div className="flex items-center justify-between border-b border-purple-800 pb-2">
            <span className="font-extrabold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-amber-300" />
              Full Lesson Video Transcript
            </span>
            <span className="text-purple-300">Click any chapter to jump</span>
          </div>

          <div className="space-y-2.5">
            {videoData.scenes.map((scene, idx) => (
              <div
                key={scene.id}
                onClick={() => jumpToScene(idx)}
                className={`p-2.5 rounded-xl transition-all cursor-pointer flex items-start gap-3 ${
                  currentSceneIndex === idx
                    ? 'bg-purple-900 border border-amber-300/60 shadow-sm'
                    : 'bg-white/5 hover:bg-white/10 border border-transparent'
                }`}
              >
                <span className="px-2 py-0.5 rounded-md bg-purple-800 text-[10px] font-black text-amber-300">
                  {formatTime(idx * 15)}
                </span>
                <div>
                  <h5 className="font-bold text-white text-xs mb-0.5">
                    {scene.title}
                  </h5>
                  <p className="text-purple-200 text-[11px] leading-relaxed">
                    {scene.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

