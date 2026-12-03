import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";

const MAX_FRAME_RATE = 30;

function RenderScheduler({ active }) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (!active) {
      invalidate();
      return;
    }

    invalidate();

    const intervalId = window.setInterval(
      invalidate,
      1000 / MAX_FRAME_RATE,
    );

    return () => window.clearInterval(intervalId);
  }, [active, invalidate]);

  return null;
}

function PlanetRings({ planet }) {
  const texture = useLoader(THREE.TextureLoader, planet.rings.texture);
  const geometry = useMemo(() => {
    const innerRadius = planet.rings.innerRadius / planet.radius;
    const outerRadius = planet.rings.outerRadius / planet.radius;
    const ringGeometry = new THREE.RingGeometry(
      innerRadius,
      outerRadius,
      96,
    );
    const positions = ringGeometry.attributes.position;
    const uv = ringGeometry.attributes.uv;

    for (let index = 0; index < positions.count; index += 1) {
      const x = positions.getX(index);
      const y = positions.getY(index);
      const distance = Math.sqrt(x * x + y * y);
      const u = (distance - innerRadius) / (outerRadius - innerRadius);

      uv.setXY(index, u, 0.5);
    }

    uv.needsUpdate = true;

    return ringGeometry;
  }, [planet.radius, planet.rings.innerRadius, planet.rings.outerRadius]);

  texture.colorSpace = THREE.SRGBColorSpace;

  return (
    <mesh geometry={geometry} rotation={[1.12, 0, -0.22]}>
      <meshStandardMaterial
        map={texture}
        color="#e8dccb"
        transparent
        opacity={0.92}
        side={THREE.DoubleSide}
        depthWrite={false}
        alphaTest={0.02}
        roughness={0.9}
      />
    </mesh>
  );
}

function PlanetModel({ planet, active, onReady }) {
  const meshRef = useRef(null);
  const hasReportedReadyRef = useRef(false);
  const texture = useLoader(THREE.TextureLoader, planet.texture);

  texture.colorSpace = THREE.SRGBColorSpace;

  useEffect(() => {
    if (!hasReportedReadyRef.current) {
      hasReportedReadyRef.current = true;
      onReady();
    }
  }, [onReady]);

  useFrame((_, delta) => {
    if (!active || !meshRef.current) return;

    meshRef.current.rotation.y +=
      (Math.min(delta, 0.05) * Math.PI * 2) / planet.rotationDuration;
  });

  return (
    <group scale={planet.rings ? 0.72 : 1}>
      <mesh ref={meshRef} rotation={[0, 0, planet.axialTilt * 0.22]}>
        <sphereGeometry args={[1, 36, 24]} />
        <meshStandardMaterial map={texture} roughness={0.88} metalness={0} />
      </mesh>

      {planet.rings && <PlanetRings planet={planet} />}
    </group>
  );
}

export default function MobileAnimatedPlanet({
  planet,
  active,
  className,
  onReady,
}) {
  return (
    <Canvas
      className={className}
      dpr={1}
      frameloop="demand"
      camera={{
        position: [0, 0, planet.rings ? 6.2 : 4],
        fov: 30,
        near: 0.1,
        far: 20,
      }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      fallback={null}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.32} color="#d9dde5" />
        <directionalLight
          position={[-3.5, 4.5, 5]}
          color="#fff0d9"
          intensity={2.5}
        />
        <PlanetModel planet={planet} active={active} onReady={onReady} />
      </Suspense>

      <RenderScheduler active={active} />
    </Canvas>
  );
}
