export type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  pay: string;
  schedule: string;
  minAge: number;
  category: string;
  tags: string[];
  posted: string;
  remote: boolean;
  description: string;
  responsibilities: string[];
  requirements: string[];
  perks: string[];
  hoursPerWeek: number;
  accent: "coral" | "mint" | "sky" | "amber";
};
