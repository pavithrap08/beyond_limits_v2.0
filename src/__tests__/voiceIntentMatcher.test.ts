import { describe, it, expect } from 'vitest';
import { matchVoiceIntent, normalizeSpokenText } from '../utils/voiceIntentMatcher';

describe('EchoVerse Voice Intent Matcher', () => {
  it('normalizes punctuation and whitespace cleanly', () => {
    expect(normalizeSpokenText('  Hey! Take me to... Dashboard?? ')).toBe('hey take me to dashboard');
  });

  it('routes to Kindred Circle / Milo Comfort Bear', () => {
    const res = matchVoiceIntent('I want to talk to Milo the comfort bear');
    expect(res.matched).toBe(true);
    expect(res.destinationPath).toContain('/student/kindred-circle');
  });

  it('routes to Speech Studio', () => {
    const res = matchVoiceIntent('open speech studio please');
    expect(res.matched).toBe(true);
    expect(res.destinationPath).toBe('/student/speech-therapy');
  });

  it('handles multi-turn subject selection for Mathematics', () => {
    const res = matchVoiceIntent('I would like to practice math today', 'awaiting_subject');
    expect(res.matched).toBe(true);
    expect(res.intent).toBe('SELECT_SUBJECT_MATH');
    expect(res.destinationPath).toBe('/student/lesson/math-1');
    expect(res.nextDialogueState).toBe('idle');
  });

  it('routes to Dashboard on home/dashboard commands', () => {
    const res = matchVoiceIntent('go back to dashboard');
    expect(res.matched).toBe(true);
    expect(res.destinationPath).toBe('/student/dashboard');
  });
});
