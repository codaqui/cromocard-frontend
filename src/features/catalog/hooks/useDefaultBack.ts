import { type DefaultCategory, useDefaultCategories } from '@/features/admin';

import { useCategoriesList } from '../catalog.queries';
import type { Category } from '../catalog.types';
import type { ImageFallback } from '../components/ImageUploadField/ImageUploadField';

const OPTIONS_PAGE = { page: 1, pageSize: 100 };

interface DefaultBackSource {
  categoryId: string;
  categories: Pick<Category, 'id' | 'parentCategoryId'>[];
  defaults: Pick<DefaultCategory, 'id' | 'name' | 'backImageUrl'>[];
}

function selfAndAncestorsOf({ categoryId, categories }: DefaultBackSource): string[] {
  const chain: string[] = [];
  let currentId: string | null | undefined = categoryId;
  while (currentId && !chain.includes(currentId)) {
    chain.push(currentId);
    currentId = categories.find(({ id }) => id === currentId)?.parentCategoryId;
  }
  return chain;
}

/** Verso da franquia ou, numa subcategoria, da categoria raiz dela (CCD106, L8). */
export function defaultBackOf(source: DefaultBackSource): ImageFallback | undefined {
  const withBack = selfAndAncestorsOf(source)
    .map((id) => source.defaults.find((category) => category.id === id))
    .find((category) => category?.backImageUrl);
  if (!withBack?.backImageUrl) return undefined;
  return {
    url: withBack.backImageUrl,
    description: `Verso padrão da franquia ${withBack.name}, usado quando nenhum verso é enviado.`,
  };
}

export function useDefaultBack(categoryId: string): ImageFallback | undefined {
  const categories = useCategoriesList(OPTIONS_PAGE).data?.data ?? [];
  const defaults = useDefaultCategories().data ?? [];
  return defaultBackOf({ categoryId, categories, defaults });
}
