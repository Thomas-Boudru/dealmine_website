import { useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";

const PLANET_GEOMETRY = new THREE.SphereGeometry(1, 32, 24);
const HIT_AREA_GEOMETRY = new THREE.SphereGeometry(1, 16, 12);

function PlanetRings({ rings }) {
  const texture = useLoader(THREE.TextureLoader, rings.texture);

  texture.colorSpace = THREE.SRGBColorSpace;

  const geometry = useMemo(() => {
    const ringGeometry = new THREE.RingGeometry(
      rings.innerRadius,
      rings.outerRadius,
      96,
    );

    const positions = ringGeometry.attributes.position;
    const uv = ringGeometry.attributes.uv;

    for (let index = 0; index < positions.count; index++) {
      const x = positions.getX(index);
      const y = positions.getY(index);
      const distance = Math.sqrt(x * x + y * y);
      const u =
        (distance - rings.innerRadius) /
        (rings.outerRadius - rings.innerRadius);

      uv.setXY(index, u, 0.5);
    }

    uv.needsUpdate = true;

    return ringGeometry;
  }, [rings.innerRadius, rings.outerRadius]);

  return (
    <mesh
      geometry={geometry}
      rotation={[-Math.PI / 2, 0, 0]}
      raycast={() => null}
    >
      <meshBasicMaterial
        map={texture}
        color="#e8dccb"
        transparent
        opacity={0.92}
        side={THREE.DoubleSide}
        depthWrite={false}
        alphaTest={0.02}
      />
    </mesh>
  );
}

export default function Planet({
  planet,
  paused = false,
  onHover,
  screenPositions,
}) {
  const orbitRef = useRef(null);
  const planetRef = useRef(null);
  const angleRef = useRef(planet.initialAngle);
  const worldPosition = useRef(new THREE.Vector3());

  const texture = useLoader(THREE.TextureLoader, planet.texture);

  texture.colorSpace = THREE.SRGBColorSpace;

  useFrame(({ camera, size }, delta) => {
    const safeDelta = Math.min(delta, 0.05);

    if (!paused) {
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
    }

    if (!orbitRef.current || !screenPositions?.current) return;

    orbitRef.current.getWorldPosition(worldPosition.current);
    worldPosition.current.project(camera);

    const screenPosition =
      screenPositions.current[planet.id] ||
      (screenPositions.current[planet.id] = {});

    screenPosition.x = (worldPosition.current.x * 0.5 + 0.5) * size.width;
    screenPosition.y = (-worldPosition.current.y * 0.5 + 0.5) * size.height;
    screenPosition.depth = worldPosition.current.z;
    screenPosition.visible =
      worldPosition.current.z >= -1 && worldPosition.current.z <= 1;
  });

  function handlePointerOver(event) {
    event.stopPropagation();
    onHover?.(planet.id);
  }

  function handlePointerOut(event) {
    event.stopPropagation();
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
        <mesh
          ref={planetRef}
          geometry={PLANET_GEOMETRY}
          scale={planet.radius}
          raycast={() => null}
        >
          <meshStandardMaterial map={texture} roughness={0.9} metalness={0} />
        </mesh>

        {planet.rings && <PlanetRings rings={planet.rings} />}

        <mesh
          geometry={HIT_AREA_GEOMETRY}
          scale={planet.interactionRadius}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
        >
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
