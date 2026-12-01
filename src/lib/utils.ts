import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function genUniqueId(): string {
  const dateStr = Date
    .now()
    .toString(36); 

  const randomStr = Math
    .random()
    .toString(36)
    .substring(2, 8);

  return `${dateStr}-${randomStr}`;
}

function getRandomInt(max: number) {
  return Math.floor(Math.random() * max);
}

export function uniqueRandom(size: number, amount: number): number[] {
  const safeSize = Math.max(0, Math.floor(size));
  const clampedAmount = Math.max(0, Math.min(Math.floor(amount), safeSize));
  const indices = Array.from({ length: safeSize }, (_, i) => i);

  for (let i = 0; i < clampedAmount; i++) {
    const j = i + getRandomInt(safeSize - i);
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  return indices.slice(0, clampedAmount);
}

