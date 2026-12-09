import { allServices, categories, categoryList, contact } from "@/lib/site";

const categoryTerms: Record<string, string[]> = {
  products: [
    "microsoft", "copilot", "dynamics", "azure", "laptop", "laptops",
    "computer", "computers", "desktop", "hardware", "telephony", "phone",
    "cctv", "camera", "licensing", "license",
  ],
  "it-services": [
    "amc", "maintenance", "managed", "support", "network", "networking",
    "cabling", "spla", "website", "application",
  ],
  "cloud-services": [
    "cloud", "migration", "aws", "amazon", "azure", "backup", "disaster",
    "alibaba", "huawei", "dr",
  ],
  security: [
    "security", "sophos", "barracuda", "mimecast", "firewall", "endpoint",
    "ransomware", "phishing", "threat",
  ],
};

const serviceMatchers: { pattern: RegExp; slugs: string[] }[] = [
  { pattern: /\b(microsoft\s*)?365\b|\bo365\b|office\s*365/i, slugs: ["microsoft-365", "o365-advance-threat-protection"] },
  { pattern: /\bcopilot\b/i, slugs: ["microsoft-copilot"] },
  { pattern: /\bdynamics\b/i, slugs: ["microsoft-dynamics"] },
  { pattern: /\bazure\b/i, slugs: ["microsoft-azure-services", "azure-cloud-services"] },
  { pattern: /\baws\b|amazon/i, slugs: ["amazon-web-services"] },
  { pattern: /laptop|computer|desktop|server|hardware/i, slugs: ["computer-sales-services"] },
  { pattern: /\bcctv\b|camera/i, slugs: ["cctv-solutions", "professional-cctv-installation-company-in-dubai"] },
  { pattern: /telephony|phone system/i, slugs: ["telephony"] },
  { pattern: /\bamc\b|annual maintenance|maintenance contract/i, slugs: ["it-amc-services-get-it-annual-maintenance-contract"] },
  { pattern: /managed it|managed service/i, slugs: ["managed-it-services"] },
  { pattern: /support|technical issue|troubleshoot/i, slugs: ["expert-it-support-services-dubai", "managed-it-services"] },
  { pattern: /network|networking|cabling/i, slugs: ["structured-cabling"] },
  { pattern: /migration/i, slugs: ["migration-services"] },
  { pattern: /backup|disaster recovery|\bdraas\b/i, slugs: ["disaster-recovery-as-service-draas", "best-solutions-to-backup-your-data"] },
  { pattern: /security|sophos|barracuda|mimecast|firewall|endpoint|ransomware|phishing|threat/i, slugs: ["o365-advance-threat-protection", "mimecast-dubai", "barracuda-email-security", "sophos-security-in-dubai", "top-security-solutions-for-ransomware-dubai", "guaranteed-information-security-in-dubai"] },
];

function getRelevantCategories(query: string): string[] {
  const normalizedQuery = query.toLowerCase().replace(/rounak\s+computers?/g, "");
  return Object.entries(categoryTerms)
    .filter(([, terms]) =>
      terms.some((term) =>
        new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(
          normalizedQuery
        )
      )
    )
    .map(([category]) => category);
}

function getRelevantServiceSlugs(query: string): string[] {
  const slugs = serviceMatchers
    .filter(({ pattern }) => pattern.test(query))
    .flatMap(({ slugs }) => slugs);
  const hasSpecificCloudTopic =
    /\b(aws|amazon|azure|migration|backup|disaster|alibaba|huawei|draas)\b/i.test(query);

  if (/\bcloud\b/i.test(query) && !hasSpecificCloudTopic) {
    slugs.push(
      "amazon-web-services",
      "azure-cloud-services",
      "alibaba-cloud",
      "huawei-cloud-services",
      "disaster-recovery-as-service-draas",
      "best-solutions-to-backup-your-data",
      "migration-services"
    );
  }

  return [...new Set(slugs)];
}

export function getChatbotKnowledge(query: string): string {
  const company = [
    "Rounak Computers LLC is a UAE technology solutions company serving Dubai businesses.",
    "Website: https://rounakcomputers.com",
    "Product prices and availability must be confirmed by the sales team.",
  ];

  const relevantCategoriesForQuery = getRelevantCategories(query);
  const relevantSlugs = getRelevantServiceSlugs(query);
  const isContactQuery = /\b(contact|sales|speak|call|phone|email|whatsapp|team|human|callback)\b/i.test(query);

  const serviceSummary = relevantCategoriesForQuery.length
    ? allServices
        .filter((service) => relevantCategoriesForQuery.includes(service.category))
        .filter((service) => !relevantSlugs.length || relevantSlugs.includes(service.slug))
        .map(
          (service) =>
            `${categories[service.category].title}: ${service.title} - ${service.summary} - /${service.category}/${service.slug}`
        )
        .join("\n")
    : categoryList
        .map((category) => {
          const names = allServices
            .filter((service) => service.category === category.slug)
            .map((service) => service.title)
            .join(", ");
          return `${category.title}: ${names}`;
        })
        .join("\n");

  return [
    company.join("\n"),
    "",
    "Relevant company services:",
    serviceSummary,
    isContactQuery
      ? `Contact: ${contact.email}; ${contact.landline}; ${contact.mobile}; WhatsApp: ${contact.whatsapp}`
      : "",
  ].join("\n");
}
