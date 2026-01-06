import * as THREE from 'three'

export class TextureGenerator {
  // Generate procedural Perlin noise texture
  static generatePerlinNoise(width: number = 512, height: number = 512): THREE.Texture {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')!
    const imageData = ctx.createImageData(width, height)
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const value = this.perlinNoise(x / 50, y / 50) * 255
        const index = (y * width + x) * 4
        imageData.data[index] = value
        imageData.data[index + 1] = value
        imageData.data[index + 2] = value
        imageData.data[index + 3] = 255
      }
    }
    
    ctx.putImageData(imageData, 0, 0)
    const texture = new THREE.CanvasTexture(canvas)
    texture.needsUpdate = true
    return texture
  }

  // Generate Voronoi texture
  static generateVoronoi(width: number = 512, height: number = 512, cells: number = 20): THREE.Texture {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')!
    const imageData = ctx.createImageData(width, height)
    
    // Generate random cell points
    const points: Array<{x: number, y: number}> = []
    for (let i = 0; i < cells; i++) {
      points.push({
        x: Math.random() * width,
        y: Math.random() * height
      })
    }
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let minDist = Infinity
        
        // Find closest point
        for (const point of points) {
          const dx = x - point.x
          const dy = y - point.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          minDist = Math.min(minDist, dist)
        }
        
        const value = Math.min(255, minDist * 2)
        const index = (y * width + x) * 4
        imageData.data[index] = value
        imageData.data[index + 1] = value
        imageData.data[index + 2] = value
        imageData.data[index + 3] = 255
      }
    }
    
    ctx.putImageData(imageData, 0, 0)
    const texture = new THREE.CanvasTexture(canvas)
    texture.needsUpdate = true
    return texture
  }

  // Generate fractal texture
  static generateFractal(width: number = 512, height: number = 512): THREE.Texture {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')!
    const imageData = ctx.createImageData(width, height)
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let value = 0
        let amplitude = 1
        let frequency = 1
        
        // Fractal Brownian Motion
        for (let i = 0; i < 6; i++) {
          value += this.perlinNoise(x * frequency / 100, y * frequency / 100) * amplitude
          amplitude *= 0.5
          frequency *= 2
        }
        
        value = (value + 1) * 127.5
        const index = (y * width + x) * 4
        imageData.data[index] = value
        imageData.data[index + 1] = value
        imageData.data[index + 2] = value
        imageData.data[index + 3] = 255
      }
    }
    
    ctx.putImageData(imageData, 0, 0)
    const texture = new THREE.CanvasTexture(canvas)
    texture.needsUpdate = true
    return texture
  }

  // Generate random noise texture
  static generateRandom(width: number = 512, height: number = 512): THREE.Texture {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')!
    const imageData = ctx.createImageData(width, height)
    
    for (let i = 0; i < imageData.data.length; i += 4) {
      const value = Math.random() * 255
      imageData.data[i] = value
      imageData.data[i + 1] = value
      imageData.data[i + 2] = value
      imageData.data[i + 3] = 255
    }
    
    ctx.putImageData(imageData, 0, 0)
    const texture = new THREE.CanvasTexture(canvas)
    texture.needsUpdate = true
    return texture
  }

  // Generate rust texture
  static generateRust(width: number = 512, height: number = 512): THREE.Texture {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')!
    const imageData = ctx.createImageData(width, height)
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const noise = this.perlinNoise(x / 30, y / 30)
        const r = 139 + noise * 50
        const g = 69 + noise * 30
        const b = 19 + noise * 20
        
        const index = (y * width + x) * 4
        imageData.data[index] = r
        imageData.data[index + 1] = g
        imageData.data[index + 2] = b
        imageData.data[index + 3] = 255
      }
    }
    
    ctx.putImageData(imageData, 0, 0)
    const texture = new THREE.CanvasTexture(canvas)
    texture.needsUpdate = true
    return texture
  }

  // Simple Perlin noise implementation
  private static perlinNoise(x: number, y: number): number {
    const X = Math.floor(x) & 255
    const Y = Math.floor(y) & 255
    
    x -= Math.floor(x)
    y -= Math.floor(y)
    
    const u = this.fade(x)
    const v = this.fade(y)
    
    const a = this.p[X] + Y
    const b = this.p[X + 1] + Y
    
    return this.lerp(v,
      this.lerp(u, this.grad(this.p[a], x, y), this.grad(this.p[b], x - 1, y)),
      this.lerp(u, this.grad(this.p[a + 1], x, y - 1), this.grad(this.p[b + 1], x - 1, y - 1))
    )
  }

  private static fade(t: number): number {
    return t * t * t * (t * (t * 6 - 15) + 10)
  }

  private static lerp(t: number, a: number, b: number): number {
    return a + t * (b - a)
  }

  private static grad(hash: number, x: number, y: number): number {
    const h = hash & 3
    const u = h < 2 ? x : y
    const v = h < 2 ? y : x
    return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v)
  }

  // Permutation table for Perlin noise
  private static p: number[] = [
    151, 160, 137, 91, 90, 15, 131, 13, 201, 95, 96, 53, 194, 233, 7, 225,
    140, 36, 103, 30, 69, 142, 8, 99, 37, 240, 21, 10, 23, 190, 6, 148,
    247, 120, 234, 75, 0, 26, 197, 62, 94, 252, 219, 203, 117, 35, 11, 32,
    57, 177, 33, 88, 237, 149, 56, 87, 174, 20, 125, 136, 171, 168, 68, 175,
    74, 165, 71, 134, 139, 48, 27, 166, 77, 146, 158, 231, 83, 111, 229, 122,
    60, 211, 133, 230, 220, 105, 92, 41, 55, 46, 245, 40, 244, 102, 143, 54,
    65, 25, 63, 161, 1, 216, 80, 73, 209, 76, 132, 187, 208, 89, 18, 169,
    200, 196, 135, 130, 116, 188, 159, 86, 164, 100, 109, 198, 173, 186, 3, 64,
    52, 217, 226, 250, 124, 123, 5, 202, 38, 147, 118, 126, 255, 82, 85, 212,
    207, 206, 59, 227, 47, 16, 58, 17, 182, 189, 28, 42, 223, 183, 170, 213,
    119, 248, 152, 2, 44, 154, 163, 70, 221, 153, 101, 155, 167, 43, 172, 9,
    129, 22, 39, 253, 19, 98, 108, 110, 79, 113, 224, 232, 178, 185, 112, 104,
    218, 246, 97, 228, 251, 34, 242, 193, 238, 210, 144, 12, 191, 179, 162, 241,
    81, 51, 145, 235, 249, 14, 239, 107, 49, 192, 214, 31, 181, 199, 106, 157,
    184, 84, 204, 176, 115, 121, 50, 45, 127, 4, 150, 254, 138, 236, 205, 93,
    222, 114, 67, 29, 24, 72, 243, 141, 128, 195, 78, 66, 215, 61, 156, 180,
    // Duplicate for wrapping
    151, 160, 137, 91, 90, 15, 131, 13, 201, 95, 96, 53, 194, 233, 7, 225,
    140, 36, 103, 30, 69, 142, 8, 99, 37, 240, 21, 10, 23, 190, 6, 148,
    247, 120, 234, 75, 0, 26, 197, 62, 94, 252, 219, 203, 117, 35, 11, 32,
    57, 177, 33, 88, 237, 149, 56, 87, 174, 20, 125, 136, 171, 168, 68, 175,
    74, 165, 71, 134, 139, 48, 27, 166, 77, 146, 158, 231, 83, 111, 229, 122,
    60, 211, 133, 230, 220, 105, 92, 41, 55, 46, 245, 40, 244, 102, 143, 54,
    65, 25, 63, 161, 1, 216, 80, 73, 209, 76, 132, 187, 208, 89, 18, 169,
    200, 196, 135, 130, 116, 188, 159, 86, 164, 100, 109, 198, 173, 186, 3, 64,
    52, 217, 226, 250, 124, 123, 5, 202, 38, 147, 118, 126, 255, 82, 85, 212,
    207, 206, 59, 227, 47, 16, 58, 17, 182, 189, 28, 42, 223, 183, 170, 213,
    119, 248, 152, 2, 44, 154, 163, 70, 221, 153, 101, 155, 167, 43, 172, 9,
    129, 22, 39, 253, 19, 98, 108, 110, 79, 113, 224, 232, 178, 185, 112, 104,
    218, 246, 97, 228, 251, 34, 242, 193, 238, 210, 144, 12, 191, 179, 162, 241,
    81, 51, 145, 235, 249, 14, 239, 107, 49, 192, 214, 31, 181, 199, 106, 157,
    184, 84, 204, 176, 115, 121, 50, 45, 127, 4, 150, 254, 138, 236, 205, 93,
    222, 114, 67, 29, 24, 72, 243, 141, 128, 195, 78, 66, 215, 61, 156, 180
  ]
}

