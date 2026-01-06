// Advanced PBR Shader with Ray Tracing capabilities
export const advancedPBRVertexShader = `
varying vec3 vNormal;
varying vec3 vPosition;
varying vec2 vUv;
varying vec3 vViewPosition;

void main() {
  vUv = uv;
  vNormal = normalize(normalMatrix * normal);
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  vViewPosition = -mvPosition.xyz;
  vPosition = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * mvPosition;
}
`

export const advancedPBRFragmentShader = `
uniform vec3 baseColor;
uniform float roughness;
uniform float metallic;
uniform float ao;
uniform sampler2D albedoMap;
uniform sampler2D normalMap;
uniform sampler2D roughnessMap;
uniform sampler2D metallicMap;
uniform sampler2D aoMap;
uniform bool useAlbedoMap;
uniform bool useNormalMap;
uniform bool useRoughnessMap;
uniform bool useMetallicMap;
uniform bool useAOMap;
uniform float envMapIntensity;
uniform bool rayTracingEnabled;

varying vec3 vNormal;
varying vec3 vPosition;
varying vec2 vUv;
varying vec3 vViewPosition;

const float PI = 3.14159265359;

// Fresnel-Schlick approximation
vec3 fresnelSchlick(float cosTheta, vec3 F0) {
  return F0 + (1.0 - F0) * pow(1.0 - cosTheta, 5.0);
}

// GGX/Trowbridge-Reitz normal distribution function
float distributionGGX(vec3 N, vec3 H, float roughness) {
  float a = roughness * roughness;
  float a2 = a * a;
  float NdotH = max(dot(N, H), 0.0);
  float NdotH2 = NdotH * NdotH;
  
  float nom = a2;
  float denom = (NdotH2 * (a2 - 1.0) + 1.0);
  denom = PI * denom * denom;
  
  return nom / denom;
}

// Smith's Schlick-GGX geometry function
float geometrySchlickGGX(float NdotV, float roughness) {
  float r = (roughness + 1.0);
  float k = (r * r) / 8.0;
  
  float nom = NdotV;
  float denom = NdotV * (1.0 - k) + k;
  
  return nom / denom;
}

float geometrySmith(vec3 N, vec3 V, vec3 L, float roughness) {
  float NdotV = max(dot(N, V), 0.0);
  float NdotL = max(dot(N, L), 0.0);
  float ggx2 = geometrySchlickGGX(NdotV, roughness);
  float ggx1 = geometrySchlickGGX(NdotL, roughness);
  
  return ggx1 * ggx2;
}

// Simple ray tracing effect
vec3 rayTrace(vec3 normal, vec3 viewDir, vec3 albedo) {
  vec3 reflectDir = reflect(-viewDir, normal);
  float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);
  
  // Simulate environment reflection
  vec3 envColor = vec3(0.5 + 0.5 * reflectDir.y);
  return mix(albedo, envColor, fresnel * metallic);
}

void main() {
  // Sample textures
  vec3 albedo = useAlbedoMap ? texture2D(albedoMap, vUv).rgb : baseColor;
  float rough = useRoughnessMap ? texture2D(roughnessMap, vUv).r : roughness;
  float metal = useMetallicMap ? texture2D(metallicMap, vUv).r : metallic;
  float ambientOcclusion = useAOMap ? texture2D(aoMap, vUv).r : ao;
  
  vec3 N = normalize(vNormal);
  if (useNormalMap) {
    vec3 normalTex = texture2D(normalMap, vUv).xyz * 2.0 - 1.0;
    N = normalize(vNormal + normalTex * 0.5);
  }
  
  vec3 V = normalize(vViewPosition);
  
  // Calculate reflectance at normal incidence
  vec3 F0 = vec3(0.04);
  F0 = mix(F0, albedo, metal);
  
  // Lighting calculation
  vec3 Lo = vec3(0.0);
  
  // Simple directional light
  vec3 L = normalize(vec3(1.0, 1.0, 1.0));
  vec3 H = normalize(V + L);
  vec3 radiance = vec3(1.0);
  
  // Cook-Torrance BRDF
  float NDF = distributionGGX(N, H, rough);
  float G = geometrySmith(N, V, L, rough);
  vec3 F = fresnelSchlick(max(dot(H, V), 0.0), F0);
  
  vec3 kS = F;
  vec3 kD = vec3(1.0) - kS;
  kD *= 1.0 - metal;
  
  vec3 numerator = NDF * G * F;
  float denominator = 4.0 * max(dot(N, V), 0.0) * max(dot(N, L), 0.0) + 0.001;
  vec3 specular = numerator / denominator;
  
  float NdotL = max(dot(N, L), 0.0);
  Lo += (kD * albedo / PI + specular) * radiance * NdotL;
  
  // Ambient lighting with IBL
  vec3 ambient = vec3(0.03) * albedo * ambientOcclusion * envMapIntensity;
  
  vec3 color = ambient + Lo;
  
  // Ray tracing effect
  if (rayTracingEnabled) {
    color = rayTrace(N, V, color);
  }
  
  // HDR tonemapping
  color = color / (color + vec3(1.0));
  
  // Gamma correction
  color = pow(color, vec3(1.0 / 2.2));
  
  gl_FragColor = vec4(color, 1.0);
}
`

// Procedural texture generators
export const perlinNoiseShader = `
// Perlin Noise implementation
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
  m = m*m;
  m = m*m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
`

export const voronoiShader = `
// Voronoi noise
vec2 random2(vec2 p) {
  return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453);
}

float voronoi(vec2 uv) {
  vec2 i_uv = floor(uv);
  vec2 f_uv = fract(uv);
  
  float minDist = 1.0;
  
  for(int y = -1; y <= 1; y++) {
    for(int x = -1; x <= 1; x++) {
      vec2 neighbor = vec2(float(x), float(y));
      vec2 point = random2(i_uv + neighbor);
      vec2 diff = neighbor + point - f_uv;
      float dist = length(diff);
      minDist = min(minDist, dist);
    }
  }
  
  return minDist;
}
`
