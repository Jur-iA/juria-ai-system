export const PBRVertexShader = `
varying vec3 vNormal;
varying vec3 vPosition;
varying vec2 vUv;
varying vec3 vWorldPosition;
varying vec3 vViewPosition;
varying mat3 vTBN;

attribute vec4 tangent;

void main() {
  vUv = uv;
  vNormal = normalize(normalMatrix * normal);
  vPosition = (modelMatrix * vec4(position, 1.0)).xyz;
  vWorldPosition = vPosition;

  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  vViewPosition = -mvPosition.xyz;

  // Calculate TBN matrix for normal mapping
  vec3 T = normalize(normalMatrix * tangent.xyz);
  vec3 N = normalize(normalMatrix * normal);
  vec3 B = cross(N, T) * tangent.w;
  vTBN = mat3(T, B, N);

  gl_Position = projectionMatrix * mvPosition;
}
`;

export const PBRFragmentShader = `
uniform vec3 albedoColor;
uniform float roughness;
uniform float metallic;
uniform float ao;
uniform float normalScale;
uniform float heightScale;
uniform vec3 emissive;
uniform float emissiveIntensity;

uniform sampler2D albedoMap;
uniform sampler2D roughnessMap;
uniform sampler2D metallicMap;
uniform sampler2D normalMap;
uniform sampler2D heightMap;
uniform sampler2D aoMap;
uniform sampler2D emissiveMap;

uniform bool useAlbedoMap;
uniform bool useRoughnessMap;
uniform bool useMetallicMap;
uniform bool useNormalMap;
uniform bool useHeightMap;
uniform bool useAoMap;
uniform bool useEmissiveMap;

uniform samplerCube envMap;
uniform float envMapIntensity;
uniform float envMapRotation;

uniform vec3 lightPositions[4];
uniform vec3 lightColors[4];
uniform float lightIntensities[4];

varying vec3 vNormal;
varying vec3 vPosition;
varying vec2 vUv;
varying vec3 vWorldPosition;
varying vec3 vViewPosition;
varying mat3 vTBN;

const float PI = 3.14159265359;

vec3 fresnelSchlick(float cosTheta, vec3 F0) {
  return F0 + (1.0 - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
}

float distributionGGX(vec3 N, vec3 H, float roughness) {
  float a = roughness * roughness;
  float a2 = a * a;
  float NdotH = max(dot(N, H), 0.0);
  float NdotH2 = NdotH * NdotH;

  float num = a2;
  float denom = (NdotH2 * (a2 - 1.0) + 1.0);
  denom = PI * denom * denom;

  return num / denom;
}

float geometrySchlickGGX(float NdotV, float roughness) {
  float r = (roughness + 1.0);
  float k = (r * r) / 8.0;

  float num = NdotV;
  float denom = NdotV * (1.0 - k) + k;

  return num / denom;
}

float geometrySmith(vec3 N, vec3 V, vec3 L, float roughness) {
  float NdotV = max(dot(N, V), 0.0);
  float NdotL = max(dot(N, L), 0.0);
  float ggx2 = geometrySchlickGGX(NdotV, roughness);
  float ggx1 = geometrySchlickGGX(NdotL, roughness);

  return ggx1 * ggx2;
}

vec3 rotateEnvironment(vec3 dir, float angle) {
  float s = sin(angle);
  float c = cos(angle);
  mat3 rotationMatrix = mat3(
    c, 0.0, s,
    0.0, 1.0, 0.0,
    -s, 0.0, c
  );
  return rotationMatrix * dir;
}

void main() {
  vec2 uv = vUv;

  // Height mapping (parallax)
  if (useHeightMap) {
    vec3 V = normalize(vViewPosition);
    float height = texture2D(heightMap, uv).r;
    vec2 offset = V.xy * (height * heightScale);
    uv += offset;
  }

  // Albedo
  vec3 albedo = albedoColor;
  if (useAlbedoMap) {
    albedo *= texture2D(albedoMap, uv).rgb;
  }
  albedo = pow(albedo, vec3(2.2)); // sRGB to linear

  // Roughness
  float r = roughness;
  if (useRoughnessMap) {
    r *= texture2D(roughnessMap, uv).r;
  }
  r = clamp(r, 0.04, 1.0);

  // Metallic
  float m = metallic;
  if (useMetallicMap) {
    m *= texture2D(metallicMap, uv).r;
  }

  // AO
  float ambientOcclusion = ao;
  if (useAoMap) {
    ambientOcclusion *= texture2D(aoMap, uv).r;
  }

  // Normal mapping
  vec3 N = vNormal;
  if (useNormalMap) {
    vec3 normalTex = texture2D(normalMap, uv).xyz * 2.0 - 1.0;
    normalTex.xy *= normalScale;
    N = normalize(vTBN * normalTex);
  }
  N = normalize(N);

  vec3 V = normalize(cameraPosition - vWorldPosition);

  // Calculate F0 (surface reflection at zero incidence)
  vec3 F0 = vec3(0.04);
  F0 = mix(F0, albedo, m);

  // Lighting calculation
  vec3 Lo = vec3(0.0);

  for (int i = 0; i < 4; i++) {
    vec3 L = normalize(lightPositions[i] - vWorldPosition);
    vec3 H = normalize(V + L);
    float distance = length(lightPositions[i] - vWorldPosition);
    float attenuation = 1.0 / (distance * distance);
    vec3 radiance = lightColors[i] * lightIntensities[i] * attenuation;

    // Cook-Torrance BRDF
    float NDF = distributionGGX(N, H, r);
    float G = geometrySmith(N, V, L, r);
    vec3 F = fresnelSchlick(max(dot(H, V), 0.0), F0);

    vec3 kS = F;
    vec3 kD = vec3(1.0) - kS;
    kD *= 1.0 - m;

    vec3 numerator = NDF * G * F;
    float denominator = 4.0 * max(dot(N, V), 0.0) * max(dot(N, L), 0.0) + 0.0001;
    vec3 specular = numerator / denominator;

    float NdotL = max(dot(N, L), 0.0);
    Lo += (kD * albedo / PI + specular) * radiance * NdotL;
  }

  // IBL (Image Based Lighting)
  vec3 F = fresnelSchlick(max(dot(N, V), 0.0), F0);
  vec3 kS = F;
  vec3 kD = 1.0 - kS;
  kD *= 1.0 - m;

  vec3 R = reflect(-V, N);
  R = rotateEnvironment(R, envMapRotation);
  vec3 irradiance = textureCube(envMap, N).rgb * envMapIntensity;
  vec3 diffuse = irradiance * albedo;

  vec3 prefilteredColor = textureCube(envMap, R).rgb * envMapIntensity;
  vec3 specular = prefilteredColor * F;

  vec3 ambient = (kD * diffuse + specular) * ambientOcclusion;

  vec3 color = ambient + Lo;

  // Emissive
  if (useEmissiveMap) {
    vec3 emissiveColor = texture2D(emissiveMap, uv).rgb * emissive * emissiveIntensity;
    color += emissiveColor;
  }

  // Tone mapping done in post-processing
  gl_FragColor = vec4(color, 1.0);
}
`;

