/**
 * Example usage of js-remove-unneeded-exif plugin
 */

const { 
  removeExifFromFile, 
  removeExifFromBuffer, 
  getExifMetadata,
  ExifCleaner 
} = require('./index');
const fs = require('fs');

async function example1() {
  console.log('\n=== Example 1: Process a file ===');
  try {
    // Remove EXIF from input.jpg and save to output.jpg
    await removeExifFromFile('input.jpg', 'output.jpg');
    console.log('✓ EXIF removed successfully from file!');
  } catch (error) {
    console.error('✗ Error:', error.message);
  }
}

async function example2() {
  console.log('\n=== Example 2: Process a buffer ===');
  try {
    // Read image as buffer
    if (!fs.existsSync('input.jpg')) {
      console.log('⚠ Skipping: input.jpg not found');
      return;
    }
    
    const inputBuffer = fs.readFileSync('input.jpg');
    
    // Remove EXIF and get buffer back
    const outputBuffer = await removeExifFromBuffer(inputBuffer);
    
    // Write the cleaned buffer
    fs.writeFileSync('output-buffer.jpg', outputBuffer);
    console.log('✓ EXIF removed successfully from buffer!');
  } catch (error) {
    console.error('✗ Error:', error.message);
  }
}

async function example3() {
  console.log('\n=== Example 3: Get metadata ===');
  try {
    if (!fs.existsSync('input.jpg')) {
      console.log('⚠ Skipping: input.jpg not found');
      return;
    }
    
    const metadata = await getExifMetadata('input.jpg');
    console.log('Image metadata:');
    console.log('  Format:', metadata.format);
    console.log('  Size:', `${metadata.width}x${metadata.height}`);
    console.log('  Orientation:', metadata.orientation);
    console.log('  Has EXIF:', metadata.hasExif);
    console.log('  EXIF size:', `${metadata.exifSize} bytes`);
  } catch (error) {
    console.error('✗ Error:', error.message);
  }
}

async function example4() {
  console.log('\n=== Example 4: Using ExifCleaner class ===');
  try {
    if (!fs.existsSync('input.jpg')) {
      console.log('⚠ Skipping: input.jpg not found');
      return;
    }
    
    // Create an instance
    const cleaner = new ExifCleaner();
    
    // Get metadata before cleaning
    const before = await cleaner.getMetadata('input.jpg');
    console.log('Before cleaning:');
    console.log('  Has EXIF:', before.hasExif);
    console.log('  EXIF size:', before.exifSize);
    
    // Clean the file
    await cleaner.cleanFile('input.jpg', 'output-class.jpg');
    
    // Get metadata after cleaning
    const after = await cleaner.getMetadata('output-class.jpg');
    console.log('After cleaning:');
    console.log('  Has EXIF:', after.hasExif);
    console.log('  EXIF size:', after.exifSize);
    console.log('  Orientation preserved:', before.orientation === after.orientation);
    
    console.log('✓ Cleaned successfully using ExifCleaner class!');
  } catch (error) {
    console.error('✗ Error:', error.message);
  }
}

async function example5() {
  console.log('\n=== Example 5: Without orientation preservation ===');
  try {
    if (!fs.existsSync('input.jpg')) {
      console.log('⚠ Skipping: input.jpg not found');
      return;
    }
    
    // Remove EXIF without preserving orientation
    await removeExifFromFile('input.jpg', 'output-no-orientation.jpg', {
      keepOrientation: false
    });
    console.log('✓ EXIF removed without preserving orientation!');
  } catch (error) {
    console.error('✗ Error:', error.message);
  }
}

async function runAllExamples() {
  console.log('========================================');
  console.log('  js-remove-unneeded-exif Examples');
  console.log('========================================');
  
  await example1();
  await example2();
  await example3();
  await example4();
  await example5();
  
  console.log('\n========================================');
  console.log('  All examples completed!');
  console.log('========================================');
}

// Run examples
runAllExamples().catch(console.error);
