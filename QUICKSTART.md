# Quick Start Guide

Get started with `js-remove-unneeded-exif` in under 5 minutes!

## Installation

```bash
npm install js-remove-unneeded-exif
```

## Basic Usage

### Remove EXIF from a file

```javascript
const { removeExifFromFile } = require('js-remove-unneeded-exif');

await removeExifFromFile('input.jpg', 'output.jpg');
console.log('Done! EXIF removed.');
```

### Remove EXIF from a buffer

```javascript
const { removeExifFromBuffer } = require('js-remove-unneeded-exif');
const fs = require('fs');

const inputBuffer = fs.readFileSync('input.jpg');
const outputBuffer = await removeExifFromBuffer(inputBuffer);
fs.writeFileSync('output.jpg', outputBuffer);
```

### Check image metadata

```javascript
const { getExifMetadata } = require('js-remove-unneeded-exif');

const metadata = await getExifMetadata('photo.jpg');
console.log(`Size: ${metadata.width}x${metadata.height}`);
console.log(`Has EXIF: ${metadata.hasExif}`);
console.log(`EXIF size: ${metadata.exifSize} bytes`);
```

## TypeScript Support

```typescript
import { removeExifFromFile, getExifMetadata } from 'js-remove-unneeded-exif';

await removeExifFromFile('input.jpg', 'output.jpg');
const metadata = await getExifMetadata('output.jpg');
```

## What Gets Removed?

The plugin removes ALL EXIF metadata including:
- ✅ GPS location data
- ✅ Camera model and serial number
- ✅ Date/time information
- ✅ Photographer information
- ✅ And all other EXIF tags

## What Gets Preserved?

- ✅ Image rotation/orientation (so images display correctly)

## Common Use Cases

### Privacy protection for photo uploads

```javascript
const { removeExifFromFile } = require('js-remove-unneeded-exif');
const express = require('express');
const multer = require('multer');
const path = require('path');

const app = express();
const upload = multer({ dest: 'uploads/' });

app.post('/upload', upload.single('photo'), async (req, res) => {
  const inputPath = req.file.path;
  const outputPath = path.join('uploads', 'clean-' + req.file.filename);
  
  // Remove EXIF data
  await removeExifFromFile(inputPath, outputPath);
  
  res.json({ success: true, path: outputPath });
});
```

### Batch processing

```javascript
const { removeExifFromFile } = require('js-remove-unneeded-exif');
const fs = require('fs');
const path = require('path');

async function processDirectory(inputDir, outputDir) {
  const files = fs.readdirSync(inputDir);
  
  for (const file of files) {
    if (file.match(/\.(jpg|jpeg|png|webp)$/i)) {
      const inputPath = path.join(inputDir, file);
      const outputPath = path.join(outputDir, file);
      await removeExifFromFile(inputPath, outputPath);
      console.log(`Processed: ${file}`);
    }
  }
}

processDirectory('photos', 'photos-cleaned');
```

## Need More Help?

- See the full [README.md](README.md) for complete API documentation
- Check [example.js](example.js) for more examples
- Run tests with `npm test`

## Troubleshooting

### Error: "Input file not found"
Make sure the file path is correct and the file exists.

### Error: "Unsupported image format"
The library supports JPEG, PNG, WebP, TIFF, GIF, SVG, AVIF, and HEIF formats.

### Images appear rotated after processing
By default, orientation is preserved. If you want to disable this:

```javascript
await removeExifFromFile('input.jpg', 'output.jpg', {
  keepOrientation: false
});
```
