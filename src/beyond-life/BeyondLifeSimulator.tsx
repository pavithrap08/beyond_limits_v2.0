import { useState, useRef, useEffect, useCallback } from 'react';
import * as THREE from 'three';
import {
  CheckCircle2,
  ShieldCheck,
  ShoppingBasket,
  Store,
  ArrowLeft,
  Volume2,
  SlidersHorizontal,
  Compass,
} from 'lucide-react';
import { useAccessibility } from '../hooks/useAccessibility';
import { useProgress } from '../hooks/useProgress';
import { api } from '../services/apiClient';
import {
  TOWN_LANDMARKS,
  type CameraMode,
  type ExplorationMode,
  type MoveInputState,
  type TrafficLightState,
  type TownLandmark,
  type Vec3Tuple,
} from './types';
import {
  REQUIRED_PRODUCT_IDS,
  SUPERMARKET_BUDGET,
  SUPERMARKET_PRODUCTS,
  type SupermarketProduct,
} from './supermarketData';
import TownCanvas from './components/TownCanvas';
import SimulatorHUD from './components/SimulatorHUD';
import SupermarketCheckoutModal from './components/SupermarketCheckoutModal';
import RoadSafetyModal from './components/RoadSafetyModal';
import BusJourneyModal from './components/BusJourneyModal';
import BankAtmModal from './components/BankAtmModal';
import HealthcareModal from './components/HealthcareModal';

