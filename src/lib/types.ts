export type Status = "draft" | "published";

export interface Profile {
  id?: string;
  name: string;
  headline: string;
  bio: string;
  location: string;
  email: string;
  phone: string;
  availability: string;
  githubUsername: string;
  resumeUrl: string;
  photoUrl: string | null;
  socials: { github: string; linkedin?: string; facebook?: string };
}

export interface Tag { id?: string; name: string; slug: string; }

export interface Project {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  architectureNotes: string;
  challenges: string;
  coverImageUrl: string | null;
  liveUrl: string | null;
  githubUrl: string | null;
  featured: boolean;
  status: Status;
  viewCount: number;
  sortOrder: number;
  tags: Tag[];
  createdAt?: string;
  updatedAt?: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  contentMd: string;
  coverImageUrl: string | null;
  category: string;
  tags: string[];
  status: Status;
  viewCount: number;
  publishedAt: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  proficiency: number;
  sortOrder: number;
}

export interface TimelineItem {
  id: string;
  type: "experience" | "education";
  title: string;
  organization: string;
  location: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  summary: string;
  details: string;
  sortOrder: number;
}

export interface Message {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface BlogComment {
  id: string;
  postId: string;
  postSlug?: string;
  postTitle?: string;
  authorName: string;
  body: string;
  status: "approved" | "hidden";
  createdAt: string;
}

export interface BlogEngagement {
  postId: string;
  likeCount: number;
  commentCount: number;
  comments: BlogComment[];
  setupRequired: boolean;
}

export interface Analytics {
  totalPageViews: number;
  unreadMessages: number;
  totalProjects: number;
  totalBlogPosts: number;
  totalBlogLikes: number;
  totalBlogComments: number;
  hiddenBlogComments: number;
  engagementSetupRequired: boolean;
  mostViewedProject: { title: string; slug: string; viewCount: number } | null;
}
