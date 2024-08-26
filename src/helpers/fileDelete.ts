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
    const uploadDirPath = path.join(__dirname, '../../uploads/users'); // Path to 'uploads' folder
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

export const deleteProfile = (fileUrl: string) => {
  console.log('File URL:', fileUrl);

  // Extract the path after 'uploads/users/' to get the relative path
  const splitIndex =
    fileUrl.indexOf('uploads/users/') + 'uploads/users/'.length;

  if (splitIndex) {
    const relativeImagePath = fileUrl.substring(splitIndex); // Path relative to the 'uploads/users' folder
    console.log('Relative image path:', relativeImagePath);

    // Resolve the correct upload directory path
    const imagePathInServer = path.join(
      __dirname,
      '../../uploads/users',
      relativeImagePath,
    ); // Full path to image on server

    console.log('Full image path on server:', imagePathInServer);

    // Check if the file exists and delete it
    if (existsSync(imagePathInServer)) {
      console.log('File exists, deleting...');
      try {
        unlinkSync(imagePathInServer);
        console.log('File deleted successfully');
      } catch (err) {
        console.error('Error deleting file:', err);
      }
    } else {
      console.log('File does not exist:', imagePathInServer);
    }
    return true;
  }

  return false; // Return false if the path couldn't be constructed
};
