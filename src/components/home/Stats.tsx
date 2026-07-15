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
    <section className="py-12 px-4 bg-[#1e3a5f] dark:bg-[#0a0f1e]">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center p-6 bg-white/10 rounded-xl hover:bg-white/20 transition">
              <stat.icon className="w-10 h-10 mx-auto mb-3 text-purple-300" />
              <p className="text-3xl font-bold text-white">{stat.value}</p>
              <p className="text-sm text-blue-200 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}