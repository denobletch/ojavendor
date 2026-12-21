import type { Business, ServiceCategory } from "@/types/marketplace";

export const popularServices = [
  "Plumber",
  "Electrician",
  "House cleaning",
  "Makeup artist",
  "Mechanic",
  "AC repair",
];

export const serviceCategories: ServiceCategory[] = [
  {
    name: "Home Services",
    description: "Plumbers, cleaners, electricians and more",
    abbreviation: "HM",
    href: "/services?category=home",
  },
  {
    name: "Auto Services",
    description: "Mechanics, car wash and auto care",
    abbreviation: "AU",
    href: "/services?category=auto",
  },
  {
    name: "Repairs & Technology",
    description: "Phone, laptop and appliance repairs",
    abbreviation: "RT",
    href: "/services?category=repairs",
  },
  {
    name: "Business & Professional",
    description: "Legal, accounting and business support",
    abbreviation: "BP",
    href: "/services?category=professional",
  },
  {
    name: "Beauty & Fashion",
    description: "Beauty, tailoring and personal style",
    abbreviation: "BF",
    href: "/services?category=beauty",
  },
  {
    name: "Transport & Logistics",
    description: "Moving, delivery and logistics services",
    abbreviation: "TL",
    href: "/services?category=transport",
  },
  {
    name: "Products & Rentals",
    description: "Find useful products and local rentals",
    abbreviation: "PR",
    href: "/services?category=products",
  },
  {
    name: "Events & Entertainment",
    description: "Make your next occasion unforgettable",
    abbreviation: "EE",
    href: "/services?category=events",
  },
];

export const featuredBusinesses: Business[] = [
  {
    name: "Ayo's Home Repairs",
    service: "Plumbing & electrical",
    location: "Lekki, Lagos",
    rating: 4.9,
    reviewCount: 128,
    priceFrom: 8000,
    initials: "AR",
    accent: "green",
    verified: true,
    keywords: ["plumber", "electrician", "home repair"],
  },
  {
    name: "The Clean Nest",
    service: "Home cleaning",
    location: "Ikeja, Lagos",
    rating: 4.8,
    reviewCount: 96,
    priceFrom: 12000,
    initials: "CN",
    accent: "yellow",
    verified: true,
    keywords: ["cleaner", "house cleaning", "deep clean"],
  },
  {
    name: "Tobi Auto Care",
    service: "Mechanic & auto care",
    location: "Yaba, Lagos",
    rating: 4.9,
    reviewCount: 74,
    priceFrom: 10000,
    initials: "TA",
    accent: "orange",
    verified: true,
    keywords: ["mechanic", "car repair", "auto repair"],
  },
];
