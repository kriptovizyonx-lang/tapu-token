import * as dotenv from 'dotenv';
dotenv.config();

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { ListingsModule } from './listings/listings.module';
import { LocationsModule } from './locations/locations.module';
import { SourcesModule } from './sources/sources.module';
import { IngestionModule } from './ingestion/ingestion.module';
import { NormalizersModule } from './normalizers/normalizers.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),

    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USER,
      password: String(process.env.DB_PASS),
      database: process.env.DB_NAME,
      autoLoadEntities: true,
      synchronize: true,
    }),

    ListingsModule,
    LocationsModule,
    SourcesModule,
    IngestionModule,
    NormalizersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}