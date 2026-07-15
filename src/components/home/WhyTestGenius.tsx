import { Trophy, Award, Clock, Smartphone, CheckCircle, Zap } from 'lucide-react';
import Reveal from './Reveal';

const features = [
  { icon: Trophy, title: 'Instant Results', desc: 'Get your quiz results immediately after submission with detailed question-by-question breakdown and explanations.' },
  { icon: Award, title: 'Auto Certificates', desc: 'Earn professionally designed verified certificates automatically when you pass. Download as PDF anytime.' },
  { icon: Clock, title: 'Progress Tracking', desc: 'Track your quiz history, scores, and improvement over time with a personalized student dashboard.' },
  { icon: Smartphone, title: 'Mobile Friendly', desc: 'Take quizzes on any device — phone, tablet, or desktop. Fully responsive and optimized for all screens.' },
  { icon: CheckCircle, title: 'Expert-Made Content', desc: 'All quizzes and articles are carefully crafted by subject matter experts ensuring accuracy and relevance.' },
  { icon: Zap, title: 'Real-Time Database', desc: 'Quizzes, articles and jobs update in real-time. New content added by admins appears instantly for all students.' },
];

export default function WhyTestGenius() {
  return (
    <section className="py-16 px-4 bg-gray-50 dark:bg-[#0f172a]">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-12">
          <span className="inline-block px-4 py-1 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-3">Our Advantages</span>
          <h2 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-3">Why TestGenius?</h2>
          <p className="text-gray-600 dark:text-gray-400">Features that make learning smarter and faster</p>
        </Reveal>
        <div className="grid md:grid-cols-2 gap-6">
          {features.map((f) => (
            <div key={f.title} className="flex gap-4 p-5 bg-white dark:bg-[#1e293b] rounded-xl border border-gray-100 dark:border-gray-700 hover:border-purple-200 dark:hover:border-purple-700 transition">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-[#1e3a5f] to-[#7c3aed] rounded-xl flex items-center justify-center">
                <f.icon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-[#1e3a5f] dark:text-white mb-1">{f.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}