// Named authors for the blog. A post's frontmatter `authorName` is matched
// against `name` here (exact match); unmatched names still render, they just
// get no title/LinkedIn enrichment and fall back to Organization JSON-LD.
//
// Why this exists: named practitioner bylines with real titles and LinkedIn
// profiles are an E-E-A-T signal (Person schema with sameAs), and they read
// as credible in a way a house byline does not.

export interface Author {
  name: string;
  title: string;
  linkedin: string;
  bio: string;
}

export const authors: Author[] = [
  {
    name: "Jay Gohel",
    title: "Head - Enterprise Relations",
    linkedin: "https://in.linkedin.com/in/jaygohel",
    bio: "Leads across enterprise sales, executive search, entrepreneurship, and business strategy, with leadership experience at Michael Page, Vodafone Idea, and Host.X. At Kalvium, he works with industry partners and employers to understand how engineering education can better respond to the realities of the modern workforce. An alumnus of IIM Kozhikode and BITS Pilani, he writes about industry-academia collaboration, the future of work, and the role AI may play in reshaping both.",
  },
  {
    name: "Ankit Singh",
    title: "Manager - Enterprise Relations",
    linkedin: "https://www.linkedin.com/in/ankitkalvi",
    bio: "Leads Kalvium's partnerships with GCCs and enterprise teams, focusing on how industry can participate more meaningfully in reimagining the future of engineering talent. Before Kalvium, he founded ventures in hemp and sustainable materials and worked across entrepreneurship, policymaking, and international relations.",
  },
  {
    name: "Rajesh Kumar B",
    title: "Co Founder, Kalvium",
    linkedin: "https://in.linkedin.com/in/rajeshkumarb",
    bio: "One of the four co-founders of Kalvium. Has spent 18 years building education businesses in India, most recently writing publicly on higher-education reform, the NEP 2020 rollout, the engineering teaching crisis, and the case for treating engineering education as an operating system rather than a content delivery problem. Arjuna Award alumnus, IIM Kozhikode (2019). Young Alumni Achiever, PSG College of Technology (2012).",
  },
  {
    name: "Deepak Venugopal",
    title: "Co Founder, Kalvium",
    linkedin: "https://in.linkedin.com/in/thehungryyogi",
    bio: "One of the four co-founders of Kalvium. Has spent his career thinking about how engineering judgement is built, what curriculum design, mentorship, and assessment have to do for a four-year programme to actually produce engineers who can ship.",
  },
  {
    name: "Anil Gulecha",
    title: "Co Founder, Kalvium",
    linkedin: "https://www.linkedin.com/in/anilgulecha/",
    bio: "One of the four co-founders of Kalvium. Previously a senior engineering leader at Google; before that at HackerRank, where he built and led the engineering team.",
  },
];

export function getAuthorByName(name: string): Author | undefined {
  return authors.find((a) => a.name === name);
}
