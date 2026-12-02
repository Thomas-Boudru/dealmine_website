import { useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";

function PlanetRings({ rings }) {
  const texture = useLoader(THREE.TextureLoader, rings.texture);

  texture.colorSpace = THREE.SRGBColorSpace;

  const geometry = useMemo(() => {
    const geometry = new THREE.RingGeometry(
      rings.innerRadius,
      rings.outerRadius,
      96,
    );

    const positions = geometry.attributes.position;
    const uv = geometry.attributes.uv;

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);

      const distance = Math.sqrt(x * x + y * y);

      const u =
        (distance - rings.innerRadius) /
        (rings.outerRadius - rings.innerRadius);

      uv.setXY(i, u, 0.5);
    }

    uv.needsUpdate = true;

    return geometry;
  }, [rings.innerRadius, rings.outerRadius]);

  return (
    <mesh
      geometry={geometry}
      rotation={[-Math.PI / 2, 0, 0]}
      raycast={() => null}
    >
      <meshStandardMaterial
        map={texture}
        transparent
        side={THREE.DoubleSide}
        depthWrite={false}
        roughness={1}
        metalness={0}
        alphaTest={0.02}
      />
    </mesh>
  );
}

export default function Planet({ planet, paused = false, onHover }) {
  const orbitRef = useRef(null);
  const planetRef = useRef(null);

  const angleRef = useRef(planet.initialAngle);

  const texture = useLoader(THREE.TextureLoader, planet.texture);

  texture.colorSpace = THREE.SRGBColorSpace;

  useFrame((_, delta) => {
    if (paused) return;

    const safeDelta = Math.min(delta, 0.05);

    angleRef.current += (safeDelta * Math.PI * 2) / planet.orbitDuration;

    if (orbitRef.current) {
      orbitRef.current.position.x =
        Math.cos(angleRef.current) * planet.orbitRadius;

      orbitRef.current.position.z =
        Math.sin(angleRef.current) * planet.orbitRadius;
    }

    if (planetRef.current) {
      planetRef.current.rotation.y +=
        (safeDelta * Math.PI * 2) / planet.rotationDuration;
    }
  });

  function handlePointerOver(event) {
    event.stopPropagation();
    onHover?.(planet.id);
  }

  function handlePointerOut() {
    onHover?.((current) => (current === planet.id ? null : current));
  }

  return (
    <group
      ref={orbitRef}
      position={[
        Math.cos(planet.initialAngle) * planet.orbitRadius,
        0,
        Math.sin(planet.initialAngle) * planet.orbitRadius,
      ]}
    >
      <group rotation={[0, 0, planet.axialTilt]}>
        <mesh ref={planetRef} raycast={() => null}>
          <sphereGeometry args={[planet.radius, 32, 24]} />

          <meshStandardMaterial map={texture} roughness={1} metalness={0} />
        </mesh>

        {planet.rings && <PlanetRings rings={planet.rings} />}

        {/* Invisible interaction area */}

        <mesh onPointerOver={handlePointerOver} onPointerOut={handlePointerOut}>
          <sphereGeometry args={[planet.radius * 1.2, 16, 16]} />

          <meshBasicMaterial
            transparent
            opacity={0}
            depthWrite={false}
            colorWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}
