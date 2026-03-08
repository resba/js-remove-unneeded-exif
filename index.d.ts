/**
 * Type definitions for js-remove-unneeded-exif
 */

declare module 'js-remove-unneeded-exif' {
  /**
   * Options for EXIF removal operations
   */
  interface ExifRemovalOptions {
    /**
     * Whether to preserve image orientation/rotation
     * @default true
     */
    keepOrientation?: boolean;
  }

  /**
   * Metadata object returned by getExifMetadata
   */
  interface ExifMetadata {
    /**
     * Image format (jpeg, png, webp, etc.)
     */
    format: string;
    /**
     * Image width in pixels
     */
    width: number;
    /**
     * Image height in pixels
     */
    height: number;
    /**
     * EXIF orientation value (1-8)
     */
    orientation?: number;
    /**
     * Boolean indicating if EXIF data exists
     */
    hasExif: boolean;
    /**
     * Size of EXIF data in bytes
     */
    exifSize: number;
  }

  /**
   * Removes all EXIF data from an image while preserving rotation/orientation
   * 
   * @param input - Path to image file or image buffer
   * @param output - Optional output path. If not provided, returns a Buffer
   * @param options - Optional configuration
   * @returns Buffer if no output path, otherwise void
   */
  function removeExifKeepRotation(
    input: string | Buffer,
    output?: string,
    options?: ExifRemovalOptions
  ): Promise<Buffer | void>;

  /**
   * Removes all EXIF data from an image buffer while preserving rotation/orientation
   * 
   * @param inputBuffer - Image buffer
   * @param options - Optional configuration
   * @returns Processed image buffer
   */
  function removeExifFromBuffer(
    inputBuffer: Buffer,
    options?: ExifRemovalOptions
  ): Promise<Buffer>;

  /**
   * Removes all EXIF data from an image file while preserving rotation/orientation
   * 
   * @param inputPath - Path to input image file
   * @param outputPath - Path to output image file
   * @param options - Optional configuration
   */
  function removeExifFromFile(
    inputPath: string,
    outputPath: string,
    options?: ExifRemovalOptions
  ): Promise<void>;

  /**
   * Gets EXIF metadata from an image without modifying it
   * 
   * @param input - Path to image file or image buffer
   * @returns EXIF metadata object
   */
  function getExifMetadata(input: string | Buffer): Promise<ExifMetadata>;

  /**
   * Plugin class for more advanced usage
   */
  class ExifCleaner {
    /**
     * Creates a new ExifCleaner instance
     * 
     * @param options - Configuration options
     */
    constructor(options?: ExifRemovalOptions);

    /**
     * Whether to preserve image orientation
     */
    keepOrientation: boolean;

    /**
     * Clean EXIF from a buffer
     * 
     * @param inputBuffer - Image buffer
     * @returns Processed image buffer
     */
    cleanBuffer(inputBuffer: Buffer): Promise<Buffer>;

    /**
     * Clean EXIF from a file
     * 
     * @param inputPath - Path to input image file
     * @param outputPath - Path to output image file
     */
    cleanFile(inputPath: string, outputPath: string): Promise<void>;

    /**
     * Get metadata from an image
     * 
     * @param input - Path to image file or image buffer
     * @returns EXIF metadata object
     */
    getMetadata(input: string | Buffer): Promise<ExifMetadata>;

    /**
     * Set whether to preserve orientation
     * 
     * @param value - Whether to preserve orientation
     */
    setKeepOrientation(value: boolean): void;
  }

  // Export all functions and the class
  export {
    removeExifKeepRotation,
    removeExifFromBuffer,
    removeExifFromFile,
    getExifMetadata,
    ExifCleaner
  };

  // Default export
  const defaultExport: {
    removeExifKeepRotation: typeof removeExifKeepRotation;
    removeExifFromBuffer: typeof removeExifFromBuffer;
    removeExifFromFile: typeof removeExifFromFile;
    getExifMetadata: typeof getExifMetadata;
    ExifCleaner: typeof ExifCleaner;
  };

  export default defaultExport;
}
