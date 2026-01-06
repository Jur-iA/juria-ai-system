import * as THREE from 'three';
import { MaterialLayer } from '../stores/useAppStore';

export class SmartMaterialSystem {
  private aoTexture: THREE.Texture | null = null;
  private curvatureTexture: THREE.Texture | null = null;
  private positionTexture: THREE.Texture | null = null;

  constructor() {}

  public generateAOMap(mesh: THREE.Mesh, resolution: number = 512): THREE.Texture {
    const geometry = mesh.geometry;
    if (!geometry.attributes.position) {
      throw new Error('Mesh has no position attribute');
    }

    const canvas = document.createElement('canvas');
    canvas.width = resolution;
    canvas.height = resolution;
    const ctx = canvas.getContext('2d')!;

    // Generate AO using ray casting
    const raycaster = new THREE.Raycaster();
    const positions = geometry.attributes.position;
    const normals = geometry.attributes.normal;
    const uvs = geometry.attributes.uv;

    const imageData = ctx.createImageData(resolution, resolution);

    for (let y = 0; y < resolution; y++) {
      for (let x = 0; x < resolution; x++) {
        const u = x / resolution;
        const v = y / resolution;

        // Find closest vertex to UV coordinate
        let closestIndex = 0;
        let minDist = Infinity;

        for (let i = 0; i < uvs.count; i++) {
          const uu = uvs.getX(i);
          const vv = uvs.getY(i);
          const dist = Math.sqrt((u - uu) ** 2 + (v - vv) ** 2);
          if (dist < minDist) {
            minDist = dist;
            closestIndex = i;
          }
        }

        const px = positions.getX(closestIndex);
        const py = positions.getY(closestIndex);
        const pz = positions.getZ(closestIndex);

        const nx = normals.getX(closestIndex);
        const ny = normals.getY(closestIndex);
        const nz = normals.getZ(closestIndex);

        const origin = new THREE.Vector3(px, py, pz);
        const normal = new THREE.Vector3(nx, ny, nz);

        // Sample multiple directions
        let occlusion = 0;
        const samples = 16;

        for (let s = 0; s < samples; s++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(Math.random());

          const direction = new THREE.Vector3(
            Math.sin(phi) * Math.cos(theta),
            Math.sin(phi) * Math.sin(theta),
            Math.cos(phi)
          );

          // Align with normal
          direction.applyAxisAngle(new THREE.Vector3(1, 0, 0), Math.asin(normal.y));
          direction.applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(normal.x, normal.z));

          raycaster.set(origin.clone().add(normal.clone().multiplyScalar(0.001)), direction);
          const intersects = raycaster.intersectObject(mesh);

          if (intersects.length > 0 && intersects[0].distance < 0.5) {
            occlusion += 1.0 / samples;
          }
        }

        const ao = 1.0 - occlusion;
        const idx = (y * resolution + x) * 4;
        imageData.data[idx] = ao * 255;
        imageData.data[idx + 1] = ao * 255;
        imageData.data[idx + 2] = ao * 255;
        imageData.data[idx + 3] = 255;
      }
    }

