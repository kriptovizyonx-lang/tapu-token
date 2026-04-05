import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('raw_listings')
@Index(['sourceCode', 'externalId'], { unique: true })
export class RawListing {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' })
  sourceCode: string;

  @Column({ type: 'text' })
  externalId: string;

  @Column({ type: 'text', nullable: true })
  sourceUrl: string | null;

  @Column({ type: 'text', nullable: true })
  title: string | null;

  @Column({ type: 'text', nullable: true })
  city: string | null;

  @Column({ type: 'text', nullable: true })
  district: string | null;

  @Column({ type: 'numeric', nullable: true })
  rawPrice: string | null;

  @Column({ type: 'text', nullable: true })
  rawCurrency: string | null;

  @Column({ type: 'jsonb' })
  rawData: Record<string, any>;

  @Column({ type: 'text', default: 'fetched' })
  status: string;

  @Column({ type: 'text', nullable: true })
  checksum: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  fetchedAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  normalizedAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  publishedAt: Date | null;

  @Column({ type: 'text', nullable: true })
  normalizeError: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}