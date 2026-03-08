/**
 * Browser-compatible version of js-remove-unneeded-exif
 * Uses pure JavaScript libraries that work in the browser
 */

// EXIF orientation tag number
const ORIENTATION_TAG = 0x0112; // 274 in decimal

/**
 * Removes all EXIF data from an image while preserving rotation/orientation (Browser version)
 * 
 * @param {File|Blob|HTMLImageElement} input - File, Blob, or HTMLImageElement
 * @param {Object} [options] - Optional configuration
 * @param {boolean} [options.keepOrientation=true] - Whether to preserve image orientation
 * @param {number} [options.quality=0.92] - JPEG quality (0-1)
 * @returns {Promise<Blob>} - Processed image blob
 * @throws {Error} - If image processing fails
 */
async function removeExifKeepRotation(input, options = {}) {
  const { keepOrientation = true, quality = 0.92 } = options;

  try {
    // Load the image
    const img = await loadImage(input);
    
    // Get EXIF data if it exists
    let orientation = 1;
    let hasExif = false;
    
    // Try to read EXIF from the original image
    if (input instanceof File || input instanceof Blob) {
      const arrayBuffer = await input.arrayBuffer();
      const exifData = readExifData(arrayBuffer);
      
      if (exifData) {
        hasExif = true;
        orientation = exifData.Orientation || 1;
      }
    }
    
    // Create canvas with correct dimensions
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    // Handle orientation
    const { width, height, rotation } = getOrientedDimensions(img, orientation, keepOrientation);
    
    canvas.width = width;
    canvas.height = height;
    
    // Apply rotation if needed
    if (rotation !== 0) {
      ctx.translate(width / 2, height / 2);
      ctx.rotate(rotation * Math.PI / 180);
      ctx.translate(-height / 2, -width / 2);
    }
    
    // Draw the image
    ctx.drawImage(img, 0, 0);
    
    // Convert to blob without EXIF
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to create blob'));
        }
      }, 'image/jpeg', quality);
    });
  } catch (error) {
    throw new Error(`Failed to process image: ${error.message}`);
  }
}

/**
 * Load an image from File, Blob, or HTMLImageElement
 */
function loadImage(input) {
  return new Promise((resolve, reject) => {
    if (input instanceof HTMLImageElement) {
      if (input.complete) {
        resolve(input);
      } else {
        input.onload = () => resolve(input);
        input.onerror = () => reject(new Error('Failed to load image'));
      }
    } else if (input instanceof File || input instanceof Blob) {
      const img = new Image();
      const url = URL.createObjectURL(input);
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to load image'));
      };
      img.src = url;
    } else {
      reject(new Error('Invalid input type. Expected File, Blob, or HTMLImageElement'));
    }
  });
}

/**
 * Read EXIF data from an ArrayBuffer
 * Simplified EXIF parser - only reads orientation
 */
function readExifData(arrayBuffer) {
  try {
    const view = new DataView(arrayBuffer);
    
    // Check for JPEG SOI marker
    if (view.getUint16(0, false) !== 0xFFD8) {
      return null;
    }
    
    let offset = 2;
    const length = view.byteLength;
    
    while (offset < length) {
      // Find APP1 marker (EXIF)
      if (view.getUint16(offset, false) !== 0xFFE1) {
        // Skip to next marker
        offset += 2 + view.getUint16(offset + 2, false);
        continue;
      }
      
      // Check for EXIF header
      const exifHeader = 'Exif\x00\x00';
      const headerBytes = new Uint8Array(arrayBuffer, offset + 4, 6);
      const headerString = String.fromCharCode.apply(null, headerBytes);
      
      if (headerString !== exifHeader) {
        return null;
      }
      
      // Parse TIFF header
      const tiffOffset = offset + 10;
      const tiffHeader = view.getUint16(tiffOffset, false);
      
      if (tiffHeader !== 0x4949 && tiffHeader !== 0x4D4D) {
        return null;
      }
      
      const isLittleEndian = tiffHeader === 0x4949;
      const ifdOffset = view.getUint32(tiffOffset + 4, isLittleEndian);
      
      // Parse IFD
      return parseIFD(view, tiffOffset + ifdOffset, tiffOffset, isLittleEndian);
    }
    
    return null;
  } catch (error) {
    return null;
  }
}

