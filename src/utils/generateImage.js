import { createCanvas, loadImage } from 'canvas';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IMAGE_PATH = path.join(__dirname, '../../cache/summary.png');

export const generateSummaryImage = async (total, top5, timestamp) => {
  const width = 600, height = 400;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, width, height);

  // Title
  ctx.fillStyle = '#eee';
  ctx.font = 'bold 28px Arial';
  ctx.fillText('Country Summary', 20, 40);

  // Total
  ctx.font = '20px Arial';
  ctx.fillText(`Total Countries: ${total}`, 20, 80);

  // Timestamp
  ctx.fillText(`Refreshed: ${new Date(timestamp).toISOString()}`, 20, 110);

  // Top 5
  ctx.font = '18px Arial';
  top5.forEach((c, i) => {
    ctx.fillText(`${i + 1}. ${c.name} – $${c.estimated_gdp.toLocaleString()}`, 20, 150 + i * 30);
  });

  // Ensure folder exists
  const dir = path.dirname(IMAGE_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(IMAGE_PATH, buffer);
};

export const getImagePath = () => IMAGE_PATH;