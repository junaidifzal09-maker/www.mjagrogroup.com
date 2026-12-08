import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

export async function buildRecipeImages(recipes) {
  const folder = 'assets/recipes';
  await mkdir(`dist/${folder}`, { recursive: true });
  await sharp('assets/bombay-biryani.webp')
    .resize(260)
    .webp({ quality: 79 })
    .toFile('dist/assets/recipe-hero-pack.webp');
  for (const recipe of recipes) {
    const { src, width, height } = recipe.image;
    // Keep the 4:3 crop within the source resolution.
    const limit = Math.floor(Math.min(width, height * 4 / 3) / 4) * 4;
    const widths = [...new Set([480, 800, 1200].map(size => Math.min(size, limit)))];
    const variants = await Promise.all(widths.map(async width => {
      const height = width * 3 / 4;
      const path = `/${folder}/${recipe.slug}-${width}.webp`;
      await sharp(src)
        .resize(width, height, { fit: 'cover', withoutEnlargement: true })
        .webp({ quality: 77 })
        .toFile(`dist${path}`);
      return { path, width, height };
    }));
    recipe.photos = {
      ...variants.at(-1),
      srcset: variants.map(({ path, width }) => `${path} ${width}w`).join(', '),
    };
  }
}
