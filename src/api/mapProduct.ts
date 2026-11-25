import { approvedImages, isApproved, isCategory } from '@constants/catalogue';
import type { Product, ProductDto } from '@typings/product';

/** Maps a DTO to a product, or null when it is not part of the catalogue. */
export const mapProduct = (dto: ProductDto): Product | null => {
  if (!isApproved(dto.id) || !isCategory(dto.category)) return null;
  return {
    id: dto.id,
    title: dto.title,
    description: dto.description,
    category: dto.category,
    price: dto.price,
    rating: dto.rating,
    images: approvedImages(dto.id, dto.images),
  };
};

export const mapProducts = (dtos: ProductDto[]) =>
  dtos
    .map(mapProduct)
    .filter((product): product is Product => product !== null);
