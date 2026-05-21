import cloudinary from "../config/cloudinary.js";

/**
 * Extracts public_id from a Cloudinary URL
 * e.g. "https://res.cloudinary.com/demo/image/upload/v123/lost_and_found/items/item_456.jpg"
 *       → "lost_and_found/items/item_456"
 */
export const extractPublicId = (url) => {
  try {
    const parts    = url.split("/");
    const upload   = parts.indexOf("upload");
    // skip version segment (v1234567) if present
    const start    = parts[upload + 1]?.startsWith("v") ? upload + 2 : upload + 1;
    const filename = parts.slice(start).join("/");
    return filename.replace(/\.[^/.]+$/, ""); // remove extension
  } catch {
    return null;
  }
};

/**
 * Delete a single image from Cloudinary
 */
export const deleteImage = async (url) => {
  const publicId = extractPublicId(url);
  if (!publicId) return null; // invalid URL format

  try {
    const result = await cloudinary.uploader.destroy(publicId);
    console.log(`  Deleted [${publicId}]:`, result.result);
  } catch (err) {
    console.error(` Cloudinary delete failed [${publicId}]:`, err.message);
    // Don't throw — let DB operations still succeed
  }
};

/**
 * Delete multiple images (used on item delete)
 */
export const deleteImages = async (urls = []) => {
  await Promise.allSettled(urls.map(deleteImage));
};