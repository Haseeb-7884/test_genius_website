import { CheckCircle } from 'lucide-react';
import { PORTAL_LINKS_ENABLED } from '../../lib/siteConfig';

interface Props {
  totalMCQs: number;
  categoryCount: number;
  subjectCount: number;
}

const pointsFull = [
  'Real-time dynamic quiz creation by admins',
  'Instant results with detailed answer review',
  'Auto-generated certificates on passing',
  'Full student progress dashboard',
];

const pointsNow = [
  'Free MCQ practice by category and subject — no signup',
  'Instant answers with easy, medium and hard levels',
  'Exam-prep articles written for Pakistani test takers',
  'Latest job openings with last dates and how to apply',
];

export default function About({ totalMCQs, categoryCount, subjectCount }: Props) {
  const points = PORTAL_LINKS_ENABLED ? pointsFull : pointsNow;
  const stats = [
    { value: `${totalMCQs.toLocaleString()}+`, label: 'Total MCQs', color: 'from-blue-500 to-blue-700' },
    { value: `${categoryCount}`, label: 'Categories', color: 'from-purple-500 to-purple-700' },
    { value: `${subjectCount}`, label: 'Subjects', color: 'from-green-500 to-green-700' },
    { value: '100%', label: 'Free', color: 'from-orange-500 to-orange-700' },
  ];

  return (
    <section id="about" className="py-16 px-4 bg-white dark:bg-[#1e293b]">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-block px-4 py-1 bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] rounded-full text-sm font-medium mb-4">About Us</span>
            <h2 className="text-3xl md:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-6">Built for Learners,<br />Powered by Knowledge</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
              {PORTAL_LINKS_ENABLED ? "TestGenius is a dynamic MCQ portal designed to make learning measurable and rewarding. Whether you're a student preparing for exams or a professional sharpening your skills, we have the right quiz for you." : "TestGenius is a free exam-preparation website for Pakistan. Whether you are preparing for NTS, CSS, PPSC, FPSC or a university admission test, you can practice subject-wise MCQs, read preparation guides and find the latest jobs in one place."}
            </p>
            <p className="text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">
              {PORTAL_LINKS_ENABLED ? 'Our platform allows administrators to create and publish quizzes, articles, and job listings in real-time, while students get instant feedback, progress tracking, and downloadable certificates upon passing.' : 'New questions, articles and job listings are added regularly. Everything is free to use and needs no account.'}
            </p>
            <div className="space-y-3">
              {points.map((point) => (
                <div key={point} className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-[#7c3aed] flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300 text-sm">{point}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {stats.map((stat) => (
              <div key={stat.label} className={`bg-gradient-to-br ${stat.color} p-6 rounded-xl text-white text-center shadow-lg`}>
                <p className="text-3xl font-bold mb-1">{stat.value}</p>
                <p className="text-sm opacity-90">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}