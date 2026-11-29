import { useState, useEffect } from 'react';
import {
  Sparkles,
  RotateCcw,
  Bus,
  MessageCircle,
  Bell,
} from 'lucide-react';
import MissionModalShell from './MissionModalShell';
import {
  BUS_EXPECTED_CHANGE,
  BUS_PAYMENT_NOTE,
  BUS_ROUTES,
  TARGET_BUS_ROUTE,
} from '../busData';
import { CURRENCY_DENOMINATIONS } from '../supermarketData';

interface BusJourneyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onMissionComplete: () => void;
  speakCue: (text: string) => void;
}

type BusStep = 'route-board' | 'two-buses' | 'conductor' | 'insufficient-check' | 'pay-fare' | 'change' | 'alight' | 'summary';

export default function BusJourneyModal({
  isOpen,
  onClose,
  onMissionComplete,
  speakCue,
}: BusJourneyModalProps) {
  const [step, setStep] = useState<BusStep>('route-board');
  const [showHint, setShowHint] = useState(false);
  const [miloFeedback, setMiloFeedback] = useState(
    'You need to travel to City Hospital! Check the bus route board and pick the right bus number.'
  );
  const [changeInput, setChangeInput] = useState('');
  const [stopIndex, setStopIndex] = useState(0);
  const [askedConductorHelp, setAskedConductorHelp] = useState(false);
  const [missionSaved, setMissionSaved] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setStep('route-board');
    setShowHint(false);
    setChangeInput('');
    setStopIndex(0);
    setAskedConductorHelp(false);
    setMissionSaved(false);
    setMiloFeedback(
      'Step 1: You need to travel to City Hospital. Look at the route board — which bus number goes to City Hospital?'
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

  const goStep = (next: BusStep, msg: string) => {
    setShowHint(false);
    setStep(next);
    setMiloFeedback(msg);
    speakCue(msg);
    if (next === 'summary' && !missionSaved) {
      setMissionSaved(true);
      onMissionComplete();
    }
  };

  const hintByStep: Record<BusStep, string> = {
    'route-board': 'Find "City Hospital" on the route table — its bus number is 47A and the fare is ₹15.',
    'two-buses': 'Bus 21G goes to Central Market. Bus 47A goes to City Hospital — board 47A! Or tap "Ask Conductor" if unsure.',
    conductor: 'Speaking politely ("One ticket to City Hospital, please") helps the conductor give you the right ticket!',
    'insufficient-check': 'The ticket costs ₹15. Is ₹10 enough to pay ₹15? No — ₹10 is ₹5 short!',
    'pay-fare': 'Tap the ₹20 Note (since ₹20 is enough to cover the ₹15 fare and get change back).',
    change: 'Subtract the fare from your note: ₹20 − ₹15 = ₹5!',
    alight: 'Watch the stop announcements and tap "Ring Bell & Get Down" when the bus arrives at City Hospital!',
    summary: 'Great journey!',
  };

  const stepNumber =
    step === 'route-board'
      ? 1
      : step === 'two-buses'
        ? 2
        : step === 'conductor'
          ? 3
          : step === 'insufficient-check'
            ? 4
            : step === 'pay-fare'
              ? 5
              : step === 'change'
                ? 6
                : 7;

  return (
    <MissionModalShell
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Catch the Correct Bus Interactive Mission"
      icon={<Bus className="w-5 h-5" />}
      title="Catch the Correct Bus · Public Transport"
      subtitle={
        step === 'summary'
          ? 'Journey Complete · Arrived Safely at City Hospital'
          : `Step ${stepNumber} of 7 · Target: City Hospital (Bus 47A · ₹15)`
      }
      miloFeedback={miloFeedback}
      hintText={hintByStep[step]}
      showHint={showHint}
      onToggleHint={step !== 'summary' ? () => setShowHint((h) => !h) : undefined}
      onSpeakFeedback={() => speakCue(miloFeedback)}
    >

          {/* STEP 1: EXAMINE ROUTE BOARD & MATCH BUS NUMBER */}
          {step === 'route-board' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-text">
                1. Beyond Town Route Board — Select the bus to <span className="text-emerald-700">City Hospital</span>:
              </h3>
              <div className="grid grid-cols-1 gap-2.5">
                {BUS_ROUTES.map((r) => (
                  <button
                    key={r.busNumber}
                    type="button"
                    onClick={() => {
                      if (r.busNumber === TARGET_BUS_ROUTE.busNumber) {
                        goStep(
                          'two-buses',
                          'Awesome route reading! Bus 47A goes to City Hospital (Fare ₹15). Now two buses just pulled up — choose the right one to board!'
                        );
                      } else {
                        const msg = `Good check! Bus ${r.busNumber} goes to ${r.destination} (₹${r.fare}). Look closely for the row that says "City Hospital"!`;
                        setMiloFeedback(msg);
                        speakCue(msg);
                      }
                    }}
                    className="p-4 rounded-2xl border-2 border-border hover:border-sky-500 bg-card flex items-center justify-between gap-3 cursor-pointer transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="px-3 py-1.5 rounded-xl text-white font-black text-base"
                        style={{ backgroundColor: r.color }}
                      >
                        {r.busNumber}
                      </span>
                      <div className="text-left">
                        <p className="font-extrabold text-sm text-text">{r.destination}</p>
                        <p className="text-xs text-text-light">{r.arrivalNote}</p>
                      </div>
                    </div>
                    <span className="badge badge-amber font-black text-xs">Fare ₹{r.fare}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: TWO BUSES ARRIVE + ASK CONDUCTOR OPTION */}
          {step === 'two-buses' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="text-base font-extrabold text-text">
                  2. Two buses arrived at the stop! Which one do you board?
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setAskedConductorHelp(true);
                    const msg =
                      'You politely asked: "Excuse me, which bus goes to City Hospital?" The conductor smiled and pointed to Bus 47A!';
                    setMiloFeedback(msg);
                    speakCue(msg);
                  }}
                  className="btn btn-sm btn-outline text-xs inline-flex items-center gap-1"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>🙋 Ask Conductor for Help</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[BUS_ROUTES[0], BUS_ROUTES[1]].map((bus) => (
                  <button
                    key={bus.busNumber}
                    type="button"
                    onClick={() => {
                      if (bus.busNumber === '47A') {
                        goStep(
                          'conductor',
                          'You boarded Bus 47A safely using the handrail! Now tell the conductor your destination politely.'
                        );
                      } else {
                        const msg = `Hold on! Bus ${bus.busNumber} goes to ${bus.destination}, not City Hospital. Check the number board on the front of the bus!`;
                        setMiloFeedback(msg);
                        speakCue(msg);
                      }
                    }}
                    className="p-4 rounded-2xl border-2 border-border hover:border-emerald-500 bg-card text-left space-y-2 cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="px-3 py-1 rounded-xl text-white font-black text-lg"
                        style={{ backgroundColor: bus.color }}
                      >
                        🚌 {bus.busNumber}
                      </span>
                      <span className="badge badge-lavender text-xs">Doors Open</span>
                    </div>
                    <p className="font-extrabold text-sm text-text">
                      Destination: {bus.destination}
                    </p>
                    <p className="text-xs text-text-light">Tap to board Bus {bus.busNumber}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: POLITE COMMUNICATION WITH CONDUCTOR */}
          {step === 'conductor' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-text">
                3. The conductor asks: &ldquo;Where would you like to go today?&rdquo;
              </h3>
              <div className="grid grid-cols-1 gap-2.5">
                {[
                  {
                    label: '😊 "One ticket to City Hospital, please! Could you let me know when we reach?"',
                    ok: true,
                  },
                  {
                    label: '😕 "I am not sure, just drop me anywhere."',
                    ok: false,
                  },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      if (opt.ok) {
                        goStep(
                          'insufficient-check',
                          'Wonderful polite communication! The conductor says: "Sure! One ticket to City Hospital is ₹15."'
                        );
                      } else {
                        const msg =
                          'It is always safest to clearly share your destination ("City Hospital") — you can even ask the conductor to alert you at your stop!';
                        setMiloFeedback(msg);
                        speakCue(msg);
                      }
                    }}
                    className="p-4 rounded-2xl border-2 border-border hover:border-sky-500 bg-card text-left text-sm font-bold text-text cursor-pointer"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: INSUFFICIENT MONEY CHECK */}
          {step === 'insufficient-check' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-text">
                4. Quick Fare Check: The ticket costs ₹15. If you only had a ₹10 note, would that be enough?
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    goStep(
                      'pay-fare',
                      'Correct! ₹10 is ₹5 less than ₹15, so it is not enough. Good thing you have a ₹20 note — tap ₹20 to pay the conductor!'
                    )
                  }
                  className="p-4 rounded-2xl border-2 border-emerald-400 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 font-extrabold text-sm cursor-pointer"
                >
                  ✅ No — ₹10 is ₹5 short for a ₹15 fare
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const msg = 'Compare ₹10 and ₹15: since 10 is smaller than 15, you would need ₹5 more to pay for the ticket!';
                    setMiloFeedback(msg);
                    speakCue(msg);
                  }}
                  className="p-4 rounded-2xl border-2 border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-950 font-extrabold text-sm cursor-pointer"
                >
                  ❌ Yes — ₹10 is enough for ₹15
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: PAY WITH CURRENCY DENOMINATION */}
          {step === 'pay-fare' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-text">
                5. Ticket Fare is ₹{TARGET_BUS_ROUTE.fare}. Tap the ₹{BUS_PAYMENT_NOTE} note to pay:
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {CURRENCY_DENOMINATIONS.filter((c) => c.value <= 50).map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => {
                      if (c.value === BUS_PAYMENT_NOTE) {
                        goStep(
                          'change',
                          `You paid ₹${BUS_PAYMENT_NOTE} for the ₹${TARGET_BUS_ROUTE.fare} ticket! How much change should the conductor return?`
                        );
                      } else if (c.value < TARGET_BUS_ROUTE.fare) {
                        const msg = `₹${c.value} is less than the ₹${TARGET_BUS_ROUTE.fare} fare. Pick a note that is at least ₹15 — try the ₹20 Note!`;
                        setMiloFeedback(msg);
                        speakCue(msg);
                      } else {
                        const msg = `₹${c.value} works in real life, too — for this practice, let us use the ₹20 Note so you can practice ₹20 − ₹15!`;
                        setMiloFeedback(msg);
                        speakCue(msg);
                      }
                    }}
                    className={`p-3.5 rounded-2xl border-2 font-black text-sm cursor-pointer ${c.color}`}
                  >
                    💵 {c.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 6: CHANGE CALCULATION */}
          {step === 'change' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (Number(changeInput.trim()) === BUS_EXPECTED_CHANGE) {
                  goStep(
                    'alight',
                    'Exact right change — ₹5! Keep your ticket safely. Now listen and watch for your City Hospital stop!'
                  );
                } else {
                  const msg = `Close! Think: 15 + what = 20? Count up from 15: 16, 17, 18, 19, 20 — that is 5 rupees!`;
                  setMiloFeedback(msg);
                  speakCue(msg);
                }
              }}
              className="space-y-3"
            >
              <h3 className="text-base font-extrabold text-text">
                6. Calculate your Change: ₹{BUS_PAYMENT_NOTE} − ₹{TARGET_BUS_ROUTE.fare} = ₹ ?
              </h3>
              <div className="flex gap-2">
                <input
                  type="number"
                  inputMode="numeric"
                  value={changeInput}
                  onChange={(e) => setChangeInput(e.target.value)}
                  placeholder="Enter change in ₹"
                  className="input flex-1 font-bold text-base"
                  aria-label="Enter bus fare change in rupees"
                />
                <button type="submit" disabled={!changeInput.trim()} className="btn btn-primary">
                  Collect ₹ Change
                </button>
              </div>
              <div className="flex gap-2 flex-wrap">
                {[5, 10, 15].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setChangeInput(String(n))}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-400 text-amber-950 font-black text-xs cursor-pointer"
                  >
                    🪙 ₹{n}
                  </button>
                ))}
              </div>
            </form>
          )}

          {/* STEP 7: IDENTIFY THE CORRECT STOP & ALIGHT SAFELY */}
          {step === 'alight' && (
            <div className="space-y-4">
              <h3 className="text-base font-extrabold text-text">
                7. Watch the Bus Stop Display &amp; get down at <span className="text-emerald-700">City Hospital</span>:
              </h3>

              <div className="p-4 rounded-2xl bg-slate-950 text-white border-2 border-amber-400 text-center space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                  🚌 Bus 47A · Current Stop Announcement
                </p>
                <p className="text-xl font-black text-white">
                  Stop {stopIndex + 1}: {TARGET_BUS_ROUTE.stops[stopIndex]}
                </p>
              </div>

              <div className="flex flex-wrap justify-between gap-2">
                {stopIndex < TARGET_BUS_ROUTE.stops.length - 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = stopIndex + 1;
                      setStopIndex(nextIdx);
                      const msg = `Now arriving at: ${TARGET_BUS_ROUTE.stops[nextIdx]}. Is this City Hospital?`;
                      setMiloFeedback(msg);
                      speakCue(msg);
                    }}
                    className="btn btn-outline btn-sm"
                  >
                    🚌 Ride to Next Stop →
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (TARGET_BUS_ROUTE.stops[stopIndex] === TARGET_BUS_ROUTE.destination) {
                      goStep(
                        'summary',
                        '🎉 You arrived safely at City Hospital! You read the route board, boarded Bus 47A, paid ₹15, collected ₹5 change, and got down at the right stop!'
                      );
                    } else {
                      const msg = `Not yet! This stop is "${TARGET_BUS_ROUTE.stops[stopIndex]}". Stay seated safely and tap "Ride to Next Stop" until you reach City Hospital!`;
                      setMiloFeedback(msg);
                      speakCue(msg);
                    }
                  }}
                  className="btn btn-primary btn-sm inline-flex items-center gap-1.5"
                >
                  <Bell className="w-4 h-4" />
                  <span>Ring Bell &amp; Get Down Safely</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 8: JOURNEY COMPLETION SUMMARY */}
          {step === 'summary' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-300">
                  <p className="text-[11px] font-bold text-emerald-800">Bus Boarded</p>
                  <p className="text-xl font-black text-emerald-950">{TARGET_BUS_ROUTE.busNumber}</p>
                </div>
                <div className="p-3 rounded-2xl bg-sky-50 border border-sky-300">
                  <p className="text-[11px] font-bold text-sky-800">Destination</p>
                  <p className="text-sm font-black text-sky-950 mt-1">{TARGET_BUS_ROUTE.destination}</p>
                </div>
                <div className="p-3 rounded-2xl bg-purple-50 border border-purple-200">
                  <p className="text-[11px] font-bold text-purple-800">Fare Paid</p>
                  <p className="text-xl font-black text-purple-950">₹{TARGET_BUS_ROUTE.fare}</p>
                </div>
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-300">
                  <p className="text-[11px] font-bold text-amber-900">Change Kept</p>
                  <p className="text-xl font-black text-amber-950">₹{BUS_EXPECTED_CHANGE}</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-sage/40 border border-border/60 space-y-2 text-xs">
                <p className="font-extrabold text-text flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Public Transport Skills Practised (+75 XP Saved!)</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Route Recognition',
                    'Number Matching (47A)',
                    'Money & Fare Management',
                    'Journey Planning',
                    askedConductorHelp ? 'Asked Conductor Politely ⭐' : 'Polite Communication',
                    'Safe Boarding & Alighting',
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
                    setStep('route-board');
                    setStopIndex(0);
                    setChangeInput('');
                  }}
                  className="btn btn-outline btn-sm"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Ride Again</span>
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
