import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { CameraMode } from '../types';

interface TownCameraProps {
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
  cameraMode: CameraMode;
  reducedMotion: boolean;
  sceneLocation: 'town' | 'supermarket';
}

export default function TownCamera({
  playerPosRef,
  cameraMode,
  reducedMotion,
  sceneLocation,
}: TownCameraProps) {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(0, 7.4, 15.6));
  const lookTarget = useRef(new THREE.Vector3(0, 0.9, 4.5));
  const smoothLook = useRef(new THREE.Vector3(0, 0.9, 4.5));

  useFrame((_, rawDelta) => {
    if (cameraMode === 'overview') return; // OrbitControls manages overview camera
    const dt = Math.min(rawDelta, 0.05);
    const p = playerPosRef.current;

    // Slightly higher, wider framing keeps whole buildings in view and avoids clipping into them.
    if (sceneLocation === 'town') {
      desiredPos.current.set(THREE.MathUtils.clamp(p.x, -7.5, 7.5), 7.6, p.z + 9.8);
      lookTarget.current.set(THREE.MathUtils.clamp(p.x, -9, 9), 0.9, p.z - 1.8);
    } else {
      desiredPos.current.set(THREE.MathUtils.clamp(p.x, -3.5, 3.5), 7.4, p.z + 8.2);
      lookTarget.current.set(THREE.MathUtils.clamp(p.x, -4.5, 4.5), 1.0, p.z - 2.4);
    }

    const k = 1 - Math.exp(-(reducedMotion ? 3.2 : 5.5) * dt);
    camera.position.lerp(desiredPos.current, k);
    smoothLook.current.lerp(lookTarget.current, k);
    camera.lookAt(smoothLook.current);
  });

  if (cameraMode === 'overview') {
    return (
      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={12}
        maxDistance={30}
        maxPolarAngle={Math.PI / 2.3}
        target={sceneLocation === 'town' ? [0, 0.5, -1.0] : [0, 0.5, 0]}
      />
    );
  }

  return null;
}
