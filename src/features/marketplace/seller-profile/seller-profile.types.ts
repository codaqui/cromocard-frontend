export interface SellerProfile {
  storeName: string;
  storeNameEditable: boolean;
  username: string | null;
  bio: string | null;
  avatarUrl: string | null;
}

export interface UpdateSellerProfileInput {
  storeName?: string;
  bio: string | null;
  avatarUrl: string | null;
}

export interface StoredLogo {
  url: string;
  key: string;
}
