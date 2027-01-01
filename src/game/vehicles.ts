import type { Car } from '../types';
export function crash(car: Car, speed: number) {
  car.condition = Math.max(0, (car.condition ?? 100) - Math.ceil(Math.abs(speed) / 5));
  return car.condition ? -speed * 0.25 : 0;
}
