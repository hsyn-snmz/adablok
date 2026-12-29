import { join, normalize, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { net, protocol, session } from 'electron';

export const APP_SCHEME = 'app';
export const APP_ORIGIN = 'app://adablok';

const CONTENT_SECURITY_POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  "worker-src 'self'",
  // Blockly and React write inline styles.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self'",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-src 'none'",
].join('; ');

/** Must run before the app is ready. */
export function registerAppScheme(): void {
  protocol.registerSchemesAsPrivileged([
    { scheme: APP_SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true } },
  ]);
}

/** Serves the built interface from the app folder and blocks every other address. */
export function setUpProtocol(devServer: string | undefined): void {
  const root = join(import.meta.dirname, '../renderer');
  protocol.handle(APP_SCHEME, async (request) => {
    const path = normalize(join(root, decodeURIComponent(new URL(request.url).pathname)));
    if (!path.startsWith(root + sep)) return new Response('Not found', { status: 404 });
    try {
      const response = await net.fetch(pathToFileURL(path).toString());
      const headers = new Headers(response.headers);
      headers.set('Content-Security-Policy', CONTENT_SECURITY_POLICY);
      headers.set('X-Content-Type-Options', 'nosniff');
      return new Response(response.body, { status: response.status, headers });
    } catch {
      return new Response('Not found', { status: 404 });
    }
  });

  const allowed = ['app:', 'data:', 'blob:', 'file:', 'devtools:'];
  session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
    const url = new URL(details.url);
    const isDevServer = devServer !== undefined && url.host === new URL(devServer).host;
    callback({ cancel: !allowed.includes(url.protocol) && !isDevServer });
  });
  session.defaultSession.setPermissionRequestHandler((_contents, permission, callback) =>
    // The copy buttons write to the clipboard; reading it stays forbidden.
    callback(permission === 'clipboard-sanitized-write'),
  );
  session.defaultSession.setSpellCheckerEnabled(false);
}
