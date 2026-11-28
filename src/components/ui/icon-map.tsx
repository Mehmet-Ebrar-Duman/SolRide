import type { LucideIcon, LucideProps } from "lucide-react";
import {
  Anchor,
  Armchair,
  Castle,
  Circle,
  Coffee,
  Compass,
  Crown,
  Fuel,
  Globe2,
  Landmark,
  Leaf,
  Milestone,
  Mountain,
  Plane,
  Route,
  ShieldCheck,
  Sparkles,
  Star,
  Waves,
  Zap,
} from "lucide-react";

export const ICON_MAP: Record<string, LucideIcon> = {
  anchor: Anchor,
  armchair: Armchair,
  castle: Castle,
  circle: Circle,
  coffee: Coffee,
  compass: Compass,
  crown: Crown,
  fuel: Fuel,
  globe: Globe2,
  landmark: Landmark,
  leaf: Leaf,
  milestone: Milestone,
  mountain: Mountain,
  plane: Plane,
  route: Route,
  shield: ShieldCheck,
  sparkles: Sparkles,
  star: Star,
  waves: Waves,
  zap: Zap,
};

export function DynamicIcon({
  name,
  ...props
}: { name: string } & LucideProps) {
  const Icon = ICON_MAP[name] ?? Sparkles;
  return <Icon {...props} />;
}
