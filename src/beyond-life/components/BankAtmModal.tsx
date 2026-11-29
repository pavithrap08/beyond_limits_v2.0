import { useState, useEffect } from 'react';
import {
  Sparkles,
  RotateCcw,
  Landmark,
  ShieldCheck,
  CheckCircle2,
  CreditCard,
  Delete,
} from 'lucide-react';
import MissionModalShell from './MissionModalShell';

interface BankAtmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onMissionComplete: () => void;
  speakCue: (text: string) => void;
}

type BankStep =
  | 'welcome'
  | 'balance'
  | 'pin'
  | 'amount'
  | 'confirm'
  | 'dispense'
  | 'safety'
  | 'budget-total'
  | 'budget-remaining'
  | 'needs-wants'
  | 'summary';

const INITIAL_BALANCE = 2000;
const PRACTICE_PIN = '1234';
const BUDGET_MONEY = 500;
const BUDGET_EXPENSES = [
  { name: 'Food', emoji: '🍎', amount: 120 },
  { name: 'Transport', emoji: '🚌', amount: 50 },
  { name: 'Stationery', emoji: '✏️', amount: 80 },
];
const EXPECTED_BUDGET_SPENT = 250; // 120 + 50 + 80
const EXPECTED_BUDGET_LEFT = 250; // 500 - 250

