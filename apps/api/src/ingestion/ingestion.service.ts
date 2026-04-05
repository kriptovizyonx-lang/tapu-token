import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RawListing } from './raw-listing.entity';

@Injectable()
export class IngestionService {
  constructor(
    @InjectRepository(RawListing)
    private readonly rawListingsRepository: Repository<RawListing>,
  ) {}

  async findAll(): Promise<RawListing[]> {
    return await this.rawListingsRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async upsertRawListing(input: any): Promise<RawListing> {
    const existing = await this.rawListingsRepository.findOne({
      where: {
        sourceCode: input.sourceCode,
        externalId: input.externalId,
      },
    });

    if (existing) {
      existing.rawData = input.rawData ?? {};
      return await this.rawListingsRepository.save(existing);
    }

    const created = this.rawListingsRepository.create({
      sourceCode: input.sourceCode,
      externalId: input.externalId,
      rawData: input.rawData ?? {},
      status: 'fetched',
      fetchedAt: new Date(),
    });

    return await this.rawListingsRepository.save(created);
  }
}