/**
 * Parse IFD to find orientation
 */
function parseIFD(view, offset, tiffOffset, isLittleEndian) {
  const numEntries = view.getUint16(offset, isLittleEndian);
  
  for (let i = 0; i < numEntries; i++) {
    const entryOffset = offset + 2 + (i * 12);
    const tag = view.getUint16(entryOffset, isLittleEndian);
    
    if (tag === ORIENTATION_TAG) {
      const type = view.getUint16(entryOffset + 2, isLittleEndian);
      const numValues = view.getUint32(entryOffset + 4, isLittleEndian);
      
      if (type === 3 && numValues === 1) {
        // Short type, single value
        return {
          Orientation: view.getUint16(entryOffset + 8, isLittleEndian)
        };
      }
    }
  }
  
  return null;
}

/**
 * Get oriented dimensions and rotation
 */
function getOrientedDimensions(img, orientation, keepOrientation) {
  let width = img.naturalWidth;
  let height = img.naturalHeight;
  let rotation = 0;
  
  if (keepOrientation) {
    switch (orientation) {
      case 2:
        // Flip horizontal
        break;
      case 3:
        // Rotate 180
        rotation = 180;
        break;
      case 4:
        // Flip vertical
        break;
      case 5:
        // Flip horizontal and rotate 270
        rotation = 270;
        [width, height] = [height, width];
        break;
      case 6:
        // Rotate 90
        rotation = 90;
        [width, height] = [height, width];
        break;
      case 7:
        // Flip horizontal and rotate 90
        rotation = 90;
        [width, height] = [height, width];
        break;
      case 8:
        // Rotate 270
        rotation = 270;
        [width, height] = [height, width];
        break;
      default:
        // No rotation needed
        break;
    }
  }
  
  return { width, height, rotation };
}

/**
 * Gets EXIF metadata from an image without modifying it (Browser version)
 * 
 * @param {File|Blob|HTMLImageElement} input - File, Blob, or HTMLImageElement
 * @returns {Promise<Object>} - EXIF metadata object
 */
async function getExifMetadata(input) {
  try {
    const img = await loadImage(input);
    let orientation = 1;
    let hasExif = false;
    let exifSize = 0;
    
    if (input instanceof File || input instanceof Blob) {
      const arrayBuffer = await input.arrayBuffer();
      exifSize = arrayBuffer.byteLength;
      const exifData = readExifData(arrayBuffer);
      
      if (exifData) {
        hasExif = true;
        orientation = exifData.Orientation || 1;
      }
    }
    
    return {
      format: 'jpeg',
      width: img.naturalWidth,
      height: img.naturalHeight,
      orientation,
      hasExif,
      exifSize
    };
  } catch (error) {
    throw new Error(`Failed to read metadata: ${error.message}`);
  }
}

/**
 * Plugin class for more advanced usage (Browser version)
 */
class ExifCleaner {
  constructor(options = {}) {
    this.keepOrientation = options.keepOrientation !== false;
    this.quality = options.quality || 0.92;
  }

  /**
   * Clean EXIF from a File or Blob
   */
  async clean(input) {
    return await removeExifKeepRotation(input, {
      keepOrientation: this.keepOrientation,
      quality: this.quality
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

  /**
   * Set output quality
   */
  setQuality(value) {
    this.quality = Math.max(0, Math.min(1, value));
  }
}

// Export for browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    removeExifKeepRotation,
    getExifMetadata,
    ExifCleaner
  };
}

// Export for ES modules
if (typeof exports !== 'undefined') {
  exports.removeExifKeepRotation = removeExifKeepRotation;
  exports.getExifMetadata = getExifMetadata;
  exports.ExifCleaner = ExifCleaner;
}
