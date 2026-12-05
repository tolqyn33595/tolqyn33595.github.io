import fs from "node:fs";
import path from "node:path";

const [inputDir, outputFile] = process.argv.slice(2);
if (!inputDir || !outputFile) {
  throw new Error("Usage: node scripts/build-image-pdf.mjs <image-dir> <output.pdf>");
}

const files = fs
  .readdirSync(inputDir)
  .filter((name) => /\.jpe?g$/i.test(name))
  .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));

if (!files.length) throw new Error(`No JPEG pages found in ${inputDir}`);

function jpegSize(data) {
  if (data[0] !== 0xff || data[1] !== 0xd8) throw new Error("Invalid JPEG");
  let offset = 2;
  while (offset < data.length) {
    while (data[offset] === 0xff) offset++;
    const marker = data[offset++];
    if (marker === 0xd8 || marker === 0xd9) continue;
    const length = data.readUInt16BE(offset);
    if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
      return { height: data.readUInt16BE(offset + 3), width: data.readUInt16BE(offset + 5) };
    }
    offset += length;
  }
  throw new Error("JPEG dimensions not found");
}

const pages = files.map((name) => {
  const data = fs.readFileSync(path.join(inputDir, name));
  return { name, data, ...jpegSize(data) };
});

const objects = new Map();
const pageIds = pages.map((_, index) => 5 + index * 3);
objects.set(1, Buffer.from("<< /Type /Catalog /Pages 2 0 R >>"));
objects.set(2, Buffer.from(`<< /Type /Pages /Count ${pages.length} /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] >>`));

pages.forEach((page, index) => {
  const imageId = 3 + index * 3;
  const contentId = imageId + 1;
  const pageId = imageId + 2;
  const imageHead = Buffer.from(
    `<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.data.length} >>\nstream\n`,
  );
  objects.set(imageId, Buffer.concat([imageHead, page.data, Buffer.from("\nendstream")]));

  const draw = Buffer.from(`q\n${page.width} 0 0 ${page.height} 0 0 cm\n/Im0 Do\nQ\n`);
  objects.set(contentId, Buffer.concat([Buffer.from(`<< /Length ${draw.length} >>\nstream\n`), draw, Buffer.from("endstream")]));
  objects.set(
    pageId,
    Buffer.from(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${page.width} ${page.height}] /Resources << /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>`,
    ),
  );
});

const chunks = [Buffer.from("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n", "binary")];
const offsets = [0];
let size = chunks[0].length;
const maxId = Math.max(...objects.keys());
for (let id = 1; id <= maxId; id++) {
  offsets[id] = size;
  const chunk = Buffer.concat([Buffer.from(`${id} 0 obj\n`), objects.get(id), Buffer.from("\nendobj\n")]);
  chunks.push(chunk);
  size += chunk.length;
}

const xrefOffset = size;
const xref = [`xref\n0 ${maxId + 1}\n`, "0000000000 65535 f \n"];
for (let id = 1; id <= maxId; id++) xref.push(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
chunks.push(Buffer.from(xref.join("")));
chunks.push(Buffer.from(`trailer\n<< /Size ${maxId + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`));

fs.writeFileSync(outputFile, Buffer.concat(chunks));
console.log(`Created ${outputFile} with ${pages.length} pages.`);
