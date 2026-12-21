export interface ServiceCategory {
  name: string;
  description: string;
  abbreviation: string;
  href: string;
}

export interface Business {
  name: string;
  service: string;
  location: string;
  rating: number;
  reviewCount: number;
  priceFrom: number;
  initials: string;
  accent: "green" | "yellow" | "orange";
  verified: boolean;
  keywords: string[];
}