export const RayTracingShader = `
// Simplified ray tracing for real-time viewport
// This would be enhanced with compute shaders or WebGPU in production

uniform sampler2D tDiffuse;
uniform sampler2D tDepth;
uniform sampler2D tNormal;
uniform vec2 resolution;
uniform mat4 cameraMatrixWorld;
uniform mat4 projectionMatrixInverse;
uniform int samples;
uniform float rayLength;

varying vec2 vUv;

vec3 getWorldPosition(vec2 uv, float depth) {
  vec4 ndc = vec4(uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
  vec4 viewPos = projectionMatrixInverse * ndc;
  viewPos /= viewPos.w;
  vec4 worldPos = cameraMatrixWorld * viewPos;
  return worldPos.xyz;
}

vec3 rayTrace(vec3 origin, vec3 direction, vec3 normal) {
  vec3 color = vec3(0.0);
  float weight = 0.0;

  for (int i = 0; i < 8; i++) {
    if (i >= samples) break;

    vec3 sampleDir = reflect(direction, normal);
    // Add some random jitter for soft reflections (pseudo Monte Carlo)
    float theta = float(i) * 2.39996322972865332; // Golden angle
    vec3 jitter = vec3(cos(theta), sin(theta), 0.0) * 0.1;
    sampleDir = normalize(sampleDir + jitter);

    // Simple ray march
    vec3 rayPos = origin + normal * 0.01;
    for (int j = 0; j < 16; j++) {
      rayPos += sampleDir * (rayLength / 16.0);

      // Project to screen space
      vec4 projPos = projectionMatrix * viewMatrix * vec4(rayPos, 1.0);
      projPos.xyz /= projPos.w;
      vec2 screenUV = projPos.xy * 0.5 + 0.5;

      if (screenUV.x < 0.0 || screenUV.x > 1.0 || screenUV.y < 0.0 || screenUV.y > 1.0) break;

      float sampleDepth = texture2D(tDepth, screenUV).r;
      vec3 samplePos = getWorldPosition(screenUV, sampleDepth);

      if (distance(rayPos, samplePos) < 0.1) {
        color += texture2D(tDiffuse, screenUV).rgb;
        weight += 1.0;
        break;
      }
    }
  }

  return weight > 0.0 ? color / weight : vec3(0.0);
}

void main() {
  vec4 texel = texture2D(tDiffuse, vUv);
  float depth = texture2D(tDepth, vUv).r;
  vec3 normal = texture2D(tNormal, vUv).xyz * 2.0 - 1.0;

  vec3 worldPos = getWorldPosition(vUv, depth);
  vec3 viewDir = normalize(cameraPosition - worldPos);

  vec3 reflection = rayTrace(worldPos, viewDir, normal);

  // Blend reflection with original color
  vec3 color = mix(texel.rgb, reflection, 0.3);

  gl_FragColor = vec4(color, 1.0);
}
`;
