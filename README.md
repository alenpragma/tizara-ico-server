#

https://web3.blockmaster.info/api/send-transaction

send 0.00014 bnb
to: user address
from : admin address
value: 0.00014
sender private key:

NFT name and walletName
dome
wagon
hotelAndResort
land

{
"data": {
"name": "dome",
"title": "Regular",
"walletName": "dome",
"quantity": "10000",
"price": "1000",
"dailyRoi": "10",
"duration": "4"
}
}

{
"data": {
"name": "wagon",
"title": "wagon",
"walletName": "wagon",
"quantity": "10000",
"price": "1000",
"dailyRoi": "10",
"duration": "4"
}
}

1 . profit bounty bonus increment with ico wallet

profile
id card / passport /

const updateOneInDB = catchAsync(async (req: Request, res: Response) => {
const { id } = req.params;
const data = req.body;
const files = req.files as {
[fieldname: string]: Express.Multer.File[];
};

const baseUrl = `${req.protocol}://${req.get('host')}`;

// Function to resize and save the image with a different output path
// const resizeAndSaveImage = async (
// file: Express.Multer.File,
// width: number,
// height: number,
// ) => {
// const resizedFileName = `resized-${Date.now()}-${file.filename}`;
// const resizedFilePath = path.join(path.dirname(file.path), resizedFileName);

// await sharp(file.path).resize(width, height).toFile(resizedFilePath);

// // Delay to ensure the file is not in use before attempting deletion
// setTimeout(() => {
// fs.unlink(file.path, err => {
// if (err) {
// console.error(`Error deleting file: ${file.path}`, err);
// }
// });
// }, 1500); // Increased delay to 1500 milliseconds

// return resizedFilePath;
// };

// Function to delete an existing image
const deleteImage = (imageUrl: string) => {
const imageName = imageUrl.split('/').pop(); // Get the image file name
const fullPath = path.join(
\_\_dirname,
'../../uploads/users',
imageName as string,
);

    // Log the full path to understand where the problem might be
    console.log(`Attempting to delete: ${fullPath}`);

    setTimeout(() => {
      if (fs.existsSync(fullPath)) {
        fs.unlink(fullPath, err => {
          if (err) {
            console.error(`Error deleting file: ${fullPath}`, err);
          } else {
            console.log(`Deleted old image: ${fullPath}`);
          }
        });
      } else {
        console.warn(`File not found: ${fullPath}`);
      }
    }, 2000); // Add delay to ensure the file is not in use

};

const processFile = async (
fileKey: string,
width: number,
height: number,
dataKey: string,
) => {
const file = files?.[fileKey]?.[0];
if (file) {
// const resizedFilePath = await resizeAndSaveImage(file, width, height);
const resizedFileUrl = `${baseUrl}/${resizedFilePath.replace(/\\/g, '/')}`;

      data[dataKey] = resizedFileUrl;

      const existingRecord = await Services.getProfileById(id);
      const oldImageUrl = existingRecord?.[dataKey];

      if (oldImageUrl && oldImageUrl !== resizedFileUrl) {
        deleteImage(oldImageUrl);
      }
    }

};

// Processing each file
await processFile('profile', 300, 300, 'profileImage');
await processFile('nidPassFront', 300, 300, 'nidPassFront');
await processFile('nidPassback', 300, 300, 'nidPassback');

const result = await Services.updateDataById(id, data);

sendResponse(res, {
statusCode: httpStatus.OK,
success: true,
message: 'Profile updated successfully',
data: result,
});
});
