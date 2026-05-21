export function getActivityPreviewImages(activity) {
  const gallery = activity?.gallery_images ?? [];
  if (gallery.length > 0) return gallery;
  if (activity?.banner_image) return [activity.banner_image];
  return [];
}
