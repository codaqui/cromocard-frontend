export interface PublicProfile {
  id: string;
  username: string | null;
  location: { city: string; state: string } | null;
  memberSince: string;
  isSeller: boolean;
  payoutVerified: boolean;
  completedSales: number;
  activeListings: number;
}
