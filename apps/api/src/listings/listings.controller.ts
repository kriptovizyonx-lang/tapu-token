import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ListingsService } from './listings.service';

@Controller('listings')
export class ListingsController {
  constructor(private readonly listingsService: ListingsService) {}

  @Get()
  findAll(
    @Query('category') category?: string,
    @Query('subCategory') subCategory?: string,
    @Query('listingPurpose') listingPurpose?: string,
    @Query('city') city?: string,
    @Query('district') district?: string,
    @Query('neighborhood') neighborhood?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
  ) {
    return this.listingsService.findAll({
      category,
      subCategory,
      listingPurpose,
      city,
      district,
      neighborhood,
      minPrice,
      maxPrice,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.listingsService.findOne(id);
  }

 @Post()
create(@Body() body: any) {
  return this.listingsService.create(body);
}
}