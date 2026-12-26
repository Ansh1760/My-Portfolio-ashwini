import {
  Github,
  Linkedin,
  Code,
  Mail,
  MessageCircle,
  Twitter,
  Instagram,
} from "lucide-react";

const whatsappNumber = "919696901760";
const whatsappMessage = encodeURIComponent(
  "Hi Ashwini, I visited your portfolio and would like to connect regarding an opportunity."
);

const emailSubject = encodeURIComponent("Opportunity Discussion");
const emailBody = encodeURIComponent(
  "Hi Ashwini,\n\nI came across your portfolio and would like to discuss a potential opportunity.\n\nBest regards,"
);

export const socialLinks = [
  {
    id: "linkedin",
    name: "LinkedIn",
    handle: "in/infoashwini",
    description: "Professional network, career milestones, and open collaborations.",
    cta: "Connect on LinkedIn",
    url: "https://linkedin.com/in/infoashwini",
    accent: "#6EC9B8",
    Icon: Linkedin,
    isExternal: true,
  },
  {
    id: "github",
    name: "GitHub",
    handle: "@Ansh1760",
    description: "Source code, full-stack projects, and active repositories.",
    cta: "Explore GitHub",
    url: "https://github.com/Ansh1760",
    accent: "#ECEAE3",
    Icon: Github,
    isExternal: true,
  },
  {
    id: "leetcode",
    name: "LeetCode",
    handle: "@HmeWhwAXEd",
    description: "Consistent DSA practice, algorithmic thinking, and problem solving.",
    cta: "View Solutions",
    url: "https://leetcode.com/u/HmeWhwAXEd/",
    accent: "#D4A24C",
    Icon: Code,
    isExternal: true,
  },
  {
    id: "email",
    name: "Email",
    handle: "tripathiansh1760@gmail.com",
    description: "Direct inbox for internships, full-stack roles, and project inquiries.",
    cta: "Send an Email",
    url: `mailto:tripathiansh1760@gmail.com?subject=${emailSubject}&body=${emailBody}`,
    accent: "#D4A24C",
    Icon: Mail,
    isExternal: false,
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    handle: "+91 96969 01760",
    description: "Quick direct conversation for opportunities and project discussions.",
    cta: "Chat on WhatsApp",
    url: `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`,
    accent: "#6EC9B8",
    Icon: MessageCircle,
    isExternal: true,
  },
  {
    id: "twitter",
    name: "X / Twitter",
    handle: "@AnshTripathi60",
    description: "Thoughts on web development, AI tools, and building in public.",
    cta: "Follow on X",
    url: "https://twitter.com/AnshTripathi60",
    accent: "#6EC9B8",
    Icon: Twitter,
    isExternal: true,
  },
  {
    id: "instagram",
    name: "Instagram",
    handle: "@ansh.jsx",
    description: "Creative snapshots, campus media work, and developer life.",
    cta: "Visit Instagram",
    url: "https://instagram.com/ansh.jsx",
    accent: "#E06C75",
    Icon: Instagram,
    isExternal: true,
  },
];
