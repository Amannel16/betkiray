export const FACILITY_OPTIONS = [
  "WiFi",
  "Air Conditioning",
  "Parking",
  "Kitchen",
  "Washing Machine",
  "Water Heater",
  "Furnished",
  "Balcony",
  "Security",
  "Gym Access",
  "Swimming Pool",
  "Pet Friendly",
  "Utilities Included",
] as const;

export const ETHIOPIAN_CITIES = [
  "Addis Ababa",
  "Hawassa",
  "Adama",
  "Bahir Dar",
  "Dire Dawa",
  "Bishoftu",
  "Mekelle",
  "Gondar",
  "Jimma",
] as const;

export const DEFAULT_ROOM_IMAGES = [
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200",
  "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=1200",
  "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1200",
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200",
] as const;

export const getDefaultImageFor = (roomsCount: number): string =>
  DEFAULT_ROOM_IMAGES[Math.max(0, (roomsCount || 1) - 1) % DEFAULT_ROOM_IMAGES.length];

export const ROOMS_PAGE_SIZE = 24;
export const MAX_ROOM_IMAGES = 10;
export const MAX_IMAGE_FILE_SIZE = 5 * 1024 * 1024; // 5MB strict limit
export const MAX_VIDEO_FILE_SIZE = 200 * 1024 * 1024; // 200MB max limit
export const ALLOWED_IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const ALLOWED_VIDEO_MIME_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

export const JWT_ACCESS_EXPIRY = "15m";
export const REFRESH_TOKEN_DAYS = 30;
export const REFERRAL_REWARD_DAYS = 7;

