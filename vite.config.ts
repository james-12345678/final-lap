import { defineConfig, Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import crypto from "crypto";

// In-memory store for share tokens (dev only)
const shareTokenStore = new Map<string, { userId: string; createdAt: number; expiresAt: number }>();
const TOKEN_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function generateShareToken(): string {
  return crypto.randomBytes(16).toString('hex');
}

// Vite plugin for share-twin API endpoints
const shareReflectionPlugin = (): Plugin => ({
  name: 'share-reflection-api',
  configureServer(server) {
    return () => {
      server.middlewares.use('/api/user-reflection/share-twin', (req: any, res: any, next: any) => {
        if (req.method !== 'POST') {
          next();
          return;
        }

        try {
          const authHeader = req.headers.authorization || '';
          const token = authHeader.replace('Bearer ', '');

          if (!token) {
            res.statusCode = 401;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Unauthorized - missing token' }));
            return;
          }

          const shareToken = generateShareToken();
          const now = Date.now();

          shareTokenStore.set(shareToken, {
            userId: token,
            createdAt: now,
            expiresAt: now + TOKEN_EXPIRY_MS,
          });

          const host = req.headers.host || 'localhost:8089';
          const protocol = 'http';
          const shareLink = `${protocol}://${host}/share/${shareToken}`;

          console.log(`✓ Generated share link: /share/${shareToken}`);

          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ shareLink }));
        } catch (error) {
          console.error('Error generating share link:', error);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Internal server error' }));
        }
      });

      server.middlewares.use('/api/user-reflection/user/twin', async (req: any, res: any, next: any) => {
        if (req.method !== 'GET') {
          next();
          return;
        }

        try {
          const twinOwnerId = req.url.replace('/api/user-reflection/user/twin/', '').split('?')[0];

          if (!twinOwnerId) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Invalid twin owner ID' }));
            return;
          }

          // Proxy the request to the backend API
          const backendUrl = `https://anansiai.com/dotnet-api/api/user-reflection/user/twin/${twinOwnerId}`;

          try {
            const response = await fetch(backendUrl, {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
              },
            });

            const data = await response.json();

            res.statusCode = response.status;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(data));

            console.log(`✓ Retrieved shared twin data for owner ID: ${twinOwnerId}`);
          } catch (fetchError) {
            console.error('Error proxying request to backend:', fetchError);
            res.statusCode = 502;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Backend service unavailable' }));
          }
        } catch (error) {
          console.error('Error retrieving shared data:', error);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Internal server error' }));
        }
      });

      server.middlewares.use('/api/user-reflection/share', async (req: any, res: any, next: any) => {
        if (req.method !== 'GET') {
          next();
          return;
        }

        try {
          const token = req.url.replace('/api/user-reflection/share/', '').split('?')[0];

          if (!token) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Invalid token' }));
            return;
          }

          // Proxy the request to the backend API
          const backendUrl = `https://anansiai.com/dotnet-api/api/user-reflection/share/${token}`;

          try {
            const response = await fetch(backendUrl, {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
              },
            });

            const data = await response.json();

            res.statusCode = response.status;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(data));

            console.log(`✓ Retrieved shared data for token: ${token}`);
          } catch (fetchError) {
            console.error('Error proxying request to backend:', fetchError);
            res.statusCode = 502;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Backend service unavailable' }));
          }
        } catch (error) {
          console.error('Error retrieving shared data:', error);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Internal server error' }));
        }
      });
    };
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), shareReflectionPlugin()],
  server: {
    host: "::",
    port: 8089,
    proxy: {
      "/api": {
        target: "https://anansiai.com/dotnet-api",
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path,
      },
      "/anansiai": {
        target: "https://anansiai.com/dotnet-api",
        changeOrigin: true,
        secure: true,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  optimizeDeps: {
    include: ["react", "react-dom", "canvg", "rgbcolor", "raf", "scheduler"], // <-- add canvg and rgbcolor
    force: true,
  },
  define: {
    "process.env": {},
  },
  build: {
    commonjsOptions: {
      include: [/react/, /react-dom/, /canvg/, /rgbcolor/, /raf/, /scheduler/], // <-- include canvg and rgbcolor
    },
  },
}));
