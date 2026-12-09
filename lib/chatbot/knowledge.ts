import { allServices, categories, contact } from "@/lib/site";
import { products } from "@/lib/products";

export function getChatbotKnowledge(): string {
  const company = [
    "Rounak Computers LLC is a UAE technology solutions company serving Dubai businesses.",
    "Website: https://rounakcomputers.com",
    `Address: ${contact.address}`,
    `Email: ${contact.email}`,
    `Phone: ${contact.landline} / ${contact.mobile}`,
  ];

  const serviceSummary = allServices
    .map((service) => `${categories[service.category].title}: ${service.title} - ${service.summary}`)
    .join("\n");

  const catalogue = products
    .map((product) => {
      const image = "";
      void image;
      return `${product.title} (${categories[product.category].title}) - ${product.summary} - /${product.category}/${product.slug} - Price: not published on the website`;
    })
    .join("\n");

  return [
    company.join("\n"),
    "",
    "Service catalogue:",
    serviceSummary,
    "",
    "Product catalogue:",
    catalogue,
  ].join("\n");
}
