/**
 * Simple test for js-remove-unneeded-exif plugin
 */

const { 
  removeExifFromFile, 
  removeExifFromBuffer, 
  getExifMetadata,
  ExifCleaner 
} = require('./index');
const fs = require('fs');
const path = require('path');

// Test utilities
function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function logTest(testName) {
  console.log(`\n🧪 Testing: ${testName}`);
}

function logSuccess(message) {
  console.log(`✅ ${message}`);
}

function logError(message) {
  console.log(`❌ ${message}`);
}

// Create a test image with EXIF data
async function createTestImage() {
  logTest('Creating test image');
  
  try {
    // Create a simple test image using sharp
    const sharp = require('sharp');
    
    // Create a 100x100 red image with EXIF data
    const testImage = await sharp({
      create: {
        width: 100,
        height: 100,
        channels: 3,
        background: { r: 255, g: 0, b: 0 }
      }
    })
    .jpeg()
    .toBuffer();
    
    fs.writeFileSync('test-input.jpg', testImage);
    logSuccess('Test image created: test-input.jpg');
    return true;
  } catch (error) {
    logError(`Failed to create test image: ${error.message}`);
    return false;
  }
}

// Test 1: Basic file processing
async function testFileProcessing() {
  logTest('File processing');
  
  try {
    await removeExifFromFile('test-input.jpg', 'test-output.jpg');
    
    // Check that output file exists
    assert(fs.existsSync('test-output.jpg'), 'Output file should exist');
    
    // Check that both files have content
    const inputSize = fs.statSync('test-input.jpg').size;
    const outputSize = fs.statSync('test-output.jpg').size;
    assert(outputSize > 0, 'Output file should have content');
    
    logSuccess(`File processing works (input: ${inputSize} bytes, output: ${outputSize} bytes)`);
    return true;
  } catch (error) {
    logError(`File processing failed: ${error.message}`);
    return false;
  }
}

// Test 2: Buffer processing
async function testBufferProcessing() {
  logTest('Buffer processing');
  
  try {
    const inputBuffer = fs.readFileSync('test-input.jpg');
    const outputBuffer = await removeExifFromBuffer(inputBuffer);
    
    assert(Buffer.isBuffer(outputBuffer), 'Output should be a Buffer');
    assert(outputBuffer.length > 0, 'Output buffer should have content');
    
    fs.writeFileSync('test-output-buffer.jpg', outputBuffer);
    logSuccess(`Buffer processing works (input: ${inputBuffer.length} bytes, output: ${outputBuffer.length} bytes)`);
    return true;
  } catch (error) {
    logError(`Buffer processing failed: ${error.message}`);
    return false;
  }
}

// Test 3: Metadata retrieval
async function testMetadataRetrieval() {
  logTest('Metadata retrieval');
  
  try {
    const metadata = await getExifMetadata('test-input.jpg');
    
    assert(typeof metadata === 'object', 'Metadata should be an object');
    assert(typeof metadata.format === 'string', 'Metadata should have format');
    assert(typeof metadata.width === 'number', 'Metadata should have width');
    assert(typeof metadata.height === 'number', 'Metadata should have height');
    assert(typeof metadata.hasExif === 'boolean', 'Metadata should have hasExif');
    assert(typeof metadata.exifSize === 'number', 'Metadata should have exifSize');
    
    logSuccess(`Metadata retrieval works: ${JSON.stringify(metadata, null, 2)}`);
    return true;
  } catch (error) {
    logError(`Metadata retrieval failed: ${error.message}`);
    return false;
  }
}

// Test 4: ExifCleaner class
async function testExifCleanerClass() {
  logTest('ExifCleaner class');
  
  try {
    const cleaner = new ExifCleaner();
    
    // Test setKeepOrientation
    cleaner.setKeepOrientation(false);
    assert(cleaner.keepOrientation === false, 'Should be able to set keepOrientation');
    
    cleaner.setKeepOrientation(true);
    assert(cleaner.keepOrientation === true, 'Should be able to set keepOrientation back to true');
    
    // Test cleanFile
    await cleaner.cleanFile('test-input.jpg', 'test-output-class.jpg');
    assert(fs.existsSync('test-output-class.jpg'), 'Output file should exist');
    
    // Test cleanBuffer
    const inputBuffer = fs.readFileSync('test-input.jpg');
    const outputBuffer = await cleaner.cleanBuffer(inputBuffer);
    assert(Buffer.isBuffer(outputBuffer), 'Output should be a Buffer');
    
    // Test getMetadata
    const metadata = await cleaner.getMetadata('test-input.jpg');
    assert(typeof metadata === 'object', 'Metadata should be an object');
    
    logSuccess('ExifCleaner class works correctly');
    return true;
  } catch (error) {
    logError(`ExifCleaner class failed: ${error.message}`);
    return false;
  }
}

// Test 5: Error handling
async function testErrorHandling() {
  logTest('Error handling');
  
  try {
    // Test with non-existent file
    let errorCaught = false;
    try {
      await removeExifFromFile('non-existent.jpg', 'output.jpg');
    } catch (error) {
      errorCaught = true;
      assert(error.message.includes('Failed to process image'), 'Should throw proper error');
    }
    assert(errorCaught, 'Should throw error for non-existent file');
    
    // Test with invalid buffer
    errorCaught = false;
    try {
      await removeExifFromBuffer('not a buffer');
    } catch (error) {
      errorCaught = true;
      assert(error.message.includes('must be a Buffer'), 'Should throw proper error');
    }
    assert(errorCaught, 'Should throw error for invalid buffer');
    
    logSuccess('Error handling works correctly');
    return true;
  } catch (error) {
    logError(`Error handling test failed: ${error.message}`);
    return false;
  }
}

// Cleanup test files
function cleanup() {
  logTest('Cleaning up test files');
  
  const testFiles = [
    'test-input.jpg',
    'test-output.jpg',
    'test-output-buffer.jpg',
    'test-output-class.jpg',
    'test-output-no-orientation.jpg'
  ];
  
  testFiles.forEach(file => {
    if (fs.existsSync(file)) {
      fs.unlinkSync(file);
    }
  });
  
  logSuccess('Test files cleaned up');
}

// Run all tests
async function runAllTests() {
  console.log('========================================');
  console.log('  Running js-remove-unneeded-exif Tests');
  console.log('========================================');
  
  const results = [];
  
  // Create test image
  const imageCreated = await createTestImage();
  if (!imageCreated) {
    console.log('\n❌ Cannot run tests without test image');
    return;
  }
  
  // Run tests
  results.push(await testFileProcessing());
  results.push(await testBufferProcessing());
  results.push(await testMetadataRetrieval());
  results.push(await testExifCleanerClass());
  results.push(await testErrorHandling());
  
  // Cleanup
  cleanup();
  
  // Summary
  console.log('\n========================================');
  console.log('  Test Summary');
  console.log('========================================');
  const passed = results.filter(r => r).length;
  const total = results.length;
  console.log(`Passed: ${passed}/${total}`);
  
  if (passed === total) {
    console.log('✅ All tests passed!');
  } else {
    console.log('❌ Some tests failed');
    process.exit(1);
  }
}

// Run tests
runAllTests().catch(error => {
  console.error('Test suite failed:', error);
  process.exit(1);
});
