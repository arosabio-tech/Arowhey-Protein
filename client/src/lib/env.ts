export const clientEnv = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:5000/api/v1",
  cloudinaryCloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() || "",
} as const;
