import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LocationsController } from './locations.controller';
import { LocationsService } from './locations.service';
import { City } from './city.entity';
import { District } from './district.entity';
import { Neighborhood } from './neighborhood.entity';

@Module({
  imports: [TypeOrmModule.forFeature([City, District, Neighborhood])],
  controllers: [LocationsController],
  providers: [LocationsService],
})
export class LocationsModule {}