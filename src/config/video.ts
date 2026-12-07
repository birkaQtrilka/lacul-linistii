export const video = {
  cloudName: 'uj9ir4ss',
  publicId: 'Lacul-pub_xud0mq', // without extension, e.g. 'lacul/intro'
};

// Pixels to cut from the top and from the bottom of the original video.
// Set to 0 to turn the crop off.
const CROP_PX = 140;

// ih = initial height, iw = initial width (Cloudinary variables).
// Keeps the full width, removes CROP_PX from the top, and CROP_PX from the bottom.
const crop = CROP_PX > 0 ? `c_crop,w_iw,h_ih_sub_${CROP_PX * 2},y_${CROP_PX}/` : '';

const base = `https://res.cloudinary.com/${video.cloudName}/video/upload`;

// transform examples: 'q_auto', 'q_auto,w_1280'
export const videoSrc = (transform = 'q_auto') => `${base}/${crop}${transform}/${video.publicId}.mp4`;
export const videoWebm = (transform = 'q_auto') => `${base}/${crop}${transform}/${video.publicId}.webm`;

// A frame from the video, used as the poster image
export const videoPoster = (transform = 'so_0,f_auto,q_auto,w_1280') =>
  `${base}/${crop}${transform}/${video.publicId}.jpg`;