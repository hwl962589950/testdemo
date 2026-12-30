import { continueRender, delayRender, staticFile } from 'remotion';

let fontsLoaded = false;

export const FONT_FAMILIES = {
  calligraphy: '"MingXingkai", "STXingkai", cursive',
  kaiti: '"MingKaiti", "STKaiti", serif',
  lishu: '"MingLishu", "STLiti", serif',
  sans: '"MingXihei", "Microsoft YaHei", sans-serif',
};

export const ensureFontsLoaded = () => {
  if (fontsLoaded || typeof document === 'undefined') {
    return;
  }
  fontsLoaded = true;
  const handle = delayRender('Loading Chinese historical fonts');

  const fontDefs = [
    { name: 'MingXingkai', file: 'fonts/STXINGKA.TTF', weight: 'normal' },
    { name: 'MingKaiti', file: 'fonts/STKAITI.TTF', weight: 'normal' },
    { name: 'MingLishu', file: 'fonts/STLITI.TTF', weight: 'normal' },
    { name: 'MingXihei', file: 'fonts/STXIHEI.TTF', weight: 'normal' },
  ];

  Promise.all(
    fontDefs.map(async (def) => {
      const face = new FontFace(def.name, `url('${staticFile(def.file)}')`, {
        weight: def.weight,
        style: 'normal',
      });
      const loaded = await face.load();
      document.fonts.add(loaded);
    })
  )
    .then(() => {
      continueRender(handle);
    })
    .catch((err) => {
      console.error('Font loading warning:', err);
      continueRender(handle);
    });
};
