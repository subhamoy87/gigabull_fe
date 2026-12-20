import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import sharp from 'sharp';
import { createClient } from '@supabase/supabase-js';

// Parse CLI arguments
function parseArgs(argv) {
  const args = {
    dryRun: false,
    selfTest: false,
    includeLogo: false,
    limit: Infinity,
    batchSize: 5,
    quality: 85,
    maxDim: 1200,
    bucket: 'site-documents',
    folder: 'product-images',
    backupDir: path.resolve(process.cwd(), 'migration-backup'),
  };

  for (const raw of argv) {
    if (raw === '--dry-run') args.dryRun = true;
    else if (raw === '--self-test') args.selfTest = true;
    else if (raw === '--include-logo') args.includeLogo = true;
    else if (raw.startsWith('--limit=')) args.limit = Math.max(1, Number(raw.split('=')[1]) || 1);
    else if (raw.startsWith('--batch-size=')) args.batchSize = Math.max(1, Math.min(50, Number(raw.split('=')[1]) || 5));
    else if (raw.startsWith('--quality=')) args.quality = Math.max(1, Math.min(100, Number(raw.split('=')[1]) || 85));
    else if (raw.startsWith('--max-dim=')) args.maxDim = Math.max(0, Number(raw.split('=')[1]) || 0);
    else if (raw.startsWith('--bucket=')) args.bucket = raw.split('=')[1].trim();
    else if (raw.startsWith('--folder=')) args.folder = raw.split('=')[1].trim().replace(/^\/+|\/+$/g, '');
    else if (raw.startsWith('--backup-dir=')) args.backupDir = path.resolve(process.cwd(), raw.split('=')[1]);
  }

  return args;
}

function sanitizeSegment(str, fallback = 'item') {
  const cleaned = String(str || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return cleaned || fallback;
}

function isDataImageUrl(str) {
  return typeof str === 'string' && /^data:image\/[a-zA-Z0-9.+-]+;base64,/.test(str);
}

function decodeDataImageUrl(dataUrl) {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/s);
  if (!match) throw new Error('Invalid image data URL');
  return {
    mimeType: match[1].toLowerCase(),
    buffer: Buffer.from(match[2], 'base64'),
  };
}

function writeFileSafely(baseDir, relativePath, data) {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, relativePath);
  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
    throw new Error('Blocked unsafe backup path');
  }
  fs.mkdirSync(path.dirname(resolvedTarget), { recursive: true });
  fs.writeFileSync(resolvedTarget, data);
  return resolvedTarget;
}

