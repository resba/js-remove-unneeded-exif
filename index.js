const sharp = require('sharp');

/**
 * Removes all EXIF data from an image while preserving rotation/orientation
 * 
 * @param {string|Buffer} input - Path to image file or image buffer
 * @param {string} [output] - Optional output path. If not provided, returns a Buffer
 * @param {Object} [options] - Optional configuration
 * @param {boolean} [options.keepOrientation=true] - Whether to preserve image orientation
 * @returns {Promise<Buffer|void>} - Returns Buffer if no output path, otherwise void
 * @throws {Error} - If image processing fails
 */
async function removeExifKeepRotation(input, output, options = {}) {
  const { keepOrientation = true } = options;

  try {
    // Get image metadata
    const metadata = await sharp(input).metadata();
    
    // Extract orientation if it exists and we want to keep it
    const orientation = keepOrientation ? metadata.orientation : undefined;
    
    // Create processing pipeline
    let pipeline = sharp(input);
    
    // Remove all EXIF data
    pipeline = pipeline.withMetadata({
      exif: undefined
    });
    
    // If orientation was present and we want to keep it, we need to handle it
    // Sharp automatically applies orientation during processing, so we need to
    // ensure the image is correctly oriented and then save without EXIF
    if (orientation && orientation > 1) {
      // Sharp auto-rotates by default, so we need to disable that
      // and then manually apply the rotation if needed
      pipeline = pipeline.rotate();
    }
    
    // Output the image
    if (output) {
      await pipeline.toFile(output);
    } else {
      return await pipeline.toBuffer();
    }
  } catch (error) {
    throw new Error(`Failed to process image: ${error.message}`);
  }
}

/**
 * Removes all EXIF data from an image buffer while preserving rotation/orientation
 * 
 * @param {Buffer} inputBuffer - Image buffer
 * @param {Object} [options] - Optional configuration
 * @param {boolean} [options.keepOrientation=true] - Whether to preserve image orientation
 * @returns {Promise<Buffer>} - Processed image buffer
 * @throws {Error} - If image processing fails
 */
async function removeExifFromBuffer(inputBuffer, options = {}) {
  if (!Buffer.isBuffer(inputBuffer)) {
    throw new Error('Input must be a Buffer');
  }
  return await removeExifKeepRotation(inputBuffer, null, options);
}

/**
 * Removes all EXIF data from an image file while preserving rotation/orientation
 * 
 * @param {string} inputPath - Path to input image file
 * @param {string} outputPath - Path to output image file
 * @param {Object} [options] - Optional configuration
 * @param {boolean} [options.keepOrientation=true] - Whether to preserve image orientation
 * @returns {Promise<void>}
 * @throws {Error} - If image processing fails
 */
async function removeExifFromFile(inputPath, outputPath, options = {}) {
  if (typeof inputPath !== 'string' || typeof outputPath !== 'string') {
    throw new Error('Input and output paths must be strings');
  }
  await removeExifKeepRotation(inputPath, outputPath, options);
}

/**
 * Gets EXIF metadata from an image without modifying it
 * 
 * @param {string|Buffer} input - Path to image file or image buffer
 * @returns {Promise<Object>} - EXIF metadata object
 * @throws {Error} - If reading metadata fails
 */
async function getExifMetadata(input) {
  try {
    const metadata = await sharp(input).metadata();
    return {
      format: metadata.format,
      width: metadata.width,
      height: metadata.height,
      orientation: metadata.orientation,
      hasExif: !!metadata.exif,
      exifSize: metadata.exif ? Buffer.from(metadata.exif, 'base64').length : 0
    };
  } catch (error) {
    throw new Error(`Failed to read metadata: ${error.message}`);
  }
}

/**
 * Plugin class for more advanced usage
 */
class ExifCleaner {
  constructor(options = {}) {
    this.keepOrientation = options.keepOrientation !== false;
  }

  /**
   * Clean EXIF from a buffer
   */
  async cleanBuffer(inputBuffer) {
    return await removeExifFromBuffer(inputBuffer, {
      keepOrientation: this.keepOrientation
    });
  }

  /**
   * Clean EXIF from a file
   */
  async cleanFile(inputPath, outputPath) {
    return await removeExifFromFile(inputPath, outputPath, {
      keepOrientation: this.keepOrientation
    });
  }

  /**
   * Get metadata from an image
   */
  async getMetadata(input) {
    return await getExifMetadata(input);
  }

  /**
   * Set whether to preserve orientation
   */
  setKeepOrientation(value) {
    this.keepOrientation = value;
  }
}

// Export all functions and the class
module.exports = {
  removeExifKeepRotation,
  removeExifFromBuffer,
  removeExifFromFile,
  getExifMetadata,
  ExifCleaner
};

// Also export as default for convenience
module.exports.default = {
  removeExifKeepRotation,
  removeExifFromBuffer,
  removeExifFromFile,
  getExifMetadata,
  ExifCleaner
};
