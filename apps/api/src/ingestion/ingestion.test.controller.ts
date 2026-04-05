import { Controller, Post } from '@nestjs/common';
import { IngestionService } from './ingestion.service';

@Controller('ingestion-test')
export class IngestionTestController {
  constructor(private readonly ingestionService: IngestionService) {}

  @Post('demo')
  async createDemoRawListing() {
    return await this.ingestionService.upsertRawListing({
      sourceCode: 'platform_seed',
      externalId: 'demo-001',
      sourceUrl: 'https://example.com/listing/demo-001',
      title: 'Demo Ham İlan',
      city: 'İstanbul',
      district: 'Kadıköy',
      rawPrice: '1250000',
      rawCurrency: 'TRY',
      checksum: 'demo-checksum-001',
      rawData: {
        title: 'Demo Ham İlan',
        description: 'Bu kayıt ingestion ve normalize testleri için oluşturuldu.',
        category: 'real_estate',
        listingPurpose: 'sale',
        city: 'İstanbul',
        district: 'Kadıköy',
        rawPrice: '1250000',
      },
    });
  }
}