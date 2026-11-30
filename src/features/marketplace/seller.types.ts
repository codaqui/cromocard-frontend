export interface SellerLocation {
  city: string;
  state: string;
}

export interface SellerSummary {
  id: string;
  username: string | null;
  location: SellerLocation | null;
}
