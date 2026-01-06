import * as THREE from 'three';
import { PBRVertexShader, PBRFragmentShader } from '../shaders/PBRShader';

export class RenderEngine {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private lights: THREE.Light[] = [];
  private envMap: THREE.CubeTexture | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a1a1a);

    this.camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.set(0, 2, 5);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.setupLights();
  }

  private setupLights() {
    // Key light
    const keyLight = new THREE.DirectionalLight(0xffffff, 2);
    keyLight.position.set(5, 5, 5);
    keyLight.castShadow = true;
    keyLight.shadow.camera.near = 0.1;
    keyLight.shadow.camera.far = 50;
    keyLight.shadow.camera.left = -10;
    keyLight.shadow.camera.right = 10;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.bias = -0.0001;
    this.scene.add(keyLight);
    this.lights.push(keyLight);

    // Fill light
    const fillLight = new THREE.DirectionalLight(0x6699ff, 0.5);
    fillLight.position.set(-5, 3, -5);
    this.scene.add(fillLight);
    this.lights.push(fillLight);

    // Rim light
    const rimLight = new THREE.DirectionalLight(0xff9966, 1);
    rimLight.position.set(0, 3, -5);
    this.scene.add(rimLight);
    this.lights.push(rimLight);

    // Ambient
    const ambient = new THREE.AmbientLight(0x404040, 0.5);
    this.scene.add(ambient);
    this.lights.push(ambient);
  }

  public createPBRMaterial(params: {
    albedo?: THREE.Color | THREE.Texture;
    roughness?: number | THREE.Texture;
    metallic?: number | THREE.Texture;
    normal?: THREE.Texture;
    ao?: THREE.Texture;
    height?: THREE.Texture;
    emissive?: THREE.Color;
  }): THREE.ShaderMaterial {
    const uniforms = {
      albedoColor: { value: params.albedo instanceof THREE.Color ? params.albedo : new THREE.Color(1, 1, 1) },
      roughness: { value: typeof params.roughness === 'number' ? params.roughness : 0.5 },
      metallic: { value: typeof params.metallic === 'number' ? params.metallic : 0.0 },
      ao: { value: 1.0 },
      normalScale: { value: 1.0 },
      heightScale: { value: 0.05 },
      emissive: { value: params.emissive || new THREE.Color(0, 0, 0) },
      emissiveIntensity: { value: 1.0 },

      albedoMap: { value: params.albedo instanceof THREE.Texture ? params.albedo : null },
      roughnessMap: { value: params.roughness instanceof THREE.Texture ? params.roughness : null },
      metallicMap: { value: params.metallic instanceof THREE.Texture ? params.metallic : null },
      normalMap: { value: params.normal || null },
      heightMap: { value: params.height || null },
      aoMap: { value: params.ao || null },
      emissiveMap: { value: null },

      useAlbedoMap: { value: params.albedo instanceof THREE.Texture },
      useRoughnessMap: { value: params.roughness instanceof THREE.Texture },
      useMetallicMap: { value: params.metallic instanceof THREE.Texture },
      useNormalMap: { value: !!params.normal },
      useHeightMap: { value: !!params.height },
      useAoMap: { value: !!params.ao },
      useEmissiveMap: { value: false },

      envMap: { value: this.envMap },
      envMapIntensity: { value: 1.0 },
      envMapRotation: { value: 0.0 },

      lightPositions: { value: [
        new THREE.Vector3(5, 5, 5),
        new THREE.Vector3(-5, 3, -5),
        new THREE.Vector3(0, 3, -5),
        new THREE.Vector3(0, -2, 3),
      ]},
      lightColors: { value: [
        new THREE.Color(1, 1, 1),
        new THREE.Color(0.4, 0.6, 1.0),
        new THREE.Color(1.0, 0.6, 0.4),
        new THREE.Color(0.5, 0.5, 0.5),
      ]},
      lightIntensities: { value: [2.0, 0.5, 1.0, 0.3] },
    };

    return new THREE.ShaderMaterial({
      uniforms,
      vertexShader: PBRVertexShader,
      fragmentShader: PBRFragmentShader,
      lights: true,
      extensions: {
        derivatives: true,
      },
    });
  }

  public async loadHDREnvironment(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const loader = new THREE.CubeTextureLoader();
      // For HDR, we'd use RGBELoader, but for now using cube textures
      loader.load(
        [
          `${url}/px.jpg`,
          `${url}/nx.jpg`,
          `${url}/py.jpg`,
          `${url}/ny.jpg`,
          `${url}/pz.jpg`,
          `${url}/nz.jpg`,
        ],
        (texture) => {
          texture.colorSpace = THREE.LinearSRGBColorSpace;
          this.envMap = texture;
          this.scene.environment = texture;
          this.scene.background = texture;
          resolve();
        },
        undefined,
        (error) => {
          console.error('Error loading HDR environment:', error);
          reject(error);
        }
      );
    });
  }

  public setEnvironmentIntensity(intensity: number) {
    this.scene.environmentIntensity = intensity;
  }

  public setEnvironmentRotation(rotation: number) {
    if (this.scene.environment) {
      // Environment rotation would be handled in shader uniforms
    }
  }

  public addModel(model: THREE.Object3D) {
    this.scene.add(model);
  }

  public removeModel(model: THREE.Object3D) {
    this.scene.remove(model);
  }

  public getScene(): THREE.Scene {
    return this.scene;
  }

  public getCamera(): THREE.PerspectiveCamera {
    return this.camera;
  }

  public getRenderer(): THREE.WebGLRenderer {
    return this.renderer;
  }

  public render() {
    this.renderer.render(this.scene, this.camera);
  }

  public resize(width: number, height: number) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  public dispose() {
    this.renderer.dispose();
  }
}
