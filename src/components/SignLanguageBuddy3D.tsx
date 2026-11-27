import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as THREE from 'three';
import { X, RotateCcw, Gauge, Sparkles, MoveHorizontal } from 'lucide-react';

export interface IslSignItem {
  id: string;
  word: string;
  emoji: string;
  gesture: string;
}

interface SignLanguageBuddy3DProps {
  isOpen: boolean;
  onClose: () => void;
  signs: IslSignItem[];
  activeSignId: string;
  onSelectSign: (id: string) => void;
}

interface ArmRig {
  shoulder: THREE.Group;
  elbow: THREE.Group;
  wrist: THREE.Group;
  thumb: THREE.Group;
  fingers: THREE.Group[]; // [index, middle, ring, pinky]
}

interface PoseTarget {
  torsoY: number;
  torsoRotX: number;
  torsoRotZ: number;
  headRotX: number;
  headRotY: number;
  headRotZ: number;
  lShoulder: [number, number, number];
  lElbow: [number, number, number];
  lWrist: [number, number, number];
  lFingers: [number, number, number, number];
  lThumb: [number, number, number];
  rShoulder: [number, number, number];
  rElbow: [number, number, number];
  rWrist: [number, number, number];
  rFingers: [number, number, number, number];
  rThumb: [number, number, number];
}

function createArmRig(
  side: 'left' | 'right',
  sleeveMat: THREE.Material,
  cuffMat: THREE.Material,
  skinMat: THREE.Material
): ArmRig {
  const s = side === 'left' ? -1 : 1;

  const shoulder = new THREE.Group();
  shoulder.position.set(s * 0.43, 1.37, 0.02);

  // Rounded shoulder cap
  const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 16), sleeveMat);
  shoulder.add(shoulderCap);

  // Upper arm (hoodie sleeve)
  const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.24, 10, 18), sleeveMat);
  upperArm.position.set(0, -0.17, 0);
  shoulder.add(upperArm);

  // Elbow pivot
  const elbow = new THREE.Group();
  elbow.position.set(0, -0.34, 0);
  shoulder.add(elbow);

  // Forearm
  const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.22, 10, 18), skinMat);
  forearm.position.set(0, -0.15, 0);
  elbow.add(forearm);

  // Sleeve cuff at upper forearm
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.084, 0.06, 18), cuffMat);
  cuff.position.set(0, -0.02, 0);
  elbow.add(cuff);

  // Wrist pivot
  const wrist = new THREE.Group();
  wrist.position.set(0, -0.31, 0);
  elbow.add(wrist);

  // Palm (rounded hand pad)
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), skinMat);
  palm.scale.set(0.95, 1.05, 0.45);
  palm.position.set(0, -0.075, 0);
  wrist.add(palm);

  // Thumb pivot (inner side of palm)
  const thumb = new THREE.Group();
  thumb.position.set(-s * 0.072, -0.055, 0.02);
  const thumbMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.065, 8, 12), skinMat);
  thumbMesh.position.set(-s * 0.025, -0.03, 0.01);
  thumbMesh.rotation.z = s * 0.55;
  thumb.add(thumbMesh);
  wrist.add(thumb);

  // 4 articulated fingers [index, middle, ring, pinky]
  const fingerXOffsets = [-s * 0.048, -s * 0.016, s * 0.016, s * 0.048];
  const fingerLengths = [0.072, 0.082, 0.074, 0.058];
  const fingers: THREE.Group[] = [];

  for (let i = 0; i < 4; i++) {
    const fPivot = new THREE.Group();
    fPivot.position.set(fingerXOffsets[i], -0.145, 0);
    const fMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.0165, fingerLengths[i], 6, 10),
      skinMat
    );
    fMesh.position.set(0, -fingerLengths[i] * 0.55, 0);
    fPivot.add(fMesh);
    wrist.add(fPivot);
    fingers.push(fPivot);
  }

  return { shoulder, elbow, wrist, thumb, fingers };
}

