# js-remove-unneeded-exif

A JavaScript plugin that removes all EXIF data from images while preserving image rotation/orientation.

## Features

- ✅ Removes all EXIF metadata from images
- ✅ Preserves image rotation/orientation
- ✅ Supports multiple image formats (JPEG, PNG, WebP, TIFF, etc.)
- ✅ Works with file paths or buffers
- ✅ Simple API with multiple usage patterns
- ✅ Built on top of Sharp for high performance (Node.js)
- ✅ Pure JavaScript implementation for browser environments
- ✅ TypeScript support included
- ✅ Zero configuration required
- ✅ Works in both Node.js and browser environments

## Installation

### Install via npm

```bash
npm install js-remove-unneeded-exif
```

### Install via yarn

```bash
yarn add js-remove-unneeded-exif
```

### Install via pnpm

```bash
pnpm add js-remove-unneeded-exif
```

## Usage

### Basic Usage (JavaScript)

#### Process a File

```javascript
const { removeExifFromFile } = require('js-remove-unneeded-exif');

// Remove EXIF from input.jpg and save to output.jpg
await removeExifFromFile('input.jpg', 'output.jpg');
console.log('EXIF removed successfully!');
```

#### Process a Buffer

```javascript
const { removeExifFromBuffer } = require('js-remove-unneeded-exif');
const fs = require('fs');

// Read image as buffer
const inputBuffer = fs.readFileSync('input.jpg');

// Remove EXIF and get buffer back
const outputBuffer = await removeExifFromBuffer(inputBuffer);

// Write the cleaned buffer
fs.writeFileSync('output.jpg', outputBuffer);
```

#### Using the Main Function

```javascript
const { removeExifKeepRotation } = require('js-remove-unneeded-exif');

// With output path
await removeExifKeepRotation('input.jpg', 'output.jpg');

// Without output path (returns buffer)
const buffer = await removeExifKeepRotation('input.jpg');
```

### Using the ExifCleaner Class

```javascript
const { ExifCleaner } = require('js-remove-unneeded-exif');

// Create an instance
const cleaner = new ExifCleaner();

// Clean a file
await cleaner.cleanFile('input.jpg', 'output.jpg');

// Clean a buffer
const buffer = await cleaner.cleanBuffer(inputBuffer);

// Get metadata before cleaning
const metadata = await cleaner.getMetadata('input.jpg');
console.log(metadata);
// Output: { format: 'jpeg', width: 1920, height: 1080, orientation: 1, hasExif: true, exifSize: 12345 }
```

### Options

#### Disable Orientation Preservation

```javascript
const { removeExifFromFile } = require('js-remove-unneeded-exif');

// Remove EXIF without preserving orientation
await removeExifFromFile('input.jpg', 'output.jpg', {
  keepOrientation: false
});
```

#### Using with ExifCleaner Class

```javascript
const { ExifCleaner } = require('js-remove-unneeded-exif');

// Create cleaner with orientation preservation disabled
const cleaner = new ExifCleaner({ keepOrientation: false });

// Or change it later
cleaner.setKeepOrientation(false);
```

### Get EXIF Metadata

```javascript
const { getExifMetadata } = require('js-remove-unneeded-exif');

// Get metadata from a file
const metadata = await getExifMetadata('input.jpg');
console.log(metadata);

// Get metadata from a buffer
const buffer = fs.readFileSync('input.jpg');
const metadataFromBuffer = await getExifMetadata(buffer);
```

### TypeScript Usage

This package includes full TypeScript support:

```typescript
import { 
  removeExifFromFile, 
  removeExifFromBuffer, 
  getExifMetadata,
  ExifCleaner,
  type ExifMetadata,
  type ExifRemovalOptions
} from 'js-remove-unneeded-exif';

// Process a file with type safety
async function cleanImage(inputPath: string, outputPath: string): Promise<void> {
  const options: ExifRemovalOptions = {
    keepOrientation: true
  };
  
  await removeExifFromFile(inputPath, outputPath, options);
}

// Get metadata with proper typing
async function checkMetadata(imagePath: string): Promise<ExifMetadata> {
  const metadata = await getExifMetadata(imagePath);
  console.log(`Image size: ${metadata.width}x${metadata.height}`);
  console.log(`Has EXIF: ${metadata.hasExif}`);
  return metadata;
}

// Use the ExifCleaner class
const cleaner = new ExifCleaner({ keepOrientation: true });
const metadata: ExifMetadata = await cleaner.getMetadata('photo.jpg');
```

### Browser Usage

This library also works in the browser without any build tools! Simply include the script or use it with bundlers.

#### Direct Script Include

