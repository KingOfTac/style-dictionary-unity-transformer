import type { Transform, TransformedToken, PlatformConfig } from 'style-dictionary/types';

/**
 * Parses a color value and returns an object with r, g, b, a components
 */
function parseColor(value: string): { r: number; g: number; b: number; a: number } | null {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();

  // Handle hex colors
  if (trimmed.startsWith('#')) {
    return parseHexColor(trimmed);
  }

  // Handle rgb/rgba
  const rgbMatch = trimmed.match(/^rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?\s*\)$/i);
  if (rgbMatch) {
    return {
      r: parseInt(rgbMatch[1], 10),
      g: parseInt(rgbMatch[2], 10),
      b: parseInt(rgbMatch[3], 10),
      a: rgbMatch[4] !== undefined ? parseFloat(rgbMatch[4]) : 1,
    };
  }

  // Handle hsl/hsla (convert to rgb)
  const hslMatch = trimmed.match(/^hsla?\s*\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*(?:,\s*([\d.]+))?\s*\)$/i);
  if (hslMatch) {
    const h = parseFloat(hslMatch[1]) / 360;
    const s = parseFloat(hslMatch[2]) / 100;
    const l = parseFloat(hslMatch[3]) / 100;
    const a = hslMatch[4] !== undefined ? parseFloat(hslMatch[4]) : 1;
    
    const rgb = hslToRgb(h, s, l);
    return { ...rgb, a };
  }

  return null;
}

/**
 * Parse hex color to RGB components
 */
function parseHexColor(hex: string): { r: number; g: number; b: number; a: number } | null {
  // Remove # prefix
  const value = hex.slice(1);
  
  let r: number, g: number, b: number, a = 1;

  if (value.length === 3) {
    // #RGB -> #RRGGBB
    r = parseInt(value[0] + value[0], 16);
    g = parseInt(value[1] + value[1], 16);
    b = parseInt(value[2] + value[2], 16);
  } else if (value.length === 4) {
    // #RGBA -> #RRGGBBAA
    r = parseInt(value[0] + value[0], 16);
    g = parseInt(value[1] + value[1], 16);
    b = parseInt(value[2] + value[2], 16);
    a = parseInt(value[3] + value[3], 16) / 255;
  } else if (value.length === 6) {
    // #RRGGBB
    r = parseInt(value.slice(0, 2), 16);
    g = parseInt(value.slice(2, 4), 16);
    b = parseInt(value.slice(4, 6), 16);
  } else if (value.length === 8) {
    // #RRGGBBAA
    r = parseInt(value.slice(0, 2), 16);
    g = parseInt(value.slice(2, 4), 16);
    b = parseInt(value.slice(4, 6), 16);
    a = parseInt(value.slice(6, 8), 16) / 255;
  } else {
    return null;
  }

  return { r, g, b, a };
}

/**
 * Convert HSL to RGB
 */
function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  let r: number, g: number, b: number;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  };
}

/**
 * Convert RGB components to hex string
 */
function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

/**
 * Format color for USS output
 * Uses hex for opaque colors, rgba() for colors with transparency
 */
function formatColorForUSS(color: { r: number; g: number; b: number; a: number }): string {
  if (color.a < 1) {
    // USS supports rgba() format
    return `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a.toFixed(2)})`;
  }
  return rgbToHex(color.r, color.g, color.b);
}

/**
 * Transform that converts color values to USS-compatible format
 * - Opaque colors: #RRGGBB hex format
 * - Transparent colors: rgba(r, g, b, a) format
 */
export const colorUssTransform: Transform = {
  name: 'color/uss',
  type: 'value',
  transitive: true,
  filter: (token: TransformedToken) => {
    return token.$type === 'color' || token.type === 'color';
  },
  transform: (token: TransformedToken, _platform: PlatformConfig) => {
    const value = token.$value ?? token.value;
    
    if (typeof value !== 'string') {
      return value;
    }

    const parsed = parseColor(value);
    if (!parsed) {
      // Return original value if we can't parse it
      return value;
    }

    return formatColorForUSS(parsed);
  },
};

export default colorUssTransform;
