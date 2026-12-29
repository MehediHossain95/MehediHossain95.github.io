import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';

const types = {woff2:'font/woff2',html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml',png:'image/png',webp:'image/webp',xml:'application/xml',txt:'text/plain'};

export async function serve() {
  const server = createServer(async (request,response) => {
    const path = new URL(request.url,'http://localhost').pathname;
    const file = path.endsWith('/') ? path+'index.html' : path;
    try {
      if (!/^\/(?:projects\/[a-z-]+\/|assets\/(?:fonts\/)?)?[a-z0-9-]+\.[a-z0-9]+$/.test(file)) throw Error();
      const type = types[file.split('.').pop()];
      if (!type) throw Error();
      const body = await readFile('.'+file);
      response.writeHead(200,{'Content-Type':type});
      response.end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  return {origin:'http://127.0.0.1:'+server.address().port, close:()=>server.close()};
}
