const http=require('http'),fs=require('fs'),path=require('path');
const [root,port]=[process.argv[2],+process.argv[3]];
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.ico':'image/x-icon','.png':'image/png'};
http.createServer((q,s)=>{let p=decodeURIComponent(q.url.split('?')[0]);let f=path.join(root,p);
 if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory())f=path.join(root,'index.html');
 s.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s);}).listen(port);
