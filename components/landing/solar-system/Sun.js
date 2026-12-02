import { useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";

import { SUN } from "../../../data/solarSystem";

function createGlowTexture() {
  const canvas = document.createElement("canvas");

  canvas.width = 128;
  canvas.height = 128;

  const context = canvas.getContext("2d");

  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);

  gradient.addColorStop(0, "rgba(248, 227, 195, 0.72)");
  gradient.addColorStop(0.28, "rgba(248, 227, 195, 0.38)");
  gradient.addColorStop(0.62, "rgba(223, 194, 155, 0.12)");
  gradient.addColorStop(1, "rgba(223, 194, 155, 0)");

  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);

  return new THREE.CanvasTexture(canvas);
}

export default function Sun({ paused = false }) {
  const sunRef = useRef(null);

  const texture = useLoader(THREE.TextureLoader, SUN.texture);

  texture.colorSpace = THREE.SRGBColorSpace;

  const glowTexture = useMemo(() => createGlowTexture(), []);

  useFrame((_, delta) => {
    if (paused || !sunRef.current) return;

    sunRef.current.rotation.y += (delta * Math.PI * 2) / SUN.rotationDuration;
  });

  return (
    <group>
      <pointLight
        position={[0, 0, 0]}
        color="#f8e3c3"
        intensity={72}
        distance={30}
        decay={2}
      />

      <sprite scale={[4.2, 4.2, 1]}>
        <spriteMaterial
          map={glowTexture}
          transparent
          opacity={0.7}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>

      <mesh ref={sunRef}>
        <sphereGeometry args={[SUN.radius, 48, 32]} />

        <meshBasicMaterial map={texture} color="#f8e3c3" toneMapped={false} />
      </mesh>
    </group>
  );
}
