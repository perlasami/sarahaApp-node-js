import cloudinary from "./cloudinary.js";


export const uploadSingleFile = async ({ path, folder = "others" }) => {
  const { public_id, secure_url } = await cloudinary.uploader.upload(path, {
    folder: `${"saraha_app"}/${folder}`,
  });
  return { public_id, secure_url };
};

export const uploadMultiFiles = async ({ paths = [], dest }) => {
  const images = [];

  for (const path of paths) {
    const { public_id, secure_url } = await uploadSingleFile({ path, dest });
    images.push({ public_id, secure_url });
  }

  return images;
};


export const destroySingleFile = async ({ public_id }) => {
  await cloudinary.uploader.destroy(public_id);
};


export const deleteByPrefix = async ({ prefix = "" } = {}) => {
  await cloudinary.api.delete_resources_by_prefix(
    `${"saraha_app"}/${prefix}`
  );
};


export const deleteFolder = async ({ folder = "" } = {}) => {
  await cloudinary.api.delete_folder(`${"saraha_app"}/${folder}`);
};
