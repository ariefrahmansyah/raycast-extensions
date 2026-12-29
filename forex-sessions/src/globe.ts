import { geoCentroid, geoCircle, geoDistance, geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import landTopology from "world-atlas/land-110m.json";
import { isOpen, SESSIONS, type Session } from "./sessions";

const topology = landTopology as unknown as Topology<{ land: GeometryCollection }>;
const land = feature(topology, topology.objects.land);

/** The point on Earth opposite the sun, accurate to a few degrees. */
function getMidnightPoint(date: Date): [longitude: number, latitude: number] {
  const day = (date.getTime() - Date.UTC(date.getUTCFullYear(), 0, 1)) / 86_400_000;
  const sunLatitude = -23.44 * Math.cos((2 * Math.PI * (day + 10)) / 365);
  const hours = date.getUTCHours() + date.getUTCMinutes() / 60;
  return [-15 * hours, -sunLatitude];
}

/** Draws the Earth as SVG elements, turned to face the given sessions, with the current night side in shadow. */
export function drawGlobe(cx: number, cy: number, radius: number, now: Date, facing: Session[]): string {
  const [longitude, latitude] = geoCentroid({ type: "MultiPoint", coordinates: facing.map((s) => s.coordinates) });
  // Look from nearer the equator than the cities are, so the globe is not mostly Arctic.
  const center: [number, number] = [longitude, Math.min(latitude, 50) * 0.7];
  const projection = geoOrthographic().scale(radius).translate([cx, cy]).rotate([-center[0], -center[1]]).clipAngle(90);
  const path = geoPath(projection).digits(1);
  const night = (degrees: number) => path(geoCircle().center(getMidnightPoint(now)).radius(degrees)()) ?? "";

  const cities = SESSIONS.filter((session) => geoDistance(session.coordinates, center) < Math.PI / 2 - 0.05).map(
    (session) => {
      const [x, y] = projection(session.coordinates)!;
      const open = isOpen(session, now);
      const halo = `<circle cx="${x}" cy="${y}" r="10" fill="${session.color}" fill-opacity="0.35"/>`;
      return `${open ? halo : ""}<circle cx="${x}" cy="${y}" r="4.5" fill="${open ? session.color : "#8b97a8"}" stroke="#fff" stroke-width="1.5"/>`;
    },
  );

  return `
    <defs>
      <radialGradient id="ocean" cx="0.35" cy="0.3" r="0.8">
        <stop offset="0" stop-color="#5cb8f2"/><stop offset="1" stop-color="#1f6fc4"/>
      </radialGradient>
    </defs>
    <circle cx="${cx}" cy="${cy}" r="${radius + 5}" fill="#5cb8f2" fill-opacity="0.18"/>
    <circle cx="${cx}" cy="${cy}" r="${radius}" fill="url(#ocean)"/>
    <path d="${path(geoGraticule10())}" fill="none" stroke="#fff" stroke-opacity="0.12" stroke-width="0.6"/>
    <path d="${path(land)}" fill="#7cc47f"/>
    <path d="${night(94)}" fill="#071230" fill-opacity="0.25"/>
    <path d="${night(88)}" fill="#071230" fill-opacity="0.55"/>
    ${cities.join("")}`;
}
