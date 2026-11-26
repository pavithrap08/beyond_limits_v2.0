import type { QuizQuestion } from '../types';

/**
 * Bonus Mastery Challenge MCQs dynamically injected by the Adaptive Quiz Engine
 * when a learner hits a 2+ correct streak in any course!
 */
export const ADAPTIVE_BONUS_QUESTIONS: Record<string, QuizQuestion> = {
  'math-foundations': {
    id: 'adaptive-bonus-math',
    text: '🌟 BONUS CHALLENGE: You had 3 apples 🍎, added 4 more, and shared 2 with a friend. How many apples are left?',
    topic: 'problem-solving',
    hint: 'Step 1: 3 + 4 = 7 apples. Step 2: Now take away 2 from 7!',
    options: [
      { id: 'a', text: '4 apples', emoji: '🍎' },
      { id: 'b', text: '5 apples', emoji: '🍎' },
      { id: 'c', text: '6 apples', emoji: '🍎' },
      { id: 'd', text: '9 apples', emoji: '🍎' },
    ],
    correctOptionId: 'b',
    explanation: 'Boom, Champ! 3 + 4 = 7 apples, and 7 − 2 = 5 apples left. You just solved a two-step math puzzle!',
  },
  'english-communication': {
    id: 'adaptive-bonus-eng',
    text: '🌟 BONUS CHALLENGE: Which sentence is the clearest and most vivid for a reader?',
    topic: 'writing',
    hint: 'Look for specific action words and clear details instead of vague words.',
    options: [
      { id: 'a', text: 'The thing went over there fast.', emoji: '📄' },
      { id: 'b', text: 'The bright silver comet zoomed across the midnight sky!', emoji: '☄️' },
      { id: 'c', text: 'Went sky fast silver.', emoji: '❓' },
      { id: 'd', text: 'It was stuff happening.', emoji: '💭' },
    ],
    correctOptionId: 'b',
    explanation: 'Spot on, Champ! Vivid words like "bright silver comet" and "zoomed" paint an instant picture in the reader’s mind.',
  },
  'science-world': {
    id: 'adaptive-bonus-sci',
    text: '🌟 BONUS CHALLENGE: If all plants disappeared from a forest ecosystem, what would happen to the food chain?',
    topic: 'ecosystems',
    hint: 'Remember: plants are Producers that capture sunlight energy for everyone else!',
    options: [
      { id: 'a', text: 'Nothing would change', emoji: '🤷' },
      { id: 'b', text: 'Animals would lose their primary food and oxygen source', emoji: '🌱' },
      { id: 'c', text: 'Rocks would turn into plants', emoji: '🪨' },
      { id: 'd', text: 'Sunlight would stop shining', emoji: '☀️' },
    ],
    correctOptionId: 'b',
    explanation: 'Genius thinking, Champ! Plants are the foundation of every food web — they produce food and oxygen using sunlight.',
  },
  'digital-literacy': {
    id: 'adaptive-bonus-digi',
    text: '🌟 BONUS CHALLENGE: You receive an urgent message saying "Your account will be deleted in 5 minutes! Click here and enter your password." What is the smartest move?',
    topic: 'online-safety',
    hint: 'Scammers use panic and urgency to trick you into sharing passwords.',
    options: [
      { id: 'a', text: 'Click fast and type your password', emoji: '⚠️' },
      { id: 'b', text: 'Forward it to all your friends', emoji: '📤' },
      { id: 'c', text: 'Do NOT click — close it and tell a trusted adult or check the official site directly', emoji: '🛡️' },
      { id: 'd', text: 'Reply with your home address', emoji: '🏠' },
    ],
    correctOptionId: 'c',
    explanation: 'Cyber Hero move, Champ! Never trust urgent password links — always ignore scams and verify safely.',
  },
  'life-skills': {
    id: 'adaptive-bonus-life',
    text: '🌟 BONUS CHALLENGE: You have ₹600. A school backpack costs ₹450 and a trendy sticker pack costs ₹200. How do you stay on budget and save?',
    topic: 'money',
    hint: 'Check what you NEED first (₹450) and see how much money remains from ₹600.',
    options: [
      { id: 'a', text: 'Buy both even though ₹650 is more than ₹600', emoji: '❌' },
      { id: 'b', text: 'Buy the ₹450 backpack (Need) and save the remaining ₹150!', emoji: '💰' },
      { id: 'c', text: 'Buy 3 sticker packs instead', emoji: '🎨' },
      { id: 'd', text: 'Throw away the budget plan', emoji: '🗑️' },
    ],
    correctOptionId: 'b',
    explanation: 'Smart Money Hero, Champ! Covering Needs first (₹450) leaves ₹150 safely in your Savings Jar.',
  },
  'creative-arts': {
    id: 'adaptive-bonus-art',
    text: '🌟 BONUS CHALLENGE: You want to paint a cozy, joyful sunset comic. Which color combination creates the warmest energy?',
    topic: 'color-theory',
    hint: 'Warm colors remind us of sunshine, firelight, and golden skies!',
    options: [
      { id: 'a', text: 'Golden yellow, warm orange, and soft coral pink', emoji: '🌅' },
      { id: 'b', text: 'Only icy grey and dark steel', emoji: '🌫️' },
      { id: 'c', text: 'Solid pitch black with no light', emoji: '⬛' },
      { id: 'd', text: 'Only cold neon green', emoji: '🟢' },
    ],
    correctOptionId: 'a',
    explanation: 'True Artist, Champ! Warm yellows, oranges, and corals immediately radiate warmth and joy in visual storytelling.',
  },
};

export function getAdaptiveScaffoldTip(topic: string): string {
  const t = topic.toLowerCase();
  if (t.includes('math') || t.includes('add') || t.includes('sub') || t.includes('number') || t.includes('problem')) {
    return 'Tip: Picture the numbers as apples 🍎 or pizza slices 🍕 — break it into one small step at a time!';
  }
  if (t.includes('vocab') || t.includes('read') || t.includes('writ')) {
    return 'Tip: Read the sentence slowly and look for clue words around the main idea!';
  }
  if (t.includes('living') || t.includes('eco') || t.includes('photo') || t.includes('science')) {
    return 'Tip: Ask yourself: Does it grow, need energy, or connect to sunlight and nature?';
  }
  if (t.includes('safe') || t.includes('cyber') || t.includes('digi') || t.includes('pass')) {
    return 'Tip: Safety first! Never share passwords or click suspicious stranger links.';
  }
  if (t.includes('money') || t.includes('time') || t.includes('budget')) {
    return 'Tip: Needs come before Wants, and short breaks keep your brain sharp!';
  }
  if (t.includes('color') || t.includes('art') || t.includes('story')) {
    return 'Tip: Think about primary colors (Red, Yellow, Blue) and how warm vs. cool colors feel!';
  }
  return 'Take a calm breath, Champ — eliminate any choice that clearly doesn’t fit, then pick the clearest answer!';
}
