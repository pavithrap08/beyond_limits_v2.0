import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

interface BusStopZoneProps {
  vehicleSpeedScale: number;
  reducedMotion: boolean;
  highContrast: boolean;
  onOpenBusMission: () => void;
}

export default function BusStopZone({
  vehicleSpeedScale,
  reducedMotion,
  highContrast,
  onOpenBusMission,
}: BusStopZoneProps) {
  const arrivingBusRef = useRef<THREE.Group>(null);
  const busDoorRef = useRef<THREE.Mesh>(null);
  const phaseRef = useRef(0);

  // Smooth bus approach -> stop & open door -> gentle idle -> depart loop
  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const speed = (reducedMotion ? 0.45 : 1.0) * vehicleSpeedScale;
    phaseRef.current = (phaseRef.current + dt * speed * 0.14) % 1;
    const p = phaseRef.current;

    // 0.00 - 0.25: Approach bus bay from x=15 -> x=8.2
    // 0.25 - 0.78: Stopped cleanly at bus stop with door open
    // 0.78 - 1.00: Depart calmly to x=1.5 then loop
    let busX = 8.6;
    let doorOpen = 0;

    if (p < 0.25) {
      const t = p / 0.25;
      const eased = 1 - Math.pow(1 - t, 3);
      busX = THREE.MathUtils.lerp(16.0, 8.6, eased);
    } else if (p < 0.78) {
      busX = 8.6;
      doorOpen = 1;
    } else {
      const t = (p - 0.78) / 0.22;
      busX = THREE.MathUtils.lerp(8.6, 16.0, t * t);
    }

    if (arrivingBusRef.current) {
      arrivingBusRef.current.position.set(busX, 0.1, 3.45);
    }
    if (busDoorRef.current) {
      busDoorRef.current.position.x = THREE.MathUtils.lerp(
        busDoorRef.current.position.x,
        doorOpen ? -0.92 : -0.38,
        Math.min(1, dt * 8)
      );
    }
  });

  const roofColor = highContrast ? '#0f172a' : '#0369a1';
  const accentColor = '#fbbf24';

  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        onOpenBusMission();
      }}
    >
      {/* Bus Stop Shelter Structure at [8.2, 0.06, 4.7] */}
      <group position={[8.2, 0.06, 6.0]}>
        {/* Accessible Priority Waiting Pad */}
        <mesh position={[-1.9, 0.02, -0.3]} receiveShadow>
          <boxGeometry args={[1.6, 0.04, 1.8]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.7} />
        </mesh>
        <Text
          position={[-1.9, 0.08, -0.3]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.18}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
        >
          ♿ PRIORITY{'\n'}WAIT BAY
        </Text>

        {/* Shelter Canopy Roof */}
        <mesh position={[0.4, 2.45, 0]} castShadow>
          <boxGeometry args={[4.4, 0.16, 1.8]} />
          <meshStandardMaterial color={roofColor} roughness={0.45} />
        </mesh>
        {/* Amber Roof Trim */}
        <mesh position={[0.4, 2.38, -0.88]}>
          <boxGeometry args={[4.42, 0.12, 0.08]} />
          <meshStandardMaterial color={accentColor} />
        </mesh>
        {/* Support Posts */}
        {[-1.55, 2.35].map((x) => (
          <mesh key={x} position={[x, 1.22, 0.72]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 2.4, 10]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        ))}
        {/* Glass Back Panel */}
        <mesh position={[0.4, 1.25, 0.78]}>
          <boxGeometry args={[3.9, 2.1, 0.06]} />
          <meshStandardMaterial color="#bae6fd" transparent opacity={0.42} roughness={0.15} />
        </mesh>
        {/* Seating Bench */}
        <mesh position={[0.4, 0.48, 0.35]} castShadow>
          <boxGeometry args={[2.8, 0.12, 0.55]} />
          <meshStandardMaterial color="#b45309" roughness={0.7} />
        </mesh>
        <mesh position={[-0.7, 0.24, 0.35]}>
          <boxGeometry args={[0.12, 0.45, 0.45]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[1.5, 0.24, 0.35]}>
          <boxGeometry args={[0.12, 0.45, 0.45]} />
          <meshStandardMaterial color="#334155" />
        </mesh>

        {/* Bus Stop Name Sign */}
        <mesh position={[0.4, 2.86, -0.78]}>
          <boxGeometry args={[3.8, 0.52, 0.14]} />
          <meshStandardMaterial color="#1e1b4b" />
        </mesh>
        <Text
          position={[0.4, 2.86, -0.88]}
          rotation={[0, Math.PI, 0]}
          fontSize={0.22}
          color="#fbbf24"
          anchorX="center"
          anchorY="middle"
        >
          BEYOND TOWN BUS STOP
        </Text>
        <Text
          position={[0.4, 2.86, -0.7]}
          fontSize={0.22}
          color="#fbbf24"
          anchorX="center"
          anchorY="middle"
        >
          BEYOND TOWN BUS STOP
        </Text>

        {/* Large Readable Route Information Board */}
        <group position={[3.2, 1.35, 0.15]}>
          <mesh position={[0, -0.65, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 1.4, 8]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[2.1, 1.35, 0.12]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} />
          </mesh>
          <Text
            position={[0, 0.46, 0.08]}
            fontSize={0.14}
            color="#fbbf24"
            anchorX="center"
            anchorY="middle"
          >
            BUS ROUTES & FARES
          </Text>
          <Text
            position={[0, 0.14, 0.08]}
            fontSize={0.125}
            color="#e0f2fe"
            anchorX="center"
            anchorY="middle"
          >
            21G · Central Market · ₹10
          </Text>
          <Text
            position={[0, -0.14, 0.08]}
            fontSize={0.125}
            color="#86efac"
            anchorX="center"
            anchorY="middle"
          >
            47A · City Hospital · ₹15
          </Text>
          <Text
            position={[0, -0.42, 0.08]}
            fontSize={0.125}
            color="#e9d5ff"
            anchorX="center"
            anchorY="middle"
          >
            70C · Railway Station · ₹12
          </Text>
        </group>

        {/* Interactive Glow Mat */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.4, 0.03, -1.35]}>
          <ringGeometry args={[0.68, 0.92, 24]} />
          <meshBasicMaterial color="#fbbf24" />
        </mesh>
      </group>

      {/* Animated Arriving Town Bus (47A City Hospital) */}
      <group ref={arrivingBusRef} position={[8.6, 0.1, 3.45]}>
        {/* Bus Body */}
        <mesh position={[0, 0.85, 0]} castShadow>
          <boxGeometry args={[3.8, 1.4, 1.45]} />
          <meshStandardMaterial color="#059669" roughness={0.4} />
        </mesh>
        {/* Upper Window Band */}
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[3.5, 0.55, 1.48]} />
          <meshStandardMaterial color="#bae6fd" roughness={0.2} />
        </mesh>
        {/* Sliding Entrance Door (facing sidewalk +Z) */}
        <mesh ref={busDoorRef} position={[-0.38, 0.72, 0.74]}>
          <boxGeometry args={[0.68, 1.12, 0.06]} />
          <meshStandardMaterial color="#fbbf24" roughness={0.4} />
        </mesh>
        {/* Bus Number Destination Board on Side */}
        <mesh position={[0.55, 1.44, 0.74]}>
          <boxGeometry args={[2.1, 0.32, 0.05]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <Text
          position={[0.55, 1.44, 0.78]}
          fontSize={0.17}
          color="#fbbf24"
          anchorX="center"
          anchorY="middle"
        >
          47A · CITY HOSPITAL
        </Text>
        {/* 4 Wheels */}
        {[
          [-1.2, 0.25, 0.72],
          [1.2, 0.25, 0.72],
          [-1.2, 0.25, -0.72],
          [1.2, 0.25, -0.72],
        ].map(([wx, wy, wz], i) => (
          <mesh key={i} position={[wx, wy, wz]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.16, 12]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
        ))}
      </group>
    </group>
  );
}
