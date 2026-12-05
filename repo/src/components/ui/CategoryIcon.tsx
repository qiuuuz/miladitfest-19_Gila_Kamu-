import React from "react";
import {
  GraduationCap,
  Leaf,
  Users,
  Code2,
  Palette,
  HeartPulse,
  Briefcase,
  HandHeart,
  Sparkles,
  Calendar,
  Wrench,
  Trophy,
  Theater,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  GraduationCap,
  Leaf,
  Users,
  Code2,
  Palette,
  HeartPulse,
  Briefcase,
  HandHeart,
  Sparkles,
  Calendar,
  Wrench,
  Trophy,
  Theater,
};

export const CategoryIcon: React.FC<{
  name: string;
  className?: string;
}> = ({ name, className = "w-5 h-5" }) => {
  const IconComp = ICON_MAP[name] || Sparkles;
  return <IconComp className={className} />;
};
