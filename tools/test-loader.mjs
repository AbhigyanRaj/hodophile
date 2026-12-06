import { open } from './cdp.mjs';
const S = '/private/tmp/claude-501/s/790347782166/scratchpad/';
const p = await open('http://localhost:4321/a/');
for (const t of [500, 1500, 3000, 4500]) {
  await p.sleep(t === 500 ? 500 : (t === 1500 ? 1000 : 1500));
  console.log(t, await p.eval(`document.documentElement.className + ' | loader:' + !!document.querySelector('.loader') + ' | frame:' + (window.gsap?gsap.ticker.frame:'-')`));
}
await p.shot(S + 'live-a.jpg');
for (let i = 0; i < 18; i++) { await p.wheel(160); await p.sleep(80); }
await p.sleep(1500); await p.shot(S + 'live-a2.jpg');
for (let i = 0; i < 10; i++) { await p.wheel(160); await p.sleep(80); }
await p.sleep(1500); await p.shot(S + 'live-a3.jpg');
console.log(p.logs.join('\n'));
p.close();
