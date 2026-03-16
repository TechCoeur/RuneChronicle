#!/usr/bin/env node
/**
 * deploy-s3.js — Upload apps/expo/dist/ to an S3 bucket for static hosting.
 *
 * Usage:
 *   AWS_ACCESS_KEY_ID=xxx AWS_SECRET_ACCESS_KEY=yyy AWS_REGION=us-east-1 node deploy-s3.js
 *
 * Or set those env vars via `aws configure` / system environment first, then just:
 *   node deploy-s3.js
 */

const { S3Client, PutObjectCommand, ListObjectsV2Command, DeleteObjectsCommand } = require('@aws-sdk/client-s3');
const fs = require('fs');
const path = require('path');
const mime = require('mime-types');

const BUCKET = process.env.S3_BUCKET || 'runechronicle';
const REGION = process.env.AWS_REGION || 'us-east-1';
const DIST_DIR = path.join(__dirname, 'apps/expo/dist');
const PREFIX = process.env.S3_PREFIX || ''; // optional sub-folder in bucket

const s3 = new S3Client({ region: REGION });

function getAllFiles(dir, base = dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? getAllFiles(full, base) : [full];
  });
}

async function deploy() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error(`✗ dist/ not found at ${DIST_DIR}. Run the web build first.`);
    process.exit(1);
  }

  const files = getAllFiles(DIST_DIR);
  console.log(`\n→ Uploading ${files.length} files to s3://${BUCKET}/${PREFIX}\n`);

  let uploaded = 0;
  for (const file of files) {
    const key = (PREFIX ? PREFIX + '/' : '') + path.relative(DIST_DIR, file).replace(/\\/g, '/');
    const contentType = mime.lookup(file) || 'application/octet-stream';

    // Set long cache for hashed assets, no-cache for HTML entry points
    const isHashed = /\.[a-f0-9]{8,}\.(js|css)$/.test(file);
    const cacheControl = isHashed
      ? 'public, max-age=31536000, immutable'
      : 'public, max-age=0, must-revalidate';

    try {
      await s3.send(new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: fs.readFileSync(file),
        ContentType: contentType,
        CacheControl: cacheControl,
      }));
      uploaded++;
      process.stdout.write(`  ✓ ${key}\n`);
    } catch (err) {
      console.error(`  ✗ Failed: ${key} — ${err.message}`);
    }
  }

  console.log(`\n✅ Deployed ${uploaded}/${files.length} files to s3://${BUCKET}/`);
  console.log(`\n   Make sure your bucket has:`);
  console.log(`   • Static website hosting enabled`);
  console.log(`   • Index document: index.html`);
  console.log(`   • Error document: index.html  (for SPA routing)\n`);
}

deploy().catch((err) => {
  console.error('Deploy failed:', err.message);
  process.exit(1);
});