function getPoseForSign(signId: string, t: number): PoseTarget {
  const breathe = Math.sin(t * 2.2) * 0.018;
  const cycle = (t % 2.4) / 2.4; // 0..1 smooth loop
  const wave = Math.sin(cycle * Math.PI * 2);
  const pulse = 0.5 - 0.5 * Math.cos(cycle * Math.PI * 2); // 0 -> 1 -> 0

  // Neutral relaxed base
  const pose: PoseTarget = {
    torsoY: breathe,
    torsoRotX: 0,
    torsoRotZ: 0,
    headRotX: 0,
    headRotY: 0,
    headRotZ: Math.sin(t * 1.4) * 0.04,
    lShoulder: [-0.12, 0, -0.14],
    lElbow: [-0.25, 0, 0],
    lWrist: [0, 0, 0],
    lFingers: [0.15, 0.15, 0.15, 0.15],
    lThumb: [0, 0, 0],
    rShoulder: [-0.12, 0, 0.14],
    rElbow: [-0.25, 0, 0],
    rWrist: [0, 0, 0],
    rFingers: [0.15, 0.15, 0.15, 0.15],
    rThumb: [0, 0, 0],
  };

  if (signId === 'hello') {
    // Namaste / Hello: Both flat palms come together smoothly at chest center with a warm gentle bow
    const bow = pulse;
    pose.torsoRotX = bow * 0.14;
    pose.headRotX = bow * 0.16;
    pose.headRotZ = 0;

    pose.lShoulder = [-0.95, 0.58, -0.1];
    pose.lElbow = [-1.45, 0, 0.42];
    pose.lWrist = [0.2, 0.95, 0.15];
    pose.lFingers = [0.02, 0.02, 0.02, 0.02];
    pose.lThumb = [0.1, 0, 0.1];

    pose.rShoulder = [-0.95, -0.58, 0.1];
    pose.rElbow = [-1.45, 0, -0.42];
    pose.rWrist = [0.2, -0.95, -0.15];
    pose.rFingers = [0.02, 0.02, 0.02, 0.02];
    pose.rThumb = [0.1, 0, -0.1];
  } else if (signId === 'learn') {
    // Left palm flat & open in front of chest; right hand scoops from left palm up toward forehead
    const lift = Math.pow(pulse, 0.9);
    pose.headRotX = -0.06 + lift * 0.08;
    pose.headRotY = -0.06;
    pose.lShoulder = [-0.85, 0.35, -0.18];
    pose.lElbow = [-1.1, 0, 0.25];
    pose.lWrist = [-0.25, 0.65, 0.35];
    pose.lFingers = [0.02, 0.02, 0.02, 0.02];

    // Right arm lifts smoothly from chest-center up to right forehead
    pose.rShoulder = [-0.95 - lift * 0.95, -0.35 + lift * 0.22, 0.15 + lift * 0.15];
    pose.rElbow = [-1.25 - lift * 0.35, 0, -0.18];
    pose.rWrist = [0.25 - lift * 0.45, -0.45, -0.2];
    const pinch = 0.1 + lift * 0.65;
    pose.rFingers = [pinch, pinch, pinch, pinch];
    pose.rThumb = [0.35 * lift, 0, 0.35 * lift];
  } else if (signId === 'help') {
    // Left open palm facing up; right closed fist with thumb up resting on palm, both lifting up together
    const lift = pulse * 0.42;
    pose.torsoY = breathe + lift * 0.05;
    pose.headRotX = -0.08 * pulse;
    pose.lShoulder = [-0.75 - lift, 0.42, -0.15];
    pose.lElbow = [-1.05 - lift * 0.25, 0, 0.32];
    pose.lWrist = [-0.25, 0.85, 0.2];
    pose.lFingers = [0.04, 0.04, 0.04, 0.04];

    pose.rShoulder = [-0.88 - lift, -0.48, 0.12];
    pose.rElbow = [-1.18 - lift * 0.25, 0, -0.32];
    pose.rWrist = [0.1, -0.65, 0.15];
    // Fist with thumb pointing up
    pose.rFingers = [1.45, 1.5, 1.5, 1.45];
    pose.rThumb = [-0.55, 0, -0.65];
  } else if (signId === 'question') {
    // Question: Right index finger traces a crisp '?' curve in front with a curious head tilt
    const arcX = Math.sin(cycle * Math.PI * 2) * 0.28;
    const arcY = Math.cos(cycle * Math.PI * 2) * 0.22;
    pose.headRotZ = 0.14;
    pose.headRotX = -0.06;

    pose.lShoulder = [-0.16, 0, -0.16];
    pose.lElbow = [-0.32, 0, 0];

    pose.rShoulder = [-1.25 - arcY, -0.1 + arcX, 0.26];
    pose.rElbow = [-1.05 + arcY * 0.5, 0, -0.12];
    pose.rWrist = [-0.2 + arcY * 0.6, arcX * 0.8, 0.1];
    pose.rFingers = [0.02, 1.45, 1.48, 1.45]; // Index extended
    pose.rThumb = [0.45, 0, 0.35];
  } else if (signId === 'understand') {
    // Understand (Aha!): Right index finger near temple flicks brightly upward with a confident nod
    const flick = Math.pow(pulse, 0.7);
    pose.headRotX = -0.05 + flick * 0.18;
    pose.headRotZ = -0.05;

    pose.lShoulder = [-0.14, 0, -0.14];
    pose.lElbow = [-0.28, 0, 0];

    pose.rShoulder = [-1.75, -0.18, 0.38];
    pose.rElbow = [-1.35 + flick * 0.25, 0, -0.18];
    pose.rWrist = [-0.15 - flick * 0.35, -0.35, 0.1];
    // Starts curled near temple, then index pops straight up ("lightbulb!")
    pose.rFingers = [1.35 * (1 - flick), 1.48, 1.5, 1.48];
    pose.rThumb = [0.4, 0, 0.3];
  } else if (signId === 'repeat') {
    // Repeat / Again: Right curved fingers arc smoothly down into open left palm
    const arc = pulse;
    pose.headRotX = 0.06 * arc;

    pose.lShoulder = [-0.82, 0.38, -0.15];
    pose.lElbow = [-1.08, 0, 0.28];
    pose.lWrist = [-0.22, 0.78, 0.25];
    pose.lFingers = [0.04, 0.04, 0.04, 0.04];

    // Right hand loops up & arcs into left palm
    pose.rShoulder = [-1.25 + arc * 0.42, -0.25 - arc * 0.25, 0.35 - arc * 0.2];
    pose.rElbow = [-0.95 - arc * 0.35, 0, -0.22];
    pose.rWrist = [0.35 - arc * 0.55, -0.55, -0.15];
    pose.rFingers = [0.55, 0.55, 0.55, 0.55]; // Gently curved fingers
    pose.rThumb = [0.3, 0, 0.2];
  } else if (signId === 'correct') {
    // Warm head nod + right index finger crisp upward check motion
    const nod = Math.sin(cycle * Math.PI * 4);
    const checkLift = 0.5 - 0.5 * Math.cos(cycle * Math.PI * 4);
    pose.headRotX = 0.2 * nod;
    pose.headRotZ = 0.06;

    pose.lShoulder = [-0.15, 0, -0.16];
    pose.lElbow = [-0.35, 0, 0];

    // Right arm raised forward-right, index finger pointing up in a crisp check tap
    pose.rShoulder = [-1.25 - checkLift * 0.32, -0.12, 0.32 + checkLift * 0.14];
    pose.rElbow = [-1.05 + checkLift * 0.22, 0, -0.1];
    pose.rWrist = [-0.25 - checkLift * 0.25, -0.25, 0.12];
    pose.rFingers = [0.02, 1.45, 1.48, 1.45]; // Index extended, others curled
    pose.rThumb = [0.45, 0, 0.35];
  } else if (signId === 'break') {
    // Tap both flat palms gently on shoulders & breathe out calmly
    const tap = 0.5 - 0.5 * Math.cos(cycle * Math.PI * 4);
    const calmBreath = Math.sin(cycle * Math.PI * 2);
    pose.torsoY = calmBreath * 0.045;
    pose.torsoRotX = -calmBreath * 0.04;
    pose.headRotX = -0.05 + calmBreath * 0.07;

    pose.lShoulder = [-1.05 - tap * 0.18, 0.32, -0.25];
    pose.lElbow = [-1.65 - tap * 0.22, 0, 0.25];
    pose.lWrist = [0.25, 0.35, 0.15];
    pose.lFingers = [0.05, 0.05, 0.05, 0.05];

    pose.rShoulder = [-1.05 - tap * 0.18, -0.32, 0.25];
    pose.rElbow = [-1.65 - tap * 0.22, 0, -0.25];
    pose.rWrist = [0.25, -0.35, -0.15];
    pose.rFingers = [0.05, 0.05, 0.05, 0.05];
  } else if (signId === 'thanks') {
    // Deaf applause! Both open hands raised high waving cheerfully with a happy bounce
    const jazz = Math.sin(cycle * Math.PI * 8);
    const bounce = Math.abs(Math.sin(cycle * Math.PI * 4));
    pose.torsoY = bounce * 0.055;
    pose.torsoRotZ = wave * 0.06;
    pose.headRotZ = -wave * 0.1;
    pose.headRotX = -0.06;

    pose.lShoulder = [-1.95, 0.15, -0.58];
    pose.lElbow = [-0.72, 0, 0.18];
    pose.lWrist = [-0.15, jazz * 0.55, jazz * 0.22];
    pose.lFingers = [0.0, 0.0, 0.0, 0.0];
    pose.lThumb = [-0.25, 0, -0.25];

    pose.rShoulder = [-1.95, -0.15, 0.58];
    pose.rElbow = [-0.72, 0, -0.18];
    pose.rWrist = [-0.15, -jazz * 0.55, -jazz * 0.22];
    pose.rFingers = [0.0, 0.0, 0.0, 0.0];
    pose.rThumb = [-0.25, 0, 0.25];
  }

  return pose;
}

