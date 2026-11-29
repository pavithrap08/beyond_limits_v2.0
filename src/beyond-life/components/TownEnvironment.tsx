import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import type { TrafficLightState } from '../types';
import RoadTrafficSystem from './RoadTrafficSystem';
import BusStopZone from './BusStopZone';
import BankAtmZone from './BankAtmZone';
import HealthcareZone from './HealthcareZone';

interface TownEnvironmentProps {
  trafficLight: TrafficLightState;
  showMilo: boolean;
  highContrast: boolean;
  isDarkTheme: boolean;
  reducedMotion: boolean;
  onToggleTrafficLight: () => void;
  vehicleSpeedScale: number;
  unexpectedCarActive: boolean;
  onTrafficStoppedChange: (allStopped: boolean) => void;
  onSignalExplain: (msg: string) => void;
  onOpenBusMission: () => void;
  onOpenBankMission: () => void;
  onOpenHealthcareMission: () => void;
}

function LowPolyTree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.65, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.22, 1.3, 8]} />
        <meshStandardMaterial color="#78350f" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.75, 0]} castShadow>
        <coneGeometry args={[0.95, 1.65, 8]} />
        <meshStandardMaterial color="#15803d" roughness={0.7} />
      </mesh>
      <mesh position={[0, 2.55, 0]} castShadow>
        <coneGeometry args={[0.68, 1.25, 8]} />
        <meshStandardMaterial color="#22c55e" roughness={0.65} />
      </mesh>
    </group>
  );
}

function MiloGuideBear({
  position,
  reducedMotion,
}: {
  position: [number, number, number];
  reducedMotion: boolean;
}) {
  const rightPawRef = useRef<THREE.Mesh>(null);
  const bearRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (rightPawRef.current) {
      rightPawRef.current.rotation.z = -0.7 + Math.sin(t * 3.2) * 0.25;
    }
    if (bearRef.current) {
      bearRef.current.position.y = Math.sin(t * 1.8) * 0.03;
    }
  });

  return (
    <group position={position}>
      <group ref={bearRef}>
        {/* Cozy Bear Body */}
        <mesh position={[0, 0.58, 0]} castShadow>
          <capsuleGeometry args={[0.3, 0.32, 8, 16]} />
          <meshStandardMaterial color="#92400e" roughness={0.75} />
        </mesh>
        {/* Soft Tummy Patch */}
        <mesh position={[0, 0.56, 0.23]}>
          <sphereGeometry args={[0.2, 14, 14]} />
          <meshStandardMaterial color="#fde68a" roughness={0.8} />
        </mesh>
        {/* Warm Scarf */}
        <mesh position={[0, 0.94, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.22, 0.06, 8, 18]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.5} />
        </mesh>
        {/* Head */}
        <mesh position={[0, 1.24, 0]} castShadow>
          <sphereGeometry args={[0.3, 18, 18]} />
          <meshStandardMaterial color="#92400e" roughness={0.75} />
        </mesh>
        {/* Snout */}
        <mesh position={[0, 1.18, 0.25]}>
          <sphereGeometry args={[0.11, 14, 14]} />
          <meshStandardMaterial color="#fde68a" roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.21, 0.34]}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshStandardMaterial color="#1e1b4b" />
        </mesh>
        {/* Round Bear Ears */}
        <mesh position={[-0.22, 1.48, 0]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color="#92400e" roughness={0.75} />
        </mesh>
        <mesh position={[0.22, 1.48, 0]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color="#92400e" roughness={0.75} />
        </mesh>
        {/* Eyes */}
        <mesh position={[-0.1, 1.29, 0.25]}>
          <sphereGeometry args={[0.036, 10, 10]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0.1, 1.29, 0.25]}>
          <sphereGeometry args={[0.036, 10, 10]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        {/* Waving Right Paw */}
        <mesh ref={rightPawRef} position={[0.36, 0.85, 0.08]} rotation={[0, 0, -0.7]}>
          <capsuleGeometry args={[0.085, 0.22, 6, 10]} />
          <meshStandardMaterial color="#92400e" roughness={0.75} />
        </mesh>
        <mesh position={[-0.35, 0.65, 0]}>
          <capsuleGeometry args={[0.085, 0.22, 6, 10]} />
          <meshStandardMaterial color="#92400e" roughness={0.75} />
        </mesh>
      </group>

      {/* Friendly Floating Nameplate */}
      <Text
        position={[0, 1.82, 0]}
        fontSize={0.22}
        color="#fef08a"
        outlineWidth={0.025}
        outlineColor="#1e1b4b"
        anchorX="center"
        anchorY="middle"
      >
        Milo (Guide)
      </Text>
    </group>
  );
}

