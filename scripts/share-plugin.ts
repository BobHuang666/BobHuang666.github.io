import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { platform } from 'node:os';
import type { Plugin } from 'vite';
import sharp from 'sharp';
import { projects } from '../src/data/projects';
import { deriveExcerpt, parseFrontMatter } from '../src/utils/frontMatter';
import { sharePath, type ShareKind } from '../src/utils/share';

interface Card {
  kind: ShareKind;
  id: string;
  title: string;
  description: string;
  label: string;
  image?: string;
  titleParts?: string[];
}

async function cards(): Promise<Card[]> {
  const list: Card[] = projects.map(p => ({
    kind: 'projects', id: p.id, title: p.title, description: p.description,
    label: p.highlight || p.subtitle || '项目', image: p.image, titleParts: p.titleParts,
  }));
  for (const file of await readdir('src/posts')) {
    if (!file.endsWith('.md')) continue;
    const { data, content } = parseFrontMatter(await readFile(join('src/posts', file), 'utf8'));
    if (data.draft) continue;
    const id = file.slice(0, -3);
    const category = Array.isArray(data.tags) && data.tags.includes('公告') ? '小站公告' : data.category;
    list.push({
      kind: 'blog', id, title: String(data.title || id),
      description: String(data.excerpt || deriveExcerpt(content)),
      label: [category, data.date].filter(Boolean).join('   ·   '),
    });
  }
  return list;
}

const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

function html(card: Card, origin: string) {
  const url = new URL(sharePath(card.kind, card.id), origin).href;
  const target = '/#/' + card.kind + '/' + encodeURIComponent(card.id);
  const title = escape(card.title + ' · Bob Huang');
  const desc = escape(card.description);
  return `<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${card.kind === 'blog' ? 'article' : 'website'}">
<meta property="og:site_name" content="Bob 的小站">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${url}cover.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${title}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${url}cover.jpg">
</head><body>
<script>location.replace(${JSON.stringify(target)})</script>
<a href="${target}">${title}</a><p>${desc}</p>
</body></html>`;
}

const units = (text: string) => Array.from(text).reduce((n, ch) => n + (ch.charCodeAt(0) < 128 ? .64 : 1), 0);

// 先采用项目名的分词和文章的标点，再按全角宽度换行。
function titleLines({ title, titleParts }: Card) {
  if (units(title) <= 9) return [title];
  const parts = titleParts || title.split(/(?<=[！？。])/u);
  if (parts.length > 1 && parts.length <= 3 && parts.every(s => units(s) <= 11)) {
    return parts.map(s => s.trim());
  }
  const lines: string[] = [];
  let line = '';
  for (const word of title.match(/[a-zA-Z0-9]{1,14}|./gu) || []) {
    if (units(line + word) > 10) {
      if (lines.length === 2) return [...lines, line + '…'];
      lines.push(line.trim());
      line = '';
    }
    line += word;
  }
  return [...lines, line.trim()];
}

async function cover(card: Card) {
  const lines = titleLines(card);
  const fontSize = Math.min(62, Math.floor(552 / Math.max(1, ...lines.map(units))));
  const color = card.kind === 'projects' ? '#87ead9' : '#ffcf97';
  const font = platform() === 'win32' ? 'Microsoft YaHei' : 'Noto Sans CJK SC';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" font-family="${font}, sans-serif">
    <defs>
      <radialGradient id="sky" cx="78%" cy="48%" r="73%">
        <stop stop-color="${card.image ? '#265969' : '#65468c'}"/><stop offset="1" stop-color="#181427"/>
      </radialGradient>
      <radialGradient id="planet" cx="30%" cy="10%" r="84%">
        <stop stop-color="#ffe6ab"/><stop offset=".4" stop-color="#d48aa0"/><stop offset=".78" stop-color="#8255a0"/><stop offset="1" stop-color="#382549"/>
      </radialGradient>
      <pattern id="stars" width="163" height="191" patternUnits="userSpaceOnUse">
        <circle cx="24" cy="23" r="1" fill="#eedfff"/><circle cx="139" cy="101" r="1.6" fill="#ffd79c"/>
      </pattern>
    </defs>
    <rect width="1200" height="630" fill="url(#sky)"/>
    <rect width="1200" height="630" fill="url(#stars)" opacity=".4"/>
    <g transform="translate(904 307) rotate(-22)">
      <ellipse rx="330" ry="165" fill="none" stroke="#cdb3ef" stroke-opacity=".43" stroke-dasharray="3 9"/>
      <ellipse rx="290" ry="122" fill="none" stroke="#fbd9ff" stroke-opacity=".45"/>
      <circle cx="-268" cy="47" r="7" fill="${color}"/>
      ${card.image ? '' : `<ellipse rx="252" ry="52" fill="none" stroke="#ffdeb4" stroke-width="4"/>
      <circle r="146" fill="url(#planet)"/>
      <path d="M-252 0a252 52 0 0 0 504 0" stroke="#ffe4bd" stroke-width="5" fill="none"/>
      <circle cx="219" cy="-71" r="23" fill="url(#planet)"/>`}
    </g>
    <text x="74" y="112" fill="${color}" font-size="30" font-weight="bold">Bob Huang   /   ${card.kind === 'projects' ? '项目' : '手记'}</text>
    ${lines.map((line,i) => `<text x="70" y="${334+(i-(lines.length-1)/2)*85}" fill="white" font-size="${fontSize}" font-weight="bold">${escape(line)}</text>`).join('')}
    <path d="M74 486h64" stroke="${color}" stroke-width="5"/>
    <text x="74" y="550" font-size="30" fill="#eee7fa">${escape(card.label)}</text>
  </svg>`;
  const base = sharp(Buffer.from(svg));
  if (card.image) {
    const { data, info } = await sharp(join('public', card.image)).resize(480, 420, { fit: 'inside' })
      .png().toBuffer({ resolveWithObject: true });
    base.composite([{ input: data, left: 904 - Math.floor(info.width / 2), top: 315 - Math.floor(info.height / 2) }]);
  }
  return base.jpeg({ quality: 90 }).toBuffer();
}

/** 构建时输出独立分享页，开发服务器提供相同预览。 */
export function sharePages(origin: string): Plugin {
  return {
    name: 'share-pages',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split('?')[0];
        if (!path?.startsWith('/share/')) return next();
        try {
          const image = path.endsWith('/cover.jpg');
          const dir = image ? path.slice(0, -'cover.jpg'.length) : path;
          const card = (await cards()).find(item => sharePath(item.kind, item.id) === dir);
          if (!card) { res.statusCode = 404; res.end(); return; }
          res.setHeader('Content-Type', image ? 'image/jpeg' : 'text/html; charset=utf-8');
          res.end(image ? await cover(card) : html(card, origin));
        } catch (error) { next(error); }
      });
    },
    async writeBundle(options) {
      for (const card of await cards()) {
        if (!card.id || card.id === '.' || card.id === '..' || /[/\\]/.test(card.id)) throw Error('无效的分享 ID');
        const dir = join(options.dir || 'dist', 'share', card.kind, card.id);
        await mkdir(dir, { recursive: true });
        await writeFile(join(dir, 'index.html'), html(card, origin));
        await writeFile(join(dir, 'cover.jpg'), await cover(card));
      }
    },
  };
}
