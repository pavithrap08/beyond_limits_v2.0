import { useState, useEffect } from 'react';
import {
  Calculator,
  CheckCircle2,
  Sparkles,
  RotateCcw,
  ShoppingBasket,
} from 'lucide-react';
import MissionModalShell from './MissionModalShell';
import {
  CURRENCY_DENOMINATIONS,
  EXPECTED_CHANGE,
  EXPECTED_TOTAL,
  SUPERMARKET_BUDGET,
  type SupermarketProduct,
} from '../supermarketData';

interface SupermarketCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  purchasedProducts: SupermarketProduct[];
  onMissionComplete: () => void;
  onReturnToTown: () => void;
  speakCue: (text: string) => void;
}

type CheckoutStep = 'compare' | 'total' | 'budget' | 'pay' | 'change' | 'summary';

export default function SupermarketCheckoutModal({
  isOpen,
  onClose,
  purchasedProducts,
  onMissionComplete,
  onReturnToTown,
  speakCue,
}: SupermarketCheckoutModalProps) {
  const [step, setStep] = useState<CheckoutStep>('compare');
  const [showHint, setShowHint] = useState(false);
  const [showCalc, setShowCalc] = useState(false);
  const [calcDisplay, setCalcDisplay] = useState('');
  const [miloFeedback, setMiloFeedback] = useState<string>(
    'Welcome to Checkout! Take your time — let us do one calm step at a time.'
  );

  // Student answer states
  const [totalInput, setTotalInput] = useState('');
  const [changeInput, setChangeInput] = useState('');
  const [changeNotesSum, setChangeNotesSum] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [missionReported, setMissionReported] = useState(false);

  // Reset when opened freshly
  useEffect(() => {
    if (!isOpen) return;
    setStep('compare');
    setShowHint(false);
    setShowCalc(false);
    setCalcDisplay('');
    setTotalInput('');
    setChangeInput('');
    setChangeNotesSum(0);
    setCompletedCount(0);
    setMissionReported(false);
    setMiloFeedback(
      'Step 1 of 5: Look at the 4 items in your basket. Which item has the highest price?'
    );
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const actualTotal = purchasedProducts.reduce((sum, p) => sum + p.price, 0) || EXPECTED_TOTAL;
  const actualChange = SUPERMARKET_BUDGET - actualTotal;

  const advanceStep = (next: CheckoutStep, feedback: string) => {
    setCompletedCount((c) => c + 1);
    setShowHint(false);
    setStep(next);
    setMiloFeedback(feedback);
    speakCue(feedback);
    if (next === 'summary' && !missionReported) {
      setMissionReported(true);
      onMissionComplete();
    }
  };

  // Step 1: Compare prices
  const handleComparePick = (product: SupermarketProduct) => {
    const highest = Math.max(...purchasedProducts.map((p) => p.price));
    if (product.price === highest) {
      advanceStep(
        'total',
        `Spot on! ${product.name} (₹${product.price}) costs the most. Now let us add all 4 prices together!`
      );
    } else {
      const msg = `Good try! ${product.name} is ₹${product.price}. Compare the numbers carefully — is there a bigger price tag?`;
      setMiloFeedback(msg);
      speakCue(msg);
    }
  };

  // Step 2: Addition
  const handleCheckTotal = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(totalInput.trim());
    if (val === actualTotal) {
      advanceStep(
        'budget',
        `Brilliant addition! ₹30 + ₹35 + ₹40 + ₹60 = ₹${actualTotal}. Next, let us check if your ₹200 budget is enough!`
      );
    } else {
      const msg =
        val < actualTotal
          ? `Almost there! ₹${val || 0} is a little too low. Try adding in pairs: 30 + 35 = 65, and 40 + 60 = 100. Now add 65 + 100!`
          : `Close! ₹${val} is a little too high. Try adding 30 + 35 first (65), then 40 + 60 (100), and combine them!`;
      setMiloFeedback(msg);
      speakCue(msg);
    }
  };

  // Step 3: Budget check
  const handleBudgetChoice = (isEnough: boolean) => {
    const reallyEnough = SUPERMARKET_BUDGET >= actualTotal;
    if (isEnough === reallyEnough) {
      advanceStep(
        'pay',
        `Yes! ₹${SUPERMARKET_BUDGET} is more than ₹${actualTotal}, so you have plenty of money. Tap the ₹200 note to pay the cashier!`
      );
    } else {
      const msg = `Let us compare ₹200 and ₹${actualTotal}. Since 200 is bigger than ${actualTotal}, your family gave you enough money! Try tapping "Yes".`;
      setMiloFeedback(msg);
      speakCue(msg);
    }
  };

  // Step 4: Pay with ₹200 note
  const handleCurrencyPay = (value: number) => {
    if (value === SUPERMARKET_BUDGET) {
      advanceStep(
        'change',
        `Payment of ₹200 handed to the cashier! Last step: how much change should you get back? (200 − ${actualTotal})`
      );
    } else {
      const msg = `That is ₹${value}. Your family gave you a ₹200 note for this ₹${actualTotal} bill — tap the ₹200 Note!`;
      setMiloFeedback(msg);
      speakCue(msg);
    }
  };

  // Step 5: Subtraction / Change
  const handleCheckChange = (e?: React.FormEvent) => {
    e?.preventDefault();
    const typed = Number(changeInput.trim());
    const val = changeInput.trim() ? typed : changeNotesSum;
    if (val === actualChange) {
      advanceStep(
        'summary',
        `🎉 Woohoo!! ₹200 − ₹${actualTotal} = ₹${actualChange} change! You mastered real-world grocery shopping and math!`
      );
    } else {
      const msg = `Nice try! You got ₹${val || 0}. Think: from ${actualTotal}, add 5 to reach 170, then add 30 to reach 200. What is 5 + 30?`;
      setMiloFeedback(msg);
      speakCue(msg);
    }
  };

  // Simple Safe Calculator Helper
  const handleCalcPress = (token: string) => {
    if (token === 'C') {
      setCalcDisplay('');
      return;
    }
    if (token === '=') {
      try {
        // Safe arithmetic evaluation for digits, +, - only
        if (!/^[0-9+\-\s]+$/.test(calcDisplay)) return;
        const parts = calcDisplay.replace(/\s+/g, '').match(/[+-]?[0-9]+/g);
        if (!parts) return;
        const sum = parts.reduce((acc, p) => acc + Number(p), 0);
        setCalcDisplay(String(sum));
      } catch {
        setCalcDisplay('');
      }
      return;
    }
    setCalcDisplay((prev) => (prev.length < 18 ? prev + token : prev));
  };

  const hintByStep: Record<CheckoutStep, string> = {
    compare: 'Look at the four prices: ₹30, ₹35, ₹40, and ₹60. Which number is the largest?',
    total: 'Group easy pairs: 40 + 60 = 100. And 30 + 35 = 65. Now add 100 + 65!',
    budget: 'Compare 200 and 165. Is 200 larger than 165?',
    pay: 'Find the golden "₹200 Note" button and click it to pay the cashier.',
    change: 'Count up from 165 to 200: 165 + 5 = 170, and 170 + 30 = 200. So 5 + 30 = 35 (₹20 + ₹10 + ₹5)!',
    summary: 'Mission complete!',
  };

  const stepNumber =
    step === 'compare' ? 1 : step === 'total' ? 2 : step === 'budget' ? 3 : step === 'pay' ? 4 : 5;

  return (
    <MissionModalShell
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Beyond Fresh Mart Checkout and Math Practice"
      icon={<ShoppingBasket className="w-5 h-5" />}
      title="Beyond Fresh Mart · Checkout"
      subtitle={
        step === 'summary'
          ? 'Mission Complete · Real-World Math Mastered'
          : `Step ${stepNumber} of 5 · Budget ₹${SUPERMARKET_BUDGET} · No Time Limit`
      }
      miloFeedback={miloFeedback}
      hintText={hintByStep[step]}
      showHint={showHint}
      onToggleHint={step !== 'summary' ? () => setShowHint((h) => !h) : undefined}
      onSpeakFeedback={() => speakCue(miloFeedback)}
      headerActions={
        step !== 'summary' ? (
          <button
            type="button"
            onClick={() => setShowCalc((c) => !c)}
            className="bl-header-btn"
          >
            <Calculator className="w-4 h-4 text-amber-300" aria-hidden="true" />
            <span className="hidden sm:inline">{showCalc ? 'Hide Calc' : 'Calculator'}</span>
          </button>
        ) : undefined
      }
    >

          {/* Optional Built-In Accessible Calculator */}
          {showCalc && step !== 'summary' && (
            <div className="p-3.5 rounded-2xl bg-sage/50 border border-border space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-text">🧮 Helper Calculator</span>
                <span className="font-mono text-base font-black text-text bg-card px-3 py-1 rounded-lg border border-border min-w-[120px] text-right">
                  {calcDisplay || '0'}
                </span>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {['7', '8', '9', '+', 'C', '='].concat(['4', '5', '6', '-', '1', '2', '3', '0']).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => handleCalcPress(k)}
                    className={`py-2 rounded-xl font-black text-sm border cursor-pointer ${
                      k === '='
                        ? 'bg-purple-800 text-white border-purple-500'
                        : k === 'C'
                          ? 'bg-rose-100 text-rose-900 border-rose-300'
                          : 'bg-card text-text border-border hover:border-purple-400'
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Basket Receipt Strip (Steps 1-5) */}
          {step !== 'summary' && (
            <div className="flex flex-wrap gap-2">
              {purchasedProducts.map((p) => (
                <span
                  key={p.id}
                  className="px-3 py-1.5 rounded-xl bg-sage/40 border border-border/60 text-xs font-bold text-text"
                >
                  {p.emoji} {p.name}: <strong className="text-purple-700">₹{p.price}</strong>
                </span>
              ))}
            </div>
          )}

          {/* STEP 1: COMPARE PRICES */}
          {step === 'compare' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-text">
                1. Which item in your basket costs the MOST?
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {purchasedProducts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleComparePick(p)}
                    className="p-4 rounded-2xl border-2 border-border hover:border-purple-500 bg-card text-left flex items-center justify-between gap-2 cursor-pointer transition-all active:scale-98"
                  >
                    <span className="flex items-center gap-2 font-extrabold text-sm text-text">
                      <span className="text-2xl">{p.emoji}</span>
                      <span>{p.name}</span>
                    </span>
                    <span className="badge badge-amber font-black text-xs">₹{p.price}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: ADDITION (CALCULATE TOTAL) */}
          {step === 'total' && (
            <form onSubmit={handleCheckTotal} className="space-y-3">
              <h3 className="text-base font-extrabold text-text">
                2. Add the prices to find your Total Bill:
              </h3>
              <p className="text-lg font-black text-purple-800 bg-purple-50 border border-purple-200 rounded-2xl p-3 text-center">
                {purchasedProducts.map((p) => `₹${p.price}`).join('  +  ')}  =  ₹ ?
              </p>
              <div className="flex gap-2">
                <input
                  type="number"
                  inputMode="numeric"
                  value={totalInput}
                  onChange={(e) => setTotalInput(e.target.value)}
                  placeholder="Enter total in ₹ (e.g. 165)"
                  className="input flex-1 text-base font-bold"
                  aria-label="Enter total grocery bill in rupees"
                />
                <button type="submit" disabled={!totalInput.trim()} className="btn btn-primary">
                  Check Total
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: BUDGET SUFFICIENCY */}
          {step === 'budget' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-text">
                3. Your family gave you ₹{SUPERMARKET_BUDGET}. Your bill is ₹{actualTotal}. Is your budget enough?
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleBudgetChoice(true)}
                  className="p-4 rounded-2xl border-2 border-emerald-400 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 font-extrabold text-sm cursor-pointer"
                >
                  ✅ Yes! ₹{SUPERMARKET_BUDGET} is enough
                </button>
                <button
                  type="button"
                  onClick={() => handleBudgetChoice(false)}
                  className="p-4 rounded-2xl border-2 border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-950 font-extrabold text-sm cursor-pointer"
                >
                  ❌ No, I need more money
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: PAY WITH INDIAN CURRENCY */}
          {step === 'pay' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-text">
                4. Tap the ₹{SUPERMARKET_BUDGET} note to pay the cashier:
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {CURRENCY_DENOMINATIONS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => handleCurrencyPay(c.value)}
                    className={`p-3.5 rounded-2xl border-2 font-black text-sm shadow-xs cursor-pointer transition-transform active:scale-95 ${c.color}`}
                  >
                    💵 {c.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 5: SUBTRACTION (CHANGE CALCULATION) */}
          {step === 'change' && (
            <form onSubmit={handleCheckChange} className="space-y-3">
              <h3 className="text-base font-extrabold text-text">
                5. Calculate your Change: ₹{SUPERMARKET_BUDGET} − ₹{actualTotal} = ₹ ?
              </h3>
              <div className="flex gap-2">
                <input
                  type="number"
                  inputMode="numeric"
                  value={changeInput}
                  onChange={(e) => setChangeInput(e.target.value)}
                  placeholder={`Type change (₹${EXPECTED_CHANGE})`}
                  className="input flex-1 text-base font-bold"
                  aria-label="Enter expected change in rupees"
                />
                <button
                  type="submit"
                  disabled={!changeInput.trim() && changeNotesSum === 0}
                  className="btn btn-primary"
                >
                  Collect Change
                </button>
              </div>

              {/* Optional tactile currency builder for change */}
              <div className="p-3 rounded-2xl bg-sage/40 border border-border/60 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-text-light">
                  <span>Or build your change by tapping notes &amp; coins:</span>
                  <span className="text-text font-black">
                    Selected: ₹{changeNotesSum}
                    {changeNotesSum > 0 && (
                      <button
                        type="button"
                        onClick={() => setChangeNotesSum(0)}
                        className="ml-2 text-rose-600 underline cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CURRENCY_DENOMINATIONS.filter((c) => c.value <= 50).map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => {
                        const next = changeNotesSum + c.value;
                        setChangeNotesSum(next);
                        setChangeInput(String(next));
                      }}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-black cursor-pointer ${c.color}`}
                    >
                      + ₹{c.value}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          )}

          {/* STEP 6: COMPLETION SUMMARY SCREEN */}
          {step === 'summary' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200">
                  <p className="text-xs font-bold text-purple-800">Total Spent</p>
                  <p className="text-2xl font-black text-purple-950">₹{actualTotal}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <p className="text-xs font-bold text-emerald-800">Change Kept</p>
                  <p className="text-2xl font-black text-emerald-950">₹{actualChange}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300">
                  <p className="text-xs font-bold text-amber-900">Activities</p>
                  <p className="text-2xl font-black text-amber-950">{Math.max(5, completedCount)}/5 ⭐</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-sage/40 border border-border/60 space-y-2 text-xs">
                <p className="font-extrabold text-text flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Products Purchased</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {purchasedProducts.map((p) => (
                    <span key={p.id} className="badge badge-teal">
                      {p.emoji} {p.name} (₹{p.price})
                    </span>
                  ))}
                </div>

                <p className="font-extrabold text-text pt-2 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Real-World Skills Practised</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Price Comparison',
                    'Addition (₹165)',
                    'Budget Check (₹200)',
                    'Indian Currency',
                    'Subtraction & Change (₹35)',
                  ].map((skill) => (
                    <span key={skill} className="badge badge-amber">
                      ✓ {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep('compare');
                    setTotalInput('');
                    setChangeInput('');
                    setChangeNotesSum(0);
                  }}
                  className="btn btn-outline btn-sm"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Practise Checkout Again</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onReturnToTown();
                  }}
                  className="btn btn-primary btn-sm"
                >
                  <span>Return to 3D Town 🏙️</span>
                </button>
              </div>
            </div>
          )}
    </MissionModalShell>
  );
}
