import { Injectable, OnModuleInit } from '@nestjs/common';
import { SourcesService } from './sources.service';
import { sourceSeedData } from './sources.seed';

@Injectable()
export class SourcesSeedService implements OnModuleInit {
  constructor(private readonly sourcesService: SourcesService) {}

  async onModuleInit(): Promise<void> {
    const insertedCount = await this.sourcesService.seedIfEmpty(sourceSeedData);

    if (insertedCount > 0) {
      console.log('[SourcesSeedService] Seed kaynakları eklendi:', insertedCount);
    } else {
      console.log('[SourcesSeedService] Seed atlandı, kaynaklar zaten var.');
    }
  }
}