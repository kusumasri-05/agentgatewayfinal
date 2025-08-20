import {
  Activity,
  Brain,
  Clock,
  Cpu,
  DollarSign,
  GaugeCircle,
  Timer,
  Zap,
} from "lucide-react";

export const colorVariants = [
  {
    bg: "from-pink-500/20",
    icon: "text-pink-500",
    bar: "from-pink-500 via-rose-400 to-red-500",
  },
  {
    bg: "from-blue-500/20",
    icon: "text-blue-500",
    bar: "from-blue-500 via-sky-400 to-cyan-500",
  },
  {
    bg: "from-green-500/20",
    icon: "text-green-500",
    bar: "from-green-500 via-emerald-400 to-teal-500",
  },
  {
    bg: "from-yellow-500/20",
    icon: "text-yellow-500",
    bar: "from-yellow-500 via-amber-400 to-orange-500",
  },
];

export const iconVariants = [
  <Brain className="h-5 w-5" />,
  <Clock className="h-5 w-5" />,
  <GaugeCircle className="h-5 w-5" />,
  <Zap className="h-5 w-5" />,
  <DollarSign className="h-5 w-5" />,
  <Cpu className="h-5 w-5" />,
  <Activity className="h-5 w-5" />,
  <Timer className="h-5 w-5" />,
];
