import { BookOpen, Users, Award, TrendingUp } from 'lucide-react';

interface Props {
  totalMCQs: number;
  usersCount: number;
  certificatesCount: number;
  avgPassRate: number;
}

export default function Stats({ totalMCQs, usersCount, certificatesCount, avgPassRate }: Props) {
  const stats = [
    { icon: BookOpen, value: `${totalMCQs.toLocaleString()}+`, label: 'Total MCQs' },
    { icon: Users, value: `${usersCount}+`, label: 'Active Students' },
    { icon: Award, value: `${certificatesCount}+`, label: 'Certificates Issued' },
    { icon: TrendingUp, value: `${avgPassRate}%`, label: 'Average Pass Rate' },
  ];

  return (
    <section className="relative py-14 px-4 bg-[#1e3a5f] dark:bg-[#0a0f1e] overflow-hidden">
      {/* Subtle radial glow so this band doesn't read as one flat block
          sandwiched between the Hero and Categories sections */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#7c3aed]/10 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-6xl mx-auto relative">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="group text-center p-6 bg-white/[0.06] rounded-2xl border border-white/10 hover:bg-white/10 hover:border-white/20 hover:-translate-y-1 transition-all duration-300"
            >
              <div className="w-12 h-12 mx-auto mb-3.5 rounded-xl bg-gradient-to-br from-[#7c3aed] to-[#9333ea] flex items-center justify-center shadow-lg shadow-purple-900/30 group-hover:scale-110 transition-transform">
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-white tabular-nums">{stat.value}</p>
              <p className="text-sm text-blue-200/80 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
