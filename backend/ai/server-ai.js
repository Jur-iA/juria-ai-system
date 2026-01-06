const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { Server } = require('socket.io');
const http = require('http');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

const upload = multer({ storage: multer.memoryStorage() });

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('liveLink:update', (data) => {
    socket.broadcast.emit('liveLink:modelUpdated', data);
  });

  socket.on('texture:update', (data) => {
    socket.broadcast.emit('texture:updated', data);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

app.post('/api/ai/upscale', upload.single('image'), async (req, res) => {
  try {
    const scale = parseInt(req.body.scale) || 4;
    const imageBuffer = req.file.buffer;

    const upscaledImage = await simulateUpscaling(imageBuffer, scale);

    res.json({
      success: true,
      message: 'Texture upscaled successfully',
      image: upscaledImage.toString('base64'),
      originalSize: imageBuffer.length,
      upscaledSize: upscaledImage.length,
      scale: scale
    });
  } catch (error) {
    console.error('Upscaling error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post('/api/ai/text-to-texture', async (req, res) => {
  try {
    const { prompt, width = 1024, height = 1024 } = req.body;

    if (!prompt) {
      return res.status(400).json({
        success: false,
        error: 'Prompt is required'
      });
    }

    const textures = await generateTextureFromText(prompt, width, height);

    res.json({
      success: true,
      message: 'Textures generated successfully',
      textures: {
        albedo: textures.albedo.toString('base64'),
        normal: textures.normal.toString('base64'),
        roughness: textures.roughness.toString('base64'),
        metallic: textures.metallic.toString('base64')
      },
      prompt: prompt
    });
  } catch (error) {
    console.error('Text-to-texture error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post('/api/livelink/unreal', (req, res) => {
  try {
    const { modelData, textures } = req.body;

    io.emit('liveLink:unreal', { modelData, textures });

    res.json({
      success: true,
      message: 'Model synced to Unreal Engine'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post('/api/livelink/unity', (req, res) => {
  try {
    const { modelData, textures } = req.body;

    io.emit('liveLink:unity', { modelData, textures });

    res.json({
      success: true,
      message: 'Model synced to Unity'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Nexus 3D Texturing AI Server',
    timestamp: new Date().toISOString(),
    features: [
      'AI Texture Upscaling',
      'Text-to-Texture Generation',
      'Live Link (Unreal/Unity)',
      'Real-time Collaboration'
    ]
  });
});

async function simulateUpscaling(imageBuffer, scale) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newSize = imageBuffer.length * scale;
      const upscaled = Buffer.alloc(newSize);

      for (let i = 0; i < imageBuffer.length; i++) {
        const value = imageBuffer[i];
        for (let s = 0; s < scale; s++) {
          const idx = i * scale + s;
          if (idx < upscaled.length) {
            upscaled[idx] = value;
          }
        }
      }

      resolve(upscaled);
    }, 1000);
  });
}

async function generateTextureFromText(prompt, width, height) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const keywords = extractKeywords(prompt.toLowerCase());

      const albedo = generateProceduralTexture(width, height, keywords, 'albedo');
      const normal = generateProceduralTexture(width, height, keywords, 'normal');
      const roughness = generateProceduralTexture(width, height, keywords, 'roughness');
      const metallic = generateProceduralTexture(width, height, keywords, 'metallic');

      resolve({ albedo, normal, roughness, metallic });
    }, 2000);
  });
}

function extractKeywords(prompt) {
  const materials = ['metal', 'wood', 'stone', 'fabric', 'leather', 'plastic', 'dragon'];
  const colors = ['red', 'blue', 'green', 'yellow', 'black', 'white', 'brown', 'orange'];
  const patterns = ['rough', 'smooth', 'scratched', 'worn', 'polished'];

  const found = {
    material: 'metal',
    color: 'gray',
    pattern: 'rough'
  };

  for (const mat of materials) {
    if (prompt.includes(mat)) {
      found.material = mat;
      break;
    }
  }

  for (const col of colors) {
    if (prompt.includes(col)) {
      found.color = col;
      break;
    }
  }

  for (const pat of patterns) {
    if (prompt.includes(pat)) {
      found.pattern = pat;
      break;
    }
  }

  return found;
}

function generateProceduralTexture(width, height, keywords, type) {
  const size = width * height * 4;
  const buffer = Buffer.alloc(size);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;

      const noise = perlinNoise(x * 0.05, y * 0.05, keywords.material);

      if (type === 'albedo') {
        const baseColor = getColorValue(keywords.color);
        buffer[idx] = Math.floor(baseColor.r * (0.8 + noise * 0.4));
        buffer[idx + 1] = Math.floor(baseColor.g * (0.8 + noise * 0.4));
        buffer[idx + 2] = Math.floor(baseColor.b * (0.8 + noise * 0.4));
        buffer[idx + 3] = 255;
      } else if (type === 'normal') {
        buffer[idx] = 128;
        buffer[idx + 1] = 128;
        buffer[idx + 2] = Math.floor(200 + noise * 55);
        buffer[idx + 3] = 255;
      } else if (type === 'roughness') {
        const roughness = keywords.pattern === 'smooth' ? 0.2 : 0.7;
        const value = Math.floor((roughness + noise * 0.2) * 255);
        buffer[idx] = value;
        buffer[idx + 1] = value;
        buffer[idx + 2] = value;
        buffer[idx + 3] = 255;
      } else if (type === 'metallic') {
        const metallic = keywords.material === 'metal' ? 255 : 0;
        buffer[idx] = metallic;
        buffer[idx + 1] = metallic;
        buffer[idx + 2] = metallic;
        buffer[idx + 3] = 255;
      }
    }
  }

  return buffer;
}

function getColorValue(colorName) {
  const colors = {
    red: { r: 204, g: 51, b: 51 },
    blue: { r: 51, g: 102, b: 204 },
    green: { r: 51, g: 204, b: 102 },
    yellow: { r: 204, g: 204, b: 51 },
    black: { r: 26, g: 26, b: 26 },
    white: { r: 238, g: 238, b: 238 },
    brown: { r: 139, g: 69, b: 19 },
    orange: { r: 255, g: 136, b: 51 },
    gray: { r: 128, g: 128, b: 128 }
  };

  return colors[colorName] || colors.gray;
}

function perlinNoise(x, y, seed) {
  const hash = (x, y) => {
    let h = seed.charCodeAt(0) || 1;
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

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Nexus 3D AI Server running on port ${PORT}`);
  console.log(`📡 Socket.IO server ready for Live Link`);
});

module.exports = app;
