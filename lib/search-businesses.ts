import type { Business } from "@/types/marketplace";

function normalize(value: string): string {
  return value.trim().toLocaleLowerCase("en-NG");
}

export function searchBusinesses(
  businesses: Business[],
  query: string,
  location: string,
): Business[] {
  const normalizedQuery = normalize(query);
  const normalizedLocation = normalize(location);

  return businesses.filter((business) => {
    const searchText = normalize(
      [business.name, business.service, ...business.keywords].join(" "),
    );
    const matchesQuery =
      !normalizedQuery ||
      normalizedQuery.split(/\s+/).every((word) => searchText.includes(word));
    const matchesLocation =
      !normalizedLocation ||
      normalize(business.location).includes(normalizedLocation);

    return matchesQuery && matchesLocation;
  });
}