function StreetLamp({
  position,
  isDarkTheme,
}: {
  position: [number, number, number];
  isDarkTheme: boolean;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.07, 3, 8]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[0, 3.05, 0]}>
        <sphereGeometry args={[0.2, 12, 12]} />
        <meshStandardMaterial
          color="#fef9c3"
          emissive="#fde68a"
          emissiveIntensity={isDarkTheme ? 1.4 : 0.3}
        />
      </mesh>
    </group>
  );
}

export default function TownEnvironment({
  trafficLight,
  showMilo,
  highContrast,
  isDarkTheme,
  reducedMotion,
  onToggleTrafficLight,
  vehicleSpeedScale,
  unexpectedCarActive,
  onTrafficStoppedChange,
  onSignalExplain,
  onOpenBusMission,
  onOpenBankMission,
  onOpenHealthcareMission,
}: TownEnvironmentProps) {
  const grassColor = highContrast ? '#14532d' : isDarkTheme ? '#1e3a2f' : '#9bd3a0';
  const roadColor = highContrast ? '#020617' : '#3b4657';
  const sidewalkColor = highContrast ? '#f8fafc' : '#e5e7eb';

  const isGreen = trafficLight === 'green';

  return (
    <group>
      {/* Town Ground Meadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[40, 34]} />
        <meshStandardMaterial color={grassColor} roughness={0.9} />
      </mesh>

      {/* South Sidewalk & Town Plaza */}
      <mesh position={[0, 0.02, 5.8]} receiveShadow>
        <boxGeometry args={[28, 0.08, 6.2]} />
        <meshStandardMaterial color={sidewalkColor} roughness={0.85} />
      </mesh>

      {/* North Sidewalk (Supermarket Side) */}
      <mesh position={[0, 0.02, -4.5]} receiveShadow>
        <boxGeometry args={[28, 0.08, 3.4]} />
        <meshStandardMaterial color={sidewalkColor} roughness={0.85} />
      </mesh>

      {/* ============================================================ */}
      {/* MAIN ROAD & ZEBRA PEDESTRIAN CROSSING                        */}
      {/* ============================================================ */}
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <boxGeometry args={[32, 0.04, 5.4]} />
        <meshStandardMaterial color={roadColor} roughness={0.85} />
      </mesh>

      {/* Dashed Center Road Divider */}
      {[-11, -7.5, -4, 4, 7.5, 11].map((x) => (
        <mesh key={x} position={[x, 0.04, 0]}>
          <boxGeometry args={[1.8, 0.015, 0.18]} />
          <meshStandardMaterial color="#facc15" />
        </mesh>
      ))}

      {/* Zebra Pedestrian Crossing Stripes */}
      {[-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map((x) => (
        <mesh key={x} position={[x, 0.045, 0]}>
          <boxGeometry args={[0.38, 0.015, 4.7]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      ))}

      {/* Interactive Pedestrian Traffic Signal Pole (click to toggle!) */}
      <group
        position={[2.55, 0, -2.95]}
        onClick={(e) => {
          e.stopPropagation();
          onToggleTrafficLight();
        }}
      >
        <mesh position={[0, 1.7, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.1, 3.4, 10]} />
          <meshStandardMaterial color="#1e293b" metalness={0.3} roughness={0.5} />
        </mesh>
        {/* Signal Housing */}
        <mesh position={[0, 2.85, 0.12]} castShadow>
          <boxGeometry args={[0.52, 1.15, 0.36]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>
        {/* Red Stop Light */}
        <mesh position={[0, 3.12, 0.32]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial
            color={isGreen ? '#450a0a' : '#ef4444'}
            emissive={isGreen ? '#000000' : '#ef4444'}
            emissiveIntensity={isGreen ? 0 : 1.5}
          />
        </mesh>
        {/* Green Walk Light */}
        <mesh position={[0, 2.58, 0.32]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial
            color={isGreen ? '#22c55e' : '#052e16'}
            emissive={isGreen ? '#22c55e' : '#000000'}
            emissiveIntensity={isGreen ? 1.5 : 0}
          />
        </mesh>
        <Text
          position={[0, 3.72, 0.12]}
          fontSize={0.22}
          color={isGreen ? '#4ade80' : '#f87171'}
          outlineWidth={0.025}
          outlineColor="#0f172a"
          anchorX="center"
        >
          {isGreen ? 'WALK' : 'WAIT'}
        </Text>
      </group>

      {/* ============================================================ */}
      {/* SUPERMARKET EXTERIOR ("BEYOND FRESH MART")                   */}
      {/* ============================================================ */}
      <group position={[0, 0, -8.5]}>
        {/* Main Building */}
        <mesh position={[0, 2.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[9.2, 4.2, 4.6]} />
          <meshStandardMaterial color={highContrast ? '#ffffff' : '#fefce8'} roughness={0.7} />
        </mesh>

        {/* Roof Trim Band */}
        <mesh position={[0, 4.35, 0.1]} castShadow>
          <boxGeometry args={[9.5, 0.55, 4.9]} />
          <meshStandardMaterial color="#0f766e" roughness={0.45} />
        </mesh>

        {/* Signboard */}
        <mesh position={[0, 3.65, 2.38]} castShadow>
          <boxGeometry args={[6.4, 0.88, 0.18]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} />
        </mesh>
        <Text
          position={[0, 3.65, 2.5]}
          fontSize={0.42}
          color="#fbbf24"
          anchorX="center"
          anchorY="middle"
        >
          BEYOND FRESH MART
        </Text>

        {/* Striped Awning */}
        {[-3.4, -2.04, -0.68, 0.68, 2.04, 3.4].map((x, idx) => (
          <mesh key={x} position={[x, 2.75, 2.75]} rotation={[0.25, 0, 0]} castShadow>
            <boxGeometry args={[1.36, 0.14, 1.1]} />
            <meshStandardMaterial color={idx % 2 === 0 ? '#0d9488' : '#fbbf24'} roughness={0.5} />
          </mesh>
        ))}

        {/* Glass Entrance Doors */}
        <mesh position={[0, 1.2, 2.32]}>
          <boxGeometry args={[2.3, 2.35, 0.08]} />
          <meshStandardMaterial color="#bae6fd" metalness={0.25} roughness={0.15} />
        </mesh>
        {/* Door Frame */}
        <mesh position={[0, 1.2, 2.37]}>
          <boxGeometry args={[0.08, 2.35, 0.06]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>

        {/* Storefront Display Windows */}
        <mesh position={[-3.0, 1.45, 2.32]}>
          <boxGeometry args={[2.2, 1.5, 0.08]} />
          <meshStandardMaterial color="#e0f2fe" metalness={0.2} roughness={0.15} />
        </mesh>
        <mesh position={[3.0, 1.45, 2.32]}>
          <boxGeometry args={[2.2, 1.5, 0.08]} />
          <meshStandardMaterial color="#e0f2fe" metalness={0.2} roughness={0.15} />
        </mesh>

        {/* Entrance Welcome Mat & Discovery Glow Ring */}
        <mesh position={[0, 0.06, 2.95]}>
          <boxGeometry args={[2.5, 0.04, 1.0]} />
          <meshStandardMaterial color="#0f766e" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.07, 3.6]}>
          <ringGeometry args={[0.7, 0.95, 28]} />
          <meshBasicMaterial color="#fbbf24" transparent opacity={0.85} />
        </mesh>
      </group>

      {/* ============================================================ */}
      {/* MILO THE 3D GUIDE BEAR & TOWN PROPS                          */}
      {/* ============================================================ */}
      {showMilo && <MiloGuideBear position={[-2.4, 0.06, 5.2]} reducedMotion={reducedMotion} />}

      {/* Cozy Park Bench */}
      <group position={[3.6, 0.06, 5.6]}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[1.9, 0.12, 0.55]} />
          <meshStandardMaterial color="#b45309" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.72, -0.22]} castShadow>
          <boxGeometry args={[1.9, 0.45, 0.1]} />
          <meshStandardMaterial color="#b45309" roughness={0.7} />
        </mesh>
        <mesh position={[-0.75, 0.2, 0]}>
          <boxGeometry args={[0.12, 0.4, 0.45]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[0.75, 0.2, 0]}>
          <boxGeometry args={[0.12, 0.4, 0.45]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
      </group>

      {/* Decorative Low-Poly Trees */}
      <LowPolyTree position={[-9.5, 0, 6.4]} />
      <LowPolyTree position={[-6.8, 0, 7.6]} />
      <LowPolyTree position={[12.6, 0, 7.4]} />
      <LowPolyTree position={[-13.0, 0, -4.2]} />
      <LowPolyTree position={[13.0, 0, -4.2]} />

      {/* Road edge lines (broken at the zebra crossing) */}
      {[-1, 1].map((side) =>
        [-8.95, 8.95].map((cx) => (
          <mesh key={`edge-${side}-${cx}`} position={[cx, 0.04, side * 2.5]}>
            <boxGeometry args={[14.2, 0.015, 0.1]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
        ))
      )}

      {/* Dedicated bus lane along the south curb (keeps the bus out of the car lanes) */}
      <mesh position={[10.6, 0.075, 3.45]} receiveShadow>
        <boxGeometry args={[10.8, 0.03, 1.4]} />
        <meshStandardMaterial color="#64748b" roughness={0.85} />
      </mesh>
      <Text
        position={[13.6, 0.1, 3.45]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.24}
        color="#f8fafc"
        anchorX="center"
        anchorY="middle"
      >
        BUS ONLY
      </Text>

      {/* Street lamps — calm, evenly spaced */}
      {[-12.4, -7.4, 7.4, 12.4].map((x) => (
        <StreetLamp key={`n-${x}`} position={[x, 0.06, -3.1]} isDarkTheme={isDarkTheme} />
      ))}
      {[-12.2, -7.4].map((x) => (
        <StreetLamp key={`s-${x}`} position={[x, 0.06, 3.2]} isDarkTheme={isDarkTheme} />
      ))}

      {/* Milestone 4: Interactive Beyond Town Bus Stop & Arriving Bus */}
      <BusStopZone
        vehicleSpeedScale={vehicleSpeedScale}
        reducedMotion={reducedMotion}
        highContrast={highContrast}
        onOpenBusMission={onOpenBusMission}
      />

      {/* Milestone 5: Interactive Beyond Community Bank & 24/7 ATM */}
      <BankAtmZone
        highContrast={highContrast}
        onOpenBankMission={onOpenBankMission}
      />

      {/* Milestone 6: Interactive Pharmacy & Healthcare Centre */}
      <HealthcareZone
        highContrast={highContrast}
        onOpenHealthcareMission={onOpenHealthcareMission}
      />

      {/* Milestone 3: Two-Way Moving Traffic, Stop Lines, Vehicle Signals & Crossing Signs */}
      <RoadTrafficSystem
        pedestrianLight={trafficLight}
        vehicleSpeedScale={vehicleSpeedScale}
        reducedMotion={reducedMotion}
        unexpectedCarActive={unexpectedCarActive}
        onTrafficStoppedChange={onTrafficStoppedChange}
        onSignalExplain={onSignalExplain}
      />
    </group>
  );
}
