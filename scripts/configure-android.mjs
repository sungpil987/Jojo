import { readFile, writeFile } from 'node:fs/promises';

const manifestPath = 'android/app/src/main/AndroidManifest.xml';
const manifest = await readFile(manifestPath, 'utf8');
const activityTag = /<activity\b[^>]*android:name="[^"]*MainActivity"[^>]*>/s;
const match = manifest.match(activityTag);

if (!match) throw new Error('Could not find the Capacitor MainActivity in AndroidManifest.xml');

let replacement = match[0];
if (/android:screenOrientation=/.test(replacement)) {
  replacement = replacement.replace(/android:screenOrientation="[^"]*"/, 'android:screenOrientation="landscape"');
} else {
  replacement = replacement.replace(/>$/, ' android:screenOrientation="landscape">');
}

await writeFile(manifestPath, manifest.replace(activityTag, replacement));
console.log('Set MainActivity orientation to landscape.');
