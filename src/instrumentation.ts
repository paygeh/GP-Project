// Runs once when the server starts. Vercel reserves the TZ env var, so we set
// the salon's timezone here instead — this makes all server-side appointment
// times compute and display in the salon's local time (default: Pacific).
// Override without code by setting a SALON_TZ env var (not reserved).
export function register() {
  process.env.TZ = process.env.SALON_TZ ?? "America/Los_Angeles";
}