```html
<!DOCTYPE html>
<html>
<head>
  <title>Remove EXIF in Browser</title>
</head>
<body>
  <input type="file" id="fileInput" accept="image/*">
  <button id="processBtn">Remove EXIF</button>
  <img id="preview" style="max-width: 500px; display: none;">
  <a id="downloadLink" style="display: none;">Download</a>

  <script src="node_modules/js-remove-unneeded-exif/browser.js"></script>
  <script>
    const fileInput = document.getElementById('fileInput');
    const processBtn = document.getElementById('processBtn');
    const preview = document.getElementById('preview');
    const downloadLink = document.getElementById('downloadLink');

    processBtn.addEventListener('click', async () => {
      const file = fileInput.files[0];
      if (!file) {
        alert('Please select a file');
        return;
      }

      try {
        // Remove EXIF from the file
        const cleanedBlob = await removeExifKeepRotation(file);

        // Show preview
        const url = URL.createObjectURL(cleanedBlob);
        preview.src = url;
        preview.style.display = 'block';

        // Setup download link
        downloadLink.href = url;
        downloadLink.download = 'cleaned-' + file.name;
        downloadLink.style.display = 'inline';
        downloadLink.textContent = 'Download Cleaned Image';

        console.log('EXIF removed successfully!');
      } catch (error) {
        console.error('Error:', error.message);
        alert('Error processing image: ' + error.message);
      }
    });
  </script>
</body>
</html>
```

#### Using with Bundlers (Webpack, Rollup, Vite)

```javascript
import { removeExifKeepRotation, getExifMetadata, ExifCleaner } from 'js-remove-unneeded-exif';

// Process a file from input
async function handleFileUpload(file) {
  // Remove EXIF
  const cleanedBlob = await removeExifKeepRotation(file);
  
  // Get metadata
  const metadata = await getExifMetadata(file);
  console.log('Original metadata:', metadata);
  
  return cleanedBlob;
}

// Using the ExifCleaner class
const cleaner = new ExifCleaner({ keepOrientation: true, quality: 0.9 });

async function processImage(file) {
  const cleanedBlob = await cleaner.clean(file);
  const metadata = await cleaner.getMetadata(file);
  return { blob: cleanedBlob, metadata };
}
```

#### React Example

```jsx
import React, { useState } from 'react';
import { removeExifKeepRotation, getExifMetadata } from 'js-remove-unneeded-exif';

function ImageUploader() {
  const [preview, setPreview] = useState(null);
  const [metadata, setMetadata] = useState(null);

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      // Get metadata before processing
      const meta = await getExifMetadata(file);
      setMetadata(meta);

      // Remove EXIF
      const cleanedBlob = await removeExifKeepRotation(file);

      // Create preview URL
      const url = URL.createObjectURL(cleanedBlob);
      setPreview(url);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <div>
      <input type="file" onChange={handleFileChange} accept="image/*" />
      {preview && <img src={preview} alt="Preview" />}
      {metadata && (
        <div>
          <p>Size: {metadata.width}x{metadata.height}</p>
          <p>Has EXIF: {metadata.hasExif ? 'Yes' : 'No'}</p>
        </div>
      )}
    </div>
  );
}

export default ImageUploader;
```

#### Vue Example

```vue
<template>
  <div>
    <input type="file" @change="handleFileChange" accept="image/*" />
    <img v-if="preview" :src="preview" alt="Preview" />
    <div v-if="metadata">
      <p>Size: {{ metadata.width }}x{{ metadata.height }}</p>
      <p>Has EXIF: {{ metadata.hasExif ? 'Yes' : 'No' }}</p>
    </div>
  </div>
</template>

<script>
import { removeExifKeepRotation, getExifMetadata } from 'js-remove-unneeded-exif';

export default {
  data() {
    return {
      preview: null,
      metadata: null
    };
  },
  methods: {
    async handleFileChange(event) {
      const file = event.target.files[0];
      if (!file) return;

      try {
        this.metadata = await getExifMetadata(file);
        const cleanedBlob = await removeExifKeepRotation(file);
        this.preview = URL.createObjectURL(cleanedBlob);
      } catch (error) {
        console.error('Error:', error);
      }
    }
  }
};
</script>
```

#### Browser API Reference

##### `removeExifKeepRotation(input, options)`

Removes EXIF data from a File, Blob, or HTMLImageElement.

**Parameters:**
- `input` (File|Blob|HTMLImageElement): Input image
- `options` (object, optional): Configuration options
  - `keepOrientation` (boolean): Whether to preserve image orientation (default: `true`)
  - `quality` (number): JPEG quality 0-1 (default: `0.92`)

**Returns:** `Promise<Blob>` - Processed image blob

##### `getExifMetadata(input)`

Gets EXIF metadata from an image without modifying it.

**Parameters:**
- `input` (File|Blob|HTMLImageElement): Input image

**Returns:** `Promise<Object>` - Metadata object

##### `ExifCleaner` Class

Class-based API for browser usage.

**Constructor:**
- `new ExifCleaner(options)` - Creates a new ExifCleaner instance
  - `options.keepOrientation` (boolean): Whether to preserve orientation (default: `true`)
  - `options.quality` (number): JPEG quality 0-1 (default: `0.92`)

