import StyleDictionary from 'style-dictionary';
import { registerUnityTransforms, getUnityConfig, getUnityTssConfig } from '../dist/index.js';

registerUnityTransforms(StyleDictionary);

const sd = new StyleDictionary({
  source: ['example/tokens/**/*.json'],
  usesDtcg: true,
  platforms: {
    unity: getUnityConfig({
      buildPath: 'example/output/',
      fileName: 'design-tokens',
    }),
    unityTheme: getUnityTssConfig({
      buildPath: 'example/output/',
      fileName: 'CustomTheme',
      importDefaultTheme: true,
      imports: ['/Assets/Styles/design-tokens.uss'],
    }),
  },
});

await sd.buildAllPlatforms();
console.log('✅ Build complete!');
console.log('   - example/output/design-tokens.uss');
console.log('   - example/output/CustomTheme.tss');
