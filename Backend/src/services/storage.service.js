const ImageKit = require("@imagekit/nodejs"); //npm i @imagekit/nodejs have to install imagekit for image upload

const imagekit = new ImageKit({
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY, // imgekit theke private key, public key, url endpoint niye asbo. eta amader .env file e thakbe.
});
async function uploadFile(buffer, fileName = "image.jpg") {
  //ei function tar kaj holo image guloke imagekit e upload kora. buffer diye image guloke upload korbo. buffer holo image gulor binary data. eta amader app.js file e use korbo.
  const result = await imagekit.files.upload({
    file: buffer.toString("base64"),
    fileName,
  });
  return result;
}
async function deleteFile(fileId) {
  if (!fileId) return;
  await imagekit.files.delete(fileId);
}
module.exports = { uploadFile, deleteFile };
