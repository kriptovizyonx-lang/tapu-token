import { DataSource } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import { City } from './city.entity';
import { District } from './district.entity';
import { Neighborhood } from './neighborhood.entity';

const AppDataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: 'postgres',
  database: 'tapu_token',
  entities: [City, District, Neighborhood],
  synchronize: true,
});

function toTitleCaseTr(value: string): string {
  return value
    .toLocaleLowerCase('tr-TR')
    .split(' ')
    .filter((part) => part.trim() !== '')
    .map((part) => {
      const first = part.charAt(0).toLocaleUpperCase('tr-TR');
      const rest = part.slice(1);
      return first + rest;
    })
    .join(' ');
}

async function seed() {
  await AppDataSource.initialize();

  const cityRepo = AppDataSource.getRepository(City);
  const districtRepo = AppDataSource.getRepository(District);
  const neighborhoodRepo = AppDataSource.getRepository(Neighborhood);

  const filePath = path.resolve(__dirname, 'data', 'turkey.json');
  console.log('JSON yolu:', filePath);

  const raw = fs.readFileSync(filePath, 'utf-8');
  const data = JSON.parse(raw) as Record<string, Record<string, string[]>>;

  console.log('Toplam il sayısı:', Object.keys(data).length);

  await AppDataSource.query('DELETE FROM neighborhood');
  await AppDataSource.query('DELETE FROM district');
  await AppDataSource.query('DELETE FROM city');

  await AppDataSource.query(`
  TRUNCATE TABLE neighborhood, district, city RESTART IDENTITY CASCADE;
`);

  for (const [cityName, districts] of Object.entries(data)) {
    const normalizedCityName = toTitleCaseTr(cityName);

    const city = cityRepo.create({
      name: normalizedCityName,
    });
    const savedCity = await cityRepo.save(city);

    for (const [districtName, neighborhoods] of Object.entries(districts)) {
      const normalizedDistrictName = toTitleCaseTr(districtName);

      const district = districtRepo.create({
        name: normalizedDistrictName,
        cityId: savedCity.id,
      });
      const savedDistrict = await districtRepo.save(district);

      for (const neighborhoodName of neighborhoods) {
        const normalizedNeighborhoodName = toTitleCaseTr(neighborhoodName);

        const neighborhood = neighborhoodRepo.create({
          name: normalizedNeighborhoodName,
          districtId: savedDistrict.id,
        });
        await neighborhoodRepo.save(neighborhood);
      }
    }

    console.log('Tamamlanan il: ' + normalizedCityName);
  }

  console.log('Seed tamamlandi');
  await AppDataSource.destroy();
}

seed().catch(async (error) => {
  console.error('Seed hata:', error);

  if (AppDataSource.isInitialized) {
    await AppDataSource.destroy();
  }
});