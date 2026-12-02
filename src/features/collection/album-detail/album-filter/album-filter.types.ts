export interface AlbumCategoryOption {
  id: string;
  name: string;
  parentCategoryId: string | null;
  ownedCount: number;
}