**Methods:**
- `clean(input)` - Clean EXIF from a File or Blob
- `getMetadata(input)` - Get metadata from an image
- `setKeepOrientation(value)` - Set whether to preserve orientation
- `setQuality(value)` - Set output quality (0-1)

The metadata object contains:
- `format`: Image format (jpeg, png, webp, etc.)
- `width`: Image width in pixels
- `height`: Image height in pixels
- `orientation`: EXIF orientation value (1-8)
- `hasExif`: Boolean indicating if EXIF data exists
- `exifSize`: Size of EXIF data in bytes

## API Reference

### `removeExifFromFile(inputPath, outputPath, options)`

Removes EXIF data from a file and saves to another file.

**Parameters:**
- `inputPath` (string): Path to input image file
- `outputPath` (string): Path to output image file
- `options` (object, optional): Configuration options
  - `keepOrientation` (boolean): Whether to preserve image orientation (default: `true`)

**Returns:** `Promise<void>`

### `removeExifFromBuffer(inputBuffer, options)`

Removes EXIF data from an image buffer.

**Parameters:**
- `inputBuffer` (Buffer): Image buffer
- `options` (object, optional): Configuration options
  - `keepOrientation` (boolean): Whether to preserve image orientation (default: `true`)

**Returns:** `Promise<Buffer>` - Processed image buffer

### `removeExifKeepRotation(input, output, options)`

Main function that can handle both file paths and buffers.

**Parameters:**
- `input` (string|Buffer): Path to image file or image buffer
- `output` (string, optional): Output path. If not provided, returns a Buffer
- `options` (object, optional): Configuration options
  - `keepOrientation` (boolean): Whether to preserve image orientation (default: `true`)

**Returns:** `Promise<Buffer|void>` - Buffer if no output path, otherwise void

### `getExifMetadata(input)`

Gets EXIF metadata from an image without modifying it.

**Parameters:**
- `input` (string|Buffer): Path to image file or image buffer

**Returns:** `Promise<Object>` - Metadata object

### `ExifCleaner` Class

Class-based API for more advanced usage.

**Constructor:**
- `new ExifCleaner(options)` - Creates a new ExifCleaner instance
  - `options.keepOrientation` (boolean): Whether to preserve orientation (default: `true`)

**Methods:**
- `cleanBuffer(inputBuffer)` - Clean EXIF from a buffer
- `cleanFile(inputPath, outputPath)` - Clean EXIF from a file
- `getMetadata(input)` - Get metadata from an image
- `setKeepOrientation(value)` - Set whether to preserve orientation

## Supported Image Formats

This plugin supports all image formats supported by Sharp:
- JPEG
- PNG
- WebP
- TIFF
- GIF
- SVG
- AVIF
- HEIF

## Why Preserve Orientation?

EXIF orientation data (tag 274) tells image viewers how to rotate the image for proper display. When you remove all EXIF data without preserving orientation, images may appear rotated incorrectly. This plugin ensures that your images are displayed correctly while still removing sensitive metadata like:
- GPS location data
- Camera model and serial number
- Date/time information
- Photographer information
- And other potentially sensitive metadata

## Example: Complete Workflow

```javascript
const { ExifCleaner, getExifMetadata } = require('js-remove-unneeded-exif');
const fs = require('fs');

async function processImage(inputPath, outputPath) {
  // Check metadata before processing
  const beforeMetadata = await getExifMetadata(inputPath);
  console.log('Before:', beforeMetadata);

  // Create cleaner instance
  const cleaner = new ExifCleaner();

  // Process the image
  await cleaner.cleanFile(inputPath, outputPath);

  // Check metadata after processing
  const afterMetadata = await getExifMetadata(outputPath);
  console.log('After:', afterMetadata);

  console.log(`Removed ${beforeMetadata.exifSize} bytes of EXIF data`);
  console.log(`Orientation preserved: ${beforeMetadata.orientation === afterMetadata.orientation}`);
}

// Usage
processImage('photo.jpg', 'photo-cleaned.jpg');
```

## Error Handling

```javascript
const { removeExifFromFile } = require('js-remove-unneeded-exif');

try {
  await removeExifFromFile('input.jpg', 'output.jpg');
  console.log('Success!');
} catch (error) {
  console.error('Error:', error.message);
}
```

## License

MIT

## Dependencies

- [sharp](https://github.com/lovell/sharp) - High performance Node.js image processing

## Publishing to npm

To publish this package to npm:

1. **Login to npm** (if not already logged in):
   ```bash
   npm login
   ```

2. **Update version** (if needed):
   ```bash
   npm version patch  # or minor, major
   ```

3. **Publish the package**:
   ```bash
   npm publish
   ```

4. **Verify publication**:
   ```bash
   npm view js-remove-unneeded-exif
   ```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

If you encounter any issues or have questions, please file an issue on the GitHub repository.
