import { Star } from 'lucide-react';
import Reveal from './Reveal';

const testimonials = [
  { name: 'Ahmed Raza', role: 'NTS Aspirant, Lahore', rating: 5, text: 'I was preparing for my NTS test and TestGenius’s practice mode made revision so much easier. Attempting the same subject again and again without repeating questions kept things fresh.' },
  { name: 'Ayesha Khan', role: 'BS Computer Science Student, Karachi', rating: 5, text: 'The instant certificate after passing a quiz genuinely feels rewarding. I use it to track my progress before university exams.' },
  { name: 'Bilal Hussain', role: 'CSS Candidate, Islamabad', rating: 4, text: 'Huge question pool across so many subjects. Being able to just pick a subcategory and practice at my own pace, no pressure, is exactly what I needed.' },
];

export default function Testimonials() {
  return (
    <section className="py-16 px-4 bg-gray-50 dark:bg-[#0f172a]">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-12">
          <span className="inline-block px-4 py-1 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-3">Testimonials</span>
          <h2 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-3">What Our Users Say</h2>
          <p className="text-gray-600 dark:text-gray-400">Join thousands of satisfied learners worldwide</p>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div key={t.name} className="p-6 bg-white dark:bg-[#1e293b] rounded-xl border border-gray-100 dark:border-gray-700 hover:border-purple-200 dark:hover:border-purple-700 transition">
              <div className="flex items-center gap-1 mb-3">
                {[...Array(t.rating)].map((_, j) => <Star key={j} className="w-4 h-4 text-yellow-500 fill-current" />)}
              </div>
              <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm leading-relaxed">&ldquo;{t.text}&rdquo;</p>
              <div className="flex items-center gap-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1e3a5f] to-[#7c3aed] flex items-center justify-center text-white text-sm font-bold">{t.name[0]}</div>
                <div>
                  <p className="font-semibold text-[#1e3a5f] dark:text-white text-sm">{t.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}