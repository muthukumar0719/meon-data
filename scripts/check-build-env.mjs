// Pre-build guard for production builds (AWS Amplify runs this before `npm run build`).
// Refuses to build a bundle that points at a missing, local or plain-http API.
const url = process.env.VITE_API_BASE_URL || '';

if (!/^https:\/\/[^/\s]+\/api$/.test(url)) {
  console.error('ERROR: VITE_API_BASE_URL must be set to https://<function-url-host>/api');
  console.error(`       current value: ${url || '(unset)'}`);
  console.error('       Set it in Amplify: App settings -> Environment variables, then redeploy.');
  process.exit(1);
}
console.log(`VITE_API_BASE_URL OK: ${url}`);
