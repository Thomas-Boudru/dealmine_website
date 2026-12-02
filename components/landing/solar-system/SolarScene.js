import Sun from "./Sun";
import Planet from "./Planet";
import Orbit from "./Orbit";

import { PLANETS } from "../../../data/solarSystem";

export default function SolarScene({ paused = false, onPlanetHover }) {
  return (
    <>
      <ambientLight intensity={0.25} color="#dce4f2" />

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
        />
      ))}
    </>
  );
}
