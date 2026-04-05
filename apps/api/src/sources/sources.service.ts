import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { Source } from './source.entity';

@Injectable()
export class SourcesService {
  constructor(
    @InjectRepository(Source)
    private readonly sourcesRepository: Repository<Source>,
  ) {}

  async findAll(): Promise<Source[]> {
    return await this.sourcesRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async count(): Promise<number> {
    return await this.sourcesRepository.count();
  }

  async create(data: DeepPartial<Source>): Promise<Source> {
    const source = this.sourcesRepository.create(data);
    return await this.sourcesRepository.save(source);
  }

  async seedIfEmpty(items: DeepPartial<Source>[]): Promise<number> {
    const total = await this.sourcesRepository.count();

    if (total > 0) {
      return 0;
    }

    const created = this.sourcesRepository.create(items);
    await this.sourcesRepository.save(created);

    return created.length;
  }
}