async function optimizeToWebP(inputBuffer, quality, maxDim) {
  let pipeline = sharp(inputBuffer).rotate();
  if (maxDim > 0) {
    pipeline = pipeline.resize({
      width: maxDim,
      height: maxDim,
      fit: 'inside',
      withoutEnlargement: true,
    });
  }
  return pipeline.webp({ quality }).toBuffer();
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function resolveCategoryFolder(category) {
  const c = String(category || '').toLowerCase();
  if (c.includes('women')) return 'womens';
  if (c.includes('accessor')) return 'accessories';
  if (c.includes('men')) return 'mens';
  return sanitizeSegment(category, 'general');
}

async function runSelfTest(args) {
  console.log(`Running offline self-test (WebP quality=${args.quality}, maxDim=${args.maxDim || 'original'})...`);

  // Create a synthetic 200x200 PNG and encode it as a base64 data URL
  const samplePng = await sharp({
    create: {
      width: 200,
      height: 200,
      channels: 4,
      background: { r: 120, g: 72, b: 36, alpha: 1 },
    },
  })
    .png()
    .toBuffer();

  const sampleDataUrl = `data:image/png;base64,${samplePng.toString('base64')}`;
  if (!isDataImageUrl(sampleDataUrl)) {
    throw new Error('Self-test failed: data URL detection');
  }

  const decoded = decodeDataImageUrl(sampleDataUrl);
  const webpBuffer = await optimizeToWebP(decoded.buffer, args.quality, args.maxDim);
  const meta = await sharp(webpBuffer).metadata();

  if (meta.format !== 'webp') {
    throw new Error(`Self-test failed: expected webp, got ${meta.format}`);
  }

  const hash = crypto.createHash('sha256').update(webpBuffer).digest('hex').slice(0, 8);
  const catFolder = resolveCategoryFolder("Men's Collection");
  const safeSlug = sanitizeSegment('GB-1120 ../Test Wallet!', 'product');
  const storagePath = `${args.folder}/${catFolder}/${safeSlug}-1-${hash}.webp`;

  console.log(`- Detected MIME: ${decoded.mimeType}`);
  console.log(`- Base64 length: ${formatBytes(sampleDataUrl.length)} -> WebP q${args.quality}: ${formatBytes(webpBuffer.length)}`);
  console.log(`- Output dimensions: ${meta.width}x${meta.height} (${meta.format})`);
  console.log(`- Generated safe storage path: ${storagePath}`);
  console.log('Self-test passed!');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.selfTest) {
    await runSelfTest(args);
    return;
  }

  const rawUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  if (!rawUrl || !serviceRoleKey) {
    console.error(
      'Missing environment variables. Set SUPABASE_URL (or VITE_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY before running.'
    );
    console.error(
      'Example:\n  SUPABASE_URL=https://YOUR_PROJECT.supabase.co SUPABASE_SERVICE_ROLE_KEY=YOUR_KEY node scripts/migrate-images-to-storage.mjs --dry-run --limit=1'
    );
    process.exit(1);
  }

  const parsedUrl = new URL(rawUrl);
  if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
    throw new Error('SUPABASE_URL must use http or https protocol');
  }
  const supabaseUrl = rawUrl.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  console.log('=== Gigabull Supabase Image Migration ===');
  console.log(`Mode: ${args.dryRun ? 'DRY RUN (no uploads or DB writes)' : 'LIVE MIGRATION'}`);
  console.log(`Bucket/Folder: ${args.bucket}/${args.folder}`);
  console.log(`WebP quality: ${args.quality} | Max dimension: ${args.maxDim || 'original'}`);
  console.log(`Batch size: ${args.batchSize} | Limit: ${Number.isFinite(args.limit) ? args.limit : 'ALL'}`);
  console.log(`Backup directory: ${args.backupDir}`);
  console.log('-----------------------------------------');

  // Verify bucket exists and is accessible
  const { data: bucketInfo, error: bucketErr } = await supabase.storage.getBucket(args.bucket);
  if (bucketErr || !bucketInfo) {
    throw new Error(`Cannot access bucket "${args.bucket}": ${bucketErr?.message || 'Bucket not found'}`);
  }
  if (!bucketInfo.public) {
    console.warn(
      `WARNING: Bucket "${args.bucket}" is currently PRIVATE. Make it PUBLIC in Supabase Storage so URLs serve via CDN (Cached Egress).`
    );
  }

  // Count total rows in products table
  const { count: totalRows, error: countErr } = await supabase
    .from('products')
    .select('slug', { count: 'exact', head: true });
  if (countErr) {
    throw new Error(`Failed to count products rows: ${countErr.message}`);
  }

  const stats = {
    rowsScanned: 0,
    rowsUpdated: 0,
    imagesMigrated: 0,
    imagesSkipped: 0,
    totalBase64Bytes: 0,
    totalWebpBytes: 0,
    errors: 0,
  };

  let offset = 0;
  let processedRows = 0;
  const targetRows = Math.min(totalRows || 0, args.limit);

  while (processedRows < targetRows) {
    const end = Math.min(offset + args.batchSize - 1, targetRows - 1);
    const { data: rows, error: fetchErr } = await supabase
      .from('products')
      .select('slug, category, images')
      .order('slug', { ascending: true })
      .range(offset, end);

    if (fetchErr) {
      throw new Error(`Failed to fetch batch ${offset}-${end}: ${fetchErr.message}`);
    }
    if (!rows || rows.length === 0) break;

    for (const row of rows) {
      stats.rowsScanned += 1;
      const images = Array.isArray(row.images) ? row.images : [];
      const hasBase64 = images.some((img) => isDataImageUrl(img));

      if (!hasBase64) {
        stats.imagesSkipped += images.length;
        continue;
      }

      // Save local JSON backup of the original row before modifying it
      const safeSlug = sanitizeSegment(row.slug, 'product');
      const catFolder = resolveCategoryFolder(row.category);
      writeFileSafely(args.backupDir, `rows/${safeSlug}.json`, JSON.stringify(row, null, 2));

      const nextImages = [];
      let rowChanged = false;

      for (let i = 0; i < images.length; i += 1) {
        const img = images[i];
        if (!isDataImageUrl(img)) {
          nextImages.push(img);
          stats.imagesSkipped += 1;
          continue;
        }

        try {
          const { buffer } = decodeDataImageUrl(img);
          const webpBuffer = await optimizeToWebP(buffer, args.quality, args.maxDim);
          const hash = crypto.createHash('sha256').update(webpBuffer).digest('hex').slice(0, 8);
          const fileName = `${safeSlug}-${i + 1}-${hash}.webp`;
          const storagePath = `${args.folder}/${catFolder}/${fileName}`;

          stats.totalBase64Bytes += img.length;
          stats.totalWebpBytes += webpBuffer.length;

          // Always save local WebP backup copy
          writeFileSafely(args.backupDir, `images/${catFolder}/${fileName}`, webpBuffer);

          if (args.dryRun) {
            console.log(
              `[DRY-RUN] ${row.slug} #${i + 1}: ${formatBytes(img.length)} -> ${formatBytes(webpBuffer.length)} (${storagePath})`
            );
            nextImages.push(img);
            stats.imagesMigrated += 1;
            continue;
          }

          const { error: uploadErr } = await supabase.storage
            .from(args.bucket)
            .upload(storagePath, webpBuffer, {
              contentType: 'image/webp',
              cacheControl: '31536000',
              upsert: true,
            });

          if (uploadErr) {
            throw new Error(`Upload failed for ${storagePath}: ${uploadErr.message}`);
          }

          const { data: pubData } = supabase.storage
            .from(args.bucket)
            .getPublicUrl(storagePath);

          if (!pubData?.publicUrl) {
            throw new Error(`Could not resolve public URL for ${storagePath}`);
          }

          nextImages.push(pubData.publicUrl);
          rowChanged = true;
          stats.imagesMigrated += 1;
          console.log(
            `[UPLOADED] ${row.slug} #${i + 1}: ${formatBytes(img.length)} -> ${formatBytes(webpBuffer.length)} => ${pubData.publicUrl}`
          );
        } catch (err) {
          stats.errors += 1;
          console.error(`[ERROR] ${row.slug} #${i + 1}:`, err.message);
          // Keep original image entry on failure so no image is ever lost
          nextImages.push(img);
        }
      }

      if (!args.dryRun && rowChanged) {
        const { error: updateErr } = await supabase
          .from('products')
          .update({ images: nextImages })
          .eq('slug', row.slug);

        if (updateErr) {
          stats.errors += 1;
          console.error(`[ERROR] DB update failed for ${row.slug}:`, updateErr.message);
        } else {
          stats.rowsUpdated += 1;
        }
      }
    }

    processedRows += rows.length;
    offset += rows.length;
  }

  // Optional: migrate company logo in site_settings if base64
  if (args.includeLogo) {
    const { data: companyRow, error: logoFetchErr } = await supabase
      .from('site_settings')
      .select('key, data')
      .eq('key', 'company')
      .maybeSingle();

    if (logoFetchErr) {
      console.warn('Could not check company logo:', logoFetchErr.message);
    } else if (companyRow?.data?.logoUrl && isDataImageUrl(companyRow.data.logoUrl)) {
      writeFileSafely(args.backupDir, 'rows/site_settings_company.json', JSON.stringify(companyRow, null, 2));
      const { buffer } = decodeDataImageUrl(companyRow.data.logoUrl);
      const webpBuffer = await optimizeToWebP(buffer, args.quality, 512);
      const hash = crypto.createHash('sha256').update(webpBuffer).digest('hex').slice(0, 8);
      const storagePath = `${args.folder}/branding/logo-${hash}.webp`;
      writeFileSafely(args.backupDir, `images/branding/logo-${hash}.webp`, webpBuffer);

      if (args.dryRun) {
        console.log(
          `[DRY-RUN] company.logoUrl: ${formatBytes(companyRow.data.logoUrl.length)} -> ${formatBytes(webpBuffer.length)} (${storagePath})`
        );
      } else {
        const { error: uploadErr } = await supabase.storage
          .from(args.bucket)
          .upload(storagePath, webpBuffer, {
            contentType: 'image/webp',
            cacheControl: '31536000',
            upsert: true,
          });
        if (!uploadErr) {
          const { data: pubData } = supabase.storage.from(args.bucket).getPublicUrl(storagePath);
          if (pubData?.publicUrl) {
            const nextData = { ...companyRow.data, logoUrl: pubData.publicUrl };
            const { error: updateErr } = await supabase
              .from('site_settings')
              .update({ data: nextData })
              .eq('key', 'company');
            if (!updateErr) {
              console.log(`[UPLOADED] company.logoUrl => ${pubData.publicUrl}`);
            }
          }
        }
      }
    }
  }

  console.log('-----------------------------------------');
  console.log('Summary:');
  console.log(`- Rows scanned: ${stats.rowsScanned}`);
  console.log(`- Rows updated in DB: ${stats.rowsUpdated}`);
  console.log(`- Images ${args.dryRun ? 'ready to migrate' : 'migrated'}: ${stats.imagesMigrated}`);
  console.log(`- Images skipped (already URLs/paths): ${stats.imagesSkipped}`);
  console.log(`- Original base64 total: ${formatBytes(stats.totalBase64Bytes)}`);
  console.log(`- Optimized WebP (q${args.quality}) total: ${formatBytes(stats.totalWebpBytes)}`);
  console.log(`- Errors: ${stats.errors}`);
  if (!args.dryRun && stats.rowsUpdated > 0 && stats.errors === 0) {
    console.log('\nNext step: Verify migrated product pages in the browser, then run in Supabase SQL Editor:');
    console.log("  SELECT slug FROM products WHERE images::text LIKE '%data:image/%';");
    console.log('  VACUUM FULL products;');
  }
}

main().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
