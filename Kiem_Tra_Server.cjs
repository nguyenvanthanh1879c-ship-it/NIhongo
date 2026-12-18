const net = require('node:net');
const {setTimeout: delay} = require('node:timers/promises');
async function portFree(port) {
  return new Promise(resolve => {
    const server = net.createServer();
    server.once('error', () => resolve(false));
    server.listen(port, () => server.close(() => resolve(true)));
  });
}
async function request(url) {
  const res = await fetch(url, {cache:'no-store',signal:AbortSignal.timeout(2000)});
  if (!res.ok) throw Error('HTTP '+res.status);
  return res;
}
async function main() {
  if (process.argv[2] === 'ports') {
    for(const p of [5183,5013]) if (!await portFree(p)) {console.error('Cong dang bi chiem: '+p); process.exitCode=1; return;}
    return;
  }
  if (process.argv[2] !== 'ready') { process.exitCode=1; return; }
  for(let i=0;i<30;i++) {
    try {
      const frontend = (await (await request('http://localhost:5183/nq-version.txt')).text()).trim();
      const backend = await (await request('http://localhost:5013/')).json();
      if(frontend==='NQ-MYSQL-V5-5183' && backend.version==='2.1.1-mysql-v5') {
        console.log('Da xac nhan frontend va backend MySQL V5.'); return;
      }
    } catch {}
    await delay(1000);
  }
  console.error('Khong xac nhan duoc server MySQL V5.'); process.exitCode=1;
}
main().catch(e=>{console.error(e);process.exitCode=1;});
