import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { IngestionService } from './ingestion.service';
import { RawListingNormalizerService } from '../normalizers/raw-listing-normalizer.service';

@Injectable()
export class AutoIngestionService {
  constructor(
    private readonly ingestionService: IngestionService,
    private readonly rawListingNormalizerService: RawListingNormalizerService,
  ) {}

  @Cron('*/10 * * * * *')
  async handleCron(): Promise<void> {
    console.log('AUTO INGESTION ÇALIŞTI');

    try {
      const demoDataList = [
        {
          title: 'Kadıköy Satılık Daire',
          city: 'İstanbul',
          district: 'Kadıköy',
          rawPrice: '2000000',
          lat: 40.9913,
          lng: 29.0246,
          category: 'real_estate',
          subCategory: 'apartment',
          listingPurpose: 'sale',
          description: 'Kadıköy merkezde satılık daire.',
        },
        {
          title: 'Çankaya Satılık Ofis',
          city: 'Ankara',
          district: 'Çankaya',
          rawPrice: '3500000',
          lat: 39.9179,
          lng: 32.8627,
          category: 'business',
          subCategory: 'office',
          listingPurpose: 'sale',
          description: 'Çankaya bölgesinde yatırım için uygun ofis.',
        },
        {
          title: 'Bornova Satılık Tarla',
          city: 'İzmir',
          district: 'Bornova',
          rawPrice: '1500000',
          lat: 38.4622,
          lng: 27.2177,
          category: 'land',
          subCategory: 'field',
          listingPurpose: 'sale',
          description: 'Bornova tarafında satılık tarla ilanı.',
        },
      ];

      for (const item of demoDataList) {
        const stableExternalId =
          'auto-' + item.city + '-' + item.district + '-' + item.subCategory;

        const stableSourceUrl =
          'https://example.com/auto/' +
          encodeURIComponent(item.city) +
          '/' +
          encodeURIComponent(item.district) +
          '/' +
          encodeURIComponent(item.subCategory);

        const rawListing = await this.ingestionService.upsertRawListing({
          sourceCode: 'auto_demo',
          externalId: stableExternalId,
          sourceUrl: stableSourceUrl,
          title: item.title,
          rawPrice: item.rawPrice,
          rawCurrency: 'TRY',
          city: item.city,
          district: item.district,
          rawData: {
            title: item.title,
            city: item.city,
            district: item.district,
            rawPrice: item.rawPrice,
            rawCurrency: 'TRY',
            category: item.category,
            subCategory: item.subCategory,
            listingPurpose: item.listingPurpose,
            lat: item.lat,
            lng: item.lng,
            description: item.description,
          },
        });

        console.log('RAW KAYIT:', rawListing.id);

        const listing = await this.rawListingNormalizerService.normalizeOne(
          rawListing.id,
        );

        console.log(
          'LISTING OLUŞTU:',
          listing.id,
          listing.title,
          listing.category,
          listing.subCategory,
        );
      }
    } catch (error) {
      console.error('AUTO INGESTION HATA:', error);
    }
  }
}