export default function BankAtmModal({
  isOpen,
  onClose,
  onMissionComplete,
  speakCue,
}: BankAtmModalProps) {
  const [step, setStep] = useState<BankStep>('welcome');
  const [balance, setBalance] = useState(INITIAL_BALANCE);
  const [prevBalance, setPrevBalance] = useState(INITIAL_BALANCE);
  const [pinInput, setPinInput] = useState('');
  const [keypadCovered, setKeypadCovered] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState(500);
  const [customAmount, setCustomAmount] = useState('');
  const [cashCollected, setCashCollected] = useState(false);
  const [safetyPassed, setSafetyPassed] = useState(0);

  // Plan Your Money state
  const [spentInput, setSpentInput] = useState('');
  const [leftInput, setLeftInput] = useState('');

  const [showHint, setShowHint] = useState(false);
  const [miloFeedback, setMiloFeedback] = useState(
    'Welcome to Beyond Community Bank! This is a safe practice ATM — never enter real bank PINs. Let us begin!'
  );
  const [missionSaved, setMissionSaved] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setStep('welcome');
    setBalance(INITIAL_BALANCE);
    setPrevBalance(INITIAL_BALANCE);
    setPinInput('');
    setKeypadCovered(false);
    setWithdrawAmount(500);
    setCustomAmount('');
    setCashCollected(false);
    setSafetyPassed(0);
    setSpentInput('');
    setLeftInput('');
    setShowHint(false);
    setMissionSaved(false);
    setMiloFeedback(
      'Step 1: Welcome to the Practice ATM! You can check your simulated ₹2,000 balance or select Cash Withdrawal.'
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

  const goStep = (next: BankStep, msg: string) => {
    setShowHint(false);
    setStep(next);
    setMiloFeedback(msg);
    speakCue(msg);
    if (next === 'summary' && !missionSaved) {
      setMissionSaved(true);
      onMissionComplete();
    }
  };

  const hintByStep: Record<BankStep, string> = {
    welcome: 'Tap "Cash Withdrawal" to start withdrawing ₹500, or tap "Balance Enquiry" first to check your ₹2,000 balance.',
    balance: 'Your practice balance is ₹2,000. Tap "Proceed to Cash Withdrawal" when ready!',
    pin: 'First tap "Shield Keypad", then enter the practice PIN 1-2-3-4 using the big on-screen buttons.',
    amount: 'Tap ₹500 (recommended for this mission). Notice what happens if you try ₹2,500 — that is more than ₹2,000!',
    confirm: 'Check that ₹2,000 − ₹500 = ₹1,500 remaining, then tap "Confirm Withdrawal".',
    dispense: 'Collect your simulated cash first, then tap "End Session Safely" before leaving the ATM.',
    safety: 'Never share your PIN with strangers — always ask bank staff or a trusted adult if you need help.',
    'budget-total': 'Add the 3 expenses: 120 + 80 = 200, then add 50 → ₹250!',
    'budget-remaining': 'Subtract total spent from your ₹500 budget: 500 − 250 = ₹250!',
    'needs-wants': 'A Need is essential (like a ₹200 Winter Jacket, which also fits your ₹250 budget). A ₹350 luxury game is a Want and costs more than ₹250!',
    summary: 'Amazing financial skills!',
  };

  const handlePinDigit = (d: string) => {
    if (pinInput.length < 4) setPinInput((p) => p + d);
  };

  const handlePinSubmit = () => {
    if (pinInput === PRACTICE_PIN) {
      const bonusMsg = keypadCovered
        ? 'Great privacy habit covering the keypad! Fictional PIN accepted. Now choose how much cash to withdraw.'
        : 'Fictional PIN accepted! Remember to cover the keypad in real life so nobody can peek. Now choose your withdrawal amount.';
      goStep('amount', bonusMsg);
    } else {
      const msg = 'Oops! For this practice ATM, enter the fictional demo PIN: 1 2 3 4.';
      setMiloFeedback(msg);
      speakCue(msg);
      setPinInput('');
    }
  };

  const handleSelectAmount = (amt: number) => {
    if (amt <= 0 || Number.isNaN(amt)) {
      const msg = 'Please enter a valid rupee amount greater than ₹0.';
      setMiloFeedback(msg);
      speakCue(msg);
      return;
    }
    if (amt > balance) {
      const msg = `Insufficient Balance! You tried to withdraw ₹${amt}, but your simulated balance is ₹${balance}. Choose ₹500 or less!`;
      setMiloFeedback(msg);
      speakCue(msg);
      return;
    }
    setWithdrawAmount(amt);
    goStep(
      'confirm',
      `Review your transaction: withdrawing ₹${amt} from ₹${balance} leaves ₹${balance - amt}. Tap Confirm when ready!`
    );
  };

  const handleConfirmWithdrawal = () => {
    setPrevBalance(balance);
    setBalance((b) => b - withdrawAmount);
    setCashCollected(false);
    goStep(
      'dispense',
      `Dispensing ₹${withdrawAmount}! Remember to collect your cash and tap "End Session Safely" before leaving the ATM.`
    );
  };

  return (
    <MissionModalShell
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Beyond Community Bank and ATM Simulator"
      icon={<Landmark className="w-5 h-5" />}
      title="Beyond Community Bank · ATM & Money Planner"
      subtitle={`Practice Account · Balance ₹${balance.toLocaleString('en-IN')} · Zero Real Bank Data`}
      miloFeedback={miloFeedback}
      hintText={hintByStep[step]}
      showHint={showHint}
      onToggleHint={step !== 'summary' ? () => setShowHint((h) => !h) : undefined}
      onSpeakFeedback={() => speakCue(miloFeedback)}
    >

          {/* STEP 1: ATM WELCOME SCREEN */}
          {step === 'welcome' && (
            <div className="p-5 rounded-2xl bg-slate-950 text-white border-2 border-sky-400/70 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-black text-sky-300 uppercase tracking-wider">
                  <CreditCard className="w-4 h-4" /> Practice ATM Screen
                </span>
                <span className="badge badge-amber text-[10px]">Fictional Demo Card Inserted</span>
              </div>
              <h3 className="text-lg font-black text-white">
                Welcome! Please select a service:
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    goStep(
                      'balance',
                      `Your simulated practice account balance is ₹${balance.toLocaleString('en-IN')}. Checking your balance helps you plan before withdrawing!`
                    )
                  }
                  className="p-4 rounded-2xl bg-sky-500/20 hover:bg-sky-500/35 border-2 border-sky-400 text-white font-extrabold text-sm cursor-pointer text-left"
                >
                  💳 Balance Enquiry
                  <span className="block text-xs text-sky-200 font-normal mt-0.5">
                    Check available practice balance
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    goStep(
                      'pin',
                      'Step 2: Cover the keypad for privacy, then enter your fictional practice PIN (1234).'
                    )
                  }
                  className="p-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm cursor-pointer text-left shadow-md"
                >
                  💵 Cash Withdrawal
                  <span className="block text-xs text-slate-900 font-semibold mt-0.5">
                    Withdraw simulated cash safely
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* BALANCE ENQUIRY */}
          {step === 'balance' && (
            <div className="p-5 rounded-2xl bg-slate-950 text-white border-2 border-sky-400/70 space-y-4 text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-sky-300">
                Practice Account Balance
              </p>
              <p className="text-4xl font-black text-amber-300">
                ₹{balance.toLocaleString('en-IN')}
              </p>
              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    goStep(
                      'pin',
                      'Great! Now let us withdraw ₹500. Cover the keypad and enter fictional practice PIN 1234.'
                    )
                  }
                  className="btn bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs"
                >
                  Proceed to Cash Withdrawal →
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: FICTIONAL PIN ENTRY WITH PRIVACY SHIELD */}
          {step === 'pin' && (
            <div className="p-5 rounded-2xl bg-slate-950 text-white border-2 border-sky-400/70 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-black text-white">
                    Enter Practice PIN <span className="text-amber-300">(Demo: 1234)</span>
                  </h3>
                  <p className="text-[11px] text-sky-200">
                    Never use a real banking PIN here — fictional practice only!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setKeypadCovered((c) => !c)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer border ${
                    keypadCovered
                      ? 'bg-emerald-400 text-slate-950 border-emerald-200'
                      : 'bg-white/15 text-white border-white/25 hover:bg-white/25'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 inline mr-1" />
                  {keypadCovered ? 'Keypad Shielded ✓' : 'Cover Keypad (Safe Habit)'}
                </button>
              </div>

              {/* Masked PIN Display */}
              <div className="flex items-center justify-center gap-3 py-2">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="w-12 h-12 rounded-xl bg-slate-800 border-2 border-sky-400/60 flex items-center justify-center text-2xl font-black text-amber-300"
                  >
                    {pinInput[i] ? '•' : ''}
                  </div>
                ))}
              </div>

              {/* Large Accessible Numeric Keypad */}
              <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handlePinDigit(d)}
                    className="py-3 rounded-xl bg-white/15 hover:bg-amber-400 hover:text-slate-950 text-white font-black text-lg cursor-pointer transition-colors"
                  >
                    {d}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPinInput((p) => p.slice(0, -1))}
                  aria-label="Backspace PIN digit"
                  className="py-3 rounded-xl bg-rose-500/30 hover:bg-rose-500 text-white font-bold flex items-center justify-center cursor-pointer"
                >
                  <Delete className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => handlePinDigit('0')}
                  className="py-3 rounded-xl bg-white/15 hover:bg-amber-400 hover:text-slate-950 text-white font-black text-lg cursor-pointer"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={handlePinSubmit}
                  disabled={pinInput.length < 4}
                  className="py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:opacity-40 text-slate-950 font-black text-sm cursor-pointer"
                >
                  Enter ✓
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: SELECT OR ENTER WITHDRAWAL AMOUNT */}
          {step === 'amount' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-text">
                Select Withdrawal Amount (Available: ₹{balance.toLocaleString('en-IN')}):
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[200, 500, 1000, 2500].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => handleSelectAmount(amt)}
                    className={`p-3.5 rounded-2xl border-2 font-black text-base cursor-pointer ${
                      amt === 500
                        ? 'bg-amber-400 text-slate-950 border-amber-500 shadow-sm'
                        : amt > balance
                          ? 'bg-rose-50 text-rose-900 border-rose-300 hover:bg-rose-100'
                          : 'bg-card text-text border-border hover:border-purple-500'
                    }`}
                  >
                    ₹{amt.toLocaleString('en-IN')}
                    {amt === 500 && <span className="block text-[10px] font-bold">Mission Goal</span>}
                    {amt > balance && <span className="block text-[10px] font-bold">Test Limit</span>}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSelectAmount(Number(customAmount));
                }}
                className="flex gap-2"
              >
                <input
                  type="number"
                  inputMode="numeric"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder="Or enter another amount in ₹"
                  className="input flex-1"
                />
                <button type="submit" disabled={!customAmount.trim()} className="btn btn-outline btn-sm">
                  Use Amount
                </button>
              </form>
            </div>
          )}

          {/* STEP 4: TRANSACTION CONFIRMATION */}
          {step === 'confirm' && (
            <div className="p-5 rounded-2xl bg-sage/40 border-2 border-purple-400 space-y-4">
              <h3 className="text-base font-extrabold text-text">Confirm Simulated Transaction</h3>
              <div className="grid grid-cols-3 gap-2.5 text-center text-sm">
                <div className="p-3 rounded-xl bg-card border border-border">
                  <p className="text-[11px] text-text-light">Current Balance</p>
                  <p className="font-black text-lg text-text">₹{balance}</p>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-300">
                  <p className="text-[11px] text-amber-900">Withdrawing</p>
                  <p className="font-black text-lg text-amber-950">− ₹{withdrawAmount}</p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300">
                  <p className="text-[11px] text-emerald-900">New Balance</p>
                  <p className="font-black text-lg text-emerald-950">₹{balance - withdrawAmount}</p>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setStep('amount')} className="btn btn-outline btn-sm">
                  Change Amount
                </button>
                <button type="button" onClick={handleConfirmWithdrawal} className="btn btn-primary btn-sm">
                  Confirm &amp; Withdraw ₹{withdrawAmount}
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: CASH DISPENSING & SAFE SESSION END */}
          {step === 'dispense' && (
            <div className="p-5 rounded-2xl bg-slate-950 text-white border-2 border-emerald-400 text-center space-y-4">
              <div className="inline-block px-5 py-3 rounded-2xl bg-emerald-400 text-slate-950 font-black text-lg shadow-lg animate-bounce">
                💵 ₹{withdrawAmount} Dispensed!
              </div>
              <p className="text-xs text-emerald-200">
                Remaining Simulated Balance: <strong>₹{balance.toLocaleString('en-IN')}</strong>
              </p>
              <div className="flex flex-wrap justify-center gap-2.5">
                {!cashCollected ? (
                  <button
                    type="button"
                    onClick={() => {
                      setCashCollected(true);
                      const msg = 'Cash and receipt collected! Now tap "End Session Safely" before stepping away from the ATM.';
                      setMiloFeedback(msg);
                      speakCue(msg);
                    }}
                    className="btn bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs"
                  >
                    ✋ Collect Cash &amp; Receipt
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      goStep(
                        'safety',
                        'Session ended safely! Before we plan your ₹500 budget, let us practise one quick ATM safety decision.'
                      )
                    }
                    className="btn bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs"
                  >
                    🔒 End Session Safely →
                  </button>
                )}
              </div>
            </div>
          )}

          {/* STEP 6: ATM FINANCIAL SAFETY SCENARIO */}
          {step === 'safety' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-text">
                🛡️ ATM Safety Check: A stranger behind you says &ldquo;Give me your PIN, I will help you faster!&rdquo; What should you do?
              </h3>
              <div className="grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSafetyPassed((s) => s + 1);
                    goStep(
                      'budget-total',
                      'Smart and safe! Never share your PIN with strangers — ask bank staff or a trusted adult if you need help. Now let us start Mission 2: Plan Your Money!'
                    );
                  }}
                  className="p-4 rounded-2xl border-2 border-emerald-400 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 font-extrabold text-sm text-left cursor-pointer"
                >
                  🛡️ Politely say &ldquo;No thank you,&rdquo; never share my PIN, and ask bank staff or a trusted adult if I need help
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const msg = 'Careful! Your PIN is private like a house key. Never tell a stranger your PIN — even if they seem friendly!';
                    setMiloFeedback(msg);
                    speakCue(msg);
                  }}
                  className="p-4 rounded-2xl border-2 border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-950 font-extrabold text-sm text-left cursor-pointer"
                >
                  ⚠️ Tell the stranger my PIN so they can press the buttons for me
                </button>
              </div>
            </div>
          )}

          {/* STEP 7: PLAN YOUR MONEY — TOTAL EXPENDITURE */}
          {step === 'budget-total' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (Number(spentInput.trim()) === EXPECTED_BUDGET_SPENT) {
                  goStep(
                    'budget-remaining',
                    'Spot on! ₹120 + ₹50 + ₹80 = ₹250 total spent. Now calculate how much of your ₹500 is left!'
                  );
                } else {
                  const msg = 'Try pairing easy numbers: 120 + 80 = 200. Now add 50 to 200!';
                  setMiloFeedback(msg);
                  speakCue(msg);
                }
              }}
              className="space-y-3"
            >
              <h3 className="text-base font-extrabold text-text">
                📊 Plan Your Money (Budget: ₹{BUDGET_MONEY}) — Find Total Expenses:
              </h3>
              <div className="flex flex-wrap gap-2">
                {BUDGET_EXPENSES.map((ex) => (
                  <span key={ex.name} className="badge badge-teal text-xs px-3 py-1.5">
                    {ex.emoji} {ex.name}: ₹{ex.amount}
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="number"
                  inputMode="numeric"
                  value={spentInput}
                  onChange={(e) => setSpentInput(e.target.value)}
                  placeholder="Enter total expenses (₹120 + ₹50 + ₹80)"
                  className="input flex-1 font-bold"
                />
                <button type="submit" disabled={!spentInput.trim()} className="btn btn-primary">
                  Check Total
                </button>
              </div>
            </form>
          )}

          {/* STEP 8: PLAN YOUR MONEY — REMAINING MONEY */}
          {step === 'budget-remaining' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (Number(leftInput.trim()) === EXPECTED_BUDGET_LEFT) {
                  goStep(
                    'needs-wants',
                    'Awesome subtraction! ₹500 − ₹250 = ₹250 remaining. Final question: Needs vs. Wants!'
                  );
                } else {
                  const msg = 'Think: 500 − 250 is half of 500! What is half of 500?';
                  setMiloFeedback(msg);
                  speakCue(msg);
                }
              }}
              className="space-y-3"
            >
              <h3 className="text-base font-extrabold text-text">
                💰 How much money is left? ₹{BUDGET_MONEY} − ₹{EXPECTED_BUDGET_SPENT} = ₹ ?
              </h3>
              <div className="flex gap-2">
                <input
                  type="number"
                  inputMode="numeric"
                  value={leftInput}
                  onChange={(e) => setLeftInput(e.target.value)}
                  placeholder="Enter remaining money in ₹"
                  className="input flex-1 font-bold"
                />
                <button type="submit" disabled={!leftInput.trim()} className="btn btn-primary">
                  Check Remaining
                </button>
              </div>
            </form>
          )}

          {/* STEP 9: NEEDS VS WANTS & AFFORDABILITY */}
          {step === 'needs-wants' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-text">
                🛍️ You have ₹{EXPECTED_BUDGET_LEFT} left. Which item can you afford AND is a practical Need?
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    goStep(
                      'summary',
                      '🎉 Fantastic money planning! A ₹200 Winter Jacket is a useful Need AND fits inside your ₹250 remaining budget (leaving ₹50 saved)!'
                    )
                  }
                  className="p-4 rounded-2xl border-2 border-emerald-400 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 font-extrabold text-sm text-left cursor-pointer"
                >
                  🧥 Warm Jacket — ₹200
                  <span className="block text-xs font-semibold mt-0.5">Practical Need · Fits ₹250 budget</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const msg = 'Check the price! ₹350 is more than your ₹250 remaining money, and a luxury game is a Want rather than an everyday Need.';
                    setMiloFeedback(msg);
                    speakCue(msg);
                  }}
                  className="p-4 rounded-2xl border-2 border-purple-300 bg-purple-50 hover:bg-purple-100 text-purple-950 font-extrabold text-sm text-left cursor-pointer"
                >
                  🎮 Luxury Video Game — ₹350
                  <span className="block text-xs font-semibold mt-0.5">Optional Want · Costs ₹350</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 10: COMPLETION SUMMARY */}
          {step === 'summary' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                <div className="p-3 rounded-2xl bg-purple-50 border border-purple-200">
                  <p className="text-[11px] font-bold text-purple-800">Withdrawn</p>
                  <p className="text-xl font-black text-purple-950">₹{withdrawAmount}</p>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-300">
                  <p className="text-[11px] font-bold text-emerald-800">Remaining Bank</p>
                  <p className="text-xl font-black text-emerald-950">₹{balance}</p>
                </div>
                <div className="p-3 rounded-2xl bg-sky-50 border border-sky-300">
                  <p className="text-[11px] font-bold text-sky-800">Budget Left</p>
                  <p className="text-xl font-black text-sky-950">₹{EXPECTED_BUDGET_LEFT}</p>
                </div>
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-300">
                  <p className="text-[11px] font-bold text-amber-900">Safety Checks</p>
                  <p className="text-xl font-black text-amber-950">{Math.max(1, safetyPassed)}/1 ✅</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-sage/40 border border-border/60 space-y-2 text-xs">
                <p className="font-extrabold text-text flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>
                    Previous Balance: ₹{prevBalance} → Remaining Balance: ₹{balance} (+100 XP Saved!)
                  </span>
                </p>
                <p className="font-extrabold text-text flex items-center gap-1.5 pt-1">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Financial &amp; ATM Skills Practised</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'ATM Interface Familiarity',
                    'PIN Privacy & Safety',
                    'Balance & Subtraction',
                    'Budget Planning (₹500)',
                    'Needs vs. Wants',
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
                    setStep('welcome');
                    setBalance(INITIAL_BALANCE);
                    setPinInput('');
                    setSpentInput('');
                    setLeftInput('');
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
