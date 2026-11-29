import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { SUPERMARKET_PRODUCTS, type SupermarketProduct } from '../supermarketData';

interface SupermarketInteriorProps {
  basketIds: string[];
  onToggleProduct: (product: SupermarketProduct) => void;
  onOpenCheckout: () => void;
  onExitToTown: () => void;
  showMilo: boolean;
  highContrast: boolean;
  isDarkTheme: boolean;
  reducedMotion: boolean;
}

const FILLER_COLORS = ['#cbd5e1', '#bfdbfe', '#fde68a', '#bbf7d0', '#fecaca'];

/** One consistent shelf unit: back panel, 3 boards, header sign and tidy background stock. */
function ShelfUnit({
  position,
  rotationY = 0,
  label,
  headerColor,
}: {
  position: [number, number, number];
  rotationY?: number;
  label: string;
  headerColor: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.75, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[3.1, 3.5, 0.12]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
      </mesh>
      {[0.15, 1.3, 2.75].map((y) => (
        <mesh key={y} position={[0, y, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.0, 0.1, 0.64]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
        </mesh>
      ))}
      {/* Tidy background stock on the lowest and highest boards */}
      {[0.2, 2.8].map((y) =>
        [-1.1, -0.55, 0, 0.55, 1.1].map((x, i) => (
          <mesh key={`${y}-${x}`} position={[x, y + 0.2, -0.08]}>
            <boxGeometry args={[0.38, 0.36, 0.3]} />
            <meshStandardMaterial color={FILLER_COLORS[(i + (y > 1 ? 2 : 0)) % FILLER_COLORS.length]} roughness={0.75} />
          </mesh>
        ))
      )}
      <mesh position={[0, 3.3, -0.18]}>
        <boxGeometry args={[3.1, 0.44, 0.14]} />
        <meshStandardMaterial color={headerColor} roughness={0.5} />
      </mesh>
      <Text position={[0, 3.3, -0.09]} fontSize={0.2} color="#ffffff" anchorX="center" anchorY="middle">
        {label}
      </Text>
    </group>
  );
}

function InteractiveProduct3D({
  product,
  inBasket,
  highContrast,
  reducedMotion,
  onClick,
}: {
  product: SupermarketProduct;
  inBasket: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  onClick: () => void;
}) {
  const itemRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!itemRef.current || reducedMotion || !product.required) return;
    const t = state.clock.getElapsedTime();
    itemRef.current.position.y = Math.sin(t * 2.2 + product.price) * 0.03;
  });

  return (
    <group
      position={product.position}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Selection pad: green once added, amber if on the list, grey if not required */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.13, 0.05]}>
        <ringGeometry args={[0.34, 0.44, 24]} />
        <meshBasicMaterial
          color={inBasket ? '#22c55e' : product.required ? '#f59e0b' : '#94a3b8'}
          transparent
          opacity={0.95}
        />
      </mesh>

      <group ref={itemRef} position={[0, 0, 0.05]}>
        {product.shape === 'apple' && (
          <>
            <mesh position={[-0.14, 0.08, 0]} castShadow>
              <sphereGeometry args={[0.17, 14, 14]} />
              <meshStandardMaterial color={product.color} roughness={0.4} />
            </mesh>
            <mesh position={[0.14, 0.08, 0.04]} castShadow>
              <sphereGeometry args={[0.16, 14, 14]} />
              <meshStandardMaterial color={product.color} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.28, 0]}>
              <boxGeometry args={[0.04, 0.1, 0.04]} />
              <meshStandardMaterial color={product.accentColor} />
            </mesh>
          </>
        )}
        {product.shape === 'banana' && (
          <mesh rotation={[0, 0, 0.4]} position={[0, 0.14, 0]} castShadow>
            <torusGeometry args={[0.2, 0.065, 8, 16, Math.PI * 0.85]} />
            <meshStandardMaterial color={product.color} roughness={0.5} />
          </mesh>
        )}
        {product.shape === 'milk' && (
          <>
            <mesh position={[0, 0.22, 0]} castShadow>
              <boxGeometry args={[0.3, 0.46, 0.26]} />
              <meshStandardMaterial color={product.color} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.5, 0]}>
              <coneGeometry args={[0.2, 0.16, 4]} />
              <meshStandardMaterial color={product.accentColor} roughness={0.4} />
            </mesh>
          </>
        )}
        {product.shape === 'bread' && (
          <mesh position={[0, 0.17, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <capsuleGeometry args={[0.17, 0.3, 6, 12]} />
            <meshStandardMaterial color={product.color} roughness={0.8} />
          </mesh>
        )}
        {product.shape === 'rice' && (
          <>
            <mesh position={[0, 0.24, 0]} castShadow>
              <boxGeometry args={[0.42, 0.48, 0.26]} />
              <meshStandardMaterial color={product.color} roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.24, 0.14]}>
              <boxGeometry args={[0.32, 0.18, 0.02]} />
              <meshStandardMaterial color={product.accentColor} />
            </mesh>
          </>
        )}
        {product.shape === 'biscuits' && (
          <mesh position={[0, 0.14, 0]} castShadow>
            <boxGeometry args={[0.42, 0.24, 0.22]} />
            <meshStandardMaterial color={product.color} roughness={0.55} />
          </mesh>
        )}
      </group>

      {/* High-contrast name + price tag, always above the product and below the next shelf */}
      <mesh position={[0, 0.82, 0.12]}>
        <boxGeometry args={[1.3, 0.46, 0.05]} />
        <meshStandardMaterial
          color={inBasket ? '#047857' : highContrast ? '#020617' : '#0f172a'}
          roughness={0.35}
        />
      </mesh>
      <Text position={[0, 0.92, 0.16]} fontSize={0.15} color="#ffffff" anchorX="center" anchorY="middle">
        {inBasket ? `✓ ${product.name}` : product.name}
      </Text>
      <Text position={[0, 0.73, 0.16]} fontSize={0.17} color="#fbbf24" anchorX="center" anchorY="middle">
        {`₹${product.price}`}
      </Text>
    </group>
  );
}

