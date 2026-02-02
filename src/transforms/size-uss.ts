import type { Transform, TransformedToken, PlatformConfig } from 'style-dictionary/types';

/**
 * Parse a dimension value and extract the numeric value and unit
 */
function parseDimension(value: string | number): { number: number; unit: string } | null {
  if (typeof value === 'number') {
    return { number: value, unit: '' };
  }

  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();

  // Match number with optional unit
  const match = trimmed.match(/^(-?[\d.]+)\s*(px|rem|em|pt|%|vw|vh|vmin|vmax)?$/i);
  if (match) {
    return {
      number: parseFloat(match[1]),
      unit: match[2]?.toLowerCase() || '',
    };
  }

  return null;
}

/**
 * Convert a dimension value to pixels
 * USS only supports px and % units, so we convert rem/em/pt to px
 * 
 * Conversion assumptions:
 * - 1rem = 16px (standard browser default)
 * - 1em = 16px (assuming root context)
 * - 1pt = 1.333px (96dpi / 72dpi)
 */
function convertToPixels(number: number, unit: string): string {
  // Keep percentage as-is (USS supports %)
  if (unit === '%') {
    return `${number}%`;
  }

  // Already in pixels
  if (unit === 'px' || unit === '') {
    return `${number}px`;
  }

  // Convert rem/em to px (assuming 16px base)
  if (unit === 'rem' || unit === 'em') {
    return `${number * 16}px`;
  }

  // Convert pt to px (1pt = 1.333px at 96dpi)
  if (unit === 'pt') {
    return `${Math.round(number * 1.333)}px`;
  }

  // For viewport units, we can't reliably convert, keep as-is with warning
  // USS doesn't support these, but we'll output px as fallback
  if (['vw', 'vh', 'vmin', 'vmax'].includes(unit)) {
    console.warn(`USS does not support ${unit} units. Converting to px assuming 1${unit} = 10px.`);
    return `${number * 10}px`;
  }

  // Default: add px
  return `${number}px`;
}

/**
 * Transform that converts dimension/size values to USS-compatible px format
 * USS only supports px and % units
 */
export const sizeUssTransform: Transform = {
  name: 'size/uss',
  type: 'value',
  transitive: true,
  filter: (token: TransformedToken) => {
    const type = token.$type || token.type;
    return [
      'dimension',
      'spacing',
      'size',
      'fontSize',
      'fontsize',
      'lineHeight',
      'lineheight',
      'borderRadius',
      'borderradius',
      'borderWidth',
      'borderwidth',
    ].includes(type?.toLowerCase() || '');
  },
  transform: (token: TransformedToken, _platform: PlatformConfig) => {
    const value = token.$value ?? token.value;
    
    const parsed = parseDimension(value);
    if (!parsed) {
      // If it's a number without unit info, assume pixels
      if (typeof value === 'number') {
        return `${value}px`;
      }
      return value;
    }

    return convertToPixels(parsed.number, parsed.unit);
  },
};

export default sizeUssTransform;
