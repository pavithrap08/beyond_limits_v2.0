import { useState, useEffect } from 'react';
import {
  Sparkles,
  RotateCcw,
  HeartPulse,
  CheckCircle2,
  MessageSquare,
} from 'lucide-react';
import MissionModalShell from './MissionModalShell';

interface HealthcareModalProps {
  isOpen: boolean;
  onClose: () => void;
  onMissionComplete: () => void;
  speakCue: (text: string) => void;
}

type CareStep =
  | 'difference'
  | 'pharmacy-ask'
  | 'pharmacy-pick'
  | 'pharmacy-pay'
  | 'clinic-reception'
  | 'clinic-wait'
  | 'clinic-clarify'
  | 'summary';

const PHARMACY_ITEMS = [
  { id: 'soap', name: 'Gentle Soap', emoji: '🧼', price: 30, desc: 'Mild everyday handwashing soap' },
  { id: 'bandages', name: 'Soft Bandages', emoji: '🩹', price: 40, desc: 'Adhesive first-aid strips for small scrapes' },
  { id: 'tissues', name: 'Pocket Tissues', emoji: '🧻', price: 20, desc: 'Soft paper tissues for everyday carry' },
];

const CLINIC_PHRASES = [
  'I need help.',
  'I am not feeling well.',
  'Where should I wait?',
  'Can you explain that again?',
  'I would like to contact my trusted adult.',
];

