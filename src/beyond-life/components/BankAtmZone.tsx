import { Text } from '@react-three/drei';

interface BankAtmZoneProps {
  highContrast: boolean;
  onOpenBankMission: () => void;
}

export default function BankAtmZone({
  highContrast,
  onOpenBankMission,
}: BankAtmZoneProps) {
  const wallColor = highContrast ? '#ffffff' : '#ede9fe';
  const roofColor = highContrast ? '#0f172a' : '#4c1d95';

  return (
    <group
      position={[8.6, 0, -8.2]}
      onClick={(e) => {
        e.stopPropagation();
        onOpenBankMission();
      }}
    >
      {/* Main Bank Building */}
      <mesh position={[0, 1.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.8, 3.8, 4.0]} />
        <meshStandardMaterial color={wallColor} roughness={0.7} />
      </mesh>

      {/* Bank Roof & Gold Trim */}
      <mesh position={[0, 3.98, 0.1]} castShadow>
        <boxGeometry args={[6.1, 0.42, 4.3]} />
        <meshStandardMaterial color={roofColor} roughness={0.4} />
      </mesh>
      <mesh position={[0, 3.74, 2.15]}>
        <boxGeometry args={[6.0, 0.12, 0.1]} />
        <meshStandardMaterial color="#fbbf24" />
      </mesh>

      {/* Classical Bank Pillars */}
      {[-2.35, -0.75, 0.75, 2.35].map((x) => (
        <mesh key={x} position={[x, 1.85, 2.08]} castShadow>
          <cylinderGeometry args={[0.14, 0.16, 3.6, 10]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
      ))}

      {/* Bank Signboard */}
      <mesh position={[0, 3.35, 2.12]} castShadow>
        <boxGeometry args={[4.8, 0.65, 0.16]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <Text
        position={[0, 3.35, 2.22]}
        fontSize={0.28}
        color="#fbbf24"
        anchorX="center"
        anchorY="middle"
      >
        BEYOND COMMUNITY BANK
      </Text>

      {/* Bank Entrance Glass Door & Info Desk Sign */}
      <mesh position={[0.9, 1.1, 2.02]}>
        <boxGeometry args={[1.65, 2.15, 0.08]} />
        <meshStandardMaterial color="#bae6fd" metalness={0.2} roughness={0.15} />
      </mesh>
      <Text
        position={[0.9, 2.42, 2.08]}
        fontSize={0.16}
        color="#1e1b4b"
        anchorX="center"
      >
        INFO DESK & ENTRANCE
      </Text>

      {/* Dedicated 24/7 ATM Machine Kiosk on Front-Left */}
      <group position={[-1.55, 0, 2.25]}>
        {/* ATM Body */}
        <mesh position={[0, 1.05, 0]} castShadow>
          <boxGeometry args={[1.05, 2.1, 0.65]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} />
        </mesh>
        {/* Glowing Interactive ATM Screen */}
        <mesh position={[0, 1.38, 0.34]}>
          <boxGeometry args={[0.72, 0.52, 0.04]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.65} />
        </mesh>
        <Text
          position={[0, 1.38, 0.37]}
          fontSize={0.13}
          color="#0f172a"
          anchorX="center"
          anchorY="middle"
        >
          ATM 24/7{'\n'}TAP TO USE
        </Text>
        {/* Keypad Hood */}
        <mesh position={[0, 0.94, 0.36]}>
          <boxGeometry args={[0.58, 0.22, 0.14]} />
          <meshStandardMaterial color="#64748b" />
        </mesh>
        {/* Cash Dispenser Slot */}
        <mesh position={[0, 0.66, 0.34]}>
          <boxGeometry args={[0.48, 0.1, 0.04]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>
      </group>

      {/* Queue Waiting Area & Stanchion Posts */}
      {[-2.2, -0.9].map((x) => (
        <mesh key={x} position={[x, 0.45, 3.45]}>
          <cylinderGeometry args={[0.04, 0.06, 0.9, 8]} />
          <meshStandardMaterial color="#7c3aed" />
        </mesh>
      ))}
      <mesh position={[-1.55, 0.72, 3.45]}>
        <boxGeometry args={[1.3, 0.05, 0.05]} />
        <meshStandardMaterial color="#fbbf24" />
      </mesh>

      {/* Interactive Glow Mat in front of ATM */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.55, 0.05, 3.05]}>
        <ringGeometry args={[0.62, 0.85, 24]} />
        <meshBasicMaterial color="#fbbf24" />
      </mesh>
      <Text
        position={[-1.55, 0.1, 3.85]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.18}
        color="#1e1b4b"
        anchorX="center"
      >
        ATM QUEUE · SAFE ZONE
      </Text>
    </group>
  );
}