    ctx.putImageData(imageData, 0, 0);
    const texture = new THREE.CanvasTexture(canvas);
    this.aoTexture = texture;
    return texture;
  }

  public generateCurvatureMap(mesh: THREE.Mesh, resolution: number = 512): THREE.Texture {
    const geometry = mesh.geometry;
    const canvas = document.createElement('canvas');
    canvas.width = resolution;
    canvas.height = resolution;
    const ctx = canvas.getContext('2d')!;

    const positions = geometry.attributes.position;
    const normals = geometry.attributes.normal;
    const uvs = geometry.attributes.uv;

    const imageData = ctx.createImageData(resolution, resolution);

    for (let y = 0; y < resolution; y++) {
      for (let x = 0; x < resolution; x++) {
        const u = x / resolution;
        const v = y / resolution;

        let closestIndex = 0;
        let minDist = Infinity;

        for (let i = 0; i < uvs.count; i++) {
          const uu = uvs.getX(i);
          const vv = uvs.getY(i);
          const dist = Math.sqrt((u - uu) ** 2 + (v - vv) ** 2);
          if (dist < minDist) {
            minDist = dist;
            closestIndex = i;
          }
        }

        // Calculate curvature based on normal variation
        const nx = normals.getX(closestIndex);
        const ny = normals.getY(closestIndex);
        const nz = normals.getZ(closestIndex);

        let curvature = 0;
        const neighborRadius = 5;

        for (let dy = -neighborRadius; dy <= neighborRadius; dy++) {
          for (let dx = -neighborRadius; dx <= neighborRadius; dx++) {
            if (dx === 0 && dy === 0) continue;

            const sx = Math.max(0, Math.min(resolution - 1, x + dx));
            const sy = Math.max(0, Math.min(resolution - 1, y + dy));
            const su = sx / resolution;
            const sv = sy / resolution;

            let sClosestIndex = 0;
            let sMinDist = Infinity;

            for (let i = 0; i < uvs.count; i++) {
              const uu = uvs.getX(i);
              const vv = uvs.getY(i);
              const dist = Math.sqrt((su - uu) ** 2 + (sv - vv) ** 2);
              if (dist < sMinDist) {
                sMinDist = dist;
                sClosestIndex = i;
              }
            }

            const snx = normals.getX(sClosestIndex);
            const sny = normals.getY(sClosestIndex);
            const snz = normals.getZ(sClosestIndex);

            const dot = nx * snx + ny * sny + nz * snz;
            curvature += 1.0 - dot;
          }
        }

        curvature /= ((neighborRadius * 2 + 1) ** 2 - 1);
        curvature = Math.max(0, Math.min(1, curvature * 5));

        const idx = (y * resolution + x) * 4;
        imageData.data[idx] = curvature * 255;
        imageData.data[idx + 1] = curvature * 255;
        imageData.data[idx + 2] = curvature * 255;
        imageData.data[idx + 3] = 255;
      }
    }

    ctx.putImageData(imageData, 0, 0);
    const texture = new THREE.CanvasTexture(canvas);
    this.curvatureTexture = texture;
    return texture;
  }

  public applySmartLayer(
    baseTexture: THREE.Texture,
    layer: MaterialLayer,
    aoMap: THREE.Texture,
    curvatureMap: THREE.Texture
  ): THREE.Texture {
    const canvas = document.createElement('canvas');
    canvas.width = baseTexture.image.width;
    canvas.height = baseTexture.image.height;
    const ctx = canvas.getContext('2d')!;

    ctx.drawImage(baseTexture.image, 0, 0);

    const baseImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const aoCanvas = document.createElement('canvas');
    const aoCtx = aoCanvas.getContext('2d')!;
    aoCanvas.width = aoMap.image.width;
    aoCanvas.height = aoMap.image.height;
    aoCtx.drawImage(aoMap.image, 0, 0);
    const aoImageData = aoCtx.getImageData(0, 0, aoCanvas.width, aoCanvas.height);

    const curvCanvas = document.createElement('canvas');
    const curvCtx = curvCanvas.getContext('2d')!;
    curvCanvas.width = curvatureMap.image.width;
    curvCanvas.height = curvatureMap.image.height;
    curvCtx.drawImage(curvatureMap.image, 0, 0);
    const curvImageData = curvCtx.getImageData(0, 0, curvCanvas.width, curvCanvas.height);

    const layerPattern = this.generateLayerPattern(layer.type, canvas.width, canvas.height);

    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const idx = (y * canvas.width + x) * 4;

        const ao = aoImageData.data[idx] / 255;
        const curv = curvImageData.data[idx] / 255;

        let mask = 1.0;

        // Apply AO influence
        if (layer.type === 'dirt' || layer.type === 'rust') {
          mask *= 1.0 - ao * layer.aoInfluence;
        }

        // Apply curvature influence
        if (layer.type === 'wear') {
          mask *= curv * layer.curvatureInfluence;
        }

        mask *= layer.opacity * layerPattern[idx / 4];

        const layerColor = this.getLayerColor(layer.type, x, y);

        baseImageData.data[idx] = this.blendColor(
          baseImageData.data[idx],
          layerColor[0],
          mask,
          layer.blendMode
        );
        baseImageData.data[idx + 1] = this.blendColor(
          baseImageData.data[idx + 1],
          layerColor[1],
          mask,
          layer.blendMode
        );
        baseImageData.data[idx + 2] = this.blendColor(
          baseImageData.data[idx + 2],
          layerColor[2],
          mask,
          layer.blendMode
        );
      }
    }

    ctx.putImageData(baseImageData, 0, 0);
    return new THREE.CanvasTexture(canvas);
  }

  private generateLayerPattern(type: string, width: number, height: number): Float32Array {
    const pattern = new Float32Array(width * height);

    for (let i = 0; i < pattern.length; i++) {
      if (type === 'dirt') {
        pattern[i] = Math.random() * 0.5 + 0.5;
      } else if (type === 'rust') {
        const noise = this.perlinNoise(i % width, Math.floor(i / width));
        pattern[i] = noise * 0.7 + 0.3;
      } else if (type === 'wear') {
        pattern[i] = Math.random() > 0.7 ? 1.0 : 0.0;
      } else {
        pattern[i] = 1.0;
      }
    }

    return pattern;
  }

  private perlinNoise(x: number, y: number): number {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;

    x -= Math.floor(x);
    y -= Math.floor(y);

    const u = this.fade(x);
    const v = this.fade(y);

    const hash = (x: number, y: number) => {
      return ((x * 374761393 + y * 668265263) & 0x7fffffff) / 0x7fffffff;
    };

    const a = hash(X, Y);
    const b = hash(X + 1, Y);
    const c = hash(X, Y + 1);
    const d = hash(X + 1, Y + 1);

    return this.lerp(v, this.lerp(u, a, b), this.lerp(u, c, d));
  }

  private fade(t: number): number {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  private lerp(t: number, a: number, b: number): number {
    return a + t * (b - a);
  }

  private getLayerColor(type: string, x: number, y: number): [number, number, number] {
    switch (type) {
      case 'dirt':
        return [60 + Math.random() * 30, 50 + Math.random() * 20, 40 + Math.random() * 15];
      case 'rust':
        return [150 + Math.random() * 50, 70 + Math.random() * 30, 30 + Math.random() * 20];
      case 'wear':
        return [200 + Math.random() * 55, 200 + Math.random() * 55, 200 + Math.random() * 55];
      default:
        return [128, 128, 128];
    }
  }

  private blendColor(base: number, layer: number, mask: number, mode: string): number {
    base /= 255;
    layer /= 255;

    let result = base;

    switch (mode) {
      case 'multiply':
        result = base * layer;
        break;
      case 'overlay':
        result = base < 0.5 ? 2 * base * layer : 1 - 2 * (1 - base) * (1 - layer);
        break;
      case 'screen':
        result = 1 - (1 - base) * (1 - layer);
        break;
      default:
        result = layer;
    }

    return Math.round((base * (1 - mask) + result * mask) * 255);
  }
}
