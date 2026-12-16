export type Role = {
  title: string;
  date: { start: string; end: string };
  description: string;
};

export type WorkItem = {
  company: string;
  url?: string;
  colorClass: string; // Tailwind text-{color} class
  logo: string;
  roles: Role[]; // newest first
};

// GoPanda: intern role promotes to full SWE on Jun 1, 2026
const gopandaPromotionDate = new Date("2026-06-03T00:00:00");
const isPromoted = new Date() >= gopandaPromotionDate;

const gopandaInternRole: Role = {
  title: "Software Engineer Intern",
  date: {
    start: "Nov 2025",
    end: isPromoted ? "May 2026" : "Present"
  },
  description: "Recruited by my Web Programming professor to join a small engineering team building production web applications. Worked across React interfaces, Node.js services, Redis, REST APIs, and relational databases."
};

const gopandaSweRole: Role = {
  title: "Software Engineer",
  date: { start: "Jun 2026", end: "Present" },
  description: "First employee, helping build the platform from scratch through launch to 25,000+ users across web, iOS, and Android. Plan and collaborate across the React web and mobile apps, backend architecture, and third-party integrations, plus code review, QA, and onboarding interns."
};

const gopandaRoles: Role[] = isPromoted
  ? [gopandaSweRole, gopandaInternRole]
  : [gopandaInternRole];

export const workExperience: WorkItem[] = [
  {
    company: "GoPanda",
    url: "http://www.gopanda.dev",
    colorClass: "purple",
    logo: "/images/logos/fortinet.png",
    roles: gopandaRoles
  },
  {
    company: "Fortinet Federal",
    url: "https://www.fortinetfederal.com/",
    colorClass: "pink",
    logo: "/images/logos/fortinet.png",
    roles: [
      {
        title: "Product Management & Cloud Intern",
        date: { start: "Jun 2025", end: "Aug 2025" },
        description:
          "Owned an end-to-end project, architecting and building a policy-compliant full-stack platform with FastAPI and Svelte that uses Terraform to orchestrate cloud infrastructure, automating firewall configuration and isolated network provisioning."
      }
    ]
  },
  {
    company: "Kite Technology Group",
    url: "http://www.kitetechgroup.com",
    colorClass: "orange",
    logo: "/images/logos/kite.png",
    roles: [
      {
        title: "Security & Operations Intern",
        date: { start: "May 2024", end: "May 2025" },
        description:
          "Monitored client infrastructure in the NOC, handling 250+ tickets a week, and supported security audits and Microsoft 365 administration."
      }
    ]
  },
  {
    company: "Self Employed",
    colorClass: "blue",
    logo: "/images/logos/nwb.png",
    roles: [
      {
        title: "Freelance Web Developer",
        date: { start: "Jan 2024", end: "May 2024" },
        description:
          "Worked with customers to create high-quality and tailored websites that promoted their company through beautiful design, optimized SEO, and performance improvements."
      }
    ]
  }
];
