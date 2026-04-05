import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { RawListing } from '../ingestion/raw-listing.entity';
import { Listing } from '../listings/listing.entity';

@Injectable()
export class RawListingNormalizerService {
  constructor(
    @InjectRepository(RawListing)
    private readonly rawListingsRepository: Repository<RawListing>,
    @InjectRepository(Listing)
    private readonly listingsRepository: Repository<Listing>,
  ) {}

  async normalizeOne(rawListingId: string): Promise<Listing> {
    const rawListing = await this.rawListingsRepository.findOne({
      where: { id: rawListingId },
    });

    if (!rawListing) {
      throw new NotFoundException('Raw listing bulunamadı');
    }

    const rawData = (rawListing.rawData ?? {}) as Record<string, any>;

    const normalizedCategory = this.normalizeCategory(
      this.pickFirstFilled(rawData.category, 'real_estate'),
    );

    const normalizedPurpose = this.normalizePurpose(
      this.pickFirstFilled(rawData.listingPurpose, 'sale'),
    );

    const normalizedSubCategory = this.normalizeSubCategory(
      normalizedCategory,
      this.pickFirstFilled(rawData.subCategory, ''),
    );

    const normalizedPrice = this.normalizePrice(
      this.pickFirstFilled(rawData.rawPrice, rawData.price, rawListing.rawPrice, 0),
    );

    const normalizedCurrency = this.normalizeCurrency(
      this.pickFirstFilled(
        rawData.rawCurrency,
        rawData.currency,
        rawListing.rawCurrency,
        'TRY',
      ),
    );

    const normalizedTitle = this.normalizeText(
      this.pickFirstFilled(rawData.title, rawListing.title),
      'Başlıksız İlan',
    );

    const normalizedDescription = this.normalizeText(
      this.pickFirstFilled(rawData.description),
      'Açıklama bulunmuyor.',
    );

    const normalizedCity = this.normalizeText(
      this.pickFirstFilled(rawData.city, rawListing.city),
      '',
    );

    const normalizedDistrict = this.normalizeText(
      this.pickFirstFilled(rawData.district, rawListing.district),
      '',
    );

    const normalizedNeighborhood = this.normalizeNullableText(
      this.pickFirstFilled(rawData.neighborhood),
    );

    const lat = this.normalizeNumber(this.pickFirstFilled(rawData.lat), 0);
    const lng = this.normalizeNumber(this.pickFirstFilled(rawData.lng), 0);

    let existingListing: Listing | null = null;

    if (rawListing.sourceUrl) {
      existingListing = await this.listingsRepository.findOne({
        where: {
          sourcePlatform: rawListing.sourceCode ?? 'unknown_source',
          sourceUrl: rawListing.sourceUrl,
        },
      });
    }

    const listing = existingListing ?? this.listingsRepository.create();

    listing.title = normalizedTitle;
    listing.description = normalizedDescription;
    listing.price = String(normalizedPrice);
    listing.currency = normalizedCurrency;

    listing.category = normalizedCategory as any;
    listing.listingPurpose = normalizedPurpose as any;
    listing.subCategory = normalizedSubCategory as any;

    listing.country = 'Turkey';
    listing.city = normalizedCity;
    listing.district = normalizedDistrict;
    listing.neighborhood = normalizedNeighborhood ?? '';

    listing.lat = lat;
    listing.lng = lng;

    listing.status = 'active';

    listing.coverImage =
      this.normalizeNullableText(this.pickFirstFilled(rawData.coverImage)) ?? undefined;

    listing.sourcePlatform = rawListing.sourceCode ?? 'unknown_source';
    listing.sourceUrl = rawListing.sourceUrl ?? undefined;
    listing.sourceType = 'raw_ingestion';

    listing.verificationStatus = 'unverified';
    listing.verificationNotes = undefined;

    listing.isTokenized = false;
    listing.blockchain = undefined;
    listing.tokenSymbol = undefined;
    listing.contractAddress = undefined;
    listing.explorerUrl = undefined;

    listing.aiRiskScore = 0;
    listing.aiSummary = undefined;
    listing.warnings = [];

    listing.attributes = {
      rawListingId: rawListing.id,
      externalId: rawListing.externalId,
      originalCategory: rawData.category ?? undefined,
      originalListingPurpose: rawData.listingPurpose ?? undefined,
      originalSubCategory: rawData.subCategory ?? undefined,
      rawTitle: rawData.title ?? undefined,
      rawCity: rawData.city ?? undefined,
      rawDistrict: rawData.district ?? undefined,
      rawPrice: rawData.rawPrice ?? rawData.price ?? undefined,
      rawLat: rawData.lat ?? undefined,
      rawLng: rawData.lng ?? undefined,
    };

    listing.lastSourceCheckedAt = new Date();

    return await this.listingsRepository.save(listing);
  }

