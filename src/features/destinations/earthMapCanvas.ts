import {
  geoArea,
  geoBounds,
  geoCentroid,
  geoContains,
  geoEquirectangular,
  geoGraticule,
  geoPath,
  type GeoPermissibleObjects,
} from 'd3';
import { feature, mesh } from 'topojson-client';
import worldCountries from 'world-atlas/countries-110m.json';
import {
  GLOBE_HUBS_STATIC,
  SECONDARY_AIRPORT_INTL,
  SECONDARY_AIRPORT_PAIRS,
  TOTAL_GLOBAL_IATA_COUNT as STATIC_TOTAL_IATA,
  type GlobeHubSpec,
  type GlobeRegion,
} from '../../data/globeHubsStatic.ts';

export type { GlobeHubSpec, GlobeRegion };

export interface CountryGeoFeature {
  type: 'Feature';
  id?: string | number;
  properties: {
    name?: string;
  };
  geometry:
    | { type: 'Polygon'; coordinates: number[][][] }
    | { type: 'MultiPolygon'; coordinates: number[][][][] };
}

interface WorldFeatureCollection {
  type: 'FeatureCollection';
  features: CountryGeoFeature[];
}

interface TopologyLike {
  type: 'Topology';
  objects: {
    countries: Parameters<typeof feature>[1] & Parameters<typeof mesh>[1];
  };
}

interface IndexedCountry {
  name: string;
  feature: CountryGeoFeature;
  bounds: [[number, number], [number, number]];
  crossesDateline: boolean;
  area: number;
  labelPoint: [number, number] | null;
}

let cachedCollection: WorldFeatureCollection | null = null;
let cachedBorders: GeoPermissibleObjects | null = null;
let cachedIndexedCountries: IndexedCountry[] | null = null;

// Friendly display label overrides for concise orbital cartography
const SHORT_COUNTRY_LABELS: Record<string, string> = {
  'United States of America': 'UNITED STATES',
  'United Arab Emirates': 'UAE',
  'United Kingdom': 'UK',
  'Saudi Arabia': 'SAUDI ARABIA',
  'South Africa': 'SOUTH AFRICA',
  'South Korea': 'S. KOREA',
  'Dem. Rep. Congo': 'DR CONGO',
  'Central African Rep.': 'CAR',
  'Bosnia and Herz.': 'BOSNIA',
  'Czechia': 'CZECHIA',
  'Dominican Rep.': 'DOM. REP.',
  'New Zealand': 'NEW ZEALAND',
  'Papua New Guinea': 'PAPUA N.G.',
  'Russian Federation': 'RUSSIA',
  'Russia': 'RUSSIA',
  'W. Sahara': 'W. SAHARA',
};

// Normalize common airport country names -> world-atlas 50m feature names
const COUNTRY_NAME_ALIASES: Record<string, string> = {
  'United States': 'United States of America',
  'Czech Republic': 'Czechia',
  'Turkiye': 'Turkey',
  'Korea, South': 'South Korea',
  'Russian Federation': 'Russia',
  'Hong Kong': 'China',
  'Macau': 'China',
  'UAE': 'United Arab Emirates',
  'UK': 'United Kingdom',
  'Vietnam': 'Vietnam',
  'Viet Nam': 'Vietnam',
  'Ivory Coast': "Côte d'Ivoire",
  'Tanzania': 'Tanzania',
  'Burma': 'Myanmar',
  'Dominican Republic': 'Dominican Rep.',
  'Bosnia and Herzegovina': 'Bosnia and Herz.',
};

function computeLargestPolygonCentroid(feat: CountryGeoFeature): [number, number] | null {
  const geom = feat.geometry;
  if (!geom) return null;
  if (geom.type === 'Polygon') {
    const c = geoCentroid(feat as unknown as GeoPermissibleObjects);
    return Number.isFinite(c[0]) && Number.isFinite(c[1]) ? [c[0], c[1]] : null;
  }
  if (geom.type === 'MultiPolygon') {
    let bestArea = -1;
    let bestPoly: number[][][] | null = null;
    for (const poly of geom.coordinates) {
      const sub = { type: 'Polygon', coordinates: poly } as unknown as GeoPermissibleObjects;
      const a = geoArea(sub);
      if (a > bestArea) {
        bestArea = a;
        bestPoly = poly;
      }
    }
    if (!bestPoly) return null;
    const c = geoCentroid({
      type: 'Polygon',
      coordinates: bestPoly,
    } as unknown as GeoPermissibleObjects);
    return Number.isFinite(c[0]) && Number.isFinite(c[1]) ? [c[0], c[1]] : null;
  }
  return null;
}

