import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { RawListing } from './raw-listing.entity';
import { IngestionService } from './ingestion.service';
import { IngestionController } from './ingestion.controller';
import { IngestionTestController } from './ingestion.test.controller';
import { AutoIngestionService } from './auto-ingestion.service';

import { NormalizersModule } from '../normalizers/normalizers.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([RawListing]),
    NormalizersModule,
  ],
  controllers: [IngestionController, IngestionTestController],
  providers: [IngestionService, AutoIngestionService],
  exports: [TypeOrmModule, IngestionService],
})
export class IngestionModule {}