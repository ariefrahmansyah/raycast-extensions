import { Detail, environment } from "@raycast/api";
import { useEffect, useState } from "react";
import { drawDashboard } from "./dashboard";

const MINUTE = 60_000;

export default function Command() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setTimeout(() => setNow(new Date()), MINUTE - (Date.now() % MINUTE));
    return () => clearTimeout(timer);
  }, [now]);

  const svg = Buffer.from(drawDashboard(now, environment.appearance)).toString("base64");
  return <Detail markdown={`![Forex sessions](data:image/svg+xml;base64,${svg})`} />;
}
