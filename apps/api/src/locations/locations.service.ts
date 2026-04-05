import { Injectable } from '@nestjs/common';
import turkeyData from './data/turkey.json';

type TurkeyMap = Record<string, Record<string, string[]>>;

@Injectable()
export class LocationsService {
  private readonly priorityCities = ['İstanbul', 'Ankara', 'İzmir'];

  private getTurkeyMap(): TurkeyMap {
    return turkeyData as TurkeyMap;
  }

  private normalizeText(value: string): string {
    return value.trim().toLocaleLowerCase('tr-TR').replace(/i̇/g, 'i');
  }

  private toTitleCase(value: string): string {
    return value
      .split(' ')
      .map((part) => {
        if (!part) {
          return part;
        }

        return (
          part.charAt(0).toLocaleUpperCase('tr-TR') +
          part.slice(1).toLocaleLowerCase('tr-TR')
        );
      })
      .join(' ');
  }

  private findCityKey(cityName: string): string | null {
    const data = this.getTurkeyMap();
    const cityKeys = Object.keys(data);

    const matchedKey =
      cityKeys.find(
        (key) => this.normalizeText(key) === this.normalizeText(cityName),
      ) ?? null;

    return matchedKey;
  }

  private findDistrictKey(cityKey: string, districtName: string): string | null {
    const data = this.getTurkeyMap();
    const districtMap = data[cityKey] ?? {};
    const districtKeys = Object.keys(districtMap);

    const matchedKey =
      districtKeys.find(
        (key) => this.normalizeText(key) === this.normalizeText(districtName),
      ) ?? null;

    return matchedKey;
  }

  async getCities() {
    const data = this.getTurkeyMap();

    const allCities = Object.keys(data).map((cityName, index) => {
      return {
        id: String(index + 1).padStart(2, '0'),
        name: this.toTitleCase(cityName),
      };
    });

    const priorityCities = this.priorityCities
      .map((priorityName) =>
        allCities.find(
          (city) =>
            this.normalizeText(city.name) === this.normalizeText(priorityName),
        ),
      )
      .filter(
        (
          city,
        ): city is {
          id: string;
          name: string;
        } => Boolean(city),
      );

    const otherCities = allCities
      .filter(
        (city) =>
          !this.priorityCities.some(
            (priorityName) =>
              this.normalizeText(priorityName) === this.normalizeText(city.name),
          ),
      )
      .sort((a, b) => a.name.localeCompare(b.name, 'tr'));

    return [...priorityCities, ...otherCities];
  }

  async getDistricts(cityName: string) {
    const data = this.getTurkeyMap();
    const cityKey = this.findCityKey(cityName);

    if (!cityKey) {
      return [];
    }

    const districtMap = data[cityKey] ?? {};

    return Object.keys(districtMap)
      .map((districtName, index) => {
        return {
          id: cityKey + '-' + String(index + 1).padStart(3, '0'),
          name: this.toTitleCase(districtName),
          cityId: cityKey,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  }

  async getNeighborhoods(cityName: string, districtName: string) {
    const data = this.getTurkeyMap();
    const cityKey = this.findCityKey(cityName);

    if (!cityKey) {
      return [];
    }

    const districtKey = this.findDistrictKey(cityKey, districtName);

    if (!districtKey) {
      return [];
    }

    const neighborhoods = data[cityKey]?.[districtKey] ?? [];

    return neighborhoods
      .map((name, index) => {
        return {
          id:
            cityKey +
            '-' +
            districtKey +
            '-' +
            String(index + 1).padStart(4, '0'),
          name: this.toTitleCase(name),
          districtId: districtKey,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  }
}