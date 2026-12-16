import data from '@/data/car.json';

export interface Car {
  name: string;
  chassis: string;
  years: [number, number];
  era: string;
  body: string;
  color: string;
  tagline: string;
  summary: string;
  engine: { code: string; layout: string; displacement: number; power: string; powerHp: number; fuel: string };
  transmission: string;
  topSpeed: string;
  topSpeedKmh: number;
  zeroTo100: string;
  weight: string;
  production: number;
  image: string;
  gallery: string[];
  story: { year: string; text: string }[];
  highlights: string[];
  chapters: { id: string; title: string; text: string; image: string }[];
  interior: { image: string; title: string; text: string }[];
  materials: { image: string; title: string; text: string }[];
}

export const car = data as unknown as Car;

export const SPEC_ROWS: { label: string; value: string }[] = [
  { label: 'Годы выпуска', value: `${car.years[0]}–${car.years[1]}` },
  { label: 'Кузов', value: `${car.body}, ${car.chassis}` },
  { label: 'Двигатель', value: `${car.engine.code}, ${car.engine.layout}` },
  { label: 'Рабочий объём', value: `${car.engine.displacement.toLocaleString('ru-RU')} см³` },
  { label: 'Мощность', value: car.engine.power },
  { label: 'Питание', value: car.engine.fuel },
  { label: 'Коробка передач', value: car.transmission },
  { label: 'Максимальная скорость', value: car.topSpeed },
  { label: 'Разгон 0–100 км/ч', value: car.zeroTo100 },
  { label: 'Снаряжённая масса', value: car.weight },
  { label: 'Построено', value: `${car.production.toLocaleString('ru-RU')} экземпляров` },
];
