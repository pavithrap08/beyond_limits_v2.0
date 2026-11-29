import { Text } from '@react-three/drei';

interface HealthcareZoneProps {
  highContrast: boolean;
  onOpenHealthcareMission: () => void;
}

export default function HealthcareZone({
  highContrast,
  onOpenHealthcareMission,
}: HealthcareZoneProps) {
  const wallColor = highContrast ? '#ffffff' : '#ecfdf5';
  const roofColor = highContrast ? '#064e3b' : '#059669';

  return (
    <group
      position={[-8.6, 0, -8.2]}
      onClick={(e) => {
        e.stopPropagation();
        onOpenHealthcareMission();
      }}
    >
      {/* Main Friendly Clinic & Pharmacy Building */}
      <mesh position={[0, 1.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.9, 3.7, 4.0]} />
        <meshStandardMaterial color={wallColor} roughness={0.7} />
      </mesh>

      {/* Calm Mint/Emerald Roof */}
      <mesh position={[0, 3.9, 0.1]} castShadow>
        <boxGeometry args={[6.2, 0.42, 4.3]} />
        <meshStandardMaterial color={roofColor} roughness={0.45} />
      </mesh>

      {/* Friendly Plus (+) Emblem on Roof */}
      <mesh position={[0, 4.42, 2.0]}>
        <boxGeometry args={[0.24, 0.72, 0.14]} />
        <meshStandardMaterial color="#10b981" />
      </mesh>
      <mesh position={[0, 4.42, 2.0]}>
        <boxGeometry args={[0.72, 0.24, 0.14]} />
        <meshStandardMaterial color="#10b981" />
      </mesh>

      {/* Main Signboard */}
      <mesh position={[0, 3.3, 2.1]} castShadow>
        <boxGeometry args={[5.2, 0.62, 0.16]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <Text
        position={[0, 3.3, 2.2]}
        fontSize={0.25}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        PHARMACY &amp; CARE CENTRE
      </Text>

      {/* Left Side: Pharmacy Window with Colorful Everyday Care Items */}
      <mesh position={[-1.65, 1.5, 2.02]}>
        <boxGeometry args={[1.85, 1.35, 0.08]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.2} />
      </mesh>
      {/* Visible Shelf Products (Soap, Bandages, Tissues) */}
      <mesh position={[-2.1, 1.25, 2.12]}>
        <boxGeometry args={[0.28, 0.22, 0.16]} />
        <meshStandardMaterial color="#38bdf8" />
      </mesh>
      <mesh position={[-1.65, 1.25, 2.12]}>
        <boxGeometry args={[0.3, 0.26, 0.16]} />
        <meshStandardMaterial color="#fbbf24" />
      </mesh>
      <mesh position={[-1.2, 1.25, 2.12]}>
        <boxGeometry args={[0.28, 0.24, 0.16]} />
        <meshStandardMaterial color="#f472b6" />
      </mesh>
      <Text position={[-1.65, 2.38, 2.08]} fontSize={0.16} color="#065f46" anchorX="center">
        PHARMACY
      </Text>

      {/* Center Entrance Glass Door -> Reception & Consultation */}
      <mesh position={[0.2, 1.1, 2.02]}>
        <boxGeometry args={[1.45, 2.15, 0.08]} />
        <meshStandardMaterial color="#bae6fd" metalness={0.15} roughness={0.15} />
      </mesh>
      <Text position={[0.2, 2.38, 2.08]} fontSize={0.15} color="#065f46" anchorX="center">
        RECEPTION
      </Text>

      {/* Right Side: Emergency Assistance Sign */}
      <mesh position={[1.95, 2.0, 2.08]}>
        <boxGeometry args={[1.5, 0.56, 0.1]} />
        <meshStandardMaterial color="#dc2626" />
      </mesh>
      <Text position={[1.95, 2.0, 2.15]} fontSize={0.14} color="#ffffff" anchorX="center" anchorY="middle">
        EMERGENCY{'\n'}HELP · 108
      </Text>

      {/* Friendly Low-Poly Healthcare Professional Greeting Outside */}
      <group position={[1.55, 0.04, 2.75]}>
        <mesh position={[0, 0.68, 0]} castShadow>
          <capsuleGeometry args={[0.24, 0.34, 8, 12]} />
          <meshStandardMaterial color="#ffffff" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.22, 0]} castShadow>
          <sphereGeometry args={[0.23, 14, 14]} />
          <meshStandardMaterial color="#f6c5a3" roughness={0.55} />
        </mesh>
        <Text
          position={[0, 1.62, 0]}
          fontSize={0.17}
          color="#a7f3d0"
          outlineWidth={0.02}
          outlineColor="#064e3b"
          anchorX="center"
        >
          Care Nurse
        </Text>
      </group>

      {/* Waiting Area Bench */}
      <group position={[-1.65, 0.04, 2.95]}>
        <mesh position={[0, 0.38, 0]} castShadow>
          <boxGeometry args={[1.6, 0.12, 0.5]} />
          <meshStandardMaterial color="#0d9488" />
        </mesh>
        <mesh position={[-0.6, 0.18, 0]}>
          <boxGeometry args={[0.1, 0.36, 0.4]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[0.6, 0.18, 0]}>
          <boxGeometry args={[0.1, 0.36, 0.4]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
      </group>

      {/* Interactive Glow Mat */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.2, 0.05, 3.05]}>
        <ringGeometry args={[0.64, 0.88, 24]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>
    </group>
  );
}
