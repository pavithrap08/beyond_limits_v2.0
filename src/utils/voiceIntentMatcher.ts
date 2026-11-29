// Comprehensive Natural Language Pattern-Matching Engine for Inclusive Voice Navigation
// Accurately extracts intent from short commands as well as long, conversational sentences
// E.g., "Hey assistant, could you please take me to the course section because i wanna learn course today"

export type DialogueState = 'idle' | 'awaiting_subject' | 'awaiting_game' | 'awaiting_opportunity';

export interface MatchResult {
  matched: boolean;
  intent: string;
  feedbackText: string;
  spokenResponse: string;
  destinationPath?: string;
  nextDialogueState: DialogueState;
  shouldAutoListenAfter?: boolean;
  customEvent?: {
    name: string;
    detail?: any;
  };
}

// Normalize text: lowercase, remove punctuation, collapse whitespace
export function normalizeSpokenText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Match conversational voice intent based on dialogue state, current path, and spoken text.
 * Robust against sentence length, filler words, and conversational preambles.
 */
export function matchVoiceIntent(
  rawTranscript: string,
  dialogueState: DialogueState = 'idle',
  currentPath: string = '',
  continuePath: string = '/student/learn',
  continueLessonTitle: string = 'Active Lesson'
): MatchResult {
  const clean = normalizeSpokenText(rawTranscript);

  // -------------------------------------------------------------
  // 1. MULTI-TURN DIALOGUE: AWAITING SUBJECT CHOICE
  // Triggered when user was previously asked: "What subject would you like to learn?"
  // -------------------------------------------------------------
  if (dialogueState === 'awaiting_subject') {
    // Mathematics
    if (/(?:math|maths|algebra|arithmetic|number|numbers|calculation|equations?)/i.test(clean)) {
      return {
        matched: true,
        intent: 'SELECT_SUBJECT_MATH',
        feedbackText: 'Opening Mathematics: Understanding Numbers',
        spokenResponse: 'Opening Mathematics: Understanding Numbers.',
        destinationPath: '/student/lesson/math-1',
        nextDialogueState: 'idle',
      };
    }

    // Science
    if (/(?:science|space|planet|planets|solar\s*system|earth|cosmos|astronomy|nature|physics|biology)/i.test(clean)) {
      return {
        matched: true,
        intent: 'SELECT_SUBJECT_SCIENCE',
        feedbackText: 'Opening Science: Our Planet Earth',
        spokenResponse: 'Opening Science: Our Planet Earth.',
        destinationPath: '/student/lesson/sci-1',
        nextDialogueState: 'idle',
      };
    }

    // English
    if (/(?:english|words?|vocabulary|reading|grammar|literature|communication)/i.test(clean)) {
      return {
        matched: true,
        intent: 'SELECT_SUBJECT_ENGLISH',
        feedbackText: 'Opening English: The Magic of Words',
        spokenResponse: 'Opening English: The Magic of Words.',
        destinationPath: '/student/lesson/eng-1',
        nextDialogueState: 'idle',
      };
    }

    // Digital Literacy
    if (/(?:digital|computer|computers|cyber|internet|password|passwords|tech|safety)/i.test(clean)) {
      return {
        matched: true,
        intent: 'SELECT_SUBJECT_DIGITAL',
        feedbackText: 'Opening Digital Literacy: Welcome to Computers',
        spokenResponse: 'Opening Digital Literacy: Welcome to Computers.',
        destinationPath: '/student/lesson/digi-1',
        nextDialogueState: 'idle',
      };
    }

    // Life Skills
    if (/(?:life\s*skills?|daily|routines?|habits?|self\s*care|planning|time\s*management|goals?)/i.test(clean)) {
      return {
        matched: true,
        intent: 'SELECT_SUBJECT_LIFE',
        feedbackText: 'Opening Life Skills: Daily Routines & Self-Care',
        spokenResponse: 'Opening Life Skills: Daily Routines and Self-Care.',
        destinationPath: '/student/lesson/life-1',
        nextDialogueState: 'idle',
      };
    }

    // Creative Arts
    if (/(?:art|arts|drawing|paint|painting|color|colors|creativ|canvas|sketch)/i.test(clean)) {
      return {
        matched: true,
        intent: 'SELECT_SUBJECT_ART',
        feedbackText: 'Opening Creative Arts: Colors and Feelings',
        spokenResponse: 'Opening Creative Arts: Colors and Feelings.',
        destinationPath: '/student/lesson/art-1',
        nextDialogueState: 'idle',
      };
    }

    // Browse all subjects / show list
    if (/(?:all|browse|catalog|everything|list|subjects|options)/i.test(clean)) {
      return {
        matched: true,
        intent: 'BROWSE_ALL_COURSES',
        feedbackText: 'Browsing all course subjects',
        spokenResponse:
          'Available courses: Mathematics, English, Science, Digital Literacy, Life Skills, and Creative Arts. You can say any subject to open it.',
        destinationPath: '/student/learn',
        nextDialogueState: 'awaiting_subject',
        shouldAutoListenAfter: true,
      };
    }
  }

  // -------------------------------------------------------------
  // 2. MULTI-TURN DIALOGUE: AWAITING GAME CHOICE
  // -------------------------------------------------------------
  if (dialogueState === 'awaiting_game') {
    if (/(?:memory|star|stars|card|cards|constellation|pair|pairs)/i.test(clean)) {
      return {
        matched: true,
        intent: 'SELECT_GAME_MEMORY',
        feedbackText: 'Playing Memory Stars',
        spokenResponse: 'Starting Memory Stars! Match the celestial cards.',
        destinationPath: '/student/games',
        nextDialogueState: 'idle',
        customEvent: { name: 'bl-voice-play-game', detail: { game: 'memory' } },
      };
    }
    if (/(?:sound|sounds|chime|chimes|music|tone|tones|harmonizer|audio|pitch)/i.test(clean)) {
      return {
        matched: true,
        intent: 'SELECT_GAME_SOUND',
        feedbackText: 'Playing Sound Chimes',
        spokenResponse: 'Starting Sound Chimes! Tap notes to experience harmonious acoustic tones.',
        destinationPath: '/student/games',
        nextDialogueState: 'idle',
        customEvent: { name: 'bl-voice-play-game', detail: { game: 'sounds' } },
      };
    }
    if (/(?:word|words|spark|sparks|spelling|vocab|letters)/i.test(clean)) {
      return {
        matched: true,
        intent: 'SELECT_GAME_WORDS',
        feedbackText: 'Opening Word Spark Catalog',
        spokenResponse: 'Opening Word Spark sensory puzzle.',
        destinationPath: '/student/games',
        nextDialogueState: 'idle',
        customEvent: { name: 'bl-voice-play-game', detail: { game: 'catalog' } },
      };
    }
    if (/(?:shape|shapes|geo|geometry|tactile|quest)/i.test(clean)) {
      return {
        matched: true,
        intent: 'SELECT_GAME_GEOMETRY',
        feedbackText: 'Opening Geometric Quest',
        spokenResponse: 'Opening Geometric Quest spatial logic puzzle.',
        destinationPath: '/student/games',
        nextDialogueState: 'idle',
        customEvent: { name: 'bl-voice-play-game', detail: { game: 'catalog' } },
      };
    }
  }

  // -------------------------------------------------------------
  // 3. MULTI-TURN DIALOGUE: AWAITING OPPORTUNITY / SCHEME CHOICE
  // -------------------------------------------------------------
  if (dialogueState === 'awaiting_opportunity') {
    if (/(?:job|jobs|work|reservation|quota|quotas|upsc|ssc|career|careers|employment)/i.test(clean)) {
      return {
        matched: true,
        intent: 'SELECT_OPPORTUNITY_JOBS',
        feedbackText: 'Filtering 4% Government Reservation Jobs',
        spokenResponse: 'Showing 4% Central Government Reservation Jobs under the RPwD Act.',
        destinationPath: '/student/opportunities',
        nextDialogueState: 'idle',
        customEvent: { name: 'bl-voice-filter-opportunity', detail: { category: 'jobs' } },
      };
    }
    if (/(?:adip|equipment|device|devices|assistive|aid|aids|prosthetic|wheelchair|hearing)/i.test(clean)) {
      return {
        matched: true,
        intent: 'SELECT_OPPORTUNITY_ADIP',
        feedbackText: 'Filtering Free ADIP Assistive Devices',
        spokenResponse: 'Showing ADIP scheme offering 100% grant for modern assistive devices and aids.',
        destinationPath: '/student/opportunities',
        nextDialogueState: 'idle',
        customEvent: { name: 'bl-voice-filter-opportunity', detail: { category: 'subsidies' } },
      };
    }
    if (/(?:scholarship|scholarships|grant|grants|fellowship|fellowships|study\s*grant)/i.test(clean)) {
      return {
        matched: true,
        intent: 'SELECT_OPPORTUNITY_SCHOLARSHIP',
        feedbackText: 'Filtering National Scholarships for Divyangjan',
        spokenResponse: 'Showing Department of Empowerment of PwD National Scholarships.',
        destinationPath: '/student/opportunities',
        nextDialogueState: 'idle',
        customEvent: { name: 'bl-voice-filter-opportunity', detail: { category: 'scholarships' } },
      };
    }
    if (/(?:loan|loans|concessional|ndfdc|business|funding)/i.test(clean)) {
      return {
        matched: true,
        intent: 'SELECT_OPPORTUNITY_LOANS',
        feedbackText: 'Filtering NDFDC Concessional Loans',
        spokenResponse: 'Showing NDFDC low interest concessional loans starting from 4%.',
        destinationPath: '/student/opportunities',
        nextDialogueState: 'idle',
        customEvent: { name: 'bl-voice-filter-opportunity', detail: { category: 'loans' } },
      };
    }
  }

  // -------------------------------------------------------------
  // 4. IN-LESSON AUDIO CONTROLS (Always accessible)
  // Handles conversational phrases like "could you please read this section aloud to me"
  // -------------------------------------------------------------
  if (/(?:read\s+(?:this\s+)?(?:section|lesson|aloud|to\s+me)|listen\s+to\s+(?:this\s+)?(?:section|lesson)|start\s+reading|^read$|^listen$)/i.test(clean)) {
    return {
      matched: true,
      intent: 'LESSON_READ_ALOUD',
      feedbackText: 'Reading section aloud',
      spokenResponse: '',
      nextDialogueState: 'idle',
      customEvent: { name: 'bl-voice-read-section' },
    };
  }

  if (/(?:pause\s+(?:reading|speech|aloud|lesson)|stop\s+talking|^pause$)/i.test(clean)) {
    return {
      matched: true,
      intent: 'LESSON_PAUSE_READING',
      feedbackText: 'Reading paused',
      spokenResponse: 'Paused.',
      nextDialogueState: 'idle',
      customEvent: { name: 'bl-voice-pause-reading' },
    };
  }

  if (/(?:resume\s+(?:reading|speech|aloud|lesson)|^resume$|^continue\s+reading$)/i.test(clean)) {
    return {
      matched: true,
      intent: 'LESSON_RESUME_READING',
      feedbackText: 'Resuming reading',
      spokenResponse: 'Resuming.',
      nextDialogueState: 'idle',
      customEvent: { name: 'bl-voice-resume-reading' },
    };
  }

  if (/(?:stop\s+(?:reading|speech|aloud|lesson)|^stop$)/i.test(clean)) {
    return {
      matched: true,
      intent: 'LESSON_STOP_READING',
      feedbackText: 'Reading stopped',
      spokenResponse: 'Reading stopped.',
      nextDialogueState: 'idle',
      customEvent: { name: 'bl-voice-stop-reading' },
    };
  }

  if (/(?:(?:go\s+to|move\s+to|advance\s+to|proceed\s+to)?\s*(?:the\s+)?next\s+(?:section|part|step)|^next$|^advance$)/i.test(clean)) {
    return {
      matched: true,
      intent: 'LESSON_NEXT_SECTION',
      feedbackText: 'Advancing to next section',
      spokenResponse: 'Advancing to next section.',
      nextDialogueState: 'idle',
      customEvent: { name: 'bl-voice-next-section' },
    };
  }

  if (/(?:(?:go\s+back|move\s+back|return)?\s*(?:to\s+)?(?:the\s+)?(?:previous|prior)\s+(?:section|part|step)|^back\s+section|^previous\s+section)/i.test(clean)) {
    return {
      matched: true,
      intent: 'LESSON_PREV_SECTION',
      feedbackText: 'Going back to previous section',
      spokenResponse: 'Returning to previous section.',
      nextDialogueState: 'idle',
      customEvent: { name: 'bl-voice-prev-section' },
    };
  }

  if (/(?:watch\s+(?:the\s+)?video|play\s+(?:the\s+)?video|video\s+(?:mode|lesson)|switch\s+to\s+video|show\s+video)/i.test(clean)) {
    return {
      matched: true,
      intent: 'LESSON_SHOW_VIDEO',
      feedbackText: 'Switching to animated video lesson',
      spokenResponse: 'Switching to video lesson.',
      nextDialogueState: 'idle',
      customEvent: { name: 'bl-voice-show-video' },
    };
  }

  if (/(?:read\s+text|text\s+mode|reading\s+mode|switch\s+to\s+(?:text|reading)|show\s+text)/i.test(clean)) {
    return {
      matched: true,
      intent: 'LESSON_SHOW_TEXT',
      feedbackText: 'Switching to text reading mode',
      spokenResponse: 'Switching to reading mode.',
      nextDialogueState: 'idle',
      customEvent: { name: 'bl-voice-show-text' },
    };
  }

  // -------------------------------------------------------------
  // 5. DIRECT SUBJECT LAUNCHES (Extracts specific subject from anywhere in a sentence)
  // E.g.: "I feel like studying some mathematics and solving algebra problems today can you open that for me"
  // -------------------------------------------------------------

  // Math intent
  if (/(?:math|maths|algebra|arithmetic|number\s+theory|variables?|equations?)/i.test(clean)) {
    return {
      matched: true,
      intent: 'DIRECT_SUBJECT_MATH',
      feedbackText: 'Opening Mathematics: Understanding Numbers',
      spokenResponse: 'Opening Mathematics: Understanding Numbers.',
      destinationPath: '/student/lesson/math-1',
      nextDialogueState: 'idle',
    };
  }

  // Science intent
  if (/(?:science|space|planet|planets|solar\s*system|earth|cosmos|astronomy|galaxy|nature)/i.test(clean)) {
    return {
      matched: true,
      intent: 'DIRECT_SUBJECT_SCIENCE',
      feedbackText: 'Opening Science: Our Planet Earth',
      spokenResponse: 'Opening Science: Our Planet Earth.',
      destinationPath: '/student/lesson/sci-1',
      nextDialogueState: 'idle',
    };
  }

  // Digital Literacy intent
  if (/(?:digital|computer|computers|cyber|passwords?|internet|online\s*safety|tech)/i.test(clean)) {
    return {
      matched: true,
      intent: 'DIRECT_SUBJECT_DIGITAL',
      feedbackText: 'Opening Digital Literacy: Welcome to Computers',
      spokenResponse: 'Opening Digital Literacy: Welcome to Computers.',
      destinationPath: '/student/lesson/digi-1',
      nextDialogueState: 'idle',
    };
  }

  // English intent
  if (/(?:english|vocabulary|reading|\bwords?\b|grammar|literature|comprehension)/i.test(clean)) {
    return {
      matched: true,
      intent: 'DIRECT_SUBJECT_ENGLISH',
      feedbackText: 'Opening English: The Magic of Words',
      spokenResponse: 'Opening English: The Magic of Words.',
      destinationPath: '/student/lesson/eng-1',
      nextDialogueState: 'idle',
    };
  }

  // Life Skills intent
  if (/(?:life\s*skills?|daily\s*routines?|habits?|self\s*care|time\s*management|smart\s*goals?)/i.test(clean)) {
    return {
      matched: true,
      intent: 'DIRECT_SUBJECT_LIFE',
      feedbackText: 'Opening Life Skills: Daily Routines & Self-Care',
      spokenResponse: 'Opening Life Skills: Daily Routines and Self-Care.',
      destinationPath: '/student/lesson/life-1',
      nextDialogueState: 'idle',
    };
  }

  // Art Studio Canvas intent
  if (/(?:art\s*studio|canvas|draw(?:ing)?|paint(?:ing)?|sketch(?:ing)?|palette|creative\s*canvas)/i.test(clean)) {
    return {
      matched: true,
      intent: 'DIRECT_ART',
      feedbackText: 'Opening Art Ability Studio',
      spokenResponse: 'Opening Art Ability Studio.',
      destinationPath: '/student/art',
      nextDialogueState: 'idle',
    };
  }

  // -------------------------------------------------------------
  // 6. SENSORY & EDUCATIONAL GAMES LANDING PAGE
  // E.g.: "I am stressed and want to play some sensory and educational games right now to relax"
  // -------------------------------------------------------------
  if (/(?:games?|gaming|puzzle|puzzles?|sensory\s*games?|play\s*(?:some\s*)?(?:games?|fun)|memory\s*stars?|sound\s*chimes?)/i.test(clean)) {
    return {
      matched: true,
      intent: 'GAMES_DIALOGUE',
      feedbackText: 'Arrived at sensory games! Which game would you like to play?',
      spokenResponse:
        'Arrived at sensory games! Which game would you like to play? Memory Stars, Sound Chimes, Word Spark, or Geometric Quest?',
      destinationPath: '/student/games',
      nextDialogueState: 'awaiting_game',
      shouldAutoListenAfter: true,
    };
  }

  // -------------------------------------------------------------
  // 7. GOVERNMENT SCHEMES & JOBS LANDING PAGE
  // E.g.: "Could you please tell me about government schemes, 4 percent quota jobs, and scholarships for disabled people"
  // -------------------------------------------------------------
  if (
    /(?:government\s*schemes?|schemes?|subsid(?:y|ies)|jobs?|employment|careers?|opportunities|4\s*%\s*quota|adip|ndfdc|scholarships?|disability\s*grants?|reservations?|divyangjan)/i.test(
      clean
    )
  ) {
    return {
      matched: true,
      intent: 'OPPORTUNITIES_DIALOGUE',
      feedbackText: 'Arrived at Government Schemes & Jobs! What would you like to explore?',
      spokenResponse:
        'Arrived at Government Schemes and Jobs! Would you like 4% Reservation Jobs, Free ADIP assistive equipment, or National Scholarships?',
      destinationPath: '/student/opportunities',
      nextDialogueState: 'awaiting_opportunity',
      shouldAutoListenAfter: true,
    };
  }

  // -------------------------------------------------------------
  // 8. CHECKPOINT ASSESSMENT / QUIZ LANDING PAGE
  // E.g.: "I want to test myself with a checkpoint quiz assessment to see what i learned"
  // -------------------------------------------------------------
  if (/(?:quiz|checkpoint|test\s*(?:my\s*)?knowledge|assessment|exam(?:ination)?|multiple\s*choice)/i.test(clean)) {
    return {
      matched: true,
      intent: 'GO_QUIZ',
      feedbackText: 'Taking you to Checkpoint Quiz',
      spokenResponse: 'Opening Mathematics Checkpoint Quiz.',
      destinationPath: '/student/quiz/quiz-math-1',
      nextDialogueState: 'idle',
    };
  }

  // -------------------------------------------------------------
  // 9. PROGRESS & SCORES LANDING PAGE
  // E.g.: "I want to see how much progress i made, show me my learning score and streak statistics"
  // -------------------------------------------------------------
  if (/(?:progress|scores?|\bstats?\b|statistics|achievements?|\bpoints?\b|streaks?|confidence\s*graph|focus\s*rhythm|report\s*card|my\s*metrics)/i.test(clean)) {
    return {
      matched: true,
      intent: 'GO_PROGRESS',
      feedbackText: 'Opening My Progress',
      spokenResponse: 'Opening your learning progress and metrics.',
      destinationPath: '/student/progress',
      nextDialogueState: 'idle',
    };
  }

  // -------------------------------------------------------------
  // 10. ACCESSIBILITY SETTINGS LANDING PAGE
  // E.g.: "Please take me to accessibility settings so i can change my screen contrast and text size preferences"
  // -------------------------------------------------------------
  if (/(?:settings?|accessibility|contrast|text\s*size|font\s*size|dyslexia\s*font|screen\s*reader|preferences?|zoom)/i.test(clean)) {
    return {
      matched: true,
      intent: 'GO_SETTINGS',
      feedbackText: 'Opening Accessibility Settings',
      spokenResponse: 'Opening Accessibility Settings: text size, contrast, and voice speed.',
      destinationPath: '/student/settings',
      nextDialogueState: 'idle',
    };
  }

  // -------------------------------------------------------------
  // 10.5. MILO THE COMFORT BEAR & KINDRED CIRCLE (Emotional & Peer Support)
  // -------------------------------------------------------------
  if (
    /(?:milo|comfort\s*bear|kind\s*bear|\bbear\b|comfort\s*den|kindred|emotional\s*(?:help|support)|need\s*a\s*hug|feeling\s*(?:sad|lonely|down|anxious|overwhelmed|stressed)|talk\s*to\s*(?:a\s*)?friend)/i.test(
      clean
    )
  ) {
    return {
      matched: true,
      intent: 'OPEN_MILO_BEAR',
      feedbackText: 'Opening Milo the Comfort Bear in Kindred Circle',
      spokenResponse:
        'Opening Kindred Circle. Milo the Comfort Bear is right here listening — just tell Milo how you feel, or say send hug.',
      destinationPath: '/student/kindred-circle?voiceBear=1',
      nextDialogueState: 'idle',
      shouldAutoListenAfter: false, // KindredCirclePage's dedicated Milo voice loop takes over
    };
  }

  if (/(?:peer\s*support|peer\s*circle|peer\s*group|peers|kindred\s*circle)/i.test(clean)) {
    return {
      matched: true,
      intent: 'OPEN_PEER_CIRCLE',
      feedbackText: 'Opening Peer Support Circle',
      spokenResponse:
        'Opening the Peer Support Circle in Kindred Circle. Say talk to Milo anytime to visit the Comfort Bear.',
      destinationPath: '/student/kindred-circle?tab=peers',
      nextDialogueState: 'idle',
      shouldAutoListenAfter: true,
    };
  }

  // -------------------------------------------------------------
  // 10.6. SPEECH STUDIO (Speech Therapy & Tap-to-Talk)
  // -------------------------------------------------------------
  if (/(?:speech\s*studio|speech\s*therapy|tap\s*to\s*talk|\baac\b|practice\s*speech|voice\s*warm\s*up)/i.test(clean)) {
    return {
      matched: true,
      intent: 'OPEN_SPEECH_STUDIO',
      feedbackText: 'Opening Speech Studio',
      spokenResponse:
        'Opening Speech Studio with Tap-to-Talk board, Breath Warm-Up, and Guided Sound Practice.',
      destinationPath: '/student/speech-therapy',
      nextDialogueState: 'idle',
      shouldAutoListenAfter: true,
    };
  }

  // -------------------------------------------------------------
  // 11. CONTINUE LEARNING / RESUME ACTIVE LESSON
  // E.g.: "Let's continue learning from where i left off yesterday"
  // -------------------------------------------------------------
  if (/(?:continue\s*learning|continue\s*lesson|resume\s*(?:my\s*)?(?:lesson|learning|class)|where\s*i\s*left\s*off|keep\s*learning|start\s*lesson)/i.test(clean)) {
    return {
      matched: true,
      intent: 'CONTINUE_LEARNING',
      feedbackText: `Resuming ${continueLessonTitle}`,
      spokenResponse: `Resuming where you left off: ${continueLessonTitle}.`,
      destinationPath: continuePath,
      nextDialogueState: 'idle',
    };
  }

  // -------------------------------------------------------------
  // 12. STUDENT DASHBOARD / HOME LANDING PAGE
  // E.g.: "Take me back to my main home dashboard screen please"
  // -------------------------------------------------------------
  if (/(?:dashboard|home\s*screen|home\s*page|go\s*back\s*home|take\s*me\s*home|main\s*menu|main\s*page|start\s*screen|^home$|^back$)/i.test(clean)) {
    return {
      matched: true,
      intent: 'GO_HOME',
      feedbackText: 'Taking you to your Student Dashboard',
      spokenResponse: 'Opening your Student Dashboard.',
      destinationPath: '/student/dashboard',
      nextDialogueState: 'idle',
    };
  }

  // -------------------------------------------------------------
  // 13. COURSE CATALOG WITH INTERACTIVE SUBJECT PICKER
  // E.g.: "Hey assistant, could you please take me to the course section because i wanna learn course today"
  // Matches any broad learning/course desire when no specific subject was named above
  // -------------------------------------------------------------
  if (
    /(?:courses?|lessons?|classes?|subjects?|curriculum|catalog|learn|study|education)/i.test(clean) &&
    /(?:learn|study|take|open|show|browse|explore|go\s*to|take\s*me\s*to|wanna|want\s*to|like\s*to|start|see)/i.test(clean)
  ) {
    return {
      matched: true,
      intent: 'LEARN_COURSES_DIALOGUE',
      feedbackText: 'Arrived at courses! What subject would you like to learn today?',
      spokenResponse:
        'Arrived at courses! What subject would you like to learn today? Mathematics, Science, English, Digital Literacy, Life Skills, or Creative Arts?',
      destinationPath: '/student/learn',
      nextDialogueState: 'awaiting_subject',
      shouldAutoListenAfter: true, // Keep listening hands-free for student's answer!
    };
  }

  // -------------------------------------------------------------
  // 14. ORIENTATION: "WHERE AM I?"
  // E.g.: "I am completely lost, can you tell me what page is this and where am i right now"
  // -------------------------------------------------------------
  if (/(?:where\s*am\s*i|what\s*page\s*is\s*this|current\s*location|orientation|tell\s*me\s*my\s*location)/i.test(clean)) {
    const orientation = getPageAudioOrientation(currentPath);
    return {
      matched: true,
      intent: 'WHERE_AM_I',
      feedbackText: orientation,
      spokenResponse: orientation,
      nextDialogueState: 'idle',
    };
  }

  // -------------------------------------------------------------
  // 15. HELP / "WHAT CAN I SAY?"
  // E.g.: "What commands can i say or how do i use this voice assistant"
  // -------------------------------------------------------------
  if (/(?:what\s*can\s*i\s*say|commands?|help\s*me|voice\s*options?|what\s*should\s*i\s*say|how\s*to\s*use)/i.test(clean)) {
    const helpPrompt =
      'You can say natural phrases anytime, like: "Open my lessons", "AI" for AI Tutor, "Talk to Milo" for the Comfort Bear, "Peer Support", "Speech Studio", "Sensory games", "Govt schemes", "My progress", "Settings", or "Where am I".';
    return {
      matched: true,
      intent: 'HELP',
      feedbackText: helpPrompt,
      spokenResponse: helpPrompt,
      nextDialogueState: 'idle',
      shouldAutoListenAfter: true,
    };
  }

  // Fallback: If not recognized, give audible and clear guidance
  return {
    matched: false,
    intent: 'UNKNOWN',
    feedbackText: `Command not recognized: "${rawTranscript}". Say "Help" for options.`,
    spokenResponse: `I did not catch "${rawTranscript}". Try saying: "I want to learn course", "Games", "Jobs", or "Help".`,
    nextDialogueState: 'idle',
  };
}

