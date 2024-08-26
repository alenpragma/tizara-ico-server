// import fs from 'fs';
// import path from 'path';
// import sharp from 'sharp';
// import { promisify } from 'util';

// const unlinkAsync = promisify(fs.unlink);

// // Function to resize and save the image
// const resizeAndSaveImage = async (
//   file: any, // Type for Multer file
//   width: number,
//   height: number,
//   outputDir: string,
// ): Promise<string> => {
//   try {
//     // Ensure output directory exists
//     if (!fs.existsSync(outputDir)) {
//       fs.mkdirSync(outputDir, { recursive: true });
//     }

//     // Construct file paths
//     const resizedFileName = `resized-${Date.now()}-${file.originalname}`;
//     const resizedFilePath = path.join(outputDir, resizedFileName);

//     // Resize and save the image
//     await sharp(file.path).resize(width, height).toFile(resizedFilePath);

//     // Optionally delete the original file
//     // await unlinkAsync(file.path);

//     return resizedFilePath;
//   } catch (error) {
//     console.error('Error resizing image:', error);
//     throw new Error('Error resizing image');
//   }
// };

// export default resizeAndSaveImage;
