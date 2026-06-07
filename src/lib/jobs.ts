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

export const JOBS: Job[] = [
  {
    id: "barista-bloom",
    title: "Weekend barista assistant",
    company: "Bloom Café",
    location: "Downtown · 1.2 mi",
    pay: "$14/hr + tips",
    schedule: "Sat–Sun · 9am–1pm",
    minAge: 14,
    category: "Hospitality",
    tags: ["Training provided", "Tips", "Walking distance"],
    posted: "2d",
    remote: false,
    hoursPerWeek: 8,
    accent: "coral",
    description:
      "Help our weekend regulars start their day right. You'll learn espresso basics, restock pastries, and keep the café feeling like home. We hire teens with zero experience — what we care about is curiosity and kindness.",
    responsibilities: [
      "Greet customers and take simple orders",
      "Restock pastries and clear tables between rushes",
      "Shadow a senior barista to learn steaming and pours",
    ],
    requirements: [
      "Available Saturday OR Sunday mornings",
      "Comfortable on your feet for 4 hours with breaks",
      "Working papers if under 16 (we'll help you file)",
    ],
    perks: ["Free drinks on shift", "Tip pool", "Reference letter after 90 days"],
  },
  {
    id: "social-indie",
    title: "Junior social media helper",
    company: "Indie Studio",
    location: "Remote",
    pay: "$18/hr",
    schedule: "Flexible · 6 hrs/wk",
    minAge: 16,
    category: "Creative",
    tags: ["Remote", "Portfolio building", "Async-friendly"],
    posted: "1d",
    remote: true,
    hoursPerWeek: 6,
    accent: "mint",
    description:
      "We make short-form video for indie musicians. Help us script TikToks, cut reels in CapCut, and pitch caption ideas. Great fit for a teen who already lives on the platforms and wants real published work for their portfolio.",
    responsibilities: [
      "Draft 3 caption options per post for our review",
      "Cut vertical edits from existing footage",
      "Track trends weekly and pitch 2 ideas",
    ],
    requirements: [
      "Active on at least TikTok or Instagram",
      "Comfortable with CapCut or willing to learn",
      "Reliable async communication on weekdays",
    ],
    perks: ["Published credits", "Quarterly bonus on viral posts", "Mentorship from senior editor"],
  },
  {
    id: "library-buddy",
    title: "Library reading buddy",
    company: "Westside Library",
    location: "Westside · 0.8 mi",
    pay: "$12/hr",
    schedule: "After school · 4 hrs/wk",
    minAge: 14,
    category: "Tutoring",
    tags: ["Volunteer-friendly", "Quiet environment", "Resume booster"],
    posted: "5d",
    remote: false,
    hoursPerWeek: 4,
    accent: "sky",
    description:
      "Read with kids ages 6–9 in our after-school program. You'll be paired with the same 2–3 kids each week so they build trust with you. Background-checked librarian on site at all times.",
    responsibilities: [
      "Read aloud and listen as kids read back",
      "Log progress on a simple iPad form",
      "Help with picture-book crafts on Fridays",
    ],
    requirements: [
      "Patient with beginner readers",
      "Parental consent if under 16",
      "One-page intro letter (we'll help you write it)",
    ],
    perks: ["Quiet study time on slow days", "Library card upgrade", "Counts toward service hours"],
  },
  {
    id: "dog-walker",
    title: "Neighborhood dog walker",
    company: "Happy Tails",
    location: "Eastside · 2 mi",
    pay: "$15/hr",
    schedule: "Weekday afternoons · 5 hrs/wk",
    minAge: 14,
    category: "Outdoor",
    tags: ["Outdoor", "Flexible route", "Repeat clients"],
    posted: "3d",
    remote: false,
    hoursPerWeek: 5,
    accent: "amber",
    description:
      "Walk friendly dogs in safe, familiar loops after school. We start you with one dog at a time and only expand once you and the pup are comfortable. All routes are pre-approved with the family.",
    responsibilities: [
      "Pick up and drop off dogs on time",
      "Send a short photo update mid-walk",
      "Keep walks within approved routes",
    ],
    requirements: [
      "Comfortable with medium-sized dogs",
      "Phone with GPS for check-ins",
      "Parental consent if under 16",
    ],
    perks: ["Cash tips common", "Build repeat clientele", "Outdoor time daily"],
  },
  {
    id: "math-tutor",
    title: "Online math tutor (Pre-Algebra)",
    company: "BrightMinds",
    location: "Remote",
    pay: "$20/hr",
    schedule: "Evenings · 6 hrs/wk",
    minAge: 16,
    category: "Tutoring",
    tags: ["Remote", "Background-checked employer", "Recurring"],
    posted: "6h",
    remote: true,
    hoursPerWeek: 6,
    accent: "sky",
    description:
      "Tutor middle-schoolers in pre-algebra over our supervised video platform. Sessions are recorded for safety. Strong fit if you scored 90%+ in your own pre-algebra class.",
    responsibilities: [
      "Run 45-minute sessions twice a week per student",
      "Send a 3-line recap to parents after each session",
      "Flag any concerns to our staff coordinator",
    ],
    requirements: [
      "Strong own grade in pre-algebra",
      "Quiet space for video sessions",
      "Comfortable on camera",
    ],
    perks: ["Paid training week", "$5 bonus per 5-star review", "Flexible scheduling"],
  },
  {
    id: "camp-helper",
    title: "Summer camp counselor helper",
    company: "Summer Days",
    location: "Riverside",
    pay: "$16/hr",
    schedule: "Summer · 25 hrs/wk",
    minAge: 15,
    category: "Hospitality",
    tags: ["Seasonal", "Team environment", "Outdoor"],
    posted: "1w",
    remote: false,
    hoursPerWeek: 25,
    accent: "coral",
    description:
      "Support lead counselors with day camp for ages 6–10. Games, crafts, lunch supervision, and a lot of sunscreen. Great first real job with structure and a clear team.",
    responsibilities: [
      "Lead small-group games under counselor supervision",
      "Help with snack and lunch transitions",
      "Track campers during field trips",
    ],
    requirements: [
      "Available full summer weeks",
      "CPR certified or willing to certify (we pay for it)",
      "Background-check forms signed by guardian",
    ],
    perks: ["Free camp t-shirts", "End-of-summer bonus", "Strong reference for college apps"],
  },
];

export function getJob(id: string) {
  return JOBS.find((j) => j.id === id);
}

const APPLIED_KEY = "teenconnect.applied.v1";

export function getApplied(): string[] {
  try {
    return JSON.parse(localStorage.getItem(APPLIED_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function applyToJob(id: string) {
  const list = getApplied();
  if (!list.includes(id)) list.push(id);
  localStorage.setItem(APPLIED_KEY, JSON.stringify(list));
}
