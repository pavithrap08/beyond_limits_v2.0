import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Camera,
  Volume2,
  VolumeX,
  MapPin,
} from 'lucide-react';
import {
  TOWN_LANDMARKS,
  type CameraMode,
  type MoveInputState,
  type TrafficLightState,
} from '../types';

interface SimulatorHUDProps {
  currentZoneLabel: string;
  sceneLocation: 'town' | 'supermarket';
  trafficLight: TrafficLightState;
  onToggleTrafficLight: () => void;
  cameraMode: CameraMode;
  onToggleCameraMode: () => void;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  onSetMoveInput: (dir: keyof MoveInputState, pressed: boolean) => void;
  visitedCount: number;
}

export default function SimulatorHUD({
  currentZoneLabel,
  sceneLocation,
  trafficLight,
  onToggleTrafficLight,
  cameraMode,
  onToggleCameraMode,
  audioEnabled,
  onToggleAudio,
  onSetMoveInput,
  visitedCount,
}: SimulatorHUDProps) {
  const isGreen = trafficLight === 'green';

  const makePadProps = (dir: keyof MoveInputState) => ({
    onPointerDown: () => onSetMoveInput(dir, true),
    onPointerUp: () => onSetMoveInput(dir, false),
    onPointerLeave: () => onSetMoveInput(dir, false),
    onPointerCancel: () => onSetMoveInput(dir, false),
  });

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-3 sm:p-4 select-none">
      {/* TOP BAR: Minimal non-overlapping location, signal & camera/audio controls */}
      <div className="flex items-start justify-between gap-2">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <div className="bl-hud-chip">
            <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
            <span>{currentZoneLabel}</span>
            <span className="text-[11px] text-emerald-300 font-bold">
              · {visitedCount}/{TOWN_LANDMARKS.length}
            </span>
          </div>

          {sceneLocation === 'town' && (
            <button
              type="button"
              onClick={onToggleTrafficLight}
              className={`bl-hud-chip ${isGreen ? 'bl-signal-go' : 'bl-signal-stop'}`}
              title="Click to toggle pedestrian traffic signal"
            >
              <span>{isGreen ? '● WALK · Green' : '● WAIT · Red'}</span>
            </button>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleCameraMode}
            className="bl-hud-chip"
            title="Switch between Follow Camera and Town Overview"
          >
            <Camera className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
            <span className="hidden sm:inline">
              {cameraMode === 'follow' ? 'Follow Cam' : 'Town View'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleAudio}
            aria-label={audioEnabled ? 'Mute voice cues' : 'Enable voice cues'}
            title={audioEnabled ? 'Mute voice cues' : 'Enable voice cues'}
            className="bl-hud-btn"
          >
            {audioEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-300" />
            ) : (
              <VolumeX className="w-4 h-4 text-rose-300" />
            )}
          </button>
        </div>
      </div>

      {/* BOTTOM-LEFT: Clean Tactile D-Pad (never overlaps bottom-right global mic or Milo panel) */}
      <div className="flex items-end justify-between gap-2">
        <div className="pointer-events-auto flex items-end gap-2.5">
          <div className="bl-dpad">
            <div />
            <button
              type="button"
              {...makePadProps('forward')}
              aria-label="Walk forward"
              className="bl-dpad-btn"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
            <div />
            <button
              type="button"
              {...makePadProps('left')}
              aria-label="Walk left"
              className="bl-dpad-btn"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              {...makePadProps('backward')}
              aria-label="Walk backward"
              className="bl-dpad-btn"
            >
              <ArrowDown className="w-5 h-5" />
            </button>
            <button
              type="button"
              {...makePadProps('right')}
              aria-label="Walk right"
              className="bl-dpad-btn"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
          <span className="hidden md:inline-flex bl-hud-chip text-[11px] opacity-90">
            WASD / Arrows to walk
          </span>
        </div>
      </div>
    </div>
  );
}
