export function chunkPlayerIds(playerIds, chunkSize = 100) {
  const unique = [...new Set((playerIds ?? []).filter((id) => typeof id === "string" && id.length > 0))];
  const size = Number.isInteger(chunkSize) && chunkSize >= 1 ? Math.min(500, chunkSize) : 100;
  const chunks = [];
  for (let index = 0; index < unique.length; index += size) {
    chunks.push(unique.slice(index, index + size));
  }
  return chunks;
}

export function getLeaderboardRequestError({ url, anon, service, authHeader }) {
  if (!url || !anon || !service) {
    return { status: 500, message: "Konfigurasi layanan belum lengkap." };
  }
  if (!authHeader) {
    return { status: 401, message: "Silakan masuk terlebih dahulu." };
  }
  return null;
}