export default function BeyondLifeSimulator() {
  const { settings } = useAccessibility();
  const { awardXp } = useProgress();

  const isDeafVisual = settings.experienceMode === 'deaf-visual';
  const isEchoVerse = settings.experienceMode === 'blind-audio';
  const isDarkTheme = settings.theme === 'dreamy-night';
  const highContrast = Boolean(settings.highContrast);
  const reducedMotion = Boolean(settings.reducedMotion);

  const [sceneLocation, setSceneLocation] = useState<'town' | 'supermarket'>('town');
  const [cameraMode, setCameraMode] = useState<CameraMode>('follow');
  const [explorationMode, setExplorationMode] = useState<ExplorationMode>('guided');
  const [trafficLight, setTrafficLight] = useState<TrafficLightState>('green');
  const [showMilo, setShowMilo] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(!isDeafVisual && (isEchoVerse || settings.textToSpeech));
  const [currentZone, setCurrentZone] = useState<string>('plaza');
  const [visitedZones, setVisitedZones] = useState<string[]>(['plaza']);
  const [rewardClaimed, setRewardClaimed] = useState(false);
  const [teleportTarget, setTeleportTarget] = useState<Vec3Tuple | null>(null);

  // Milestone 2: Supermarket Shopping Mission State
  const [basketIds, setBasketIds] = useState<string[]>([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [supermarketMissionDone, setSupermarketMissionDone] = useState(false);
  const [productNotice, setProductNotice] = useState<string | null>(null);

  // Milestone 3: Road Crossing & Pedestrian Safety Mission State
  const [vehicleSpeedScale, setVehicleSpeedScale] = useState<number>(reducedMotion ? 0.5 : 1.0);
  const [trafficAllStopped, setTrafficAllStopped] = useState<boolean>(false);
  const [unexpectedCarActive, setUnexpectedCarActive] = useState<boolean>(false);
  const [roadSafetyModalOpen, setRoadSafetyModalOpen] = useState<boolean>(false);
  const [roadMissionActive, setRoadMissionActive] = useState<boolean>(false);
  const [roadMissionDone, setRoadMissionDone] = useState<boolean>(false);
  const [roadSafetyNotice, setRoadSafetyNotice] = useState<string | null>(null);
  const [roadMistakes, setRoadMistakes] = useState<string[]>([]);
  const lastUnsafeWarnTimeRef = useRef<number>(0);

  // Milestone 4: Bus Stop Mission State
  const [busModalOpen, setBusModalOpen] = useState<boolean>(false);
  const [busMissionDone, setBusMissionDone] = useState<boolean>(false);

  // Milestone 5: Bank & ATM Mission State
  const [bankModalOpen, setBankModalOpen] = useState<boolean>(false);
  const [bankMissionDone, setBankMissionDone] = useState<boolean>(false);

  // Milestone 6: Pharmacy & Healthcare Centre Mission State
  const [healthcareModalOpen, setHealthcareModalOpen] = useState<boolean>(false);
  const [healthcareMissionDone, setHealthcareMissionDone] = useState<boolean>(false);

  const moveInputRef = useRef<MoveInputState>({
    forward: false,
    backward: false,
    left: false,
    right: false,
  });
  const playerPosRef = useRef(new THREE.Vector3(0, 0, 6.2));
  const lastSpokenRef = useRef('');

  const speakCue = useCallback(
    (text: string) => {
      if (!audioEnabled || isDeafVisual) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const clean = text.replace(/[\u{1F300}-\u{1FAFF}]/gu, '').trim();
        const u = new SpeechSynthesisUtterance(clean);
        u.rate = 0.94;
        window.speechSynthesis.speak(u);
      } catch {
        // ignore speech synthesis errors
      }
    },
    [audioEnabled, isDeafVisual]
  );

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Load persisted Beyond Life mission progress from MySQL (with localStorage fallback)
  const hydratedProgressRef = useRef(false);
  useEffect(() => {
    const applyProgress = (p: {
      supermarketDone?: boolean;
      roadDone?: boolean;
      busDone?: boolean;
      bankDone?: boolean;
      healthcareDone?: boolean;
      rewardClaimed?: boolean;
      visitedZones?: string[];
    }) => {
      if (p.supermarketDone) setSupermarketMissionDone(true);
      if (p.roadDone) setRoadMissionDone(true);
      if (p.busDone) setBusMissionDone(true);
      if (p.bankDone) setBankMissionDone(true);
      if (p.healthcareDone) setHealthcareMissionDone(true);
      if (p.rewardClaimed) setRewardClaimed(true);
      if (Array.isArray(p.visitedZones) && p.visitedZones.length > 0) {
        setVisitedZones((prev) => Array.from(new Set([...prev, ...p.visitedZones!])));
      }
    };

    try {
      const cached = localStorage.getItem('bl_beyond_life_progress');
      if (cached) applyProgress(JSON.parse(cached));
    } catch {}

    api
      .getBeyondLifeProgress()
      .then((remote) => {
        if (remote) {
          applyProgress(remote);
          try {
            localStorage.setItem('bl_beyond_life_progress', JSON.stringify(remote));
          } catch {}
        }
      })
      .catch(() => {})
      .finally(() => {
        hydratedProgressRef.current = true;
      });
  }, []);

  // Sync Beyond Life progress to MySQL & localStorage whenever a mission or zone updates
  useEffect(() => {
    if (!hydratedProgressRef.current) return;
    const payload = {
      supermarketDone: supermarketMissionDone,
      roadDone: roadMissionDone,
      busDone: busMissionDone,
      bankDone: bankMissionDone,
      healthcareDone: healthcareMissionDone,
      rewardClaimed,
      visitedZones,
    };
    try {
      localStorage.setItem('bl_beyond_life_progress', JSON.stringify(payload));
    } catch {}
    api.saveBeyondLifeProgress(payload).catch(() => {});
  }, [
    supermarketMissionDone,
    roadMissionDone,
    busMissionDone,
    bankMissionDone,
    healthcareMissionDone,
    rewardClaimed,
    visitedZones,
  ]);

  // Gentle automatic traffic signal cycle every 9 seconds
  useEffect(() => {
    const id = window.setInterval(() => {
      setTrafficLight((prev) => (prev === 'green' ? 'red' : 'green'));
    }, 9000);
    return () => window.clearInterval(id);
  }, []);

  // Keyboard navigation (WASD & Arrow keys)
  useEffect(() => {
    const mapKey = (key: string): keyof MoveInputState | null => {
      const k = key.toLowerCase();
      if (k === 'w' || key === 'ArrowUp') return 'forward';
      if (k === 's' || key === 'ArrowDown') return 'backward';
      if (k === 'a' || key === 'ArrowLeft') return 'left';
      if (k === 'd' || key === 'ArrowRight') return 'right';
      return null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const dir = mapKey(e.key);
      if (dir) {
        e.preventDefault();
        moveInputRef.current[dir] = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const dir = mapKey(e.key);
      if (dir) {
        moveInputRef.current[dir] = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const handleSetMoveInput = useCallback((dir: keyof MoveInputState, pressed: boolean) => {
    moveInputRef.current[dir] = pressed;
  }, []);

  const handlePositionSample = useCallback(
    (pos: Vec3Tuple) => {
      if (sceneLocation === 'supermarket') return;

      const onRoad = pos.z > -2.55 && pos.z < 2.55;
      if (onRoad) {
        const now = Date.now();
        const outsideZebra = Math.abs(pos.x) > 2.1;
        const unsafeRedOrMoving = trafficLight === 'red' || !trafficAllStopped;

        if (outsideZebra) {
          if (now - lastUnsafeWarnTimeRef.current > 1800) {
            lastUnsafeWarnTimeRef.current = now;
            const msg =
              'Hold on! Always cross on the white Zebra Crossing stripes so drivers clearly see you. Stepping back to the safe waiting pad.';
            setRoadSafetyNotice(msg);
            setRoadMistakes((prev) =>
              prev.includes('Crossed outside the zebra stripes — always use the white zebra crossing.')
                ? prev
                : [...prev, 'Crossed outside the zebra stripes — always use the white zebra crossing.']
            );
            speakCue(msg);
          }
          setTeleportTarget({ x: 0, y: 0, z: pos.z < 0 ? -3.3 : 3.3 });
          return;
        }

        if (unsafeRedOrMoving) {
          if (now - lastUnsafeWarnTimeRef.current > 1800) {
            lastUnsafeWarnTimeRef.current = now;
            const msg =
              trafficLight === 'red'
                ? 'Stop safely! The pedestrian light is RED and vehicles are moving. Wait on the footpath until it turns GREEN.'
                : 'Wait a moment! Even on green, a vehicle is still moving. Always Stop, Look, and Listen until cars fully stop.';
            setRoadSafetyNotice(msg);
            setRoadMistakes((prev) => (prev.includes(msg) ? prev : [...prev, msg]));
            speakCue(msg);
          }
          setTeleportTarget({ x: 0, y: 0, z: pos.z < 0 ? -3.3 : 3.3 });
          return;
        }
      }

      if (roadMissionActive && !roadMissionDone && pos.z >= 3.0 && Math.abs(pos.x) <= 2.4) {
        setRoadSafetyNotice(
          'Great job! You crossed safely on GREEN after checking traffic. Complete the quick safety check to earn +75 XP!'
        );
        setRoadSafetyModalOpen(true);
      }

      let zone = 'plaza';
      if (pos.z < -2.6 && pos.x > 5.2) {
        zone = 'bank';
      } else if (pos.z < -2.6 && pos.x < -5.2) {
        zone = 'pharmacy';
      } else if (pos.z < -2.6 && Math.abs(pos.x) <= 5.2) {
        zone = 'supermarket';
      } else if (pos.z > 2.6 && pos.x > 5.2) {
        zone = 'bus-stop';
      } else if (pos.z <= 2.9 && pos.z >= -2.6) {
        zone = 'crossing';
      } else {
        zone = 'plaza';
      }

      if (zone !== currentZone) {
        setCurrentZone(zone);
        setVisitedZones((prev) => (prev.includes(zone) ? prev : [...prev, zone]));
      }
    },
    [sceneLocation, trafficLight, trafficAllStopped, roadMissionActive, roadMissionDone, currentZone, speakCue]
  );

  useEffect(() => {
    if (!rewardClaimed && visitedZones.length >= 3) {
      setRewardClaimed(true);
      awardXp(25);
    }
  }, [visitedZones, rewardClaimed, awardXp]);

  const handleEnterSupermarket = useCallback(() => {
    setSceneLocation('supermarket');
    setCurrentZone('supermarket');
    setVisitedZones((prev) => (prev.includes('supermarket') ? prev : [...prev, 'supermarket']));
    setTeleportTarget({ x: 0, y: 0, z: 3.6 });
    setProductNotice(null);
    setRoadSafetyNotice(null);
  }, []);

  const handleExitSupermarket = useCallback(() => {
    setCheckoutOpen(false);
    setSceneLocation('town');
    setCurrentZone('supermarket');
    setTeleportTarget({ x: 0, y: 0, z: -4.1 });
  }, []);

  const handleToggleProduct = useCallback(
    (product: SupermarketProduct) => {
      setBasketIds((prev) => {
        const exists = prev.includes(product.id);
        if (exists) {
          const msg = `Removed ${product.name} (₹${product.price}) from your basket.`;
          setProductNotice(msg);
          speakCue(msg);
          return prev.filter((id) => id !== product.id);
        }
        if (!product.required) {
          const msg = `${product.name} (₹${product.price}) is not on your family's ₹200 list. Focus on Apple, Milk, Bread, and Rice.`;
          setProductNotice(msg);
          speakCue(msg);
          return prev;
        }
        const msg = `Added ${product.name} (₹${product.price}) to your basket!`;
        setProductNotice(msg);
        speakCue(msg);
        return [...prev, product.id];
      });
    },
    [speakCue]
  );

  const hasAllRequiredItems = REQUIRED_PRODUCT_IDS.every((id) => basketIds.includes(id));
  const purchasedProducts = SUPERMARKET_PRODUCTS.filter((p) => basketIds.includes(p.id));

  const handleOpenCheckout = useCallback(() => {
    if (!hasAllRequiredItems) {
      const missing = SUPERMARKET_PRODUCTS.filter(
        (p) => p.required && !basketIds.includes(p.id)
      ).map((p) => `${p.name} (₹${p.price})`);
      const msg = `Almost ready! Still needed on your list: ${missing.join(', ')}.`;
      setProductNotice(msg);
      speakCue(msg);
      return;
    }
    setCheckoutOpen(true);
  }, [hasAllRequiredItems, basketIds, speakCue]);

  const handleSupermarketMissionComplete = useCallback(() => {
    if (supermarketMissionDone) return;
    setSupermarketMissionDone(true);
    awardXp(75);
    api.markLessonComplete('beyond-life-supermarket-1').catch(() => {});
  }, [supermarketMissionDone, awardXp]);

  const handleStartRoadMission = useCallback(() => {
    setSceneLocation('town');
    setRoadMissionActive(true);
    setTrafficLight('red');
    setRoadSafetyNotice(
      'Wait on the green Safe Wait Zone until the pedestrian light turns GREEN and all vehicles stop, then cross on the zebra stripes to the Bus Stop side.'
    );
    setTeleportTarget({ x: 0, y: 0, z: -3.3 });
    setCurrentZone('crossing');
  }, []);

  const handleRoadMissionComplete = useCallback(() => {
    if (!roadMissionDone) {
      setRoadMissionDone(true);
      setRoadMissionActive(false);
      awardXp(75);
      api.markLessonComplete('beyond-life-road-crossing-1').catch(() => {});
    }
  }, [roadMissionDone, awardXp]);

  const handleBusMissionComplete = useCallback(() => {
    if (!busMissionDone) {
      setBusMissionDone(true);
      awardXp(75);
      api.markLessonComplete('beyond-life-bus-stop-1').catch(() => {});
    }
  }, [busMissionDone, awardXp]);

  const handleBankMissionComplete = useCallback(() => {
    if (!bankMissionDone) {
      setBankMissionDone(true);
      awardXp(100);
      api.markLessonComplete('beyond-life-bank-atm-1').catch(() => {});
    }
  }, [bankMissionDone, awardXp]);

  const handleHealthcareMissionComplete = useCallback(() => {
    if (!healthcareMissionDone) {
      setHealthcareMissionDone(true);
      awardXp(100);
      api.markLessonComplete('beyond-life-healthcare-1').catch(() => {});
    }
  }, [healthcareMissionDone, awardXp]);

  const handleQuickTravel = (landmark: TownLandmark) => {
    if (sceneLocation === 'supermarket' && landmark.id !== 'supermarket') {
      setSceneLocation('town');
    }
    setRoadSafetyNotice(null);
    setTeleportTarget({
      x: landmark.spawnPoint[0],
      y: landmark.spawnPoint[1],
      z: landmark.spawnPoint[2],
    });
    setCurrentZone(landmark.id);
    setVisitedZones((prev) => (prev.includes(landmark.id) ? prev : [...prev, landmark.id]));
  };

  const currentZoneObj = TOWN_LANDMARKS.find((l) => l.id === currentZone) || TOWN_LANDMARKS[0];

  const completedMissionsCount = [
    supermarketMissionDone,
    roadMissionDone,
    busMissionDone,
    bankMissionDone,
    healthcareMissionDone,
  ].filter(Boolean).length;

  const progressPct = Math.round((completedMissionsCount / 5) * 100);

  const miloInstruction = (() => {
    if (sceneLocation === 'town' && roadSafetyNotice) return roadSafetyNotice;
    if (sceneLocation === 'supermarket') {
      if (productNotice) return productNotice;
      if (supermarketMissionDone) {
        return 'Mission complete! You bought all 4 groceries for ₹165 and kept ₹35 change (+75 XP saved).';
      }
      if (hasAllRequiredItems) {
        return 'All 4 groceries are in your basket! Click the Checkout Counter or "Proceed to Checkout" to calculate your total.';
      }
      const nextNeeded = SUPERMARKET_PRODUCTS.find((p) => p.required && !basketIds.includes(p.id));
      return `Budget: ₹${SUPERMARKET_BUDGET}. Next item on your list: ${nextNeeded?.emoji} ${nextNeeded?.name} (₹${nextNeeded?.price}). Click it on the shelf or below!`;
    }
    if (explorationMode === 'free') {
      return `You are at ${currentZoneObj.name}. Walk freely with WASD / Arrow keys or pick any location tab above.`;
    }
    if (currentZone === 'plaza') {
      return 'Welcome to Beyond Life! Pick any location tab above, or walk forward to the Zebra Crossing.';
    }
    if (currentZone === 'crossing') {
      return trafficLight === 'green'
        ? 'The pedestrian light is GREEN! Check that cars have stopped, then cross on the zebra stripes.'
        : 'The pedestrian light is RED — wait calmly at the curb until it turns GREEN.';
    }
    if (currentZone === 'supermarket') {
      return 'You are outside Beyond Fresh Mart! Enter the store to practise your ₹200 family grocery mission.';
    }
    if (currentZone === 'bus-stop') {
      return 'You are at Beyond Town Bus Stop! Open the Bus Mission to catch Bus 47A to City Hospital.';
    }
    if (currentZone === 'bank') {
      return 'You are at Beyond Community Bank! Open the ATM Mission to practise safe withdrawals and budgeting.';
    }
    return 'You are at the Pharmacy & Care Centre! Practise buying bandages and polite clinic communication.';
  })();

  useEffect(() => {
    if (audioEnabled && miloInstruction !== lastSpokenRef.current) {
      lastSpokenRef.current = miloInstruction;
      speakCue(miloInstruction);
    }
  }, [audioEnabled, miloInstruction, speakCue]);

  // Context-aware primary CTA for the Milo panel based on current location
  const primaryZoneAction = (() => {
    if (sceneLocation === 'supermarket') {
      return {
        label: hasAllRequiredItems
          ? 'Proceed to Checkout & Math'
          : `Go to Checkout (${basketIds.length}/${REQUIRED_PRODUCT_IDS.length})`,
        onClick: handleOpenCheckout,
        secondaryLabel: 'Exit to 3D Town',
        onSecondary: handleExitSupermarket,
      };
    }
    if (currentZone === 'supermarket') {
      return { label: 'Enter Beyond Fresh Mart', onClick: handleEnterSupermarket };
    }
    if (currentZone === 'crossing') {
      return {
        label: 'Start Cross Road Mission',
        onClick: handleStartRoadMission,
        secondaryLabel: '2D Safety Check',
        onSecondary: () => setRoadSafetyModalOpen(true),
      };
    }
    if (currentZone === 'bus-stop') {
      return { label: 'Open Bus Stop Mission', onClick: () => setBusModalOpen(true) };
    }
    if (currentZone === 'bank') {
      return { label: 'Open Bank & ATM Mission', onClick: () => setBankModalOpen(true) };
    }
    if (currentZone === 'pharmacy') {
      return { label: 'Open Pharmacy & Clinic', onClick: () => setHealthcareModalOpen(true) };
    }
    return {
      label: 'Start Supermarket Mission',
      onClick: handleEnterSupermarket,
      secondaryLabel: 'Cross Road Mission',
      onSecondary: handleStartRoadMission,
    };
  })();

  const missionDoneMap: Record<string, boolean> = {
    supermarket: supermarketMissionDone,
    crossing: roadMissionDone,
    'bus-stop': busMissionDone,
    bank: bankMissionDone,
    pharmacy: healthcareMissionDone,
  };

  const tabSubtitles: Record<string, string> = {
    plaza: 'Town Hub',
    supermarket: supermarketMissionDone ? '✓ Completed' : '₹200 Grocery Math',
    crossing: roadMissionDone ? '✓ Completed' : 'Road Safety',
    'bus-stop': busMissionDone ? '✓ Completed' : 'Bus 47A & Fare',
    bank: bankMissionDone ? '✓ Completed' : 'ATM & Budget',
    pharmacy: healthcareMissionDone ? '✓ Completed' : 'Care & Phrases',
  };

  return (
    <div className="bl-scope bl-root">
      {/* 1. CLEAN HERO HEADER + MISSION PROGRESS SUMMARY */}
      <header className="bl-hero">
        <div>
          <div className="bl-row mb-2">
            <span className="bl-chip bl-chip-accent">🏙️ Beyond Life · Real World Simulator</span>
            <span className="bl-chip">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              Zero Timers · Accessible
            </span>
          </div>
          <h2>Practise Everyday Life Skills in Your Safe 3D Town</h2>
          <p>
            Shop on a ₹200 budget, cross safely at traffic signals, catch the right bus, use a practice ATM, and visit the pharmacy — guided step by step by Milo.
          </p>
        </div>

        {/* Right Progress Card */}
        <div className="p-4 rounded-2xl bg-white/10 border border-white/15 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-200">
            <span>Town Missions</span>
            <span className="text-amber-300 font-extrabold">{completedMissionsCount} / 5 Complete</span>
          </div>
          <div className="bl-progress-track">
            <div className="bl-progress-fill" style={{ width: `${Math.max(8, progressPct)}%` }} />
          </div>
          <p className="text-[11px] text-slate-300 leading-snug">
            {completedMissionsCount === 5
              ? 'All 5 real-world missions completed! Amazing independence!'
              : `${visitedZones.length} of ${TOWN_LANDMARKS.length} town landmarks explored. Select any location below to jump straight in.`}
          </p>
        </div>
      </header>

      {/* 2. UNIFIED 6-LOCATION NAVIGATION BAR (1-Click Quick-Travel + Mission Entry) */}
      <nav aria-label="Beyond Life town locations" className="bl-tabs">
        {TOWN_LANDMARKS.map((lm) => {
          const isCurrent = currentZone === lm.id;
          const isDone = Boolean(missionDoneMap[lm.id]);
          return (
            <button
              key={lm.id}
              type="button"
              aria-current={isCurrent ? 'true' : undefined}
              onClick={() => {
                handleQuickTravel(lm);
                if (lm.id === 'supermarket') handleEnterSupermarket();
                else if (lm.id === 'crossing') handleStartRoadMission();
                else if (lm.id === 'bus-stop') setBusModalOpen(true);
                else if (lm.id === 'bank') setBankModalOpen(true);
                else if (lm.id === 'pharmacy') setHealthcareModalOpen(true);
              }}
              className={`bl-tab ${isDone ? 'bl-tab-done' : ''}`}
            >
              <span className="bl-tab-icon" aria-hidden="true">
                {lm.emoji}
              </span>
              <span className="min-w-0">
                <span className="bl-tab-label truncate">
                  {lm.id === 'plaza'
                    ? 'Town Plaza'
                    : lm.id === 'supermarket'
                      ? 'Supermarket'
                      : lm.id === 'crossing'
                        ? 'Road Crossing'
                        : lm.id === 'bus-stop'
                          ? 'Bus Stop'
                          : lm.id === 'bank'
                            ? 'Bank & ATM'
                            : 'Pharmacy & Clinic'}
                </span>
                <span className="bl-tab-sub truncate">{tabSubtitles[lm.id]}</span>
              </span>
            </button>
          );
        })}
      </nav>

      {/* 3. MAIN 2-COLUMN STAGE: 3D VIEWPORT (LEFT) + MILO & CONTROLS (RIGHT) */}
      <div className="bl-stage">
        {/* 3D Viewport */}
        <div className="bl-area-viewport">
          <div className="bl-viewport">
            <TownCanvas
              sceneLocation={sceneLocation}
              moveInputRef={moveInputRef}
              playerPosRef={playerPosRef}
              teleportTarget={teleportTarget}
              onTeleportHandled={() => setTeleportTarget(null)}
              cameraMode={cameraMode}
              trafficLight={trafficLight}
              onToggleTrafficLight={() => setTrafficLight((t) => (t === 'green' ? 'red' : 'green'))}
              showMilo={showMilo}
              highContrast={highContrast}
              isDarkTheme={isDarkTheme}
              reducedMotion={reducedMotion}
              onPositionSample={handlePositionSample}
              basketIds={basketIds}
              onToggleProduct={handleToggleProduct}
              onOpenCheckout={handleOpenCheckout}
              onExitSupermarket={handleExitSupermarket}
              vehicleSpeedScale={vehicleSpeedScale}
              unexpectedCarActive={unexpectedCarActive}
              onTrafficStoppedChange={setTrafficAllStopped}
              onSignalExplain={(msg) => {
                setRoadSafetyNotice(msg);
                speakCue(msg);
              }}
              onOpenBusMission={() => {
                setVisitedZones((prev) => (prev.includes('bus-stop') ? prev : [...prev, 'bus-stop']));
                setBusModalOpen(true);
              }}
              onOpenBankMission={() => {
                setVisitedZones((prev) => (prev.includes('bank') ? prev : [...prev, 'bank']));
                setBankModalOpen(true);
              }}
              onOpenHealthcareMission={() => {
                setVisitedZones((prev) => (prev.includes('pharmacy') ? prev : [...prev, 'pharmacy']));
                setHealthcareModalOpen(true);
              }}
            />

            <SimulatorHUD
              currentZoneLabel={
                sceneLocation === 'supermarket'
                  ? '🛒 Beyond Fresh Mart'
                  : `${currentZoneObj.emoji} ${currentZoneObj.name}`
              }
              sceneLocation={sceneLocation}
              trafficLight={trafficLight}
              onToggleTrafficLight={() => setTrafficLight((t) => (t === 'green' ? 'red' : 'green'))}
              cameraMode={cameraMode}
              onToggleCameraMode={() => setCameraMode((m) => (m === 'follow' ? 'overview' : 'follow'))}
              audioEnabled={audioEnabled}
              onToggleAudio={() => setAudioEnabled((a) => !a)}
              onSetMoveInput={handleSetMoveInput}
              visitedCount={visitedZones.length}
            />
          </div>
        </div>

        {/* Dedicated Milo Guide Panel (never overlaps the 3D scene!) */}
        <section className="bl-area-milo space-y-3" aria-label="Milo Guide Panel">
          <div className="bl-milo" role="status" aria-live="polite">
            <div className="bl-milo-main">
              <div className="bl-milo-avatar" aria-hidden="true">
                🐻
              </div>
              <div className="min-w-0">
                <p className="bl-milo-name">Milo · Your Town Guide</p>
                <p className="bl-milo-text">{miloInstruction}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => speakCue(miloInstruction)}
              aria-label="Read Milo's instruction aloud"
              className="bl-btn bl-btn-accent bl-btn-icon shrink-0"
              title="Hear instruction aloud"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

          {/* Primary Location Action Card */}
          <div className="bl-card space-y-2.5">
            <button
              type="button"
              onClick={primaryZoneAction.onClick}
              className="bl-btn bl-btn-primary w-full"
            >
              {sceneLocation === 'supermarket' ? (
                <ShoppingBasket className="w-4 h-4" />
              ) : (
                <Store className="w-4 h-4" />
              )}
              <span>{primaryZoneAction.label}</span>
            </button>

            {primaryZoneAction.secondaryLabel && primaryZoneAction.onSecondary && (
              <button
                type="button"
                onClick={primaryZoneAction.onSecondary}
                className="bl-btn bl-btn-secondary w-full bl-btn-sm"
              >
                {sceneLocation === 'supermarket' && <ArrowLeft className="w-3.5 h-3.5" />}
                <span>{primaryZoneAction.secondaryLabel}</span>
              </button>
            )}
          </div>
        </section>

        {/* Clean Simulator Controls & Accessibility Panel */}
        <aside className="bl-area-controls bl-card space-y-3" aria-label="Simulator controls">
          <h3 className="bl-card-title">
            <SlidersHorizontal className="w-4 h-4 text-teal-600" />
            <span>Simulator Controls</span>
          </h3>

          {/* Guided vs Free Exploration */}
          <div className="space-y-1.5">
            <span className="bl-eyebrow bl-muted flex items-center gap-1">
              <Compass className="w-3 h-3" /> Exploration Mode
            </span>
            <div className="bl-segment" role="group" aria-label="Exploration mode">
              <button
                type="button"
                aria-pressed={explorationMode === 'guided'}
                onClick={() => setExplorationMode('guided')}
              >
                Guided
              </button>
              <button
                type="button"
                aria-pressed={explorationMode === 'free'}
                onClick={() => setExplorationMode('free')}
              >
                Free Explore
              </button>
            </div>
          </div>

          {/* Toggles */}
          <div className="divide-y divide-slate-200/60">
            <div className="bl-switch-row">
              <div>
                <p className="bl-switch-label">Show Milo in 3D</p>
                <p className="bl-switch-desc">Friendly bear guide in town</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={showMilo}
                onClick={() => setShowMilo((v) => !v)}
                className="bl-switch"
              />
            </div>

            <div className="bl-switch-row">
              <div>
                <p className="bl-switch-label">Calm Slow Traffic</p>
                <p className="bl-switch-desc">0.5× vehicle speed</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={vehicleSpeedScale === 0.5}
                onClick={() => setVehicleSpeedScale((s) => (s === 1 ? 0.5 : 1))}
                className="bl-switch"
              />
            </div>

            <div className="bl-switch-row">
              <div>
                <p className="bl-switch-label">Unexpected Car Practice</p>
                <p className="bl-switch-desc">Tests Stop, Look &amp; Listen</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={unexpectedCarActive}
                onClick={() => {
                  const next = !unexpectedCarActive;
                  setUnexpectedCarActive(next);
                  setRoadSafetyNotice(
                    next
                      ? 'Unexpected Car Practice ON: Always verify vehicles actually stop even when the pedestrian light is GREEN.'
                      : null
                  );
                }}
                className="bl-switch"
              />
            </div>
          </div>

          {/* 2D Accessible Quick Safety Check */}
          <button
            type="button"
            onClick={() => setRoadSafetyModalOpen(true)}
            className="bl-btn bl-btn-secondary bl-btn-sm w-full"
          >
            ♿ 2D Road Safety Check
          </button>

          {completedMissionsCount > 0 && (
            <div className="bl-chip bl-chip-success w-full justify-center py-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>{completedMissionsCount} Mission(s) Saved to Profile</span>
            </div>
          )}
        </aside>
      </div>

      {/* 4. SUPERMARKET INTERACTIVE SHOPPING LIST (Shown only inside Beyond Fresh Mart) */}
      {sceneLocation === 'supermarket' && (
        <section className="bl-card space-y-4" aria-label="Supermarket shopping list">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="bl-h2 flex items-center gap-2">
                <ShoppingBasket className="w-5 h-5 text-teal-600" />
                <span>Family Shopping List · Budget ₹{SUPERMARKET_BUDGET}</span>
              </h3>
              <p className="bl-body bl-muted">
                Click items on the 3D shelves above or tap any card below to add them to your basket.
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenCheckout}
              className={`bl-btn bl-btn-sm ${hasAllRequiredItems ? 'bl-btn-primary' : 'bl-btn-secondary'}`}
            >
              {hasAllRequiredItems
                ? 'Proceed to Checkout & Math'
                : `Collect ${REQUIRED_PRODUCT_IDS.length - basketIds.length} More Item(s)`}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {SUPERMARKET_PRODUCTS.map((product) => {
              const inBasket = basketIds.includes(product.id);
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => handleToggleProduct(product)}
                  aria-pressed={inBasket}
                  className={`bl-product ${!product.required && !inBasket ? 'bl-product-off' : ''}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-2xl" aria-hidden="true">
                      {product.emoji}
                    </span>
                    <span className="bl-chip bl-chip-accent">₹{product.price}</span>
                  </div>
                  <span className="font-extrabold text-sm">{product.name}</span>
                  <span className="text-xs font-semibold opacity-80">
                    {inBasket ? '✓ In Basket' : product.required ? '★ On List' : 'Not on list'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* MISSION MODALS */}
      <SupermarketCheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        purchasedProducts={purchasedProducts}
        onMissionComplete={handleSupermarketMissionComplete}
        onReturnToTown={handleExitSupermarket}
        speakCue={speakCue}
      />
      <RoadSafetyModal
        isOpen={roadSafetyModalOpen}
        onClose={() => setRoadSafetyModalOpen(false)}
        onMissionComplete={handleRoadMissionComplete}
        speakCue={speakCue}
        externalMistakes={roadMistakes}
      />
      <BusJourneyModal
        isOpen={busModalOpen}
        onClose={() => setBusModalOpen(false)}
        onMissionComplete={handleBusMissionComplete}
        speakCue={speakCue}
      />
      <BankAtmModal
        isOpen={bankModalOpen}
        onClose={() => setBankModalOpen(false)}
        onMissionComplete={handleBankMissionComplete}
        speakCue={speakCue}
      />
      <HealthcareModal
        isOpen={healthcareModalOpen}
        onClose={() => setHealthcareModalOpen(false)}
        onMissionComplete={handleHealthcareMissionComplete}
        speakCue={speakCue}
      />
    </div>
  );
}
