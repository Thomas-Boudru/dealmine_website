import { useMemo } from "react";
import * as THREE from "three";

export default function Orbit({ radius }) {
  const geometry = useMemo(() => {
    const points = [];
    const segments = 128;

    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 2;

      points.push(
        new THREE.Vector3(
          Math.cos(angle) * radius,
          0,
          Math.sin(angle) * radius,
        ),
      );
    }

    return new THREE.BufferGeometry().setFromPoints(points);
  }, [radius]);

  return (
    <lineLoop geometry={geometry}>
      <lineBasicMaterial
        color="#e4c9a5"
        transparent
        opacity={0.24}
        depthWrite={false}
        toneMapped={false}
      />
    </lineLoop>
  );
}
