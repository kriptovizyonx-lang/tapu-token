import { Injectable, OnModuleInit } from '@nestjs/common';
import { ListingsService } from './listings.service';
import { listingSeedData } from './listings.seed';

@Injectable()
export class ListingsSeedService implements OnModuleInit {
  constructor(private readonly listingsService: ListingsService) {}

  async onModuleInit() {
    const insertedCount = await this.listingsService.seedIfEmpty(listingSeedData);

    if (insertedCount > 0) {
      console.log('[ListingsSeedService] Seed kayıtları eklendi:', insertedCount);
    } else {
      console.log('[ListingsSeedService] Seed atlandı, kayıtlar zaten var.');
    }
  }
}