export default function SupermarketInterior({
  basketIds,
  onToggleProduct,
  onOpenCheckout,
  onExitToTown,
  showMilo,
  highContrast,
  isDarkTheme,
  reducedMotion,
}: SupermarketInteriorProps) {
  const floorColor = highContrast ? '#1e293b' : isDarkTheme ? '#1f2937' : '#e2e8f0';
  const wallColor = highContrast ? '#0f172a' : isDarkTheme ? '#1e1b4b' : '#f8fafc';

  return (
    <group>
      {/* Floor + walkway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0.2]} receiveShadow>
        <planeGeometry args={[16.8, 12.8]} />
        <meshStandardMaterial color={floorColor} roughness={0.8} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0.4]} receiveShadow>
        <planeGeometry args={[3.0, 11.6]} />
        <meshStandardMaterial color={isDarkTheme ? '#273449' : '#cbd5e1'} roughness={0.85} />
      </mesh>

      {/* Back and side walls (inner faces at z=-6.2, x=±8.4) */}
      <mesh position={[0, 2.3, -6.3]} receiveShadow>
        <boxGeometry args={[17.2, 4.6, 0.2]} />
        <meshStandardMaterial color={wallColor} roughness={0.9} />
      </mesh>
      {[-8.5, 8.5].map((x) => (
        <mesh key={x} position={[x, 2.3, 0.2]} receiveShadow>
          <boxGeometry args={[0.2, 4.6, 12.8]} />
          <meshStandardMaterial color={wallColor} roughness={0.9} />
        </mesh>
      ))}

      {/* Store banner */}
      <mesh position={[0, 4.1, -6.15]}>
        <boxGeometry args={[6.4, 0.6, 0.1]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <Text position={[0, 4.1, -6.08]} fontSize={0.3} color="#fbbf24" anchorX="center" anchorY="middle">
        BEYOND FRESH MART
      </Text>

      {/* Shelves — two on the back wall, one on each side wall, products sit on the middle board */}
      <ShelfUnit position={[-2.6, 0, -5.55]} label="DAIRY" headerColor="#0369a1" />
      <ShelfUnit position={[2.6, 0, -5.55]} label="BAKERY" headerColor="#b45309" />
      <ShelfUnit position={[-7.75, 0, -1.2]} rotationY={Math.PI / 2} label="FRUIT & VEG" headerColor="#15803d" />
      <ShelfUnit position={[7.75, 0, -1.2]} rotationY={-Math.PI / 2} label="GRAINS & SNACKS" headerColor="#6d28d9" />

      {SUPERMARKET_PRODUCTS.map((product) => (
        <InteractiveProduct3D
          key={product.id}
          product={product}
          inBasket={basketIds.includes(product.id)}
          highContrast={highContrast}
          reducedMotion={reducedMotion}
          onClick={() => onToggleProduct(product)}
        />
      ))}

      {/* Checkout counter with cashier */}
      <group
        position={[-4.2, 0, 3.4]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenCheckout();
        }}
      >
        <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.2, 1.3, 1.1]} />
          <meshStandardMaterial color="#0f766e" roughness={0.5} />
        </mesh>
        <mesh position={[0.6, 1.5, -0.1]} castShadow>
          <boxGeometry args={[0.55, 0.4, 0.2]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <group position={[-0.5, 0.65, -0.95]}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <capsuleGeometry args={[0.25, 0.3, 8, 12]} />
            <meshStandardMaterial color="#0284c7" />
          </mesh>
          <mesh position={[0, 1.05, 0]} castShadow>
            <sphereGeometry args={[0.24, 16, 16]} />
            <meshStandardMaterial color="#f6c5a3" />
          </mesh>
        </group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 1.4]}>
          <ringGeometry args={[0.62, 0.84, 24]} />
          <meshBasicMaterial color="#f59e0b" />
        </mesh>
        <Text
          position={[0, 2.2, 0]}
          fontSize={0.24}
          color="#fbbf24"
          outlineWidth={0.025}
          outlineColor="#0f172a"
          anchorX="center"
        >
          CHECKOUT
        </Text>
      </group>

      {/* Basket stand */}
      <group position={[3.2, 0, 3.4]}>
        <mesh position={[0, 0.25, 0]} castShadow>
          <boxGeometry args={[0.9, 0.5, 0.65]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.7, 0]} castShadow>
          <boxGeometry args={[0.85, 0.4, 0.6]} />
          <meshStandardMaterial color="#fbbf24" roughness={0.55} />
        </mesh>
        <Text
          position={[0, 1.4, 0]}
          fontSize={0.2}
          color="#fef08a"
          outlineWidth={0.02}
          outlineColor="#0f172a"
          anchorX="center"
        >
          {`Basket · ${basketIds.length} items`}
        </Text>
      </group>

      {/* Milo — same bear design as the town, simplified for the interior */}
      {showMilo && (
        <group position={[1.1, 0.02, 3.0]}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <capsuleGeometry args={[0.28, 0.3, 8, 14]} />
            <meshStandardMaterial color="#92400e" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.54, 0.22]}>
            <sphereGeometry args={[0.19, 12, 12]} />
            <meshStandardMaterial color="#fde68a" roughness={0.8} />
          </mesh>
          <mesh position={[0, 1.15, 0]} castShadow>
            <sphereGeometry args={[0.28, 16, 16]} />
            <meshStandardMaterial color="#92400e" roughness={0.75} />
          </mesh>
          {[-0.2, 0.2].map((ex) => (
            <mesh key={ex} position={[ex, 1.38, 0]}>
              <sphereGeometry args={[0.09, 10, 10]} />
              <meshStandardMaterial color="#92400e" />
            </mesh>
          ))}
          <Text
            position={[0, 1.75, 0]}
            fontSize={0.2}
            color="#fef08a"
            outlineWidth={0.02}
            outlineColor="#1e1b4b"
            anchorX="center"
          >
            Milo
          </Text>
        </group>
      )}

      {/* Exit mat back to the town */}
      <group
        position={[0, 0.03, 5.7]}
        onClick={(e) => {
          e.stopPropagation();
          onExitToTown();
        }}
      >
        <mesh>
          <boxGeometry args={[2.8, 0.05, 1.0]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        <Text
          position={[0, 0.06, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.2}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
        >
          EXIT TO TOWN
        </Text>
      </group>
    </group>
  );
}
