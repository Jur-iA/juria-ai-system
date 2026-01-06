import * as tf from '@tensorflow/tfjs';

export class TextureUpscaler {
  private model: tf.LayersModel | null = null;

  constructor() {
    this.initializeModel();
  }

  private async initializeModel() {
    // In production, this would load a real ESRGAN model
    // For now, we'll create a simple upscaling CNN
    this.model = tf.sequential({
      layers: [
        tf.layers.conv2d({
          inputShape: [null, null, 3],
          filters: 64,
          kernelSize: 3,
          padding: 'same',
          activation: 'relu',
        }),
        tf.layers.conv2d({
          filters: 64,
          kernelSize: 3,
          padding: 'same',
          activation: 'relu',
        }),
        tf.layers.conv2d({
          filters: 64,
          kernelSize: 3,
          padding: 'same',
          activation: 'relu',
        }),
        tf.layers.upSampling2d({ size: [2, 2] }),
        tf.layers.conv2d({
          filters: 64,
          kernelSize: 3,
          padding: 'same',
          activation: 'relu',
        }),
        tf.layers.upSampling2d({ size: [2, 2] }),
        tf.layers.conv2d({
          filters: 32,
          kernelSize: 3,
          padding: 'same',
          activation: 'relu',
        }),
        tf.layers.conv2d({
          filters: 3,
          kernelSize: 3,
          padding: 'same',
          activation: 'sigmoid',
        }),
      ],
    });
  }

  public async upscale(imageData: ImageData, scale: number = 4): Promise<ImageData> {
    if (!this.model) {
      await this.initializeModel();
    }

    return await tf.tidy(() => {
      // Convert ImageData to tensor
      const tensor = tf.browser.fromPixels(imageData);
      const normalized = tensor.div(255.0);
      const batched = normalized.expandDims(0);

      // Simple bicubic upscaling (fallback if model isn't loaded)
      const upscaled = tf.image.resizeBilinear(
        batched,
        [imageData.height * scale, imageData.width * scale]
      );

      // Apply sharpening filter
      const sharpened = this.applySharpen(upscaled);

      // Convert back to ImageData
      const squeezed = sharpened.squeeze();
      const scaled = squeezed.mul(255);
      const uint8 = scaled.cast('int32');

      const width = imageData.width * scale;
      const height = imageData.height * scale;
      const data = new Uint8ClampedArray(uint8.dataSync());

      return new ImageData(data, width, height);
    });
  }

  private applySharpen(tensor: tf.Tensor4D): tf.Tensor4D {
    const kernel = tf.tensor4d([
      [
        [[0, 0, 0], [0, 0, 0], [0, 0, 0]],
        [[-1, -1, -1], [-1, -1, -1], [-1, -1, -1]],
        [[0, 0, 0], [0, 0, 0], [0, 0, 0]],
      ],
      [
        [[-1, -1, -1], [-1, -1, -1], [-1, -1, -1]],
        [[9, 9, 9], [9, 9, 9], [9, 9, 9]],
        [[-1, -1, -1], [-1, -1, -1], [-1, -1, -1]],
      ],
      [
        [[0, 0, 0], [0, 0, 0], [0, 0, 0]],
        [[-1, -1, -1], [-1, -1, -1], [-1, -1, -1]],
        [[0, 0, 0], [0, 0, 0], [0, 0, 0]],
      ],
    ]);

    return tf.conv2d(tensor, kernel, 1, 'same') as tf.Tensor4D;
  }

  public dispose() {
    if (this.model) {
      this.model.dispose();
    }
  }
}

export class TextToTextureGenerator {
  private initialized = false;

  constructor() {
    this.initialize();
  }

  private async initialize() {
    // In production, this would load a Stable Diffusion or similar model
    // For now, we'll use procedural generation based on keywords
    this.initialized = true;
  }

  public async generateTexture(
    prompt: string,
    width: number = 1024,
    height: number = 1024
  ): Promise<{
    albedo: ImageData;
    normal: ImageData;
    roughness: ImageData;
    metallic: ImageData;
  }> {
    const keywords = this.extractKeywords(prompt.toLowerCase());

    return {
      albedo: await this.generateAlbedo(keywords, width, height),
      normal: await this.generateNormal(keywords, width, height),
      roughness: await this.generateRoughness(keywords, width, height),
      metallic: await this.generateMetallic(keywords, width, height),
    };
  }

  private extractKeywords(prompt: string): {
    material: string;
    color: string;
    pattern: string;
  } {
    const materials = ['metal', 'wood', 'stone', 'fabric', 'leather', 'plastic', 'concrete', 'rust', 'dragon'];
    const colors = ['red', 'blue', 'green', 'yellow', 'black', 'white', 'brown', 'grey', 'orange', 'purple'];
    const patterns = ['rough', 'smooth', 'scratched', 'worn', 'polished', 'dirty', 'clean', 'aged'];

    let material = 'metal';
    let color = 'grey';
    let pattern = 'rough';

    for (const mat of materials) {
      if (prompt.includes(mat)) {
        material = mat;
        break;
      }
    }

    for (const col of colors) {
      if (prompt.includes(col)) {
        color = col;
        break;
      }
    }

    for (const pat of patterns) {
      if (prompt.includes(pat)) {
        pattern = pat;
        break;
      }
    }

    return { material, color, pattern };
  }

