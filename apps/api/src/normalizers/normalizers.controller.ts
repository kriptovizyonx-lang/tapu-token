import { Controller, Param, Post } from '@nestjs/common';
import { RawListingNormalizerService } from './raw-listing-normalizer.service';

@Controller('normalizers')
export class NormalizersController {
  constructor(
    private readonly rawListingNormalizerService: RawListingNormalizerService,
  ) {}

  @Post('raw-listing/:id')
  async normalizeOne(@Param('id') id: string) {
    return await this.rawListingNormalizerService.normalizeOne(id);
  }
}