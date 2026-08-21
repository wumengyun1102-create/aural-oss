export interface TemplateQuestion {
  text: string;
  description?: string;
  type: "OPEN_ENDED" | "SINGLE_CHOICE" | "MULTIPLE_CHOICE" | "CODING" | "WHITEBOARD";
  options?: unknown;
  order: number;
  probeOnShort?: boolean;
  isRequired?: boolean;
}

export interface InterviewTemplate {
  id: string;
  title: string;
  description: string;
  objective: string;
  icon: string;
  aiTone: "CASUAL" | "PROFESSIONAL" | "FORMAL" | "FRIENDLY";
  followUpDepth: "LIGHT" | "MODERATE" | "DEEP";
  assessmentCriteria: { name: string; description: string }[];
  chatEnabled: boolean;
  voiceEnabled: boolean;
  videoEnabled: boolean;
  timeLimitMinutes?: number;
  questions: TemplateQuestion[];
}

export const INTERVIEW_TEMPLATES: InterviewTemplate[] = [];
