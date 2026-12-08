export interface Profile {
  id: number;
  full_name: string;
  tagline: string;
  roles: string;
  status_label: string;
  availability: boolean;
  location: string;
  phone: string;
  email: string;
  github: string;
  linkedin: string;
  summary: string;
  strengths: string[];
  focus_areas: string[];
  cv_url: string;
  updated_at: string;
}

export interface Skill {
  id: number;
  category: 'technical' | 'professional';
  name: string;
  level: number;
  note: string;
  sort_order: number;
}

export interface Experience {
  id: number;
  company: string;
  role: string;
  employment_type: string;
  location: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  summary: string;
  highlights: string[];
  sort_order: number;
}

export interface Project {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  client: string;
  role: string;
  year: string;
  description: string;
  tech: string[];
  features: string[];
  image_url: string;
  demo_url: string | null;
  repo_url: string | null;
  featured: boolean;
  sort_order: number;
}

export interface Education {
  id: number;
  institution: string;
  degree: string;
  major: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  description: string;
  sort_order: number;
}

export interface Organization {
  id: number;
  name: string;
  role: string;
  focus: string;
  period: string;
  description: string;
  sort_order: number;
}

export interface Certification {
  id: number;
  title: string;
  issuer: string;
  issue_date: string;
  credential_id: string;
  description: string;
  sort_order: number;
}

export interface Message {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  created_at: string;
  is_read: boolean;
}
