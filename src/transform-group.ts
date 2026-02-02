/**
 * Unity transform group that combines built-in transforms with custom USS transforms
 * 
 * Transforms applied in order:
 * 1. attribute/cti - Adds category/type/item attributes based on token path
 * 2. name/kebab - Converts token names to kebab-case for CSS variable naming
 * 3. color/uss - Converts colors to hex or rgba() format
 * 4. size/uss - Converts dimensions to px (USS doesn't support rem/em)
 * 5. shadow/uss - Converts shadow tokens to USS text-shadow format
 */
export const unityTransformGroup = {
  name: 'unity',
  transforms: [
    'attribute/cti',
    'name/kebab',
    'color/uss',
    'size/uss',
    'shadow/uss',
  ],
} as const;

export default unityTransformGroup;
