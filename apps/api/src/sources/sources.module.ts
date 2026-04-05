import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Source } from './source.entity';
import { SourcesService } from './sources.service';
import { SourcesSeedService } from './sources.seed.service';

@Module({
  imports: [TypeOrmModule.forFeature([Source])],
  providers: [SourcesService, SourcesSeedService],
  exports: [TypeOrmModule, SourcesService],
})
export class SourcesModule {}