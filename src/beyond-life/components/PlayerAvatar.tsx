import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MoveInputState, Vec3Tuple } from '../types';

interface PlayerAvatarProps {
  moveInputRef: React.MutableRefObject<MoveInputState>;
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
  teleportTarget: Vec3Tuple | null;
  onTeleportHandled: () => void;
  reducedMotion: boolean;
  highContrast: boolean;
  sceneLocation: 'town' | 'supermarket';
  onPositionSample?: (pos: Vec3Tuple) => void;
}

// Compact town bounds + building frontage (buildings sit behind z = -6.2)
function clampWithCollisions(
  nextX: number,
  nextZ: number,
  scene: 'town' | 'supermarket'
): [number, number] {
  if (scene === 'supermarket') {
    // Inside the store: stay on the aisles in front of the shelves
    return [
      THREE.MathUtils.clamp(nextX, -7.2, 7.2),
      THREE.MathUtils.clamp(nextZ, -3.4, 6.4),
    ];
  }
  return [
    THREE.MathUtils.clamp(nextX, -12.5, 12.5),
    THREE.MathUtils.clamp(nextZ, -5.6, 8.4),
  ];
}

export default function PlayerAvatar({
  moveInputRef,
  playerPosRef,
  teleportTarget,
  onTeleportHandled,
  reducedMotion,
  highContrast,
  sceneLocation,
  onPositionSample,
}: PlayerAvatarProps) {
  const groupRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const walkPhaseRef = useRef(0);
  const sampleTimerRef = useRef(0);

  // Apply accessible Quick-Travel teleport cleanly
  useEffect(() => {
    if (!teleportTarget || !groupRef.current) return;
    playerPosRef.current.set(teleportTarget.x, 0, teleportTarget.z);
    groupRef.current.position.set(teleportTarget.x, 0, teleportTarget.z);
    onPositionSample?.({ x: teleportTarget.x, y: 0, z: teleportTarget.z });
    onTeleportHandled();
  }, [teleportTarget, playerPosRef, onTeleportHandled, onPositionSample]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const group = groupRef.current;
    if (!group) return;

    const input = moveInputRef.current;
    let dx = 0;
    let dz = 0;
    if (input.forward) dz -= 1;
    if (input.backward) dz += 1;
    if (input.left) dx -= 1;
    if (input.right) dx += 1;

    const isMoving = dx !== 0 || dz !== 0;
    const speed = reducedMotion ? 3.4 : 4.6;

    if (isMoving) {
      const len = Math.hypot(dx, dz);
      dx /= len;
      dz /= len;

      const [clampedX, clampedZ] = clampWithCollisions(
        playerPosRef.current.x + dx * speed * dt,
        playerPosRef.current.z + dz * speed * dt,
        sceneLocation
      );
      playerPosRef.current.set(clampedX, 0, clampedZ);
      group.position.set(clampedX, 0, clampedZ);

      // Smoothly face movement direction
      const targetAngle = Math.atan2(dx, dz);
      const currentY = group.rotation.y;
      let diff = targetAngle - currentY;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      group.rotation.y = currentY + diff * Math.min(1, dt * (reducedMotion ? 8 : 12));

      walkPhaseRef.current += dt * (reducedMotion ? 5 : 9);
    } else {
      walkPhaseRef.current = THREE.MathUtils.lerp(walkPhaseRef.current, 0, dt * 6);
    }

    // Gentle limb walk swing
    const swing = isMoving ? Math.sin(walkPhaseRef.current) * (reducedMotion ? 0.2 : 0.45) : 0;
    if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
    if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.7;
    if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.7;

    // Sample position periodically for HUD zone detection (~5 times/sec)
    sampleTimerRef.current += dt;
    if (sampleTimerRef.current >= 0.2) {
      sampleTimerRef.current = 0;
      onPositionSample?.({
        x: playerPosRef.current.x,
        y: 0,
        z: playerPosRef.current.z,
      });
    }
  });

  const hoodieColor = highContrast ? '#facc15' : '#6366f1';
  const pantsColor = highContrast ? '#0f172a' : '#1e293b';

  return (
    <group ref={groupRef} position={[0, 0, 6.2]}>
      {/* Soft ground shadow disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.42, 20]} />
        <meshBasicMaterial color="#0f172a" transparent opacity={0.28} />
      </mesh>

      {/* Legs */}
      <mesh ref={leftLegRef} position={[-0.14, 0.32, 0]} castShadow>
        <capsuleGeometry args={[0.1, 0.32, 6, 12]} />
        <meshStandardMaterial color={pantsColor} roughness={0.6} />
      </mesh>
      <mesh ref={rightLegRef} position={[0.14, 0.32, 0]} castShadow>
        <capsuleGeometry args={[0.1, 0.32, 6, 12]} />
        <meshStandardMaterial color={pantsColor} roughness={0.6} />
      </mesh>

      {/* Cozy Hoodie Torso */}
      <mesh position={[0, 0.88, 0]} castShadow>
        <capsuleGeometry args={[0.28, 0.34, 8, 16]} />
        <meshStandardMaterial color={hoodieColor} roughness={0.5} />
      </mesh>

      {/* Backpack */}
      <mesh position={[0, 0.88, -0.26]} castShadow>
        <boxGeometry args={[0.34, 0.4, 0.16]} />
        <meshStandardMaterial color={highContrast ? '#ffffff' : '#f59e0b'} roughness={0.5} />
      </mesh>

      {/* Arms */}
      <mesh ref={leftArmRef} position={[-0.36, 0.86, 0]} castShadow>
        <capsuleGeometry args={[0.08, 0.28, 6, 10]} />
        <meshStandardMaterial color={hoodieColor} roughness={0.5} />
      </mesh>
      <mesh ref={rightArmRef} position={[0.36, 0.86, 0]} castShadow>
        <capsuleGeometry args={[0.08, 0.28, 6, 10]} />
        <meshStandardMaterial color={hoodieColor} roughness={0.5} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.44, 0]} castShadow>
        <sphereGeometry args={[0.27, 20, 20]} />
        <meshStandardMaterial color="#f6c5a3" roughness={0.55} />
      </mesh>

      {/* Stylized Hair Cap */}
      <mesh position={[0, 1.49, -0.02]}>
        <sphereGeometry args={[0.28, 18, 18, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
        <meshStandardMaterial color="#1e1b4b" roughness={0.5} />
      </mesh>

      {/* Eyes */}
      <mesh position={[-0.09, 1.45, 0.23]}>
        <sphereGeometry args={[0.036, 10, 10]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} />
      </mesh>
      <mesh position={[0.09, 1.45, 0.23]}>
        <sphereGeometry args={[0.036, 10, 10]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} />
      </mesh>
    </group>
  );
}