// AI Texture Upscaler (simulated)
export class AITextureUpscaler {
  static async upscale(texture: THREE.Texture, targetSize: number): Promise<THREE.Texture> {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas')
      canvas.width = targetSize
      canvas.height = targetSize
      const ctx = canvas.getContext('2d')!
      
      // Get source image
      const img = texture.image
      
      // Simple bilinear upscaling (in production, use ESRGAN or similar)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, targetSize, targetSize)
      
      const upscaledTexture = new THREE.CanvasTexture(canvas)
      upscaledTexture.needsUpdate = true
      
      setTimeout(() => resolve(upscaledTexture), 1000)
    })
  }
}

// Text-to-Texture AI Generator (simulated)
export class TextToTextureAI {
  static async generate(prompt: string, width: number = 512, height: number = 512): Promise<THREE.Texture> {
    return new Promise((resolve) => {
      // In production, this would call an AI API like Stable Diffusion
      // For now, generate procedural texture based on keywords
      
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')!
      
      // Parse prompt for keywords
      const lowerPrompt = prompt.toLowerCase()
      
      if (lowerPrompt.includes('rust') || lowerPrompt.includes('metal')) {
        resolve(TextureGenerator.generateRust(width, height))
      } else if (lowerPrompt.includes('noise') || lowerPrompt.includes('cloud')) {
        resolve(TextureGenerator.generatePerlinNoise(width, height))
      } else if (lowerPrompt.includes('cell') || lowerPrompt.includes('stone')) {
        resolve(TextureGenerator.generateVoronoi(width, height))
      } else {
        resolve(TextureGenerator.generateFractal(width, height))
      }
    })
  }
}
