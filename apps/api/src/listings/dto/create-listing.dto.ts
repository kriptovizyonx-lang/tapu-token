import { ListingCategory } from '../../enums/listing-category.enum';
import { ListingPurpose } from '../../enums/listing-purpose.enum';
import { ListingSubCategory } from '../../enums/listing-subcategory.enum';

export class CreateListingDto {
  title: string;
  description?: string;

  price: number;
  currency?: string;

  category: ListingCategory;
  subCategory: ListingSubCategory;
  listingPurpose: ListingPurpose;

  country?: string;
  city: string;
  district?: string;
  neighborhood?: string;

  lat?: number;
  lng?: number;

  coverImage?: string;
  images?: string[];
}