export default function HealthcareModal({
  isOpen,
  onClose,
  onMissionComplete,
  speakCue,
}: HealthcareModalProps) {
  const [step, setStep] = useState<CareStep>('difference');
  const [showHint, setShowHint] = useState(false);
  const [miloFeedback, setMiloFeedback] = useState(
    'Welcome to Beyond Care Pharmacy & Healthcare Centre! Let us practise visiting both spaces calmly.'
  );
  const [selectedPhrases, setSelectedPhrases] = useState<string[]>([]);
  const [missionSaved, setMissionSaved] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setStep('difference');
    setShowHint(false);
    setSelectedPhrases([]);
    setMissionSaved(false);
    setMiloFeedback(
      'Step 1: Let us learn the difference between a Pharmacy and a Healthcare Centre!'
    );
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const goStep = (next: CareStep, msg: string) => {
    setShowHint(false);
    setStep(next);
    setMiloFeedback(msg);
    speakCue(msg);
    if (next === 'summary' && !missionSaved) {
      setMissionSaved(true);
      onMissionComplete();
    }
  };

  const hintByStep: Record<CareStep, string> = {
    difference: 'A Pharmacy is where you buy everyday care items (like soap or bandages). A Healthcare Centre is where you meet a nurse or doctor when you feel unwell.',
    'pharmacy-ask': 'Tap the polite phrase asking the pharmacist for Soft Bandages!',
    'pharmacy-pick': 'Find the item labelled "Soft Bandages" with the ₹40 price tag.',
    'pharmacy-pay': 'Soft Bandages cost ₹40. Tap the ₹50 Note to pay and receive ₹10 change!',
    'clinic-reception': 'Tap any clear communication phrase (such as "I am not feeling well." or "I need help.") to practise speaking or showing your message at reception.',
    'clinic-wait': 'After checking in at reception, sit calmly in the Waiting Area until the nurse calls you.',
    'clinic-clarify': 'It is ALWAYS okay to say "Can you explain that again?" or ask to contact your trusted adult!',
    summary: 'Great work!',
  };

  const stepNum =
    step === 'difference'
      ? 1
      : step === 'pharmacy-ask'
        ? 2
        : step === 'pharmacy-pick'
          ? 3
          : step === 'pharmacy-pay'
            ? 4
            : step === 'clinic-reception'
              ? 5
              : step === 'clinic-wait'
                ? 6
                : 7;

  return (
    <MissionModalShell
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Pharmacy and Healthcare Centre Interactive Mission"
      icon={<HeartPulse className="w-5 h-5" />}
      title="Pharmacy & Healthcare Centre · Safe Visits"
      subtitle={
        step === 'summary'
          ? 'Both Missions Complete · Care & Communication Mastered'
          : `Step ${stepNum} of 7 · No Time Limit · Tap or Speak`
      }
      miloFeedback={miloFeedback}
      hintText={hintByStep[step]}
      showHint={showHint}
      onToggleHint={step !== 'summary' ? () => setShowHint((h) => !h) : undefined}
      onSpeakFeedback={() => speakCue(miloFeedback)}
    >

          {/* STEP 1: PHARMACY VS HEALTHCARE CENTRE */}
          {step === 'difference' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-text">
                1. Where do you go to buy everyday care items like Soft Bandages or Soap?
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    goStep(
                      'pharmacy-ask',
                      'Spot on! You visit the Pharmacy Counter for everyday care items like soap, tissues, and bandages. Let us greet the pharmacist!'
                    )
                  }
                  className="p-4 rounded-2xl border-2 border-emerald-400 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 font-extrabold text-sm text-left cursor-pointer"
                >
                  🩹 The Pharmacy Counter
                  <span className="block text-xs font-semibold mt-0.5">
                    Everyday care items &amp; pharmacy supplies
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const msg =
                      'Close! The Consultation Room is where you meet a doctor or nurse when you are not feeling well. For everyday items like bandages, visit the Pharmacy Counter!';
                    setMiloFeedback(msg);
                    speakCue(msg);
                  }}
                  className="p-4 rounded-2xl border-2 border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-950 font-extrabold text-sm text-left cursor-pointer"
                >
                  🩺 The Doctor&apos;s Consultation Room
                  <span className="block text-xs font-semibold mt-0.5">
                    Meeting a healthcare professional
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: COMMUNICATE AT PHARMACY */}
          {step === 'pharmacy-ask' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-text">
                2. Mission: Visit the Pharmacy — Tell the pharmacist what you need:
              </h3>
              <div className="grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPhrases((p) => [...p, 'Hello! May I please buy Soft Bandages?']);
                    goStep(
                      'pharmacy-pick',
                      'Lovely polite request! The pharmacist points to the everyday care shelf. Find "Soft Bandages" and check its price!'
                    );
                  }}
                  className="p-4 rounded-2xl border-2 border-border hover:border-emerald-500 bg-card text-left text-sm font-bold text-text cursor-pointer"
                >
                  💬 &ldquo;Hello! May I please buy a box of Soft Bandages?&rdquo;
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const msg = 'Tip: Saying "Hello" and naming the item you need ("Soft Bandages") helps the pharmacist assist you right away!';
                    setMiloFeedback(msg);
                    speakCue(msg);
                  }}
                  className="p-4 rounded-2xl border-2 border-border hover:border-emerald-500 bg-card text-left text-sm font-bold text-text cursor-pointer"
                >
                  🤷 Walk out without asking anyone because you are unsure where the shelf is
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: IDENTIFY HARMLESS EVERYDAY PRODUCT */}
          {step === 'pharmacy-pick' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-text">
                3. Select <span className="text-emerald-700">Soft Bandages</span> from the pharmacy shelf:
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {PHARMACY_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id === 'bandages') {
                        goStep(
                          'pharmacy-pay',
                          'Great reading! Soft Bandages cost ₹40. Now tap the ₹50 note to pay and collect your ₹10 change & receipt!'
                        );
                      } else {
                        const msg = `That is ${item.name} (₹${item.price}). Look closely at the labels to find "Soft Bandages" (₹40)!`;
                        setMiloFeedback(msg);
                        speakCue(msg);
                      }
                    }}
                    className="p-4 rounded-2xl border-2 border-border hover:border-emerald-500 bg-card text-left space-y-1.5 cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-3xl">{item.emoji}</span>
                      <span className="badge badge-amber font-black text-xs">₹{item.price}</span>
                    </div>
                    <p className="font-extrabold text-sm text-text">{item.name}</p>
                    <p className="text-[11px] text-text-light">{item.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: SIMULATED PAYMENT AT PHARMACY */}
          {step === 'pharmacy-pay' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-text">
                4. Soft Bandages cost ₹40. Choose a note to pay at the counter:
              </h3>
              <div className="grid grid-cols-3 gap-3">
                {[20, 50, 100].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      if (val >= 40) {
                        const change = val - 40;
                        goStep(
                          'clinic-reception',
                          `Payment of ₹${val} complete! You received your Soft Bandages, receipt, and ₹${change} change. Now let us practise Mission 2: Visiting the Healthcare Centre!`
                        );
                      } else {
                        const msg = `₹${val} is less than ₹40. Pick a note that is ₹40 or more (like ₹50)!`;
                        setMiloFeedback(msg);
                        speakCue(msg);
                      }
                    }}
                    className={`p-4 rounded-2xl border-2 font-black text-base cursor-pointer ${
                      val === 50
                        ? 'bg-amber-400 text-slate-950 border-amber-500 shadow-sm'
                        : 'bg-card text-text border-border hover:border-emerald-500'
                    }`}
                  >
                    💵 ₹{val} Note
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 5: HEALTHCARE CENTRE RECEPTION — ACCESSIBLE PHRASE BOARD */}
          {step === 'clinic-reception' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-text flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-600" />
                <span>5. Mission: Visit the Healthcare Centre — Tap a phrase to communicate at Reception:</span>
              </h3>
              <p className="text-xs text-text-light">
                You can speak OR simply tap/show any phrase below — every way of communicating is respected!
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CLINIC_PHRASES.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => {
                      setSelectedPhrases((prev) => (prev.includes(phrase) ? prev : [...prev, phrase]));
                      goStep(
                        'clinic-wait',
                        `You communicated clearly: "${phrase}"! The friendly receptionist smiles and guides you toward the seating area.`
                      );
                    }}
                    className="p-3.5 rounded-2xl border-2 border-border hover:border-emerald-500 bg-card text-left text-xs sm:text-sm font-extrabold text-text cursor-pointer"
                  >
                    💬 &ldquo;{phrase}&rdquo;
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 6: WAITING AREA PROCEDURE */}
          {step === 'clinic-wait' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-text">
                6. You checked in at Reception, and you are unsure where to wait. What is the best step?
              </h3>
              <div className="grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    goStep(
                      'clinic-clarify',
                      'Great clinic etiquette! Asking "Where should I wait?" and sitting calmly in the Waiting Area helps the nurse find you easily.'
                    )
                  }
                  className="p-4 rounded-2xl border-2 border-emerald-400 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 font-extrabold text-sm text-left cursor-pointer"
                >
                  🪑 Ask &ldquo;Where should I wait?&rdquo; and sit calmly in the Waiting Area until called
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const msg = 'Always check with reception before entering a consultation room so you respect privacy and wait safely in the seating area!';
                    setMiloFeedback(msg);
                    speakCue(msg);
                  }}
                  className="p-4 rounded-2xl border-2 border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-950 font-extrabold text-sm text-left cursor-pointer"
                >
                  🚪 Walk straight into a closed consultation room without asking
                </button>
              </div>
            </div>
          )}

          {/* STEP 7: ASKING FOR CLARIFICATION & TRUSTED ADULT */}
          {step === 'clinic-clarify' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-text">
                7. The nurse speaks a bit quickly and you did not catch an instruction. What should you do?
              </h3>
              <div className="grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPhrases((p) => [...p, 'Can you explain that again?']);
                    goStep(
                      'summary',
                      '🎉 Amazing self-advocacy! Asking "Can you explain that again?" or contacting your trusted adult is ALWAYS the smartest, safest choice!'
                    );
                  }}
                  className="p-4 rounded-2xl border-2 border-emerald-400 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 font-extrabold text-sm text-left cursor-pointer"
                >
                  💛 Say &ldquo;Can you explain that again?&rdquo; or &ldquo;I would like to contact my trusted adult.&rdquo;
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const msg = 'Never feel shy to ask someone to repeat or slow down! Healthcare staff want you to feel safe and supported — and you can always call a trusted adult.';
                    setMiloFeedback(msg);
                    speakCue(msg);
                  }}
                  className="p-4 rounded-2xl border-2 border-purple-300 bg-purple-50 hover:bg-purple-100 text-purple-950 font-extrabold text-sm text-left cursor-pointer"
                >
                  😶 Pretend I understood and guess what to do on my own
                </button>
              </div>
            </div>
          )}

          {/* STEP 8: COMPLETION SUMMARY */}
          {step === 'summary' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300">
                  <p className="text-[11px] font-bold text-emerald-800">Pharmacy Item</p>
                  <p className="text-base font-black text-emerald-950 mt-0.5">🩹 Bandages (₹40)</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-300">
                  <p className="text-[11px] font-bold text-sky-800">Locations Mastered</p>
                  <p className="text-base font-black text-sky-950 mt-0.5">Pharmacy &amp; Clinic ✅</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 col-span-2 sm:col-span-1">
                  <p className="text-[11px] font-bold text-amber-900">Reward Earned</p>
                  <p className="text-base font-black text-amber-950 mt-0.5">+100 XP 🏆</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-sage/40 border border-border/60 space-y-2 text-xs">
                <p className="font-extrabold text-text flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Communication Phrases Practised ({selectedPhrases.length})</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedPhrases.map((p) => (
                    <span key={p} className="badge badge-lavender">
                      💬 &ldquo;{p}&rdquo;
                    </span>
                  ))}
                </div>

                <p className="font-extrabold text-text flex items-center gap-1.5 pt-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Everyday Independence Skills Practised</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Healthcare Facility Awareness',
                    'Sign Recognition',
                    'Polite Communication',
                    'Asking for Clarification',
                    'Price Recognition (₹40)',
                    'Contacting a Trusted Adult',
                  ].map((s) => (
                    <span key={s} className="badge badge-teal">
                      ✓ {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStep('difference');
                    setSelectedPhrases([]);
                  }}
                  className="btn btn-outline btn-sm"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Practise Again</span>
                </button>
                <button type="button" onClick={onClose} className="btn btn-primary btn-sm">
                  <span>Back to 3D Town 🏙️</span>
                </button>
              </div>
            </div>
          )}
    </MissionModalShell>
  );
}
