import { Body, Controller, Get, Post } from '@nestjs/common';
import { IngestionService } from './ingestion.service';

@Controller('ingestion')
export class IngestionController {
  constructor(private readonly ingestionService: IngestionService) {}

  @Get('raw-listings')
  async findAll() {
    return await this.ingestionService.findAll();
  }

  @Post('raw-listings')
  async createRawListing(@Body() body: any) {
    return await this.ingestionService.upsertRawListing({
      sourceCode: body.sourceCode,
      externalId: body.externalId,
      sourceUrl: body.sourceUrl,
      title: body.title,
      city: body.city,
      district: body.district,
      rawPrice: body.rawPrice,
      rawCurrency: body.rawCurrency,
      rawData: body.rawData ?? {},
      checksum: body.checksum,
    });
  }
}