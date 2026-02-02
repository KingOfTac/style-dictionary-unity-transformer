import type { Transform, TransformedToken, PlatformConfig } from 'style-dictionary/types';

interface ShadowValue {
  offsetX: string | number;
  offsetY: string | number;
  blur: string | number;
  spread?: string | number;
  color: string;
  inset?: boolean;
}

/**
 * Parse dimension to px value
 */
function dimensionToPx(value: string | number): string {
  if (typeof value === 'number') {
    return `${value}px`;
  }
  
  const match = value.trim().match(/^(-?[\d.]+)\s*(px|rem|em|pt)?$/i);
  if (match) {
    const num = parseFloat(match[1]);
    const unit = match[2]?.toLowerCase() || '';
    
    if (unit === 'rem' || unit === 'em') {
      return `${num * 16}px`;
    }
    if (unit === 'pt') {
      return `${Math.round(num * 1.333)}px`;
    }
    return `${num}px`;
  }
  
  return value;
}

/**
 * Format a shadow value for USS text-shadow property
 * USS text-shadow format: <offset-x> <offset-y> <blur-radius> <color>
 * Note: USS does NOT support box-shadow or spread-radius
 */
function formatShadowForUSS(shadow: ShadowValue): string {
  const offsetX = dimensionToPx(shadow.offsetX);
  const offsetY = dimensionToPx(shadow.offsetY);
  const blur = dimensionToPx(shadow.blur);
  const color = shadow.color;

  // USS text-shadow format: offset-x offset-y blur color
  return `${offsetX} ${offsetY} ${blur} ${color}`;
}

/**
 * Transform that converts shadow tokens to USS text-shadow format
 * 
 * Note: Unity UI-Toolkit only supports text-shadow, not box-shadow.
 * Spread and inset values are ignored as USS doesn't support them.
 */
export const shadowUssTransform: Transform = {
  name: 'shadow/uss',
  type: 'value',
  transitive: true,
  filter: (token: TransformedToken) => {
    const type = token.$type || token.type;
    return type === 'shadow' || type === 'boxShadow' || type === 'textShadow';
  },
  transform: (token: TransformedToken, _platform: PlatformConfig) => {
    const value = token.$value ?? token.value;
    
    // If it's already a string, return as-is
    if (typeof value === 'string') {
      return value;
    }

    // Handle array of shadows (multiple shadows)
    if (Array.isArray(value)) {
      // USS text-shadow supports comma-separated multiple shadows
      return value.map((shadow: ShadowValue) => formatShadowForUSS(shadow)).join(', ');
    }

    // Handle single shadow object
    if (typeof value === 'object' && value !== null) {
      const shadow = value as ShadowValue;
      
      // Warn about unsupported features
      if (shadow.spread !== undefined && shadow.spread !== 0 && shadow.spread !== '0' && shadow.spread !== '0px') {
        console.warn(`USS text-shadow does not support spread radius. Ignoring spread value: ${shadow.spread}`);
      }
      if (shadow.inset) {
        console.warn('USS text-shadow does not support inset shadows. Ignoring inset value.');
      }

      return formatShadowForUSS(shadow);
    }

    return value;
  },
};

export default shadowUssTransform;
