import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { ListingCategory } from '../enums/listing-category.enum';
import { ListingPurpose } from '../enums/listing-purpose.enum';
import { ListingSubCategory } from '../enums/listing-subcategory.enum';

@Entity('listings')
export class Listing {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ nullable: true })
  listingNo?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @Column()
  title!: string;

  @Column({ length: 1500 })
  description!: string;

  // ⚠️ string yapıyoruz (seed ile uyumlu)
  @Column()
  price!: string;

  @Column({ default: 'TRY' })
  currency!: string;

  @Column({
    type: 'enum',
    enum: ListingCategory,
  })
  category!: ListingCategory;

  @Column({
    type: 'enum',
    enum: ListingPurpose,
  })
  listingPurpose!: ListingPurpose;

  @Column({
    type: 'enum',
    enum: ListingSubCategory,
  })
  subCategory!: ListingSubCategory;

  @Column()
  country!: string;

  @Column()
  city!: string;

  @Column()
  district!: string;

  @Column()
  neighborhood!: string;

  @Column('float')
  lat!: number;

  @Column('float')
  lng!: number;

  @Column({ default: 'active' })
  status!: string;

  @Column({ nullable: true })
  coverImage?: string;

  @Column('text', { array: true, nullable: true })
  images?: string[];

  @Column({ nullable: true })
  sourcePlatform?: string;

  @Column({ nullable: true })
  sourceUrl?: string;

  @Column({ nullable: true })
  sourceType?: string;

  @Column({ default: false })
  isTokenized!: boolean;

  @Column({ nullable: true })
  blockchain?: string;

  @Column({ nullable: true })
  tokenSymbol?: string;

  @Column({ nullable: true })
  contractAddress?: string;

  @Column({ nullable: true })
  explorerUrl?: string;

  @Column({ default: 'pending' })
  verificationStatus!: string;

  @Column({ nullable: true })
  verificationNotes?: string;

  @Column({ nullable: true })
  aiRiskScore?: number;

  @Column({ nullable: true })
  aiSummary?: string;

  @Column('text', { array: true, nullable: true })
  warnings?: string[];

  @Column('jsonb', { nullable: true })
  attributes?: Record<string, any>;

  @Column({ type: 'timestamptz', nullable: true })
  lastSourceCheckedAt?: Date;
}