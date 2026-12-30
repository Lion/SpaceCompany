#!/usr/bin/env node
/*
 * Run before putting the game live:   node tools/stamp.js   (--check only looks)
 * Browsers keep old copies of files for a while. This works out a version from everything the
 * game loads, puts it on every address in index.html, and writes it to version.json. A page
 * that finds a newer version there reloads itself (js/update.js).
 */
const fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..'), hash = require('crypto').createHash('sha1');
const files = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1).flatMap(f => f.isDirectory() ? files(d + '/' + f.name) : [d + '/' + f.name]);
const page = path.join(root, 'index.html'), old = fs.readFileSync(page, 'utf8'), bare = old.replace(/((?:src|href)="(?:js|css|assets)\/[^"?]+)\?v=\w+/g, '$1').replace(/data-version="\w*"/, 'data-version=""');
hash.update(bare); ['js', 'css', 'assets/pixel'].flatMap(files).forEach(f => hash.update(f).update(fs.readFileSync(path.join(root, f))));
const v = hash.digest('hex').slice(0, 10), now = bare.replace(/((?:src|href)="(?:js|css|assets)\/[^"?]+)"/g, '$1?v=' + v + '"').replace('data-version=""', 'data-version="' + v + '"');
if (process.argv.includes('--check')) { const ok = now === old; console.log(ok ? 'PASS version ' + v + ' is up to date' : 'FAIL run node tools/stamp.js'); process.exit(ok ? 0 : 1); }
fs.writeFileSync(page, now); fs.writeFileSync(path.join(root, 'version.json'), JSON.stringify({ version: v }) + '\n'); console.log('version ' + v);
