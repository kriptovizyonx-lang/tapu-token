import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { District } from './district.entity';

@Entity()
export class Neighborhood {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  districtId: string;

  @ManyToOne(() => District, (district) => district.neighborhoods, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'districtId' })
  district: District;
}