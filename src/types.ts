export interface Category {
  id: string;
  name: string;
  description: string | null;
  slug: string;
  parent_id?: string | null;
  updated_at?: string | null;
  created_at?: string | null;
}

export interface CategoryWithChildren extends Category {
  children: Category[];
}

export interface SubcategoryWithStats extends Category {
  stats: { total: number; easy: number; medium: number; hard: number };
}

export interface SubcategoryPoolStats {
  subcategoryId: string;
  subcategoryName: string;
  categoryId: string;
  categoryName: string;
  totalQuestions: number;
  easyCount: number;
  mediumCount: number;
  hardCount: number;
}

export interface BlogListItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  cover_image_url: string | null;
  tags: string[];
  read_time_minutes: number;
  published_at: string | null;
  created_at: string;
  comment_count?: number;
}

export type JobType = 'full-time' | 'part-time' | 'contract' | 'remote' | 'internship';

export interface JobListItem {
  id: string;
  title: string;
  slug: string;
  company: string;
  company_logo_url: string | null;
  location: string | null;
  job_type: JobType;
  salary_range: string | null;
  is_featured: boolean;
  published_at: string | null;
  created_at: string;
  expires_at?: string | null;
  apply_status?: 'open' | 'closing_soon' | 'closed' | 'expired' | null;
  comment_count?: number;
}

export interface PublicMcqOption {
  id: string;
  option_text: string;
  is_correct: boolean;
}

// One MCQ as exposed publicly (with its answer) for the server-rendered
// preview on subject pages — see fetchSubjectMcqPreview in lib/data.ts.
export interface PublicMcq {
  id: string;
  question_text: string;
  explanation: string | null;
  difficulty: 'easy' | 'medium' | 'hard' | null;
  options: PublicMcqOption[];
}

export interface QuestionListItem {
  id: string;
  question_text: string;
  difficulty: 'easy' | 'medium' | 'hard' | null;
  subcategory_id: string;
  subcategoryName: string;
  subcategorySlug: string;
  categoryId: string;
  categoryName: string;
  created_at: string;
}

export interface HomePageData {
  categoryTree: CategoryWithChildren[];
  poolStats: SubcategoryPoolStats[];
  latestBlogs: BlogListItem[];
  latestJobs: JobListItem[];
  latestQuestions: QuestionListItem[];
  usersCount: number;
  certificatesCount: number;
  avgPassRate: number;
  totalMCQs: number;
}