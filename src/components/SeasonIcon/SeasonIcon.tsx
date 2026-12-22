import { PiFlower, PiLeaf, PiSnowflake, PiSun } from "react-icons/pi";
import type { SeasonSlug } from "@/mock/data";

const ICONS = { winter: PiSnowflake, spring: PiFlower, summer: PiSun, autumn: PiLeaf };

export function SeasonIcon({ season, className }: { season: SeasonSlug; className?: string }) {
  const Icon = ICONS[season];
  return <Icon className={className} aria-hidden="true" />;
}
