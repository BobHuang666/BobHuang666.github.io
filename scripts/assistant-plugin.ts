import { loadEnv, type Plugin } from 'vite';
import { Readable } from 'node:stream';
import { answer } from '../server/assistant';

export function assistantProxy(): Plugin {
  return {
    name: 'local-assistant',
    apply: 'serve',
    configureServer(server) {
      const { mode, envDir, env } = server.config;
      const { AI_API_KEY } = loadEnv(mode, envDir, 'AI_API_KEY');
      if (!AI_API_KEY?.trim()) return;
      const path = '/api/assistant';
      env.VITE_AI_PROXY_URL = path;
      server.middlewares.use(path, async (req, res, next) => {
        // 即便使用 vite --host 启动，开发密钥也只允许本机同源页面使用。
        const host = req.headers.host || '';
        if (!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
            req.headers.origin !== `http://${host}` ||
            !['::1', '127.0.0.1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress || '')) {
          res.writeHead(403).end();
          return;
        }
        if (req.method !== 'POST') {
          res.writeHead(405).end();
          return;
        }
        try {
          const init = { method: 'POST', headers: req.headers, body: Readable.toWeb(req), duplex: 'half' };
          const request = new Request(`http://${host}${path}`, init as RequestInit);
          const reply = await answer(request, { ...env, AI_API_KEY });
          res.writeHead(reply.status, Object.fromEntries(reply.headers));
          if (!reply.body) return res.end();
          const stream = Readable.fromWeb(reply.body);
          res.on('close', () => stream.destroy());
          stream.on('error', () => res.destroy()).pipe(res);
        } catch (error) {
          next(error);
        }
      });
    },
  };
}
