import {
  Calculator, Atom, Dna, FlaskConical, Code2, Languages, Landmark,
  Briefcase, HeartPulse, Wrench, Scale, Palette, Music, Globe, Brain,
  Lightbulb, Award, BookOpen, Cpu, PenTool, Database, ShieldCheck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

// Rule-based keyword matching — not AI, no external calls, deterministic
// and instant. This works well for predictable subject names ("Mathematics",
// "Computer Science", "Biology") since it's checking for known keywords, not
// genuinely understanding the category. Anything unmatched falls through to
// a clean, professional default rather than guessing randomly.
const ICON_RULES: [RegExp, LucideIcon][] = [
  [/math|algebra|calculus|geometry|statistic/i, Calculator],
  [/physic/i, Atom],
  [/bio|genetic/i, Dna],
  [/chem/i, FlaskConical],
  [/program|coding|software|web\s?dev|javascript|python|java\b/i, Code2],
  [/computer\s?science|\bit\b|networking|hardware/i, Cpu],
  [/database|sql|data\s?base/i, Database],
  [/security|cyber/i, ShieldCheck],
  [/english|language|literature|grammar|linguistic/i, Languages],
  [/history|historical/i, Landmark],
  [/business|finance|economic|accounting|commerce|marketing/i, Briefcase],
  [/medic|health|nursing|pharma|clinical/i, HeartPulse],
  [/engineer|mechanical|electrical|civil/i, Wrench],
  [/law|legal|constitution/i, Scale],
  [/art\b|design|drawing|paint/i, Palette],
  [/music|audio|sound/i, Music],
  [/geograph|earth\s?science/i, Globe],
  [/psycholog|behavior/i, Brain],
  [/writing|content|editor/i, PenTool],
  [/general\s?knowledge|\bgk\b|aptitude|reasoning|\biq\b|trivia/i, Lightbulb],
  [/exam|certificat|test\s?prep/i, Award],
];

export function getCategoryIcon(name: string): LucideIcon {
  for (const [pattern, icon] of ICON_RULES) {
    if (pattern.test(name)) return icon;
  }
  return BookOpen; // clean, professional, works for anything unmatched
}