export interface SkillMatch {
  skillName: string;
  category: "Technical" | "Workflow / Management" | "Soft Skills" | "Tools / Platforms" | string;
}

export interface FinalRecommendation {
  recommendationStatus: "Strong Shortlist" | "Proceed to Interview" | "Hold for Future Roles" | "Not a Match" | string;
  summary: string;
  actionableFeedback: string[];
}

export interface RoleAnalysis {
  jobTitleMatched: string;
  yearsOfExperienceMatched: string;
}

export interface ScreenResult {
  matchScore: number;
  matchingSkills: SkillMatch[];
  missingSkills: SkillMatch[];
  strengths: string[];
  weaknesses: string[];
  finalRecommendation: FinalRecommendation;
  roleAnalysis: RoleAnalysis;
}

export interface RecentScreen {
  id: string;
  timestamp: string;
  roleName: string;
  candidateName: string;
  matchScore: number;
  status: string;
  result: ScreenResult;
}