  private pickFirstFilled(...values: any[]): any {
    for (const value of values) {
      if (value === null || value === undefined) {
        continue;
      }

      if (typeof value === 'string' && value.trim() === '') {
        continue;
      }

      return value;
    }

    return undefined;
  }

  private normalizeCategory(value: any): string {
    const input = String(value ?? '').trim().toLowerCase();

    const allowed = [
      'real_estate',
      'vehicle',
      'land',
      'mining',
      'energy',
      'agriculture',
      'business',
      'collectible',
    ];

    if (allowed.includes(input)) {
      return input;
    }

    return 'real_estate';
  }

  private normalizePurpose(value: any): string {
    const input = String(value ?? '').trim().toLowerCase();

    const map: Record<string, string> = {
      sale: 'sale',
      satilik: 'sale',
      rent: 'rent',
      kiralik: 'rent',
      transfer: 'sale',
      devren: 'sale',
      daily: 'rent',
      daily_rent: 'rent',
    };

    return map[input] ?? 'sale';
  }

  private normalizeSubCategory(category: string, value: any): string {
    const input = String(value ?? '').trim().toLowerCase();

    if (category === 'real_estate') {
      const allowed = ['apartment', 'villa', 'office', 'shop', 'warehouse'];
      if (allowed.includes(input)) return input;
      return 'apartment';
    }

    if (category === 'vehicle') {
      const allowed = ['car', 'motorcycle', 'truck', 'tractor'];
      if (allowed.includes(input)) return input;
      return 'car';
    }

    if (category === 'land') {
      const allowed = ['field', 'garden', 'farm_land', 'zoned_land'];
      if (allowed.includes(input)) return input;
      return 'zoned_land';
    }

    if (category === 'energy') {
      const allowed = ['solar_plant', 'wind_plant'];
      if (allowed.includes(input)) return input;
      return 'solar_plant';
    }

    if (category === 'agriculture') {
      const allowed = ['farm', 'greenhouse'];
      if (allowed.includes(input)) return input;
      return 'farm';
    }

    if (category === 'business') {
      const allowed = ['shop', 'hotel', 'income_building'];
      if (allowed.includes(input)) return input;
      return 'shop';
    }

    if (category === 'collectible') {
      const allowed = ['art', 'classic_car'];
      if (allowed.includes(input)) return input;
      return 'art';
    }

    if (category === 'mining') {
      const allowed = [
        'gold_mine',
        'silver_mine',
        'marble_quarry',
        'stone_quarry',
        'lithium_field',
      ];
      if (allowed.includes(input)) return input;
      return 'gold_mine';
    }

    return 'apartment';
  }

  private normalizePrice(value: any): number {
    if (value === null || value === undefined) {
      return 0;
    }

    const cleaned = String(value).replace(/[^\d.,-]/g, '').replace(',', '.');
    const parsed = Number(cleaned);

    if (Number.isNaN(parsed)) {
      return 0;
    }

    return parsed;
  }

  private normalizeCurrency(value: any): string {
    const input = String(value ?? '').trim().toUpperCase();

    if (input === 'TRY' || input === 'TL') {
      return 'TRY';
    }

    if (input === 'USD' || input === 'EUR') {
      return input;
    }

    return 'TRY';
  }

  private normalizeText(value: any, fallback: string): string {
    const text = String(value ?? '').trim();
    return text === '' ? fallback : text;
  }

  private normalizeNullableText(value: any): string | undefined {
    const text = String(value ?? '').trim();
    return text === '' ? undefined : text;
  }

  private normalizeNumber(value: any, fallback: number): number {
    const parsed = Number(value);
    return Number.isNaN(parsed) ? fallback : parsed;
  }
}