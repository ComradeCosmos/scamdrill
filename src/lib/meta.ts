export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} · ScamDrill` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} · ScamDrill` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
