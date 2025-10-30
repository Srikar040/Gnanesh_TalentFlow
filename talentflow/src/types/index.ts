export interface Job {
  id: string;
  title: string;
  slug: string;
  status: 'active' | 'archived';
  tags: string[];
  order: number;
  description?: string;
  salary?: string;
  location?: string;
  company?: string;
  brandLogo?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone?: string;
  resume?: string;
  stage: CandidateStage;
  jobId: string;
  userId: string;
  appliedAt: Date;
  notes: Note[];
  avatar?: string;
}

export type CandidateStage = 
  | 'applied' 
  | 'screen' 
  | 'tech' 
  | 'offer' 
  | 'hired' 
  | 'rejected';

export interface Note {
  id: string;
  content: string;
  author: string;
  createdAt: Date;
  mentions?: string[];
  candidateId: string;
}

export interface TimelineEvent {
  id: string;
  action: string;
  timestamp: Date;
  details: string;
  userId?: string;
  userName?: string;
}

export interface Assessment {
  id: string;
  jobId: string;
  title: string;
  description?: string;
  sections: AssessmentSection[];
}

export interface AssessmentSection {
  id: string;
  title: string;
  questions: Question[];
}

export type QuestionType = 
  | 'single-choice' 
  | 'multi-choice' 
  | 'short-text' 
  | 'long-text' 
  | 'numeric' 
  | 'file';

export interface Question {
  id: string;
  type: QuestionType;
  question: string;
  required: boolean;
  options?: string[];
  min?: number;
  max?: number;
  maxLength?: number;
  conditional?: ConditionalLogic;
}

export interface ConditionalLogic {
  dependsOn: string;
  condition: any;
  showIf: boolean;
}

export interface AssessmentResponse {
  id: string;
  assessmentId: string;
  candidateId: string;
  jobId: string;
  answers: { [questionId: string]: any };
  submittedAt?: Date;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'hr' | 'candidate';
}

// Make it a proper module
export {};