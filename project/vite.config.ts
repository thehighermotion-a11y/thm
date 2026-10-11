import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function youtubeMetaPlugin(): Plugin {
  return {
    name: 'youtube-meta-api',
    configureServer(server) {
      server.middlewares.use('/api/youtube-meta', async (req, res) => {
        try {
          const urlObj = new URL(req.url || '', 'http://localhost');
          const id = urlObj.searchParams.get('id') || urlObj.searchParams.get('url') || '';

          // extract 11 char ID
          let videoId = id.trim();
          const match = videoId.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/watch\?v=)([A-Za-z0-9_-]{11})/);
          if (match) videoId = match[1];
          if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, error: 'Invalid YouTube ID' }));
            return;
          }

          let title = '';
          let channel = '';
          let thumbnail = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
          let viewsRaw: number | null = null;
          let duration = '15:00';

          // 1. Fetch oEmbed (always fast & reliable for title, channel, thumbnail)
          try {
            const oembedRes = await fetch(
              `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`
            );
            if (oembedRes.ok) {
              const oembed = (await oembedRes.json()) as any;
              if (oembed.title) title = oembed.title;
              if (oembed.author_name) channel = oembed.author_name;
              if (oembed.thumbnail_url) thumbnail = oembed.thumbnail_url;
            }
          } catch {
            // continue
          }

          // 2. Fetch watch page for viewCount and lengthSeconds
          try {
            const pageRes = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
              headers: {
                'User-Agent':
                  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept-Language': 'en-US,en;q=0.9',
              },
            });
            if (pageRes.ok) {
              const html = await pageRes.text();
              const viewMatch = html.match(/"viewCount":\s*"(\d+)"/);
              if (viewMatch) {
                viewsRaw = parseInt(viewMatch[1], 10);
              }
              const secMatch = html.match(/"lengthSeconds":\s*"(\d+)"/);
              if (secMatch) {
                const totalSec = parseInt(secMatch[1], 10);
                const hours = Math.floor(totalSec / 3600);
                const minutes = Math.floor((totalSec % 3600) / 60);
                const seconds = totalSec % 60;
                duration =
                  hours > 0
                    ? `${hours}:${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`
                    : `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
              }
              if (!title) {
                const titleMatch = html.match(/<title>(.*?)<\/title>/);
                if (titleMatch) title = titleMatch[1].replace(/ - YouTube$/, '');
              }
              if (!channel) {
                const authorMatch =
                  html.match(/"ownerChannelName":\s*"([^"]+)"/) || html.match(/"author":\s*"([^"]+)"/);
                if (authorMatch) channel = authorMatch[1];
              }
            }
          } catch {
            // continue
          }

          // Format views
          const formatV = (v: number | null, suffix: boolean) => {
            if (!v) return suffix ? '1.0M Views' : '1.0M';
            let s = '';
            if (v >= 1000000000) s = (v / 1000000000).toFixed(1).replace(/\.0$/, '') + 'B';
            else if (v >= 1000000) s = (v / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
            else if (v >= 1000) s = (v / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
            else s = v.toLocaleString();
            return suffix ? `${s} Views` : s;
          };

          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(
            JSON.stringify({
              success: true,
              videoId,
              title,
              channel,
              thumbnail,
              viewsRaw,
              viewsFormatted: formatV(viewsRaw, true),
              viewsShort: formatV(viewsRaw, false),
              duration,
            })
          );
        } catch (err: any) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: false, error: err?.message || 'Server error' }));
        }
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), youtubeMetaPlugin()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
