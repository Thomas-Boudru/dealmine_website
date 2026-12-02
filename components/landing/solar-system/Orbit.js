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
        color="#dfc29b"
        transparent
        opacity={0.16}
        depthWrite={false}
      />
    </lineLoop>
  );
}