  private async generateAlbedo(
    keywords: { material: string; color: string; pattern: string },
    width: number,
    height: number
  ): Promise<ImageData> {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;

    const baseColor = this.getColorFromKeyword(keywords.color);
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, width, height);

    const imageData = ctx.getImageData(0, 0, width, height);

    // Add procedural noise based on material
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;

        const noise = this.generateNoise(x, y, keywords.material);
        const variation = this.getVariation(keywords.pattern);

        imageData.data[idx] *= 1 + (noise * variation);
        imageData.data[idx + 1] *= 1 + (noise * variation);
        imageData.data[idx + 2] *= 1 + (noise * variation);
      }
    }

    return imageData;
  }

  private async generateNormal(
    keywords: { material: string; color: string; pattern: string },
    width: number,
    height: number
  ): Promise<ImageData> {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = 'rgb(128, 128, 255)';
    ctx.fillRect(0, 0, width, height);

    const imageData = ctx.getImageData(0, 0, width, height);

    const scale = keywords.pattern === 'smooth' ? 0.1 : 0.5;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;

        const height1 = this.generateNoise(x, y, keywords.material);
        const height2 = this.generateNoise(x + 1, y, keywords.material);
        const height3 = this.generateNoise(x, y + 1, keywords.material);

        const dx = (height2 - height1) * scale;
        const dy = (height3 - height1) * scale;

        const nx = -dx;
        const ny = -dy;
        const nz = 1.0;

        const len = Math.sqrt(nx * nx + ny * ny + nz * nz);

        imageData.data[idx] = Math.floor(((nx / len) * 0.5 + 0.5) * 255);
        imageData.data[idx + 1] = Math.floor(((ny / len) * 0.5 + 0.5) * 255);
        imageData.data[idx + 2] = Math.floor(((nz / len) * 0.5 + 0.5) * 255);
      }
    }

    return imageData;
  }

  private async generateRoughness(
    keywords: { material: string; color: string; pattern: string },
    width: number,
    height: number
  ): Promise<ImageData> {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;

    const baseRoughness = keywords.pattern === 'smooth' ? 0.2 :
                         keywords.pattern === 'polished' ? 0.1 : 0.7;

    const value = Math.floor(baseRoughness * 255);
    ctx.fillStyle = `rgb(${value}, ${value}, ${value})`;
    ctx.fillRect(0, 0, width, height);

    const imageData = ctx.getImageData(0, 0, width, height);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        const noise = this.generateNoise(x * 0.1, y * 0.1, 'roughness') * 0.2;
        const val = Math.floor((baseRoughness + noise) * 255);

        imageData.data[idx] = val;
        imageData.data[idx + 1] = val;
        imageData.data[idx + 2] = val;
      }
    }

    return imageData;
  }

  private async generateMetallic(
    keywords: { material: string; color: string; pattern: string },
    width: number,
    height: number
  ): Promise<ImageData> {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;

    const baseMetallic = keywords.material === 'metal' ? 1.0 : 0.0;

    const value = Math.floor(baseMetallic * 255);
    ctx.fillStyle = `rgb(${value}, ${value}, ${value})`;
    ctx.fillRect(0, 0, width, height);

    return ctx.getImageData(0, 0, width, height);
  }

  private getColorFromKeyword(color: string): string {
    const colorMap: { [key: string]: string } = {
      red: '#cc3333',
      blue: '#3366cc',
      green: '#33cc66',
      yellow: '#cccc33',
      black: '#1a1a1a',
      white: '#eeeeee',
      brown: '#8b4513',
      grey: '#808080',
      gray: '#808080',
      orange: '#ff8833',
      purple: '#9933cc',
    };

    return colorMap[color] || '#808080';
  }

  private generateNoise(x: number, y: number, seed: string): number {
    const hash = (x: number, y: number) => {
      let h = seed.charCodeAt(0) || 1;
      for (let i = 0; i < seed.length; i++) {
        h = ((h << 5) - h + seed.charCodeAt(i)) | 0;
      }
      return ((x * 374761393 + y * 668265263 + h) & 0x7fffffff) / 0x7fffffff;
    };

    const X = Math.floor(x);
    const Y = Math.floor(y);

    const fx = x - X;
    const fy = y - Y;

    const a = hash(X, Y);
    const b = hash(X + 1, Y);
    const c = hash(X, Y + 1);
    const d = hash(X + 1, Y + 1);

    const u = fx * fx * (3.0 - 2.0 * fx);
    const v = fy * fy * (3.0 - 2.0 * fy);

    return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
  }

  private getVariation(pattern: string): number {
    switch (pattern) {
      case 'smooth':
        return 0.05;
      case 'rough':
        return 0.3;
      case 'worn':
        return 0.4;
      case 'scratched':
        return 0.35;
      default:
        return 0.2;
    }
  }
}
