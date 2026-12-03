import { useLayoutEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

import Sun from "./Sun";
import Planet from "./Planet";
import Orbit from "./Orbit";

import { PLANETS, SOLAR_SCENE, SUN } from "../../../data/solarSystem";

const LABEL_HEIGHT = 34;
const COLLISION_GAP = 7;
const VIEWPORT_PADDING = 8;
const LABEL_UPDATE_INTERVAL = 1 / 30;

function clamp(value, minimum, maximum) {
  return Math.min(Math.max(value, minimum), maximum);
}

function FixedCamera() {
  const { camera, size } = useThree();

  useLayoutEffect(() => {
    camera.position.set(...SOLAR_SCENE.cameraPosition);
    camera.lookAt(0, 0, 0);
    camera.zoom = Math.min(
      size.width / SOLAR_SCENE.width,
      size.height / SOLAR_SCENE.height,
    );
    camera.updateProjectionMatrix();
  }, [camera, size.height, size.width]);

  return null;
}

export default function SolarScene({
  paused = false,
  onPlanetHover,
  onPlanetLeave,
  labelRefs,
  screenPositionsRef,
}) {
  const nodesRef = useRef({});
  const sunRef = useRef(null);
  const labelElapsedRef = useRef(LABEL_UPDATE_INTERVAL);
  const animationStateRef = useRef(
    PLANETS.map((planet) => ({
      planet,
      angle: planet.initialAngle,
      worldPosition: new THREE.Vector3(),
      width: planet.labelWidth,
      x: 0,
      y: 0,
      depth: 0,
      visible: false,
      renderedX: null,
      renderedY: null,
      screenPosition: {},
    })),
  );

  useFrame(({ camera, size }, delta) => {
    const safeDelta = Math.min(delta, 0.05);
    const animationStates = animationStateRef.current;

    if (!paused) {
      if (sunRef.current) {
        sunRef.current.rotation.y +=
          (safeDelta * Math.PI * 2) / SUN.rotationDuration;
      }

      for (const state of animationStates) {
        const nodes = nodesRef.current[state.planet.id];

        if (!nodes) continue;

        state.angle +=
          (safeDelta * Math.PI * 2) / state.planet.orbitDuration;
        nodes.orbit.position.x =
          Math.cos(state.angle) * state.planet.orbitRadius;
        nodes.orbit.position.z =
          Math.sin(state.angle) * state.planet.orbitRadius;
        nodes.planet.rotation.y +=
          (safeDelta * Math.PI * 2) / state.planet.rotationDuration;
      }
    }

    labelElapsedRef.current += safeDelta;

    if (!paused && labelElapsedRef.current < LABEL_UPDATE_INTERVAL) return;

    const labelDelta = labelElapsedRef.current;
    labelElapsedRef.current = 0;

    for (const state of animationStates) {
      const nodes = nodesRef.current[state.planet.id];
      const element = labelRefs.current[state.planet.id];

      if (!nodes || !element) {
        state.visible = false;
        continue;
      }

      nodes.orbit.getWorldPosition(state.worldPosition);
      state.worldPosition.project(camera);

      state.width = Math.min(state.planet.labelWidth, size.width - 16);
      const halfWidth = state.width / 2;
      const screenX = (state.worldPosition.x * 0.5 + 0.5) * size.width;
      const screenY = (-state.worldPosition.y * 0.5 + 0.5) * size.height;

      state.x = clamp(
        screenX + state.planet.labelOffset[0],
        halfWidth + VIEWPORT_PADDING,
        size.width - halfWidth - VIEWPORT_PADDING,
      );
      state.y = clamp(
        screenY + state.planet.labelOffset[1],
        LABEL_HEIGHT / 2 + VIEWPORT_PADDING,
        size.height - LABEL_HEIGHT / 2 - VIEWPORT_PADDING,
      );
      state.depth = state.worldPosition.z;
      state.visible = state.depth >= -1 && state.depth <= 1;

      state.screenPosition.x = screenX;
      state.screenPosition.y = screenY;
      state.screenPosition.radius =
        (state.planet.rings?.outerRadius || state.planet.radius) * camera.zoom;
      state.screenPosition.visible = state.visible;
      screenPositionsRef.current[state.planet.id] = state.screenPosition;
    }

    animationStates.sort((first, second) => first.y - second.y);

    for (let index = 0; index < animationStates.length; index += 1) {
      const label = animationStates[index];

      for (let placedIndex = 0; placedIndex < index; placedIndex += 1) {
        const placed = animationStates[placedIndex];
        const horizontalOverlap =
          Math.abs(label.x - placed.x) <
          (label.width + placed.width) / 2 + COLLISION_GAP;
        const verticalOverlap =
          Math.abs(label.y - placed.y) < LABEL_HEIGHT + COLLISION_GAP;

        if (horizontalOverlap && verticalOverlap) {
          label.y = placed.y + LABEL_HEIGHT + COLLISION_GAP;
        }
      }

      label.y = clamp(
        label.y,
        LABEL_HEIGHT / 2 + VIEWPORT_PADDING,
        size.height - LABEL_HEIGHT / 2 - VIEWPORT_PADDING,
      );
    }

    const smoothing = 1 - Math.exp(-Math.min(labelDelta, 0.05) * 10);

    for (const state of animationStates) {
      const element = labelRefs.current[state.planet.id];

      if (!element) continue;

      if (state.renderedX === null || state.renderedY === null) {
        state.renderedX = state.x;
        state.renderedY = state.y;
      } else {
        state.renderedX += (state.x - state.renderedX) * smoothing;
        state.renderedY += (state.y - state.renderedY) * smoothing;
      }

      element.style.transform = `translate3d(${state.renderedX}px, ${state.renderedY}px, 0) translate(-50%, -50%)`;

      const opacity = state.visible ? "1" : "0";
      const zIndex = String(1000 - Math.round((state.depth + 1) * 100));

      if (element.style.opacity !== opacity) element.style.opacity = opacity;
      if (element.style.zIndex !== zIndex) element.style.zIndex = zIndex;
    }
  });

  return (
    <>
      <FixedCamera />

      <ambientLight intensity={0.48} color="#eee9e2" />

      <Sun meshRef={sunRef} />

      {PLANETS.map((planet) => (
        <Orbit key={`orbit-${planet.id}`} radius={planet.orbitRadius} />
      ))}

      {PLANETS.map((planet) => (
        <Planet
          key={planet.id}
          planet={planet}
          onPointerEnter={onPlanetHover}
          onPointerLeave={onPlanetLeave}
          nodesRef={nodesRef}
        />
      ))}
    </>
  );
}
