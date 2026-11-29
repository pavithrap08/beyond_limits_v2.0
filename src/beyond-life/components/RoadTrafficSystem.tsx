import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import type { TrafficLightState } from '../types';

interface RoadTrafficSystemProps {
  pedestrianLight: TrafficLightState;
  vehicleSpeedScale: number; // 0.5 (calm/slow) or 1.0 (normal)
  reducedMotion: boolean;
  unexpectedCarActive: boolean;
  onTrafficStoppedChange?: (allStopped: boolean) => void;
  onSignalExplain?: (msg: string) => void;
}

interface VehicleState {
  x: number;
  laneZ: number;
  dir: 1 | -1; // 1 = eastbound (left->right), -1 = westbound (right->left)
  half: number; // half of the vehicle length along the road
  baseSpeed: number;
  color: string;
  isBus?: boolean;
  stopped: boolean;
}

// Vehicles must keep their front bumper behind these lines (the white stop lines).
const STOP_X_EAST = -3.1;
const STOP_X_WEST = 3.1;
const QUEUE_GAP = 0.7;

export default function RoadTrafficSystem({
  pedestrianLight,
  vehicleSpeedScale,
  reducedMotion,
  unexpectedCarActive,
  onTrafficStoppedChange,
  onSignalExplain,
}: RoadTrafficSystemProps) {
  const car1Ref = useRef<THREE.Group>(null);
  const car2Ref = useRef<THREE.Group>(null);
  const busRef = useRef<THREE.Group>(null);
  const lastStoppedRef = useRef<boolean>(false);

  const vehiclesRef = useRef<VehicleState[]>([
    { x: -11, laneZ: 1.35, dir: 1, half: 1.05, baseSpeed: 3.6, color: '#0284c7', stopped: false },
    { x: 10.5, laneZ: -1.35, dir: -1, half: 1.55, baseSpeed: 3.2, color: '#f59e0b', isBus: true, stopped: false },
    { x: -4.5, laneZ: 1.35, dir: 1, half: 1.05, baseSpeed: 3.6, color: '#e11d48', stopped: false },
  ]);

  const vehicleLightIsRed = pedestrianLight === 'green';

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const speedFactor = (reducedMotion ? 0.55 : 1.0) * vehicleSpeedScale;
    const refs = [car1Ref.current, busRef.current, car2Ref.current];
    const vs = vehiclesRef.current;

    // Vehicle #2 (red car) can "creep" on purpose in the unexpected-car practice scenario.
    const isCreeping = (idx: number) =>
      unexpectedCarActive && idx === 2 && vs[idx].x > -7.5 && vs[idx].x < 2.2;

    // Work out a neat queue target for every vehicle that has not yet reached the stop line.
    const targetX = new Map<number, number>();
    if (vehicleLightIsRed) {
      const eastQueue = vs
        .map((v, i) => ({ v, i }))
        .filter(({ v, i }) => v.dir === 1 && v.x + v.half <= STOP_X_EAST && !isCreeping(i))
        .sort((a, b) => b.v.x - a.v.x);
      let cursor = STOP_X_EAST;
      eastQueue.forEach(({ v, i }) => {
        const target = cursor - v.half;
        if (v.x > target + 0.5) return; // too close to brake smoothly — keeps rolling through
        targetX.set(i, target);
        cursor = target - v.half - QUEUE_GAP;
      });

      const westQueue = vs
        .map((v, i) => ({ v, i }))
        .filter(({ v }) => v.dir === -1 && v.x - v.half >= STOP_X_WEST)
        .sort((a, b) => a.v.x - b.v.x);
      cursor = STOP_X_WEST;
      westQueue.forEach(({ v, i }) => {
        const target = cursor + v.half;
        if (v.x < target - 0.5) return;
        targetX.set(i, target);
        cursor = target + v.half + QUEUE_GAP;
      });
    }

    let crossingClear = true;

    vs.forEach((v, idx) => {
      const mesh = refs[idx];
      if (!mesh) return;

      const target = targetX.get(idx);
      const step = v.baseSpeed * speedFactor * dt * v.dir;

      if (target !== undefined) {
        const next = v.x + step;
        const reached = v.dir === 1 ? next >= target : next <= target;
        if (reached) {
          v.x = target;
          v.stopped = true;
        } else {
          v.x = next;
          v.stopped = false;
        }
      } else {
        v.stopped = false;
        v.x += step;
        if (v.dir === 1 && v.x > 16.5) v.x = -16.5;
        if (v.dir === -1 && v.x < -16.5) v.x = 16.5;
      }

      // A moving vehicle whose body overlaps the crossing means it is NOT safe to walk.
      if (!v.stopped && v.x + v.half > STOP_X_EAST && v.x - v.half < STOP_X_WEST) {
        crossingClear = false;
      }
      if (isCreeping(idx)) crossingClear = false;

      mesh.position.set(v.x, 0.06, v.laneZ);
      mesh.rotation.y = v.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
    });

    const crossingSafeNow = vehicleLightIsRed && crossingClear;
    if (crossingSafeNow !== lastStoppedRef.current) {
      lastStoppedRef.current = crossingSafeNow;
      onTrafficStoppedChange?.(crossingSafeNow);
    }
  });

  const renderVehicle = (
    ref: React.RefObject<THREE.Group | null>,
    color: string,
    isBus: boolean,
    initialPos: [number, number, number]
  ) => (
    <group ref={ref} position={initialPos}>
      {/* Chassis */}
      <mesh position={[0, isBus ? 0.58 : 0.4, 0]} castShadow>
        <boxGeometry args={[isBus ? 1.35 : 1.15, isBus ? 0.85 : 0.45, isBus ? 3.1 : 2.1]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      {/* Cabin / Roof */}
      {!isBus && (
        <mesh position={[0, 0.78, -0.1]} castShadow>
          <boxGeometry args={[0.98, 0.36, 1.15]} />
          <meshStandardMaterial color="#e0f2fe" roughness={0.3} />
        </mesh>
      )}
      {isBus && (
        <mesh position={[0, 0.82, 0.05]}>
          <boxGeometry args={[1.38, 0.36, 2.55]} />
          <meshStandardMaterial color="#bae6fd" roughness={0.25} />
        </mesh>
      )}
      {/* Headlights */}
      {[-0.36, 0.36].map((hx) => (
        <mesh key={hx} position={[hx, 0.42, isBus ? 1.56 : 1.06]}>
          <boxGeometry args={[0.2, 0.14, 0.04]} />
          <meshStandardMaterial color="#fef9c3" emissive="#fef9c3" emissiveIntensity={0.5} />
        </mesh>
      ))}
      {/* 4 Wheels */}
      {[
        [-0.58, 0.2, 0.68],
        [0.58, 0.2, 0.68],
        [-0.58, 0.2, -0.68],
        [0.58, 0.2, -0.68],
      ].map(([wx, wy, wz], i) => (
        <mesh key={i} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.2, 0.2, 0.16, 12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );

  return (
    <group>
      {/* White Vehicle Stop Lines before the zebra crossing */}
      <mesh position={[-2.9, 0.045, 1.35]}>
        <boxGeometry args={[0.26, 0.015, 2.3]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[2.9, 0.045, -1.35]}>
        <boxGeometry args={[0.26, 0.015, 2.3]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>

      {/* Safe Waiting Area (Supermarket side, north curb) */}
      <mesh position={[0, 0.075, -3.3]}>
        <boxGeometry args={[3.4, 0.03, 1.0]} />
        <meshStandardMaterial color="#0f766e" roughness={0.7} />
      </mesh>
      <Text
        position={[0, 0.1, -3.3]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.2}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        SAFE WAIT ZONE
      </Text>

      {/* Marked Destination (opposite footpath, south curb) */}
      <mesh position={[0, 0.075, 3.3]}>
        <boxGeometry args={[3.4, 0.03, 1.0]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.7} />
      </mesh>
      <Text
        position={[0, 0.1, 3.3]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.2}
        color="#fef08a"
        anchorX="center"
        anchorY="middle"
      >
        GOAL · BUS STOP SIDE
      </Text>

      {/* Vehicle Traffic Signal (south curb, faces approaching eastbound cars) */}
      <group
        position={[-3.6, 0, 2.95]}
        onClick={(e) => {
          e.stopPropagation();
          onSignalExplain?.(
            vehicleLightIsRed
              ? 'Vehicle Traffic Light is RED — cars must stop behind the white stop line! Always check they actually stopped.'
              : 'Vehicle Traffic Light is GREEN — cars are driving through. Wait on the footpath until the pedestrian light turns GREEN.'
          );
        }}
      >
        <mesh position={[0, 1.7, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.1, 3.4, 10]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0, 2.85, -0.12]} castShadow>
          <boxGeometry args={[0.52, 1.15, 0.36]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0, 3.12, -0.32]}>
          <sphereGeometry args={[0.15, 14, 14]} />
          <meshStandardMaterial
            color={vehicleLightIsRed ? '#ef4444' : '#450a0a'}
            emissive={vehicleLightIsRed ? '#ef4444' : '#000000'}
            emissiveIntensity={vehicleLightIsRed ? 1.2 : 0}
          />
        </mesh>
        <mesh position={[0, 2.58, -0.32]}>
          <sphereGeometry args={[0.15, 14, 14]} />
          <meshStandardMaterial
            color={vehicleLightIsRed ? '#052e16' : '#22c55e'}
            emissive={vehicleLightIsRed ? '#000000' : '#22c55e'}
            emissiveIntensity={vehicleLightIsRed ? 0 : 1.2}
          />
        </mesh>
        <Text
          position={[0, 3.72, -0.12]}
          rotation={[0, Math.PI, 0]}
          fontSize={0.2}
          color={vehicleLightIsRed ? '#fca5a5' : '#86efac'}
          outlineWidth={0.025}
          outlineColor="#0f172a"
          anchorX="center"
        >
          {vehicleLightIsRed ? 'CARS STOP' : 'CARS GO'}
        </Text>
      </group>

      {/* Zebra Crossing Road Sign (north curb, beside the safe wait zone) */}
      <group
        position={[-2.6, 0, -3.35]}
        onClick={(e) => {
          e.stopPropagation();
          onSignalExplain?.(
            'Zebra Crossing Sign: This blue sign shows the safe place to cross. Always walk on the white stripes!'
          );
        }}
      >
        <mesh position={[0, 1.1, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 2.2, 8]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        <mesh position={[0, 2.15, 0]}>
          <boxGeometry args={[0.95, 0.72, 0.08]} />
          <meshStandardMaterial color="#1d4ed8" />
        </mesh>
        <Text position={[0, 2.15, 0.06]} fontSize={0.17} color="#ffffff" anchorX="center" anchorY="middle">
          ZEBRA{'\n'}CROSSING
        </Text>
      </group>

      {/* Moving Low-Poly Vehicles */}
      {renderVehicle(car1Ref, '#0284c7', false, [-11, 0.06, 1.35])}
      {renderVehicle(busRef, '#f59e0b', true, [10.5, 0.06, -1.35])}
      {renderVehicle(car2Ref, '#e11d48', false, [-4.5, 0.06, 1.35])}
    </group>
  );
}
