import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { Listing } from './listing.entity';

@Injectable()
export class ListingsService {
  constructor(
    @InjectRepository(Listing)
    private readonly listingsRepository: Repository<Listing>,
  ) {}

  async findAll(filters?: {
    category?: string;
    subCategory?: string;
    listingPurpose?: string;
    city?: string;
    district?: string;
    neighborhood?: string;
    minPrice?: string;
    maxPrice?: string;
  }): Promise<Listing[]> {
    const qb = this.listingsRepository.createQueryBuilder('listing');

    if (filters?.category) {
      qb.andWhere('listing.category = :category', {
        category: filters.category,
      });
    }

    if (filters?.subCategory) {
      qb.andWhere('listing.subCategory = :subCategory', {
        subCategory: filters.subCategory,
      });
    }

    if (filters?.listingPurpose) {
      qb.andWhere('listing.listingPurpose = :listingPurpose', {
        listingPurpose: filters.listingPurpose,
      });
    }

    if (filters?.city) {
      qb.andWhere('LOWER(listing.city) LIKE LOWER(:city)', {
        city: '%' + filters.city + '%',
      });
    }

    if (filters?.district) {
      qb.andWhere('LOWER(listing.district) LIKE LOWER(:district)', {
        district: '%' + filters.district + '%',
      });
    }

    if (filters?.neighborhood) {
      qb.andWhere('LOWER(listing.neighborhood) LIKE LOWER(:neighborhood)', {
        neighborhood: '%' + filters.neighborhood + '%',
      });
    }

    if (filters?.minPrice && !Number.isNaN(Number(filters.minPrice))) {
      qb.andWhere('CAST(listing.price AS NUMERIC) >= :minPrice', {
        minPrice: Number(filters.minPrice),
      });
    }

    if (filters?.maxPrice && !Number.isNaN(Number(filters.maxPrice))) {
      qb.andWhere('CAST(listing.price AS NUMERIC) <= :maxPrice', {
        maxPrice: Number(filters.maxPrice),
      });
    }

    qb.orderBy('listing.createdAt', 'DESC');

    return await qb.getMany();
  }

  async findOne(id: string): Promise<Listing> {
    const listing = await this.listingsRepository.findOne({
      where: { id },
    });

    if (!listing) {
      throw new NotFoundException('İlan bulunamadı');
    }

    return listing;
  }

  async create(data: DeepPartial<Listing>): Promise<Listing> {
    const incomingImages = Array.isArray(data.images) ? data.images : [];

    const safeImages: string[] = incomingImages
      .filter((img): img is string => typeof img === 'string')
      .map((img) => img.trim())
      .filter((img) => img !== '');

    const rawCoverImage = data.coverImage;

    const coverImage: string | undefined =
      typeof rawCoverImage === 'string' && rawCoverImage.trim() !== ''
        ? rawCoverImage.trim()
        : safeImages.length > 0
          ? safeImages[0]
          : undefined;

    const rawLat = data.lat;
    const rawLng = data.lng;

    const latValue = typeof rawLat === 'number' ? rawLat : Number(rawLat ?? 0);
    const lngValue = typeof rawLng === 'number' ? rawLng : Number(rawLng ?? 0);

    const listing = this.listingsRepository.create({
      listingNo:
        typeof data.listingNo === 'string' && data.listingNo.trim() !== ''
          ? data.listingNo.trim()
          : undefined,

      title:
        typeof data.title === 'string' && data.title.trim() !== ''
          ? data.title.trim()
          : 'Başlıksız İlan',

      description:
        typeof data.description === 'string' ? data.description.trim() : '',

      price:
        data.price !== undefined && data.price !== null ? String(data.price) : '0',

      currency:
        typeof data.currency === 'string' && data.currency.trim() !== ''
          ? data.currency.trim().toUpperCase()
          : 'TRY',

      category: data.category,
      subCategory: data.subCategory,
      listingPurpose: data.listingPurpose,

      country:
        typeof data.country === 'string' && data.country.trim() !== ''
          ? data.country.trim()
          : 'Turkey',

      city:
        typeof data.city === 'string' && data.city.trim() !== ''
          ? data.city.trim()
          : '',

      district:
        typeof data.district === 'string' ? data.district.trim() : '',

      neighborhood:
        typeof data.neighborhood === 'string' && data.neighborhood.trim() !== ''
          ? data.neighborhood.trim()
          : '',

      lat: Number.isNaN(latValue) ? 0 : latValue,
      lng: Number.isNaN(lngValue) ? 0 : lngValue,

      status:
        typeof data.status === 'string' && data.status.trim() !== ''
          ? data.status.trim()
          : 'active',

      coverImage: coverImage,
      images: safeImages.length > 0 ? safeImages : undefined,

      sourcePlatform:
        typeof data.sourcePlatform === 'string' && data.sourcePlatform.trim() !== ''
          ? data.sourcePlatform.trim()
          : 'manual',

      sourceUrl:
        typeof data.sourceUrl === 'string' && data.sourceUrl.trim() !== ''
          ? data.sourceUrl.trim()
          : undefined,

      sourceType:
        typeof data.sourceType === 'string' && data.sourceType.trim() !== ''
          ? data.sourceType.trim()
          : 'user_input',

      verificationStatus:
        typeof data.verificationStatus === 'string' &&
        data.verificationStatus.trim() !== ''
          ? data.verificationStatus.trim()
          : 'unverified',

      verificationNotes:
        typeof data.verificationNotes === 'string' &&
        data.verificationNotes.trim() !== ''
          ? data.verificationNotes.trim()
          : undefined,

      isTokenized: data.isTokenized ?? false,

      blockchain:
        typeof data.blockchain === 'string' && data.blockchain.trim() !== ''
          ? data.blockchain.trim()
          : undefined,

      tokenSymbol:
        typeof data.tokenSymbol === 'string' && data.tokenSymbol.trim() !== ''
          ? data.tokenSymbol.trim()
          : undefined,

      contractAddress:
        typeof data.contractAddress === 'string' &&
        data.contractAddress.trim() !== ''
          ? data.contractAddress.trim()
          : undefined,

      explorerUrl:
        typeof data.explorerUrl === 'string' && data.explorerUrl.trim() !== ''
          ? data.explorerUrl.trim()
          : undefined,

      aiRiskScore:
        typeof data.aiRiskScore === 'number' ? data.aiRiskScore : 0,

      aiSummary:
        typeof data.aiSummary === 'string' && data.aiSummary.trim() !== ''
          ? data.aiSummary.trim()
          : undefined,

      warnings: Array.isArray(data.warnings) ? data.warnings : [],

      attributes:
        data.attributes && typeof data.attributes === 'object'
          ? data.attributes
          : {},

      lastSourceCheckedAt: data.lastSourceCheckedAt ?? new Date(),
    } as DeepPartial<Listing>);

    console.log('MANUEL ILAN CREATE DATA:', {
      title: listing.title,
      coverImage: listing.coverImage,
      images: listing.images,
    });

    return await this.listingsRepository.save(listing);
  }

  async count(): Promise<number> {
    return await this.listingsRepository.count();
  }

  async seedIfEmpty(items: DeepPartial<Listing>[]): Promise<number> {
    const total = await this.listingsRepository.count();

    if (total > 0) {
      return 0;
    }

    const created = this.listingsRepository.create(items);
    await this.listingsRepository.save(created);

    return created.length;
  }
}