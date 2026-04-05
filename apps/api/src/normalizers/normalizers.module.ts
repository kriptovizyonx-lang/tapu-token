import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { RawListing } from '../ingestion/raw-listing.entity';
import { Listing } from '../listings/listing.entity';

import { RawListingNormalizerService } from './raw-listing-normalizer.service';
import { NormalizersController } from './normalizers.controller';

@Module({
  imports: [TypeOrmModule.forFeature([RawListing, Listing])],
  controllers: [NormalizersController],
  providers: [RawListingNormalizerService],
  exports: [RawListingNormalizerService],
})
export class NormalizersModule {}