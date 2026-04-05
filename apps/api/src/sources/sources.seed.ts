import { DeepPartial } from 'typeorm';
import { Source } from './source.entity';

export const sourceSeedData: DeepPartial<Source>[] = [
  {
    code: 'platform_seed',
    name: 'Platform Seed Verisi',
    baseUrl: 'http://localhost:3000',
    type: 'seed',
    isActive: true,
    config: {
      mode: 'local',
      description: 'Geliştirme aşaması için başlangıç veri kaynağı',
    },
  },
];