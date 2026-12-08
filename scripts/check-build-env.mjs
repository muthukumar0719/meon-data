// Pre-build guard for production builds (AWS Amplify runs this before `vite build`).
//
//   VITE_API_BASE_URL unset         -> PREVIEW build: the site and login page are published,
//                                      sign-in shows "backend not connected yet".
//   VITE_API_BASE_URL = https://…/api -> normal production build.
//   anything else (http://, localhost, wrong path) -> build fails.
const url = process.env.VITE_API_BASE_URL;

if (url === undefined || url.trim() === '') {
  console.warn('WARNING: VITE_API_BASE_URL is not set - building a PREVIEW (login page only, no backend).');
  console.warn('         Set it in Amplify: App settings -> Environment variables, then redeploy.');
  process.exit(0);
}

const local = /localhost|127\.0\.0\.1|0\.0\.0\.0/i.test(url);
if (local || !/^https:\/\/[^/\s]+\/api$/.test(url)) {
  console.error('ERROR: VITE_API_BASE_URL must be https://<function-url-host>/api');
  console.error(`       current value: ${url}`);
  process.exit(1);
}
console.log(`VITE_API_BASE_URL OK: ${url}`);