export default function SignLanguageBuddy3D({
  isOpen,
  onClose,
  signs,
  activeSignId,
  onSelectSign,
}: SignLanguageBuddy3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [slowMode, setSlowMode] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  // Refs read inside animation loop without recreating WebGL context
  const activeSignRef = useRef(activeSignId);
  const slowModeRef = useRef(slowMode);
  const animTimeRef = useRef(0);
  const dragRotYRef = useRef(0);
  const targetDragRotYRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastPointerXRef = useRef(0);

  useEffect(() => {
    activeSignRef.current = activeSignId;
    animTimeRef.current = 0; // Start freshly on every sign switch
  }, [activeSignId, replayNonce]);

  useEffect(() => {
    slowModeRef.current = slowMode;
  }, [slowMode]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  // Three.js WebGL scene lifecycle
  useEffect(() => {
    if (!isOpen) return;
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 340;
    const height = container.clientHeight || 280;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 1.48, 3.65);
    camera.lookAt(0, 1.32, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Studio Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x312e81, 0.75);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.15);
    keyLight.position.set(2.4, 3.8, 3.4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.7);
    rimLight.position.set(-2.8, 2.2, -2.0);
    scene.add(rimLight);

    // Materials (smooth stylized toy/Pixar doll finish)
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xf6c5a3,
      roughness: 0.55,
      metalness: 0.04,
    });
    const hoodieMat = new THREE.MeshStandardMaterial({
      color: 0x4f46e5, // LuminaSign indigo
      roughness: 0.5,
      metalness: 0.08,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8, // Sky cyan trim
      roughness: 0.4,
      metalness: 0.1,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      roughness: 0.3,
      metalness: 0.35,
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: 0x1e1b4b,
      roughness: 0.45,
      metalness: 0.1,
    });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.12,
      metalness: 0.25,
    });
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const blushMat = new THREE.MeshStandardMaterial({
      color: 0xfb7185,
      roughness: 0.6,
      transparent: true,
      opacity: 0.55,
    });
    const smileMat = new THREE.MeshStandardMaterial({
      color: 0x9f1239,
      roughness: 0.4,
    });

    // Subtle floating pedestal ring
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.76, 0.07, 36),
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.4,
        metalness: 0.3,
      })
    );
    pedestal.position.set(0, 0.62, 0);
    scene.add(pedestal);

    const glowRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.7, 0.02, 12, 48),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.set(0, 0.66, 0);
    scene.add(glowRing);

    // Character Root
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Torso Group
    const torsoGroup = new THREE.Group();
    rootGroup.add(torsoGroup);

    // Cozy rounded hoodie body
    const bodyMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.34, 14, 24), hoodieMat);
    bodyMesh.position.set(0, 1.12, 0);
    torsoGroup.add(bodyMesh);

    // Hoodie collar
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.048, 12, 24), accentMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 1.46, 0.01);
    torsoGroup.add(collar);

    // Golden star badge on chest
    const starBadge = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), goldMat);
    starBadge.scale.set(1, 1, 0.35);
    starBadge.position.set(0, 1.24, 0.34);
    torsoGroup.add(starBadge);

    // Neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.14, 16), skinMat);
    neck.position.set(0, 1.52, 0);
    torsoGroup.add(neck);

    // Head Group
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.82, 0);
    torsoGroup.add(headGroup);

    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 32, 32), skinMat);
    headGroup.add(headMesh);

    // Cute ears
    const leftEar = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 14), skinMat);
    leftEar.position.set(-0.31, -0.02, 0);
    headGroup.add(leftEar);
    const rightEar = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 14), skinMat);
    rightEar.position.set(0.31, -0.02, 0);
    headGroup.add(rightEar);

    // Stylized hair cap + cute swoop tufts
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.335, 28, 28, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hairCap.position.set(0, 0.02, -0.02);
    hairCap.rotation.x = -0.22;
    headGroup.add(hairCap);

    const tuft1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), hairMat);
    tuft1.scale.set(1.3, 0.75, 0.9);
    tuft1.position.set(-0.1, 0.24, 0.19);
    headGroup.add(tuft1);

    const tuft2 = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 16), hairMat);
    tuft2.scale.set(1.2, 0.7, 0.85);
    tuft2.position.set(0.11, 0.23, 0.19);
    headGroup.add(tuft2);

    // Golden LuminaSign star headband clip
    const hairClip = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), goldMat);
    hairClip.scale.set(1, 1, 0.45);
    hairClip.position.set(0.22, 0.2, 0.18);
    headGroup.add(hairClip);

    // Eyes with specular catchlights (for natural blinking)
    const makeEye = (x: number) => {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(x, 0.03, 0.285);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.044, 16, 16), eyeMat);
      pupil.scale.set(1, 1.12, 0.65);
      eyeGroup.add(pupil);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), whiteMat);
      glint.position.set(0.015, 0.018, 0.024);
      eyeGroup.add(glint);
      return eyeGroup;
    };

    const leftEye = makeEye(-0.115);
    const rightEye = makeEye(0.115);
    headGroup.add(leftEye, rightEye);

    // Rosy cheeks
    const leftCheek = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), blushMat);
    leftCheek.scale.set(1.25, 0.68, 0.35);
    leftCheek.position.set(-0.185, -0.05, 0.26);
    const rightCheek = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), blushMat);
    rightCheek.scale.set(1.25, 0.68, 0.35);
    rightCheek.position.set(0.185, -0.05, 0.26);
    headGroup.add(leftCheek, rightCheek);

    // Friendly smile arc
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.068, 0.015, 10, 20, Math.PI),
      smileMat
    );
    smile.rotation.z = Math.PI;
    smile.position.set(0, -0.075, 0.295);
    headGroup.add(smile);

    // Left & Right Articulated Arms
    const leftArm = createArmRig('left', hoodieMat, accentMat, skinMat);
    const rightArm = createArmRig('right', hoodieMat, accentMat, skinMat);
    torsoGroup.add(leftArm.shoulder, rightArm.shoulder);

    // Animation loop
    let frameId = 0;
    let prevNow = performance.now();
    let blinkTimer = 0;

    const lerp = THREE.MathUtils.lerp;

    const animate = (now: number) => {
      frameId = requestAnimationFrame(animate);
      const rawDt = Math.min((now - prevNow) / 1000, 0.05);
      prevNow = now;

      const speed = slowModeRef.current ? 0.5 : 1.0;
      animTimeRef.current += rawDt * speed;
      blinkTimer += rawDt;

      const target = getPoseForSign(activeSignRef.current, animTimeRef.current);
      const smooth = 1 - Math.exp(-10 * rawDt);

      // Smooth drag rotation
      dragRotYRef.current = lerp(dragRotYRef.current, targetDragRotYRef.current, 1 - Math.exp(-12 * rawDt));
      rootGroup.rotation.y = dragRotYRef.current;

      // Torso & Head
      torsoGroup.position.y = lerp(torsoGroup.position.y, target.torsoY, smooth);
      torsoGroup.rotation.x = lerp(torsoGroup.rotation.x, target.torsoRotX, smooth);
      torsoGroup.rotation.z = lerp(torsoGroup.rotation.z, target.torsoRotZ, smooth);

      headGroup.rotation.x = lerp(headGroup.rotation.x, target.headRotX, smooth);
      headGroup.rotation.y = lerp(headGroup.rotation.y, target.headRotY, smooth);
      headGroup.rotation.z = lerp(headGroup.rotation.z, target.headRotZ, smooth);

      // Subtle star badge spin
      starBadge.rotation.z = Math.sin(animTimeRef.current * 1.5) * 0.15;

      // Natural blinking every ~3.4 seconds
      const blinkCycle = blinkTimer % 3.4;
      const eyeScaleY = blinkCycle > 3.26 ? 0.1 : 1;
      leftEye.scale.y = lerp(leftEye.scale.y, eyeScaleY, 0.45);
      rightEye.scale.y = lerp(rightEye.scale.y, eyeScaleY, 0.45);

      // Apply Left Arm
      const applyArm = (
        arm: ArmRig,
        sh: [number, number, number],
        el: [number, number, number],
        wr: [number, number, number],
        fn: [number, number, number, number],
        th: [number, number, number]
      ) => {
        arm.shoulder.rotation.x = lerp(arm.shoulder.rotation.x, sh[0], smooth);
        arm.shoulder.rotation.y = lerp(arm.shoulder.rotation.y, sh[1], smooth);
        arm.shoulder.rotation.z = lerp(arm.shoulder.rotation.z, sh[2], smooth);

        arm.elbow.rotation.x = lerp(arm.elbow.rotation.x, el[0], smooth);
        arm.elbow.rotation.y = lerp(arm.elbow.rotation.y, el[1], smooth);
        arm.elbow.rotation.z = lerp(arm.elbow.rotation.z, el[2], smooth);

        arm.wrist.rotation.x = lerp(arm.wrist.rotation.x, wr[0], smooth);
        arm.wrist.rotation.y = lerp(arm.wrist.rotation.y, wr[1], smooth);
        arm.wrist.rotation.z = lerp(arm.wrist.rotation.z, wr[2], smooth);

        arm.thumb.rotation.x = lerp(arm.thumb.rotation.x, th[0], smooth);
        arm.thumb.rotation.y = lerp(arm.thumb.rotation.y, th[1], smooth);
        arm.thumb.rotation.z = lerp(arm.thumb.rotation.z, th[2], smooth);

        for (let i = 0; i < 4; i++) {
          arm.fingers[i].rotation.x = lerp(arm.fingers[i].rotation.x, fn[i], smooth);
        }
      };

      applyArm(
        leftArm,
        target.lShoulder,
        target.lElbow,
        target.lWrist,
        target.lFingers,
        target.lThumb
      );
      applyArm(
        rightArm,
        target.rShoulder,
        target.rElbow,
        target.rWrist,
        target.rFingers,
        target.rThumb
      );

      renderer.render(scene, camera);
    };

    frameId = requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 340;
      const h = container.clientHeight || 280;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const currentSign = signs.find((s) => s.id === activeSignId) || signs[0];

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    lastPointerXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastPointerXRef.current;
    lastPointerXRef.current = e.clientX;
    targetDragRotYRef.current += dx * 0.012;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  return createPortal(
    <aside
      role="dialog"
      aria-label="Lumi 3D Sign Language Buddy"
      className="fixed bottom-5 right-5 z-[9999] w-[350px] max-w-[calc(100vw-2rem)] rounded-3xl overflow-hidden shadow-2xl border-2 border-sky-400/80"
      style={{
        background: 'linear-gradient(165deg, #0f172a 0%, #1e1b4b 55%, #0c4a6e 100%)',
      }}
    >
      {/* Header */}
      <div className="px-4 py-3 flex items-center justify-between border-b border-white/15 bg-black/25">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-amber-400 text-slate-950 text-sm font-black shadow-sm shrink-0">
            🤟
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-extrabold text-white truncate flex items-center gap-1.5">
              <span>Lumi · 3D Sign Buddy</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            </h3>
            <p className="text-[11px] text-sky-200 truncate">
              LuminaSign Interactive ISL Demo
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close 3D Sign Buddy"
          className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 3D WebGL Stage */}
      <div className="relative">
        <div
          ref={mountRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-[250px] cursor-grab active:cursor-grabbing select-none touch-none"
          title="Drag horizontally to rotate Lumi 360°"
        />

        {/* Drag hint badge */}
        <div className="pointer-events-none absolute top-2.5 left-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/45 border border-white/15 text-[10px] font-semibold text-sky-100">
          <MoveHorizontal className="w-3 h-3 text-sky-300" />
          <span>Drag to rotate 360°</span>
        </div>

        {/* Active Sign Pill */}
        <div className="pointer-events-none absolute top-2.5 right-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black shadow-sm">
          <span>{currentSign.emoji}</span>
          <span>{currentSign.word}</span>
        </div>
      </div>

      {/* Gesture Description + Controls */}
      <div className="px-4 pb-4 pt-2 space-y-3 bg-black/25 border-t border-white/10">
        <p className="text-xs text-sky-50 leading-relaxed bg-white/10 border border-white/15 rounded-xl px-3 py-2">
          <strong className="text-amber-300">{currentSign.word}:</strong> {currentSign.gesture}
        </p>

        {/* Playback Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setReplayNonce((n) => n + 1);
              targetDragRotYRef.current = 0;
            }}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay</span>
          </button>
          <button
            type="button"
            onClick={() => setSlowMode((s) => !s)}
            aria-pressed={slowMode}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              slowMode
                ? 'bg-sky-400 text-slate-950 border-sky-300'
                : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
            }`}
          >
            <Gauge className="w-3.5 h-3.5" />
            <span>{slowMode ? '0.5× Slow ON' : 'Slow (0.5×)'}</span>
          </button>
        </div>

        {/* Quick-switch ISL sign buttons */}
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {signs.map((sign) => (
            <button
              key={sign.id}
              type="button"
              onClick={() => onSelectSign(sign.id)}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                activeSignId === sign.id
                  ? 'bg-amber-400 text-slate-950 shadow-xs'
                  : 'bg-white/10 text-sky-100 hover:bg-white/20 border border-white/15'
              }`}
            >
              {sign.emoji} {sign.word}
            </button>
          ))}
        </div>
      </div>
    </aside>,
    document.body
  );
}
