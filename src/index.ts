import type StyleDictionary from 'style-dictionary';

import { colorUssTransform } from './transforms/color-uss.js';
import { sizeUssTransform } from './transforms/size-uss.js';
import { shadowUssTransform } from './transforms/shadow-uss.js';
import { ussVariablesFormat } from './formats/uss-variables.js';
import { tssThemeFormat } from './formats/tss-theme.js';
import { unityTransformGroup } from './transform-group.js';

// Re-export individual components for advanced usage
export { colorUssTransform } from './transforms/color-uss.js';
export { sizeUssTransform } from './transforms/size-uss.js';
export { shadowUssTransform } from './transforms/shadow-uss.js';
export { ussVariablesFormat } from './formats/uss-variables.js';
export { tssThemeFormat } from './formats/tss-theme.js';
export { unityTransformGroup } from './transform-group.js';
export type { UssVariablesOptions } from './formats/uss-variables.js';
export type { TssThemeOptions } from './formats/tss-theme.js';

/**
 * Register all Unity USS transforms, formats, and transform groups with Style Dictionary
 * 
 * @param sd - Style Dictionary instance to register hooks with
 * 
 * @example
 * ```typescript
 * import StyleDictionary from 'style-dictionary';
 * import { registerUnityTransforms } from 'style-dictionary-unity-transformer';
 * 
 * // Register transforms with Style Dictionary
 * registerUnityTransforms(StyleDictionary);
 * 
 * // Configure and build
 * const sd = new StyleDictionary({
 *   source: ['tokens/**\/*.json'],
 *   platforms: {
 *     unity: {
 *       transformGroup: 'unity',
 *       buildPath: 'Assets/Styles/',
 *       files: [{
 *         destination: 'tokens.uss',
 *         format: 'unity/uss-variables'
 *       }]
 *     }
 *   }
 * });
 * 
 * await sd.buildAllPlatforms();
 * ```
 */
export function registerUnityTransforms(sd: typeof StyleDictionary): void {
  // Register custom transforms
  sd.registerTransform(colorUssTransform);
  sd.registerTransform(sizeUssTransform);
  sd.registerTransform(shadowUssTransform);

  // Register custom formats
  sd.registerFormat(ussVariablesFormat);
  sd.registerFormat(tssThemeFormat);

  // Register transform group
  sd.registerTransformGroup({
    name: unityTransformGroup.name,
    transforms: [...unityTransformGroup.transforms],
  });
}

/**
 * Pre-configured Style Dictionary configuration object for Unity USS output
 * 
 * @param options - Configuration options
 * @returns Partial Style Dictionary configuration
 * 
 * @example
 * ```typescript
 * import StyleDictionary from 'style-dictionary';
 * import { registerUnityTransforms, getUnityConfig } from 'style-dictionary-unity-transformer';
 * 
 * registerUnityTransforms(StyleDictionary);
 * 
 * const sd = new StyleDictionary({
 *   source: ['tokens/**\/*.json'],
 *   platforms: {
 *     unity: getUnityConfig({
 *       buildPath: 'Assets/UI/Styles/',
 *       fileName: 'design-tokens'
 *     })
 *   }
 * });
 * ```
 */
export function getUnityConfig(options: {
  /** Output directory path. Defaults to 'Assets/Styles/' */
  buildPath?: string;
  /** Output file name without extension. Defaults to 'tokens' */
  fileName?: string;
  /** USS selector for variables. Defaults to ':root' */
  selector?: string;
  /** Whether to output var() references. Defaults to true */
  outputReferences?: boolean;
} = {}) {
  const {
    buildPath = 'Assets/Styles/',
    fileName = 'tokens',
    selector = ':root',
    outputReferences = true,
  } = options;

  return {
    transformGroup: 'unity',
    buildPath: buildPath.endsWith('/') ? buildPath : `${buildPath}/`,
    files: [
      {
        destination: `${fileName}.uss`,
        format: 'unity/uss-variables',
        options: {
          selector,
          outputReferences,
        },
      },
    ],
  };
}

/**
 * Pre-configured Style Dictionary configuration object for Unity TSS theme output
 * 
 * TSS (Theme Style Sheet) files are used for theming in Unity UI-Toolkit.
 * They typically import the default Unity theme and add custom overrides.
 * 
 * @param options - Configuration options
 * @returns Partial Style Dictionary configuration
 * 
 * @example
 * ```typescript
 * import StyleDictionary from 'style-dictionary';
 * import { registerUnityTransforms, getUnityTssConfig } from 'style-dictionary-unity-transformer';
 * 
 * registerUnityTransforms(StyleDictionary);
 * 
 * const sd = new StyleDictionary({
 *   source: ['tokens/**\/*.json'],
 *   platforms: {
 *     unityTheme: getUnityTssConfig({
 *       buildPath: 'Assets/UI/Themes/',
 *       fileName: 'CustomTheme',
 *       imports: ['/Assets/Styles/base.uss']
 *     })
 *   }
 * });
 * ```
 */
export function getUnityTssConfig(options: {
  /** Output directory path. Defaults to 'Assets/Themes/' */
  buildPath?: string;
  /** Output file name without extension. Defaults to 'theme' */
  fileName?: string;
  /** USS selector for variables. Defaults to ':root' */
  selector?: string;
  /** Whether to output var() references. Defaults to true */
  outputReferences?: boolean;
  /** Whether to import the default Unity theme. Defaults to true */
  importDefaultTheme?: boolean;
  /** Additional USS/TSS files to import */
  imports?: string[];
} = {}) {
  const {
    buildPath = 'Assets/Themes/',
    fileName = 'theme',
    selector = ':root',
    outputReferences = true,
    importDefaultTheme = true,
    imports = [],
  } = options;

  return {
    transformGroup: 'unity',
    buildPath: buildPath.endsWith('/') ? buildPath : `${buildPath}/`,
    files: [
      {
        destination: `${fileName}.tss`,
        format: 'unity/tss-theme',
        options: {
          selector,
          outputReferences,
          importDefaultTheme,
          imports,
        },
      },
    ],
  };
}

export default registerUnityTransforms;
