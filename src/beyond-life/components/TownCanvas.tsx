import { Component, Suspense, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import type * as THREE from 'three';
import type { CameraMode, MoveInputState, TrafficLightState, Vec3Tuple } from '../types';
import type { SupermarketProduct } from '../supermarketData';
import TownEnvironment from './TownEnvironment';
import SupermarketInterior from './SupermarketInterior';
import PlayerAvatar from './PlayerAvatar';
import TownCamera from './TownCamera';

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };
  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

interface TownCanvasProps {
  sceneLocation: 'town' | 'supermarket';
  moveInputRef: React.MutableRefObject<MoveInputState>;
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
  teleportTarget: Vec3Tuple | null;
  onTeleportHandled: () => void;
  cameraMode: CameraMode;
  trafficLight: TrafficLightState;
  onToggleTrafficLight: () => void;
  showMilo: boolean;
  highContrast: boolean;
  isDarkTheme: boolean;
  reducedMotion: boolean;
  onPositionSample: (pos: Vec3Tuple) => void;
  basketIds: string[];
  onToggleProduct: (product: SupermarketProduct) => void;
  onOpenCheckout: () => void;
  onExitSupermarket: () => void;
  vehicleSpeedScale: number;
  unexpectedCarActive: boolean;
  onTrafficStoppedChange: (allStopped: boolean) => void;
  onSignalExplain: (msg: string) => void;
  onOpenBusMission: () => void;
  onOpenBankMission: () => void;
  onOpenHealthcareMission: () => void;
}

export default function TownCanvas({
  sceneLocation,
  moveInputRef,
  playerPosRef,
  teleportTarget,
  onTeleportHandled,
  cameraMode,
  trafficLight,
  onToggleTrafficLight,
  showMilo,
  highContrast,
  isDarkTheme,
  reducedMotion,
  onPositionSample,
  basketIds,
  onToggleProduct,
  onOpenCheckout,
  onExitSupermarket,
  vehicleSpeedScale,
  unexpectedCarActive,
  onTrafficStoppedChange,
  onSignalExplain,
  onOpenBusMission,
  onOpenBankMission,
  onOpenHealthcareMission,
}: TownCanvasProps) {
  const skyColor =
    sceneLocation === 'supermarket'
      ? isDarkTheme
        ? '#0f172a'
        : '#e2e8f0'
      : highContrast
        ? '#0f172a'
        : isDarkTheme
          ? '#1e1b4b'
          : '#d4e9fb';

  return (
    <WebGLErrorBoundary
      fallback={
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-900 text-white rounded-3xl space-y-2">
          <span className="text-4xl">🏙️</span>
          <h3 className="text-base font-extrabold">3D View Unavailable on This Device</h3>
          <p className="text-xs text-slate-300 max-w-md">
            Your browser does not have WebGL enabled right now. You can still explore every Beyond Life landmark using the Accessible Quick-Travel controls below!
          </p>
        </div>
      }
    >
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 7.6, 16], fov: 42, near: 0.1, far: 100 }}
        className="w-full h-full block"
      >
        <color attach="background" args={[skyColor]} />
        <fog attach="fog" args={[skyColor, 30, 62]} />

        {/* Calibrated Calm Studio & Daylight Lighting */}
        <ambientLight intensity={isDarkTheme ? 0.65 : 0.85} />
        <hemisphereLight
          args={[isDarkTheme ? '#c4b5fd' : '#e0f2fe', isDarkTheme ? '#0f172a' : '#14532d', 0.6]}
        />
        <directionalLight
          position={[12, 18, 10]}
          intensity={isDarkTheme ? 0.9 : 1.1}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-left={-24}
          shadow-camera-right={24}
          shadow-camera-top={24}
          shadow-camera-bottom={-24}
          shadow-camera-near={1}
          shadow-camera-far={60}
          shadow-bias={-0.0005}
        />

        <Suspense fallback={null}>
          {sceneLocation === 'town' ? (
            <TownEnvironment
              trafficLight={trafficLight}
              showMilo={showMilo}
              highContrast={highContrast}
              isDarkTheme={isDarkTheme}
              reducedMotion={reducedMotion}
              onToggleTrafficLight={onToggleTrafficLight}
              vehicleSpeedScale={vehicleSpeedScale}
              unexpectedCarActive={unexpectedCarActive}
              onTrafficStoppedChange={onTrafficStoppedChange}
              onSignalExplain={onSignalExplain}
              onOpenBusMission={onOpenBusMission}
              onOpenBankMission={onOpenBankMission}
              onOpenHealthcareMission={onOpenHealthcareMission}
            />
          ) : (
            <SupermarketInterior
              basketIds={basketIds}
              onToggleProduct={onToggleProduct}
              onOpenCheckout={onOpenCheckout}
              onExitToTown={onExitSupermarket}
              showMilo={showMilo}
              highContrast={highContrast}
              isDarkTheme={isDarkTheme}
              reducedMotion={reducedMotion}
            />
          )}
          <PlayerAvatar
            sceneLocation={sceneLocation}
            moveInputRef={moveInputRef}
            playerPosRef={playerPosRef}
            teleportTarget={teleportTarget}
            onTeleportHandled={onTeleportHandled}
            reducedMotion={reducedMotion}
            highContrast={highContrast}
            onPositionSample={onPositionSample}
          />
          <TownCamera
            sceneLocation={sceneLocation}
            playerPosRef={playerPosRef}
            cameraMode={cameraMode}
            reducedMotion={reducedMotion}
          />
        </Suspense>
      </Canvas>
    </WebGLErrorBoundary>
  );
}
