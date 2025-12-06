import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// JSON file path
const filePath = path.join(__dirname, 'serviceKy.json');

// JSON file read + base64 conversion
const key = fs.readFileSync(filePath, 'utf8');
const base64 = Buffer.from(key).toString('base64');

console.log(base64);
