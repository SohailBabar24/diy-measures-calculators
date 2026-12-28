/**
 * Basic geometry used by many material calculators. Units are whatever the
 * caller passes in, as long as they are consistent (all feet, or all metres).
 * Source: standard Euclidean geometry (area of a rectangle = length × width;
 * volume of a rectangular prism = length × width × height).
 */
import { assertFiniteNonNegative } from '../units';

export function rectangleArea(length: number, width: number): number {
  assertFiniteNonNegative(length, 'length');
  assertFiniteNonNegative(width, 'width');
  return length * width;
}

export function rectangularVolume(length: number, width: number, depth: number): number {
  assertFiniteNonNegative(depth, 'depth');
  return rectangleArea(length, width) * depth;
}

/** Area of a circle from its diameter: π × (d ÷ 2)². */
export function circleArea(diameter: number): number {
  assertFiniteNonNegative(diameter, 'diameter');
  return Math.PI * (diameter / 2) ** 2;
}

/** Area of a triangle from its base and perpendicular height: ½ × base × height. */
export function triangleArea(base: number, height: number): number {
  assertFiniteNonNegative(base, 'base');
  assertFiniteNonNegative(height, 'height');
  return (base * height) / 2;
}
