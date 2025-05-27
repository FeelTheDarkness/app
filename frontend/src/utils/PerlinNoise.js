// Perlin Noise implementation for terrain generation
export class PerlinNoise {
  constructor(seed = Math.random()) {
    this.seed = seed;
    this.gradients = {};
    this.memory = {};
  }

  // Generate random gradient vector
  randomGradient(ix, iy) {
    const w = 32;
    const s = w / 2;
    let a = ix;
    let b = iy;
    a *= 3284157443;
    b ^= a << s | a >>> w - s;
    b *= 1911520717;
    a ^= b << s | b >>> w - s;
    a *= 2048419325;
    const random = a * (3.14159265 / ~(~0 >>> 1));
    return { x: Math.cos(random), y: Math.sin(random) };
  }

  // Dot product of gradient and distance vectors
  dotGridGradient(ix, iy, x, y) {
    const gradient = this.randomGradient(ix, iy);
    const dx = x - ix;
    const dy = y - iy;
    return dx * gradient.x + dy * gradient.y;
  }

  // Interpolation function
  interpolate(a0, a1, w) {
    return (a1 - a0) * w + a0;
  }

  // Get noise value at coordinates
  noise(x, y) {
    const x0 = Math.floor(x);
    const x1 = x0 + 1;
    const y0 = Math.floor(y);
    const y1 = y0 + 1;

    const sx = x - x0;
    const sy = y - y0;

    const n0 = this.dotGridGradient(x0, y0, x, y);
    const n1 = this.dotGridGradient(x1, y0, x, y);
    const ix0 = this.interpolate(n0, n1, sx);

    const n2 = this.dotGridGradient(x0, y1, x, y);
    const n3 = this.dotGridGradient(x1, y1, x, y);
    const ix1 = this.interpolate(n2, n3, sx);

    return this.interpolate(ix0, ix1, sy);
  }

  // Generate octave noise (fractal)
  octaveNoise(x, y, octaves = 4, persistence = 0.5, scale = 0.1) {
    let value = 0;
    let amplitude = 1;
    let frequency = scale;
    let maxValue = 0;

    for (let i = 0; i < octaves; i++) {
      value += this.noise(x * frequency, y * frequency) * amplitude;
      maxValue += amplitude;
      amplitude *= persistence;
      frequency *= 2;
    }

    return value / maxValue;
  }
}