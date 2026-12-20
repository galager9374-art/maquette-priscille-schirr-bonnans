import http from 'node:http';
import { readFileSync } from 'node:fs';
http.createServer((req, res) => {
  if (req.method === 'POST') { res.writeHead(200); return res.end('ok'); }
  let html = readFileSync('../maquette-priscille.html', 'utf8');
  // test uniquement : /?rm=1 force le mode « mouvement réduit »
  if (req.url.includes('rm=1')) html = html.replace("classList.add('js');", "classList.add('js','rm');");
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
}).listen(5173, '127.0.0.1');
