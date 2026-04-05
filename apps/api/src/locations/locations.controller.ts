import { Controller, Get, Query } from '@nestjs/common';
import { LocationsService } from './locations.service';

@Controller('locations')
export class LocationsController {
  constructor(private readonly service: LocationsService) {}

  @Get('cities')
  getCities() {
    return this.service.getCities();
  }

  @Get('districts')
  getDistricts(@Query('city') city: string) {
    return this.service.getDistricts(city);
  }

  @Get('neighborhoods')
  getNeighborhoods(
    @Query('city') city: string,
    @Query('district') district: string,
  ) {
    return this.service.getNeighborhoods(city, district);
  }
}