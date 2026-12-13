import {
  Award, BadgeCheck, Bot, Brain, Briefcase, Calendar, ClipboardList, Compass, Cpu, Database, GraduationCap,
  HandHeart, Handshake, Heart, Layers, Leaf, LifeBuoy, Lightbulb, Mail, Puzzle, Rocket, Scale, ShieldCheck,
  SquareKanban, Sprout, Star, Table2, Telescope, Timer, Tornado, Trophy, Users, Wallet, Workflow, Flame,
  CircleQuestionMark, type LucideIcon,
} from "lucide-react";

/** Icons für Themen. Der Schlüssel wird in der Datenbank gespeichert (topics.icon). */
export const TOPIC_ICONS: Record<string, { icon: LucideIcon; label: string }> = {
  lightbulb: { icon: Lightbulb, label: "Idee" },
  database: { icon: Database, label: "Daten / CRM" },
  kanban: { icon: SquareKanban, label: "Agil" },
  bot: { icon: Bot, label: "KI" },
  workflow: { icon: Workflow, label: "Prozess" },
  table: { icon: Table2, label: "Tabelle" },
  clipboard: { icon: ClipboardList, label: "Aufgaben" },
  users: { icon: Users, label: "Team" },
  briefcase: { icon: Briefcase, label: "Arbeit" },
  graduation: { icon: GraduationCap, label: "Lernen" },
  shield: { icon: ShieldCheck, label: "Sicherheit" },
  mail: { icon: Mail, label: "Kommunikation" },
  calendar: { icon: Calendar, label: "Planung" },
  wallet: { icon: Wallet, label: "Finanzen" },
  scale: { icon: Scale, label: "Recht" },
  leaf: { icon: Leaf, label: "Nachhaltigkeit" },
  puzzle: { icon: Puzzle, label: "Tools" },
  brain: { icon: Brain, label: "Wissen" },
  layers: { icon: Layers, label: "Systeme" },
  cpu: { icon: Cpu, label: "Technik" },
};
export const TOPIC_ICON_KEYS = Object.keys(TOPIC_ICONS);

export function TopicIcon({ name, className = "size-4" }: { name: string; className?: string }) {
  const I = (TOPIC_ICONS[name] ?? TOPIC_ICONS.lightbulb).icon;
  return <I className={className} aria-hidden strokeWidth={2} />;
}

/** Icons für Emotionen, Level und Abzeichen. */
export const ICONS = {
  neugierig: Telescope, unsicher: CircleQuestionMark, gestresst: Timer, frustriert: Flame, ueberfordert: Tornado, motiviert: Rocket,
  sprout: Sprout, handshake: Handshake, compass: Compass, graduation: GraduationCap, trophy: Trophy,
  brave: ShieldCheck, lifebuoy: LifeBuoy, heart: Heart, star: Star, award: Award, badge: BadgeCheck, handHeart: HandHeart,
} satisfies Record<string, LucideIcon>;
export type IconKey = keyof typeof ICONS;

export function Icon({ name, className = "size-4" }: { name: IconKey; className?: string }) {
  const I = ICONS[name];
  return <I className={className} aria-hidden strokeWidth={2} />;
}
