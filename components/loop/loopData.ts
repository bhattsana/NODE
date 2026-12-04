export type LoopStatus = "IN PROGRESS" | "ON TRACK" | "NEEDS FOCUS" | "Active";

export type LoopCategory =
  | "Technology"
  | "Learning"
  | "Career"
  | "Startup"
  | "Fitness"
  | "Creativity"
  | "Personal Growth"
  | "Community"
  | "Other";

export type CommitmentFrequency = "Daily" | "Weekly" | "Custom";
export type LoopVisibility = "Private" | "Community";
export type AccountabilityPreference =
  | "Work independently"
  | "Find an accountability partner later"
  | "Open to community collaboration";

export interface LoopMetric {
  id: string;
  name: string;
  targetValue: string;
  unit: string;
  description: string;
}

export interface LoopPlanMilestone {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  completed: boolean;
  order: number;
}

export interface CreatedLoop {
  id: string;
  title: string;
  description: string;
  category: LoopCategory;
  motivation: string;
  expectedOutcome: string;
  successDefinition: string;
  startDate: string;
  targetDate: string;
  duration: number;
  frequency: CommitmentFrequency;
  metrics: LoopMetric[];
  milestones: LoopPlanMilestone[];
  visibility: LoopVisibility;
  accountabilityPreference: AccountabilityPreference;
  progress: number;
  status: "Active";
  createdAt: string;
  updatedAt: string;
}

export interface LoopItem {
  id: string;
  number: string;
  title: string;
  category: string;
  progress: number;
  completedMilestones: number;
  totalMilestones: number;
  status: LoopStatus;
  nextMilestone: string;
  accent: "orange" | "silver" | "warm";
}

export interface Milestone {
  id: string;
  name: string;
  loopName: string;
  due: string;
  status: "TODAY" | "UPCOMING";
  priority: "HIGH" | "MEDIUM" | "LOW";
}

export interface ActivityItem {
  id: string;
  text: string;
  time: string;
  tone: "orange" | "silver";
}

export const loopItems: LoopItem[] = [
  {
    id: "full-stack",
    number: "01",
    title: "Master Full Stack Development",
    category: "TECH / DEVELOPMENT",
    progress: 72,
    completedMilestones: 8,
    totalMilestones: 11,
    status: "ON TRACK",
    nextMilestone: "Complete authentication module",
    accent: "orange",
  },
  {
    id: "ai-product",
    number: "02",
    title: "Build an AI Product",
    category: "AI / INNOVATION",
    progress: 45,
    completedMilestones: 5,
    totalMilestones: 10,
    status: "NEEDS FOCUS",
    nextMilestone: "Complete the prototype",
    accent: "silver",
  },
  {
    id: "problem-solving",
    number: "03",
    title: "Daily Problem Solving",
    category: "LEARNING / DSA",
    progress: 85,
    completedMilestones: 17,
    totalMilestones: 20,
    status: "IN PROGRESS",
    nextMilestone: "Complete graph algorithms",
    accent: "warm",
  },
];

export const milestones: Milestone[] = [
  {
    id: "auth",
    name: "Complete authentication module",
    loopName: "Full Stack Development",
    due: "Tomorrow",
    status: "UPCOMING",
    priority: "HIGH",
  },
  {
    id: "prototype",
    name: "Finish AI prototype",
    loopName: "AI Product",
    due: "In 3 days",
    status: "UPCOMING",
    priority: "MEDIUM",
  },
  {
    id: "graphs",
    name: "Solve 20 graph problems",
    loopName: "Daily Problem Solving",
    due: "In 5 days",
    status: "UPCOMING",
    priority: "LOW",
  },
];

export const activityItems: ActivityItem[] = [
  { id: "1", text: "Completed 3 DSA problems", time: "18 min ago", tone: "orange" },
  { id: "2", text: "Updated AI product architecture", time: "2 hrs ago", tone: "silver" },
  { id: "3", text: "Made progress on Full Stack Development", time: "Yesterday", tone: "silver" },
  { id: "4", text: "Completed a learning session", time: "Yesterday", tone: "orange" },
];

export const momentumDays = [
  { day: "M", value: 58 },
  { day: "T", value: 72 },
  { day: "W", value: 46 },
  { day: "T", value: 88 },
  { day: "F", value: 64 },
  { day: "S", value: 92 },
  { day: "S", value: 78 },
];
