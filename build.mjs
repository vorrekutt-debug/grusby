// Sätter ihop src/* i filnamnsordning till index.html. Kör: node build.mjs  (--watch bygger om vid ändring)
import fs from 'node:fs';
const build = () => {
  const files = fs.readdirSync('src').filter(f => /^\d\d-.*\.(js|html)$/.test(f)).sort();
  fs.writeFileSync('index.html', files.map(f => fs.readFileSync('src/' + f, 'utf8')).join(''));
  console.log(new Date().toLocaleTimeString('sv-SE'), 'index.html byggd av', files.length, 'filer');
};
build();
if (process.argv.includes('--watch')) { let t; fs.watch('src', () => { clearTimeout(t); t = setTimeout(build, 80); }); }
