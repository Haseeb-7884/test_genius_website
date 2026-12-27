// The founder's public profile, used by the author page (/author/muhammad-adnan), the About page,
// bylines and structured data. Only facts already approved for the About page are here.
// To add more (years of experience, exams he has prepared students for, social profiles), fill the
// optional fields below; empty fields are simply not shown.

export const AUTHOR_SLUG = 'muhammad-adnan';
export const AUTHOR_PATH = `/author/${AUTHOR_SLUG}`;

export const FOUNDER = {
  name: 'Muhammad Adnan',
  role: 'Founder, TestGenius',
  photo: '/founder.jpg' as string | null,
  qualifications: ['CMA Finalist', 'MS Project Management', 'LLB', 'MBA Finance', 'BBA'],
  // Short "about me" paragraphs in his own words. Empty = section hidden. Example:
  // 'I have been helping candidates prepare for NTS, PPSC and FPSC tests since 20XX…'
  bio: [] as string[],
  // Links to his own public profiles (LinkedIn, Facebook…). Empty = none shown.
  profiles: [] as { label: string; url: string }[],
};
