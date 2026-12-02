import { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";

import Sun from "./Sun";
import Planet from "./Planet";
import Orbit from "./Orbit";
import { PlanetLabelLayout } from "./PlanetTooltip";

import { PLANETS, SOLAR_SCENE } from "../../../data/solarSystem";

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
  labelRefs,
  screenPositions,
}) {
  return (
    <>
      <FixedCamera />

      <ambientLight intensity={0.48} color="#eee9e2" />

      <Sun paused={paused} />

      {PLANETS.map((planet) => (
        <Orbit key={`orbit-${planet.id}`} radius={planet.orbitRadius} />
      ))}

      {PLANETS.map((planet) => (
        <Planet
          key={planet.id}
          planet={planet}
          paused={paused}
          onHover={onPlanetHover}
          screenPositions={screenPositions}
        />
      ))}

      <PlanetLabelLayout
        planets={PLANETS}
        labelRefs={labelRefs}
        screenPositions={screenPositions}
      />
    </>
  );
}
