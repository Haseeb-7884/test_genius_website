import { UserPlus, Play, FileCheck } from 'lucide-react';
import Reveal from './Reveal';

const steps = [
  { icon: UserPlus, step: '01', title: 'Register Free', desc: 'Create your account in seconds. No credit card required. Instant access to all published quizzes.' },
  { icon: Play, step: '02', title: 'Take a Quiz', desc: 'Choose a subject, pick your difficulty and question count, and answer at your own pace.' },
  { icon: FileCheck, step: '03', title: 'Earn Certificate', desc: 'Pass the quiz and get your verified certificate instantly. Download and share it anywhere.' },
];

export default function HowItWorks() {
  return (
    <section className="py-16 px-4 bg-white dark:bg-[#1e293b]">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-12">
          <span className="inline-block px-4 py-1 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-3">Simple Process</span>
          <h2 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-3">How It Works</h2>
          <p className="text-gray-600 dark:text-gray-400">Get started in three simple steps</p>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step) => (
            <div key={step.step} className="relative text-center p-6 bg-gray-50 dark:bg-[#0f172a] rounded-xl border border-gray-100 dark:border-gray-700">
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#7c3aed] text-white text-xs font-bold px-3 py-1 rounded-full">Step {step.step}</span>
              <div className="w-16 h-16 mx-auto mb-4 mt-4 bg-gradient-to-br from-[#1e3a5f] to-[#7c3aed] rounded-full flex items-center justify-center shadow-lg">
                <step.icon className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-[#1e3a5f] dark:text-white mb-2">{step.title}</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}