// Spoken audio orientation dictionary
export function getPageAudioOrientation(path: string): string {
  if (path.includes('/student/lesson/math-')) {
    return 'Arrived at Mathematics, Understanding Numbers. Say "Read Section" to listen aloud, or "Next Section" to advance.';
  }
  if (path.includes('/student/lesson/sci-')) {
    return 'Arrived at Science, Our Planet Earth. Say "Read Section" to listen aloud.';
  }
  if (path.includes('/student/lesson/eng-')) {
    return 'Arrived at English, The Magic of Words. Say "Read Section" to listen aloud.';
  }
  if (path.includes('/student/lesson/digi-')) {
    return 'Arrived at Digital Literacy, Welcome to Computers. Say "Read Section" to listen aloud.';
  }
  if (path.includes('/student/lesson/life-')) {
    return 'Arrived at Life Skills, Daily Routines and Self-Care. Say "Read Section" to listen aloud.';
  }
  if (path.includes('/student/lesson/art-')) {
    return 'Arrived at Creative Arts, Colors and Feelings. Say "Read Section" to listen aloud.';
  }
  if (path.includes('/student/quiz/')) {
    return 'Arrived at the checkpoint assessment quiz. Multiple choice questions ready.';
  }
  if (path === '/student/dashboard') {
    return 'Arrived at your Student Dashboard. Voice commands are listening continuously. Say "I wanna learn course today", "Games", or "Govt schemes" anytime.';
  }
  if (path === '/student/learn') {
    return 'Arrived at All Courses. Subjects available: Mathematics, English, Science, Digital Literacy, Life Skills, and Creative Arts. What subject would you like to learn?';
  }
  if (path === '/student/games') {
    return 'Arrived at Educational & Sensory Games. Memory Stars, Sound Chimes, Word Spark, and Geometric Quest are ready.';
  }
  if (path === '/student/art') {
    return 'Arrived at Art Ability Studio. Sensory drawing canvas ready. Say Dashboard to return.';
  }
  if (path === '/student/progress') {
    return 'Arrived at My Progress. Focus rhythm and concept confidence graphs available.';
  }
  if (path === '/student/settings') {
    return 'Arrived at Accessibility Settings. Text size, contrast, and voice speed controls available.';
  }
  if (path === '/student/opportunities') {
    return 'Arrived at Government Schemes and Jobs for Divyangjan. Filter by 4% Govt Reservation, Free ADIP assistive devices, or Scholarships.';
  }
  if (path.includes('/student/kindred-circle')) {
    return 'You are in Kindred Circle with Milo the Comfort Bear and your Peer Support Circle. Just speak naturally to Milo, say Send Hug, or say Peer Circle.';
  }
  if (path.includes('/student/speech-therapy')) {
    return 'You are in Speech Studio with the Tap-to-Talk board, Breath Warm-Up, Sound Practice, and Roleplay.';
  }
  if (path.includes('/student/ai-tutor')) {
    return 'You are in the AI Tutor. Ask any doubt or tell me any topic you want me to teach you.';
  }
  return 'Arrived at page. Say "What can I say" for options.';
}
