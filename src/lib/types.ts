export type ListingType = "rent" | "sale";

export type PropertyCategory =
  | "Apartments"
  | "Duplexes"
  | "Studios"
  | "Short-Let"
  | "Villas";

export type AvailabilityStatus = "Available" | "Rented" | "Sold";

export type VerificationStatus = "verified" | "pending" | "rejected";

export type UserRole = "user" | "staff";

export interface Property {
  id: string;
  title: string;
  listingType: ListingType;
  category: PropertyCategory;
  price: number;
  pricePeriod: "year" | "month" | "night" | "sale";
  city: "Lagos" | "Abuja";
  neighborhood: string;
  address: string;
  lat: number;
  lng: number;
  bedrooms: number;
  bathrooms: number;
  areaSqft: number;
  availability: AvailabilityStatus;
  verificationStatus: VerificationStatus;
  verifiedBy: string | null;
  verifiedAt: string | null;
  verificationNote: string;
  images: string[];
  amenities: string[];
  description: string;
  landlordName: string;
  landlordVerified: boolean;
  createdAt: string;
  createdBy: string;
}

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  signedInAt: string;
}

export interface StoredAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  title: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: "Staff" | "User";
  action: string;
  propertyId: string;
  details: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "agent";
  text: string;
  timestamp: string;
}

export interface ChatThread {
  id: string;
  propertyId: string;
  propertyTitle: string;
  neighborhood: string;
  contactName: string;
  contactRole: string;
  verified: boolean;
  messages: ChatMessage[];
}

export interface FilterState {
  search: string;
  category: "All" | "For Rent" | "For Sale" | PropertyCategory | "Verified";
  listingType: "all" | ListingType;
  city: "All" | "Lagos" | "Abuja";
  maxPrice: number;
  minBeds: number;
  minBaths: number;
  availability: "Available" | "All" | AvailabilityStatus;
}
