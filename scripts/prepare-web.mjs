import { mkdir, copyFile } from 'node:fs/promises';

const webFiles = ['index.html', 'styles.css', 'layout-overrides.css', 'game.js'];
await mkdir('www', { recursive: true });
await Promise.all(webFiles.map(file => copyFile(file, `www/${file}`)));
console.log(`Prepared ${webFiles.length} web assets in www/`);