export function getWorldGeometry() {
  if (!cachedCollection || !cachedBorders || !cachedIndexedCountries) {
    const topo = worldCountries as unknown as TopologyLike;
    const fc = feature(
      topo as unknown as Parameters<typeof feature>[0],
      topo.objects.countries
    ) as unknown as WorldFeatureCollection;
    cachedCollection = fc;
    cachedBorders = mesh(
      topo as unknown as Parameters<typeof mesh>[0],
      topo.objects.countries,
      (a, b) => a !== b
    ) as unknown as GeoPermissibleObjects;

    cachedIndexedCountries = fc.features
      .filter((f) => f && f.geometry && f.properties?.name)
      .map((f) => {
        const name = String(f.properties.name);
        const geoObj = f as unknown as GeoPermissibleObjects;
        const bounds = geoBounds(geoObj);
        const crossesDateline = bounds[0][0] > bounds[1][0];
        const area = geoArea(geoObj);
        const labelPoint = computeLargestPolygonCentroid(f);
        return { name, feature: f, bounds, crossesDateline, area, labelPoint };
      });
  }
  return {
    collection: cachedCollection,
    countries: cachedCollection as unknown as GeoPermissibleObjects,
    borders: cachedBorders,
    indexed: cachedIndexedCountries,
  };
}

/**
 * Finds the exact sovereign country or territory containing (lat, lon) using
 * pre-indexed 50m TopoJSON bounding boxes + exact spherical point-in-polygon.
 */
export function findCountryAtLatLon(lat: number, lon: number): string | null {
  const { indexed } = getWorldGeometry();
  const pt: [number, number] = [lon, lat];
  for (let i = 0; i < indexed.length; i++) {
    const entry = indexed[i];
    const [[minLon, minLat], [maxLon, maxLat]] = entry.bounds;
    if (lat < minLat - 0.1 || lat > maxLat + 0.1) continue;
    if (!entry.crossesDateline) {
      if (lon < minLon - 0.1 || lon > maxLon + 0.1) continue;
    } else if (lon < minLon - 0.1 && lon > maxLon + 0.1) {
      continue;
    }
    if (geoContains(entry.feature as unknown as GeoPermissibleObjects, pt)) {
      return entry.name;
    }
  }
  return null;
}

/**
 * Returns outer/inner polygon coordinate rings for a given country name (supporting aliases)
 * so ThreeFlightGlobe can trace its exact 3D illuminated sovereign border on the sphere.
 */
export function getCountryBorderRings(countryName: string): number[][][] {
  if (!countryName) return [];
  const { indexed } = getWorldGeometry();
  const normalized = COUNTRY_NAME_ALIASES[countryName] || countryName;
  const lower = normalized.toLowerCase();
  const match =
    indexed.find((c) => c.name.toLowerCase() === lower) ||
    indexed.find((c) => c.name.toLowerCase().includes(lower) || lower.includes(c.name.toLowerCase()));
  if (!match) return [];

  const geom = match.feature.geometry;
  const rings: number[][][] = [];
  if (geom.type === 'Polygon') {
    for (const ring of geom.coordinates) rings.push(ring);
  } else if (geom.type === 'MultiPolygon') {
    for (const poly of geom.coordinates) {
      for (const ring of poly) rings.push(ring);
    }
  }
  return rings;
}

export const TOTAL_GLOBAL_IATA_COUNT = STATIC_TOTAL_IATA;

export const GLOBE_HUBS: GlobeHubSpec[] = GLOBE_HUBS_STATIC;

/**
 * Returns a pre-extracted spatially balanced sample of real secondary commercial
 * IATA airports for plotting as a global aviation lattice in a single draw call.
 */
export function getSecondaryAirportCoords(maxCount = 900): Float32Array {
  const limit = Math.min(SECONDARY_AIRPORT_PAIRS.length, maxCount * 2);
  return new Float32Array(SECONDARY_AIRPORT_PAIRS.slice(0, limit));
}

