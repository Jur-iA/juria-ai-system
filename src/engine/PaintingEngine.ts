import * as THREE from 'three';
import { BrushSettings } from '../stores/useAppStore';

export class PaintingEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private textureWidth: number;
  private textureHeight: number;
  private lastPaintPos: THREE.Vector2 | null = null;

  constructor(width: number = 2048, height: number = 2048) {
    this.textureWidth = width;
    this.textureHeight = height;
    this.canvas = document.createElement('canvas');
    this.canvas.width = width;
    this.canvas.height = height;
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: true })!;

    // Initialize with white
    this.ctx.fillStyle = 'white';
    this.ctx.fillRect(0, 0, width, height);
  }

  public paintStroke(
    uv: THREE.Vector2,
    brushSettings: BrushSettings,
    channels: ('albedo' | 'roughness' | 'metallic' | 'normal')[]
  ): Map<string, THREE.Texture> {
    const x = uv.x * this.textureWidth;
    const y = (1 - uv.y) * this.textureHeight;

    const textures = new Map<string, THREE.Texture>();

    // Paint on each channel simultaneously
    for (const channel of channels) {
      let channelCanvas: HTMLCanvasElement;

      if (channel === 'albedo') {
        channelCanvas = this.paintAlbedo(x, y, brushSettings);
      } else if (channel === 'roughness') {
        channelCanvas = this.paintRoughness(x, y, brushSettings);
      } else if (channel === 'metallic') {
        channelCanvas = this.paintMetallic(x, y, brushSettings);
      } else if (channel === 'normal') {
        channelCanvas = this.paintNormal(x, y, brushSettings);
      } else {
        continue;
      }

      const texture = new THREE.CanvasTexture(channelCanvas);
      texture.needsUpdate = true;
      textures.set(channel, texture);
    }

    // Interpolate between last position and current for smooth strokes
    if (this.lastPaintPos && brushSettings.spacing > 0) {
      const dist = Math.sqrt(
        (x - this.lastPaintPos.x) ** 2 + (y - this.lastPaintPos.y) ** 2
      );
      const steps = Math.ceil(dist / (brushSettings.size * brushSettings.spacing));

      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const interpX = this.lastPaintPos.x + (x - this.lastPaintPos.x) * t;
        const interpY = this.lastPaintPos.y + (y - this.lastPaintPos.y) * t;

        for (const channel of channels) {
          if (channel === 'albedo') {
            this.paintAlbedo(interpX, interpY, brushSettings);
          } else if (channel === 'roughness') {
            this.paintRoughness(interpX, interpY, brushSettings);
          } else if (channel === 'metallic') {
            this.paintMetallic(interpX, interpY, brushSettings);
          } else if (channel === 'normal') {
            this.paintNormal(interpX, interpY, brushSettings);
          }
        }
      }
    }

    this.lastPaintPos = new THREE.Vector2(x, y);

    return textures;
  }

  private paintAlbedo(x: number, y: number, brush: BrushSettings): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = this.textureWidth;
    canvas.height = this.textureHeight;
    const ctx = canvas.getContext('2d')!;

    ctx.drawImage(this.canvas, 0, 0);

    const radius = brush.size / 2;
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);

    const centerAlpha = brush.opacity * brush.flow;
    const edgeAlpha = brush.hardness * centerAlpha;

    const color = `rgb(${Math.floor(brush.color.r * 255)}, ${Math.floor(brush.color.g * 255)}, ${Math.floor(brush.color.b * 255)})`;

    gradient.addColorStop(0, this.setAlpha(color, centerAlpha));
    gradient.addColorStop(brush.hardness, this.setAlpha(color, edgeAlpha));
    gradient.addColorStop(1, this.setAlpha(color, 0));

    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);

    // Update main canvas
    this.ctx.drawImage(canvas, 0, 0);

    return canvas;
  }

  private paintRoughness(x: number, y: number, brush: BrushSettings): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = this.textureWidth;
    canvas.height = this.textureHeight;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = 'rgb(128, 128, 128)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const radius = brush.size / 2;
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);

    const value = Math.floor(brush.roughnessValue * 255);
    const centerAlpha = brush.opacity * brush.flow;
    const edgeAlpha = brush.hardness * centerAlpha;

    const color = `rgb(${value}, ${value}, ${value})`;

    gradient.addColorStop(0, this.setAlpha(color, centerAlpha));
    gradient.addColorStop(brush.hardness, this.setAlpha(color, edgeAlpha));
    gradient.addColorStop(1, this.setAlpha(color, 0));

    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);

    return canvas;
  }

  private paintMetallic(x: number, y: number, brush: BrushSettings): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = this.textureWidth;
    canvas.height = this.textureHeight;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = 'rgb(0, 0, 0)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const radius = brush.size / 2;
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);

    const value = Math.floor(brush.metallicValue * 255);
    const centerAlpha = brush.opacity * brush.flow;
    const edgeAlpha = brush.hardness * centerAlpha;

    const color = `rgb(${value}, ${value}, ${value})`;

    gradient.addColorStop(0, this.setAlpha(color, centerAlpha));
    gradient.addColorStop(brush.hardness, this.setAlpha(color, edgeAlpha));
    gradient.addColorStop(1, this.setAlpha(color, 0));

    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);

    return canvas;
  }

  private paintNormal(x: number, y: number, brush: BrushSettings): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = this.textureWidth;
    canvas.height = this.textureHeight;
    const ctx = canvas.getContext('2d')!;

    // Default normal map color (pointing up)
    ctx.fillStyle = 'rgb(128, 128, 255)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const radius = brush.size / 2;

    // Create a bump effect in the normal map
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > radius) continue;

        const falloff = 1 - (dist / radius);
        const strength = falloff * brush.opacity * brush.flow;

        const height = Math.cos(falloff * Math.PI) * strength;

        const nx = -dx / radius;
        const ny = -dy / radius;
        const nz = 1.0;

        const len = Math.sqrt(nx * nx + ny * ny + nz * nz);

        const r = Math.floor(((nx / len) * 0.5 + 0.5) * 255);
        const g = Math.floor(((ny / len) * 0.5 + 0.5) * 255);
        const b = Math.floor(((nz / len) * 0.5 + 0.5) * 255);

        ctx.fillStyle = this.setAlpha(`rgb(${r}, ${g}, ${b})`, strength);
        ctx.fillRect(x + dx, y + dy, 1, 1);
      }
    }

    return canvas;
  }

  private setAlpha(color: string, alpha: number): string {
    return color.replace('rgb', 'rgba').replace(')', `, ${alpha})`);
  }

  public projectDecal(
    uv: THREE.Vector2,
    decalImage: HTMLImageElement,
    size: number,
    rotation: number = 0
  ): THREE.Texture {
    const x = uv.x * this.textureWidth;
    const y = (1 - uv.y) * this.textureHeight;

    this.ctx.save();
    this.ctx.translate(x, y);
    this.ctx.rotate(rotation);
    this.ctx.drawImage(
      decalImage,
      -size / 2,
      -size / 2,
      size,
      size
    );
    this.ctx.restore();

    return new THREE.CanvasTexture(this.canvas);
  }

  public fill(color: THREE.Color): THREE.Texture {
    this.ctx.fillStyle = `rgb(${Math.floor(color.r * 255)}, ${Math.floor(color.g * 255)}, ${Math.floor(color.b * 255)})`;
    this.ctx.fillRect(0, 0, this.textureWidth, this.textureHeight);
    return new THREE.CanvasTexture(this.canvas);
  }

  public getTexture(): THREE.Texture {
    return new THREE.CanvasTexture(this.canvas);
  }

  public clearStroke() {
    this.lastPaintPos = null;
  }

  public resize(width: number, height: number) {
    this.textureWidth = width;
    this.textureHeight = height;
    this.canvas.width = width;
    this.canvas.height = height;
  }
}
