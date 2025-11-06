export const BACKEND_URL = "/api"; // All calls go to your proxy

// Helper function to build URLs safely
export function buildApiUrl(path: string): string {
  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  return `${BACKEND_URL}/${cleanPath}`;
}
