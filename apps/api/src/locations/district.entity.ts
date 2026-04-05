import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { City } from './city.entity';
import { Neighborhood } from './neighborhood.entity';

@Entity()
export class District {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  cityId: string;

  @ManyToOne(() => City, (city) => city.districts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'cityId' })
  city: City;

  @OneToMany(() => Neighborhood, (neighborhood) => neighborhood.district)
  neighborhoods: Neighborhood[];
}