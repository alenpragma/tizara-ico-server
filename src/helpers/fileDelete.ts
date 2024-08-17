import { existsSync, unlinkSync } from 'fs';
import path from 'path';

export const deleteImage = (fileUrl: string) => {
  console.log('File URL:', fileUrl);

  // Extract the path after 'uploads'
  const splitIndex = fileUrl.indexOf('uploads') + 'uploads'.length;

  if (splitIndex) {
    const imagePublicPath = fileUrl.substring(splitIndex); // Path relative to the 'uploads' folder
    console.log('Relative image path:', imagePublicPath);

    // Resolve the correct upload directory path
    const uploadDirPath = path.join(__dirname, '../../uploads'); // Path to 'uploads' folder
    const imagePathInServer = path.join(uploadDirPath, imagePublicPath); // Full path to image on server

    console.log('Full image path on server:', imagePathInServer);

    // Check if the file exists and delete it
    if (existsSync(imagePathInServer)) {
      console.log('File exists, deleting...');
      unlinkSync(imagePathInServer);
      console.log('File deleted successfully');
    } else {
      console.log('File does not exist:', imagePathInServer);
    }
    return true;
  }

  return false; // Return false if the path couldn't be constructed
};