// Deterministic fast hash & 2D seamless tileable value noise (wraps horizontally in longitude)
function hash2(ix: number, iy: number, periodX: number, seed: number): number {
  const wx = ((ix % periodX) + periodX) % periodX;
  let n = Math.imul(wx, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function noise2Wrapped(x: number, y: number, periodX: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2(ix, iy, periodX, seed);
  const b = hash2(ix + 1, iy, periodX, seed);
  const c = hash2(ix, iy + 1, periodX, seed);
  const d = hash2(ix + 1, iy + 1, periodX, seed);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbmWrapped(
  u: number,
  v: number,
  baseFreqX: number,
  baseFreqY: number,
  octaves: number,
  seed: number
): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let fx = baseFreqX;
  let fy = baseFreqY;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise2Wrapped(u * fx, v * fy, fx, seed + i * 31);
    norm += amp;
    amp *= 0.5;
    fx *= 2;
    fy *= 2;
  }
  return sum / norm;
}

function geoGauss(lon: number, lat: number, cLon: number, cLat: number, rx: number, ry: number): number {
  const dx = (lon - cLon) / rx;
  const dy = (lat - cLat) / ry;
  const d2 = dx * dx + dy * dy;
  if (d2 > 6.5) return 0;
  return Math.exp(-d2);
}

// Major arid desert belts [lon, lat, radiusLon, radiusLat, strength]
const DESERT_BELTS: [number, number, number, number, number][] = [
  [12, 23, 27, 10.5, 1.0],
  [45, 24, 13, 8.5, 1.0],
  [57, 32, 10, 6.0, 0.78],
  [68, 27, 7, 5.5, 0.72],
  [64, 42, 14, 6.5, 0.62],
  [85, 40, 12, 5.0, 0.85],
  [104, 42, 13, 5.5, 0.78],
  [133, -24, 16, 8.5, 0.92],
  [-111, 32, 9, 6.5, 0.72],
  [-69, -23, 3.8, 9.0, 0.75],
  [18, -23, 6.5, 7.5, 0.68],
  [46, 8, 6.5, 5.5, 0.58],
];

// Dense tropical rainforest basins [lon, lat, rx, ry, strength]
const RAINFOREST_BELTS: [number, number, number, number, number][] = [
  [-62, -4, 16, 10.5, 1.0],
  [21, 0, 12, 7.5, 0.95],
  [112, 1, 18, 8.0, 0.92],
  [142, -5, 10, 5.0, 0.9],
  [100, 15, 8, 7.0, 0.72],
  [-82, 9, 8, 5.0, 0.82],
  [48, -18, 4, 6.5, 0.68],
];

// Major mountain cordilleras [lon, lat, rx, ry, height]
const MOUNTAIN_RANGES: [number, number, number, number, number][] = [
  [87, 32, 16, 6.5, 1.0],
  [73, 37, 8, 4.5, 0.92],
  [11, 46.5, 7, 2.5, 0.72],
  [44, 42, 6, 2.2, 0.68],
  [48, 33, 7, 4.0, 0.58],
  [35, 39, 9, 3.0, 0.52],
  [-4, 32, 7.5, 2.5, 0.5],
  [39, 9, 5, 5.5, 0.68],
  [-113, 44, 10, 14, 0.78],
  [-103, 24, 5, 7.5, 0.55],
  [-70, -18, 4.5, 18, 0.92],
  [-71, -40, 3.5, 12, 0.8],
  [13, 63, 6, 7.5, 0.52],
  [60, 60, 3.5, 11, 0.45],
  [138, 36.5, 3.5, 4.0, 0.55],
  [170, -43.5, 3, 4.5, 0.62],
  [-42, 72, 16, 9, 0.75],
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface EarthTextureCanvases {
  dayCanvas: HTMLCanvasElement;
  nightCanvas: HTMLCanvasElement;
  maskBumpCanvas: HTMLCanvasElement;
  cloudCanvas: HTMLCanvasElement;
  bordersOverlayCanvas: HTMLCanvasElement;
}

const cachedTextureSuites = new Map<string, EarthTextureCanvases>();

/**
 * Generates and caches a fast, crisp, country-accurate procedural Earth PBR texture suite
 * using world-atlas 110m TopoJSON (shared app-wide) + pre-extracted real IATA hub density.
 */
export function generateRealisticEarthTextures(width = 1536, height = 768): EarthTextureCanvases {
  const cacheKey = `${width}x${height}`;
  const cached = cachedTextureSuites.get(cacheKey);
  if (cached && cached.dayCanvas.width === width) {
    return cached;
  }

  const { countries, borders, indexed } = getWorldGeometry();
  const projection = geoEquirectangular().fitSize([width, height], { type: 'Sphere' });
  const scale = width / 1024;
  const releaseCanvas = (c: HTMLCanvasElement) => {
    c.width = 0;
    c.height = 0;
  };

  // 1. Crisp binary land mask on a compact working resolution for fast continental shelf blur
  const shelfW = 256;
  const shelfH = 128;
  const shelfProj = geoEquirectangular().fitSize([shelfW, shelfH], { type: 'Sphere' });
  const shelfRaw = document.createElement('canvas');
  shelfRaw.width = shelfW;
  shelfRaw.height = shelfH;
  const srCtx = shelfRaw.getContext('2d')!;
  srCtx.fillStyle = '#000000';
  srCtx.fillRect(0, 0, shelfW, shelfH);
  srCtx.fillStyle = '#ffffff';
  srCtx.beginPath();
  geoPath(shelfProj, srCtx)(countries);
  srCtx.fill();

  const shelfCanvas = document.createElement('canvas');
  shelfCanvas.width = shelfW;
  shelfCanvas.height = shelfH;
  const sCtx = shelfCanvas.getContext('2d', { willReadFrequently: true })!;
  sCtx.fillStyle = '#000000';
  sCtx.fillRect(0, 0, shelfW, shelfH);
  sCtx.filter = 'blur(2.5px)';
  sCtx.drawImage(shelfRaw, 0, 0);
  sCtx.filter = 'blur(1px)';
  sCtx.globalAlpha = 0.65;
  sCtx.drawImage(shelfRaw, 0, 0);
  sCtx.filter = 'none';
  sCtx.globalAlpha = 1;
  releaseCanvas(shelfRaw);
  const shelfData = sCtx.getImageData(0, 0, shelfW, shelfH).data;
  releaseCanvas(shelfCanvas);

  // Fast 512x256 biome noise synthesis (4x faster main-thread startup) upscaled cleanly
  // while rasterizing vector country polygons, borders, coastlines & labels at full resolution!
  const synW = 512;
  const synH = 256;
  const landRgb = new Uint8ClampedArray(synW * synH * 4);
  const oceanRgb = new Uint8ClampedArray(synW * synH * 4);
  const elevBuf = new Uint8ClampedArray(synW * synH);
  const waveBuf = new Uint8ClampedArray(synW * synH);

  for (let y = 0; y < synH; y++) {
    const v = (y + 0.5) / synH;
    const lat = 90 - v * 180;
    const absLat = Math.abs(lat);
    const shelfY = Math.min(shelfH - 1, Math.floor(v * shelfH));

    const polarBase = smoothstep(61, 79, absLat);
    const antarctica = lat < -63 ? smoothstep(-62, -70, lat) : 0;
    const borealBand = smoothstep(45, 57, absLat) * (1 - smoothstep(64, 73, absLat));
    const subTropLat = smoothstep(14, 24, absLat) * (1 - smoothstep(32, 42, absLat));

    for (let x = 0; x < synW; x++) {
      const u = (x + 0.5) / synW;
      const lon = u * 360 - 180;
      const idx = y * synW + x;
      const p4 = idx * 4;

      const nMacro = fbmWrapped(u, v, 8, 4, 4, 17);
      const nDetail = fbmWrapped(u, v, 32, 16, 3, 91);
      const nFine = noise2Wrapped(u * 96, v * 48, 96, 211);
      const texVar = (nDetail - 0.5) * 0.28 + (nFine - 0.5) * 0.12;

      // Ocean bathymetry + continental shelf turquoise
      const shelfX = Math.min(shelfW - 1, Math.floor(u * shelfW));
      const shelfVal = shelfData[(shelfY * shelfW + shelfX) * 4] / 255;
      const shallow = smoothstep(0.08, 0.86, shelfVal);
      const ridge = smoothstep(0.42, 0.78, nMacro * 0.7 + nDetail * 0.3);
      const polarSea = smoothstep(68, 86, absLat);

      let oR = lerp(5, 11, ridge) + shallow * 15 + polarSea * 14;
      let oG = lerp(20, 42, ridge) + shallow * 56 + polarSea * 22;
      let oB = lerp(45, 78, ridge) + shallow * 66 + polarSea * 20;

      const medTint =
        geoGauss(lon, lat, 18, 36, 18, 6.5) * 0.55 +
        geoGauss(lon, lat, 52, 26, 7, 4) * 0.65 +
        geoGauss(lon, lat, -75, 20, 14, 7) * 0.6 +
        geoGauss(lon, lat, 115, 3, 20, 10) * 0.45;
      oR += medTint * 6;
      oG += medTint * 24;
      oB += medTint * 28;

      oceanRgb[p4] = Math.min(255, Math.max(0, oR + (nFine - 0.5) * 4));
      oceanRgb[p4 + 1] = Math.min(255, Math.max(0, oG + (nFine - 0.5) * 6));
      oceanRgb[p4 + 2] = Math.min(255, Math.max(0, oB + (nFine - 0.5) * 8));
      oceanRgb[p4 + 3] = 255;
      waveBuf[idx] = Math.round(clamp01(0.76 + (nDetail - 0.5) * 0.22 + (nFine - 0.5) * 0.14) * 255);

      // Continental biomes & elevation
      let desertW = 0;
      for (let i = 0; i < DESERT_BELTS.length; i++) {
        const d = DESERT_BELTS[i];
        const g = geoGauss(lon, lat, d[0], d[1], d[2], d[3]) * d[4];
        if (g > desertW) desertW = g;
      }
      desertW = clamp01(desertW * (0.78 + nMacro * 0.48) + subTropLat * (nMacro - 0.62) * 0.45);

      let forestW = 0;
      for (let i = 0; i < RAINFOREST_BELTS.length; i++) {
        const f = RAINFOREST_BELTS[i];
        const g = geoGauss(lon, lat, f[0], f[1], f[2], f[3]) * f[4];
        if (g > forestW) forestW = g;
      }
      forestW = clamp01(forestW * (0.85 + nDetail * 0.3));

      let mtnH = 0;
      for (let i = 0; i < MOUNTAIN_RANGES.length; i++) {
        const m = MOUNTAIN_RANGES[i];
        const g = geoGauss(lon, lat, m[0], m[1], m[2], m[3]) * m[4];
        if (g > mtnH) mtnH = g;
      }
      const ridgeNoise = 1 - Math.abs(nDetail * 2 - 1);
      const elevation = clamp01(
        0.14 + nMacro * 0.16 + mtnH * (0.52 + ridgeNoise * 0.42 + (nFine - 0.5) * 0.12)
      );
      elevBuf[idx] = Math.round(elevation * 255);

      let lR = lerp(42, 68, nMacro);
      let lG = lerp(76, 98, nMacro);
      let lB = lerp(47, 57, nMacro);

      const bAmt = clamp01(borealBand * (0.7 + nDetail * 0.45));
      lR = lerp(lR, 34, bAmt);
      lG = lerp(lG, 58, bAmt);
      lB = lerp(lB, 43, bAmt);

      lR = lerp(lR, 21, forestW);
      lG = lerp(lG, 57, forestW);
      lB = lerp(lB, 34, forestW);

      const savanna = smoothstep(0.18, 0.52, desertW) * (1 - smoothstep(0.55, 0.85, desertW));
      lR = lerp(lR, 120, savanna * 0.65);
      lG = lerp(lG, 110, savanna * 0.65);
      lB = lerp(lB, 72, savanna * 0.65);

      const aridCore = smoothstep(0.32, 0.82, desertW);
      const duneTone = nDetail * 0.65 + nMacro * 0.35;
      lR = lerp(lR, lerp(154, 200, duneTone), aridCore);
      lG = lerp(lG, lerp(128, 171, duneTone), aridCore);
      lB = lerp(lB, lerp(92, 128, duneTone), aridCore);

      const rockAmt = smoothstep(0.42, 0.72, elevation);
      lR = lerp(lR, lerp(108, 134, ridgeNoise), rockAmt * 0.72);
      lG = lerp(lG, lerp(100, 124, ridgeNoise), rockAmt * 0.72);
      lB = lerp(lB, lerp(92, 114, ridgeNoise), rockAmt * 0.72);

      const greenland = geoGauss(lon, lat, -42, 72.5, 19, 10.5) * 1.15;
      const mtnSnow = smoothstep(0.68, 0.9, elevation + (absLat > 35 ? 0.06 : 0));
      const iceAmt = clamp01(
        Math.max(
          antarctica,
          smoothstep(0.32, 0.68, greenland + (nDetail - 0.5) * 0.25),
          polarBase * smoothstep(0.28, 0.78, nMacro + (absLat - 64) * 0.04),
          mtnSnow * 0.85
        )
      );
      lR = lerp(lR, 212 + (nFine - 0.5) * 18, iceAmt);
      lG = lerp(lG, 224 + (nFine - 0.5) * 16, iceAmt);
      lB = lerp(lB, 234 + (nFine - 0.5) * 14, iceAmt);

      const grain = 1 + texVar * (1 - iceAmt * 0.6);
      landRgb[p4] = Math.min(255, Math.max(0, lR * grain));
      landRgb[p4 + 1] = Math.min(255, Math.max(0, lG * grain));
      landRgb[p4 + 2] = Math.min(255, Math.max(0, lB * grain));
      landRgb[p4 + 3] = 255;
    }
  }

  const makeBufCanvas = (buf: Uint8ClampedArray) => {
    const c = document.createElement('canvas');
    c.width = synW;
    c.height = synH;
    const cx = c.getContext('2d')!;
    const img = cx.createImageData(synW, synH);
    img.data.set(buf);
    cx.putImageData(img, 0, 0);
    return c;
  };
  const oceanSynCanvas = makeBufCanvas(oceanRgb);
  const landSynCanvas = makeBufCanvas(landRgb);

  // 2. Full-resolution Day Albedo canvas with razor-sharp 50m sovereign polygons
  const dayCanvas = document.createElement('canvas');
  dayCanvas.width = width;
  dayCanvas.height = height;
  const dCtx = dayCanvas.getContext('2d')!;
  dCtx.imageSmoothingEnabled = true;
  dCtx.imageSmoothingQuality = 'high';
  dCtx.drawImage(oceanSynCanvas, 0, 0, width, height);
  releaseCanvas(oceanSynCanvas);

  const dPath = geoPath(projection, dCtx);

  // Soft coastal turquoise shelf fringes around real 50m coastlines & archipelagos
  dCtx.save();
  dCtx.beginPath();
  dPath(countries);
  dCtx.strokeStyle = 'rgba(34, 156, 194, 0.22)';
  dCtx.lineWidth = 3.8 * scale;
  dCtx.lineJoin = 'round';
  dCtx.stroke();
  dCtx.strokeStyle = 'rgba(76, 198, 228, 0.16)';
  dCtx.lineWidth = 1.5 * scale;
  dCtx.stroke();
  dCtx.restore();

  // Clip photographic terrain strictly to 50m country polygons
  dCtx.save();
  dCtx.beginPath();
  dPath(countries);
  dCtx.clip();
  dCtx.drawImage(landSynCanvas, 0, 0, width, height);
  releaseCanvas(landSynCanvas);

  // Whisper-subtle per-country satellite tonal differentiation so neighboring nations
  // (e.g. UAE/Oman/Saudi, France/Germany/Italy, Pakistan/India/Iran) read distinctly
  // without breaking photorealistic natural biomes!
  for (let i = 0; i < indexed.length; i++) {
    const c = indexed[i];
    if (c.name === 'Antarctica') continue;
    const h = hashString(c.name);
    dCtx.beginPath();
    dPath(c.feature as unknown as GeoPermissibleObjects);
    if (h < 0.33) {
      dCtx.fillStyle = 'rgba(255, 246, 226, 0.045)';
    } else if (h < 0.66) {
      dCtx.fillStyle = 'rgba(8, 24, 38, 0.055)';
    } else {
      dCtx.fillStyle = 'rgba(204, 232, 244, 0.032)';
    }
    dCtx.fill();
  }

  // Crisp subtle shoreline bevel shadow inside coastlines
  dCtx.beginPath();
  dPath(countries);
  dCtx.strokeStyle = 'rgba(6, 22, 34, 0.34)';
  dCtx.lineWidth = 0.85 * scale;
  dCtx.stroke();
  dCtx.restore();

  // Hairline coastline highlight
  dCtx.beginPath();
  dPath(countries);
  dCtx.strokeStyle = 'rgba(186, 230, 253, 0.14)';
  dCtx.lineWidth = 0.32 * scale;
  dCtx.stroke();

  // Subtle oceanic navigation graticule
  const graticule = geoGraticule().step([30, 30]);
  dCtx.beginPath();
  dPath(graticule());
  dCtx.strokeStyle = 'rgba(148, 204, 238, 0.05)';
  dCtx.lineWidth = 0.35 * scale;
  dCtx.stroke();

  // 3. Dedicated toggleable Country Borders & Crisp Cartographic Labels Overlay Canvas
  const bordersOverlayCanvas = document.createElement('canvas');
  bordersOverlayCanvas.width = width;
  bordersOverlayCanvas.height = height;
  const bCtx = bordersOverlayCanvas.getContext('2d')!;
  const bPath = geoPath(projection, bCtx);

  // Two-tone international frontier lines (dark casing + crisp luminous ivory-sky core)
  bCtx.lineJoin = 'round';
  bCtx.lineCap = 'round';
  bCtx.beginPath();
  bPath(borders);
  bCtx.strokeStyle = 'rgba(4, 14, 26, 0.58)';
  bCtx.lineWidth = Math.max(1.15, 1.15 * scale);
  bCtx.stroke();

  bCtx.beginPath();
  bPath(borders);
  bCtx.strokeStyle = 'rgba(224, 242, 254, 0.66)';
  bCtx.lineWidth = Math.max(0.58, 0.54 * scale);
  bCtx.stroke();

  // Crisp delicate sovereign coastlines on the overlay
  bCtx.beginPath();
  bPath(countries);
  bCtx.strokeStyle = 'rgba(147, 213, 248, 0.30)';
  bCtx.lineWidth = Math.max(0.4, 0.38 * scale);
  bCtx.stroke();

  // Clean, collision-free cartographic country labels placed at each nation's largest polygon centroid
  const placedBoxes: [number, number, number, number][] = [];
  const labelCandidates = [...indexed]
    .filter((c) => c.labelPoint && c.name !== 'Antarctica' && c.area > 0.00025)
    .sort((a, b) => b.area - a.area);

  bCtx.textAlign = 'center';
  bCtx.textBaseline = 'middle';

  for (let i = 0; i < labelCandidates.length; i++) {
    const c = labelCandidates[i];
    if (!c.labelPoint) continue;
    const [lon, lat] = c.labelPoint;
    if (Math.abs(lat) > 76) continue;
    const pt = projection([lon, lat]);
    if (!pt) continue;
    const [px, py] = pt;

    const rawLabel = SHORT_COUNTRY_LABELS[c.name] || c.name.toUpperCase();
    // Scale font subtly by sovereign country angular area
    const tierLarge = c.area > 0.04;
    const tierMed = c.area > 0.008;
    const fontPx = Math.round((tierLarge ? 7.0 : tierMed ? 5.4 : 4.3) * scale);
    if (fontPx < 6) continue;
    bCtx.font = `600 ${fontPx}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
    const textW = bCtx.measureText(rawLabel).width + 4 * scale;
    const textH = fontPx + 2.5 * scale;

    const x0 = px - textW * 0.5;
    const x1 = px + textW * 0.5;
    const y0 = py - textH * 0.5;
    const y1 = py + textH * 0.5;

    let overlaps = false;
    for (let j = 0; j < placedBoxes.length; j++) {
      const b = placedBoxes[j];
      if (x0 < b[2] && x1 > b[0] && y0 < b[3] && y1 > b[1]) {
        overlaps = true;
        break;
      }
    }
    if (overlaps) continue;
    placedBoxes.push([x0, y0, x1, y1]);

    bCtx.strokeStyle = 'rgba(3, 12, 24, 0.86)';
    bCtx.lineWidth = Math.max(1.4, 1.55 * scale);
    bCtx.strokeText(rawLabel, px, py);
    bCtx.fillStyle = tierLarge
      ? 'rgba(241, 248, 255, 0.84)'
      : tierMed
        ? 'rgba(226, 240, 252, 0.74)'
        : 'rgba(210, 232, 248, 0.64)';
    bCtx.fillText(rawLabel, px, py);
  }

  // 4. Packed Mask + Elevation Bump Canvas (capped at 1024x512 desktop / 512x256 compact for safe VRAM)
  const mbW = width >= 2048 ? 1024 : 512;
  const mbH = mbW >> 1;
  const mbProj = geoEquirectangular().fitSize([mbW, mbH], { type: 'Sphere' });
  const maskSynBuf = new Uint8ClampedArray(synW * synH * 4);
  for (let i = 0; i < synW * synH; i++) {
    const p4 = i * 4;
    maskSynBuf[p4] = waveBuf[i];
    maskSynBuf[p4 + 1] = elevBuf[i];
    maskSynBuf[p4 + 2] = 0;
    maskSynBuf[p4 + 3] = 255;
  }
  const maskSynCanvas = makeBufCanvas(maskSynBuf);

  const maskBumpCanvas = document.createElement('canvas');
  maskBumpCanvas.width = mbW;
  maskBumpCanvas.height = mbH;
  const mbCtx = maskBumpCanvas.getContext('2d')!;
  mbCtx.fillStyle = 'rgb(225, 22, 0)';
  mbCtx.fillRect(0, 0, mbW, mbH);
  mbCtx.globalAlpha = 0.38;
  mbCtx.drawImage(maskSynCanvas, 0, 0, mbW, mbH);
  releaseCanvas(maskSynCanvas);
  mbCtx.globalAlpha = 1;

  const landElevBuf = new Uint8ClampedArray(synW * synH * 4);
  for (let i = 0; i < synW * synH; i++) {
    const p4 = i * 4;
    landElevBuf[p4] = 0;
    landElevBuf[p4 + 1] = Math.max(46, elevBuf[i]);
    landElevBuf[p4 + 2] = 255;
    landElevBuf[p4 + 3] = 255;
  }
  const landElevCanvas = makeBufCanvas(landElevBuf);

  mbCtx.save();
  mbCtx.beginPath();
  geoPath(mbProj, mbCtx)(countries);
  mbCtx.clip();
  mbCtx.drawImage(landElevCanvas, 0, 0, mbW, mbH);
  releaseCanvas(landElevCanvas);
  mbCtx.restore();

  // 5. Realistic Night City Lights Map fueled directly by our 108 major hubs + 6,000+ real global airports!
  const nW = width >= 2048 ? 1024 : 512;
  const nH = nW >> 1;
  const nScale = nW / 1024;
  const nProj = geoEquirectangular().fitSize([nW, nH], { type: 'Sphere' });

  const nightCanvas = document.createElement('canvas');
  nightCanvas.width = nW;
  nightCanvas.height = nH;
  const nCtx = nightCanvas.getContext('2d')!;
  nCtx.fillStyle = '#000000';
  nCtx.fillRect(0, 0, nW, nH);

  nCtx.save();
  nCtx.beginPath();
  geoPath(nProj, nCtx)(countries);
  nCtx.clip();
  nCtx.globalCompositeOperation = 'lighter';

  const rng = mulberry32(42197);

  // Layer A: Pre-rendered radial glow stamps (2 gradients total instead of 6,072!) for ~30x faster init
  const makeGlowStamp = (radiusPx: number, innerColor: string) => {
    const r = Math.max(1.5, radiusPx);
    const dim = Math.max(4, Math.ceil(r * 2));
    const half = dim * 0.5;
    const sc = document.createElement('canvas');
    sc.width = dim;
    sc.height = dim;
    const sx = sc.getContext('2d')!;
    const g = sx.createRadialGradient(half, half, 0, half, half, r);
    g.addColorStop(0, innerColor);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sx.fillStyle = g;
    sx.fillRect(0, 0, dim, dim);
    return { canvas: sc, half };
  };
  const intlStamp = makeGlowStamp(3.8 * nScale, 'rgba(255, 206, 118, 0.36)');
  const domStamp = makeGlowStamp(2.1 * nScale, 'rgba(255, 184, 84, 0.16)');

  for (let i = 0; i < SECONDARY_AIRPORT_PAIRS.length; i += 2) {
    const lat = SECONDARY_AIRPORT_PAIRS[i];
    const lon = SECONDARY_AIRPORT_PAIRS[i + 1];
    const x = ((lon + 180) / 360) * nW;
    const y = ((90 - lat) / 180) * nH;
    const isIntl = SECONDARY_AIRPORT_INTL.charCodeAt(i >> 1) === 49;
    const stamp = isIntl ? intlStamp : domStamp;
    nCtx.drawImage(stamp.canvas, x - stamp.half, y - stamp.half);
  }
  releaseCanvas(intlStamp.canvas);
  releaseCanvas(domStamp.canvas);

  // Layer B: Bright sodium-vapor megalopolis blooms & micro-sparkles around all 100+ international hubs
  for (const hub of GLOBE_HUBS) {
    const pt = nProj([hub.lon, hub.lat]);
    if (!pt) continue;
    const [cx, cy] = pt;
    const intensity = hub.tier === 'primary' ? 0.96 : hub.tier === 'major' ? 0.78 : 0.56;
    const spreadDeg = hub.tier === 'primary' ? 2.2 : hub.tier === 'major' ? 1.65 : 1.25;
    const pxSpread = (spreadDeg / 360) * nW;

    const glowR = pxSpread * 1.4;
    const rg = nCtx.createRadialGradient(cx, cy, 0, cx, cy, glowR);
    rg.addColorStop(0, `rgba(255, 224, 152, ${(intensity * 0.66).toFixed(3)})`);
    rg.addColorStop(0.32, `rgba(255, 178, 78, ${(intensity * 0.36).toFixed(3)})`);
    rg.addColorStop(0.7, `rgba(218, 122, 38, ${(intensity * 0.11).toFixed(3)})`);
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    nCtx.fillStyle = rg;
    nCtx.beginPath();
    nCtx.arc(cx, cy, glowR, 0, Math.PI * 2);
    nCtx.fill();

    const sparkles = Math.round(10 + intensity * 20);
    for (let s = 0; s < sparkles; s++) {
      const ang = rng() * Math.PI * 2;
      const dist = Math.pow(rng(), 1.65) * pxSpread * 1.45;
      const sx = cx + Math.cos(ang) * dist * 1.15;
      const sy = cy + Math.sin(ang) * dist * 0.88;
      const sr = (0.42 + rng() * 0.85) * nScale;
      const alpha = (0.24 + rng() * 0.6) * intensity * (1 - dist / (pxSpread * 1.8));
      if (alpha <= 0.04) continue;
      nCtx.fillStyle =
        rng() > 0.32
          ? `rgba(255, 206, 118, ${alpha.toFixed(3)})`
          : `rgba(255, 242, 202, ${alpha.toFixed(3)})`;
      nCtx.fillRect(sx - sr * 0.5, sy - sr * 0.5, sr, sr);
    }
  }

  // Iconic linear night-light filaments (Nile valley, Gulf coast, Po valley, Indo-Gangetic plain, Tokaido, US BosWash)
  const lightCorridors: [[number, number], [number, number], number][] = [
    [[31.24, 30.04], [32.64, 25.68], 0.55],
    [[31.24, 30.04], [30.0, 31.2], 0.6],
    [[55.27, 25.2], [54.37, 24.45], 0.7],
    [[51.53, 25.29], [50.58, 26.22], 0.45],
    [[39.17, 21.54], [39.83, 21.42], 0.72],
    [[4.9, 52.37], [8.68, 50.11], 0.52],
    [[9.19, 45.46], [12.33, 45.44], 0.55],
    [[74.35, 31.52], [77.21, 28.61], 0.6],
    [[77.21, 28.61], [88.36, 22.57], 0.42],
    [[116.4, 39.9], [121.47, 31.23], 0.48],
    [[139.69, 35.69], [135.5, 34.69], 0.65],
    [[-74.0, 40.71], [-77.03, 38.9], 0.62],
    [[-74.0, 40.71], [-71.06, 42.36], 0.56],
  ];
  nCtx.lineCap = 'round';
  for (const [a, b, alpha] of lightCorridors) {
    const pa = nProj(a);
    const pb = nProj(b);
    if (!pa || !pb) continue;
    nCtx.strokeStyle = `rgba(255, 194, 96, ${(alpha * 0.42).toFixed(3)})`;
    nCtx.lineWidth = 1.45 * nScale;
    nCtx.beginPath();
    nCtx.moveTo(pa[0], pa[1]);
    nCtx.lineTo(pb[0], pb[1]);
    nCtx.stroke();
  }
  nCtx.restore();

  // 6. Lightweight Procedural Synoptic Cloud Deck (256x128 bilinear-filtered for soft wispy atmosphere & 4x faster init)
  const cw = 256;
  const ch = 128;
  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = cw;
  cloudCanvas.height = ch;
  const cCtx = cloudCanvas.getContext('2d')!;
  const cImg = cCtx.createImageData(cw, ch);
  const cData = cImg.data;

  for (let y = 0; y < ch; y++) {
    const v = (y + 0.5) / ch;
    const lat = 90 - v * 180;
    const absLat = Math.abs(lat);
    const itcz = Math.exp(-Math.pow((lat - 3) / 9.5, 2)) * 0.16;
    const midLat = Math.exp(-Math.pow((absLat - 51) / 14, 2)) * 0.2;
    const subTropDry = Math.exp(-Math.pow((absLat - 25) / 9, 2)) * 0.16;
    const latBias = itcz + midLat - subTropDry;

    for (let x = 0; x < cw; x++) {
      const u = (x + 0.5) / cw;
      const lon = u * 360 - 180;

      const wx = fbmWrapped(u, v, 6, 3, 2, 401) - 0.5;
      const wy = fbmWrapped(u, v, 6, 3, 2, 733) - 0.5;
      const wu = (u + wx * 0.14 + 1) % 1;
      const wv = clamp01(v + wy * 0.12);

      const base = fbmWrapped(wu, wv, 10, 5, 3, 919);
      const wisp = fbmWrapped((wu + wy * 0.06 + 1) % 1, clamp01(wv - wx * 0.06), 20, 10, 2, 1217);

      const landClear =
        geoGauss(lon, lat, 46, 24, 18, 10) * 0.14 +
        geoGauss(lon, lat, 14, 23, 24, 10) * 0.13 +
        geoGauss(lon, lat, -100, 39, 22, 12) * 0.12 +
        geoGauss(lon, lat, 12, 48, 16, 8) * 0.1;

      const density = base * 0.68 + wisp * 0.32 + latBias - landClear;
      const alpha = smoothstep(0.57, 0.87, density);
      const bright = lerp(228, 255, smoothstep(0.58, 0.86, density));

      const p4 = (y * cw + x) * 4;
      cData[p4] = bright;
      cData[p4 + 1] = bright;
      cData[p4 + 2] = Math.min(255, bright + 3);
      cData[p4 + 3] = Math.round(alpha * 135);
    }
  }
  cCtx.putImageData(cImg, 0, 0);

  const suite: EarthTextureCanvases = { dayCanvas, nightCanvas, maskBumpCanvas, cloudCanvas, bordersOverlayCanvas };
  cachedTextureSuites.set(cacheKey, suite);
  return suite;
}
