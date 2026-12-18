// Pass every request through unchanged. Static responses of this project were
// cut by Cloudflare on the second request of each HTTP/2 connection (18 Dec 2026).
export const onRequest = (context) => context.next();
