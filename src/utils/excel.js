function sanitizeSheetName(raw) {
  return raw.replace(/[\[\]\*\?\/\\:]/g, " ").trim().slice(0, 31) || "Sheet1";
}
function safeCellValue(val) {
  if (val === void 0 || val === null) return "";
  if (typeof val === "number" || typeof val === "boolean") return val;
  const str = String(val);
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}
function escapeXml(raw) {
  return raw.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function unescapeXml(raw) {
  return raw.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code))).replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16))).replace(/&amp;/g, "&");
}
function columnLetters(indexZeroBased) {
  let n = indexZeroBased + 1;
  let col = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    col = String.fromCharCode(65 + rem) + col;
    n = Math.floor((n - 1) / 26);
  }
  return col;
}
function colRefToZeroIndex(cellRef) {
  const letters = cellRef.replace(/[^A-Z]/gi, "").toUpperCase();
  let idx = 0;
  for (let i = 0; i < letters.length; i++) {
    idx = idx * 26 + (letters.charCodeAt(i) - 64);
  }
  return Math.max(0, idx - 1);
}
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();
function crc32(bytes) {
  let crc = 4294967295;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 255] ^ crc >>> 8;
  }
  return (crc ^ 4294967295) >>> 0;
}
function buildStoredZip(entries) {
  const encoder = new TextEncoder();
  const localChunks = [];
  const centralChunks = [];
  let offset = 0;
  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const data = entry.data;
    const checksum = crc32(data);
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const ldv = new DataView(localHeader.buffer);
    ldv.setUint32(0, 67324752, true);
    ldv.setUint16(4, 20, true);
    ldv.setUint16(6, 2048, true);
    ldv.setUint16(8, 0, true);
    ldv.setUint16(10, 0, true);
    ldv.setUint16(12, 21537, true);
    ldv.setUint32(14, checksum, true);
    ldv.setUint32(18, data.length, true);
    ldv.setUint32(22, data.length, true);
    ldv.setUint16(26, nameBytes.length, true);
    ldv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);
    localChunks.push(localHeader, data);
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cdv = new DataView(centralHeader.buffer);
    cdv.setUint32(0, 33639248, true);
    cdv.setUint16(4, 20, true);
    cdv.setUint16(6, 20, true);
    cdv.setUint16(8, 2048, true);
    cdv.setUint16(10, 0, true);
    cdv.setUint16(12, 0, true);
    cdv.setUint16(14, 21537, true);
    cdv.setUint32(16, checksum, true);
    cdv.setUint32(20, data.length, true);
    cdv.setUint32(24, data.length, true);
    cdv.setUint16(28, nameBytes.length, true);
    cdv.setUint16(30, 0, true);
    cdv.setUint16(32, 0, true);
    cdv.setUint16(34, 0, true);
    cdv.setUint16(36, 0, true);
    cdv.setUint32(38, 0, true);
    cdv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);
    centralChunks.push(centralHeader);
    offset += localHeader.length + data.length;
  }
  const centralSize = centralChunks.reduce((sum, c) => sum + c.length, 0);
  const endRecord = new Uint8Array(22);
  const edv = new DataView(endRecord.buffer);
  edv.setUint32(0, 101010256, true);
  edv.setUint16(4, 0, true);
  edv.setUint16(6, 0, true);
  edv.setUint16(8, entries.length, true);
  edv.setUint16(10, entries.length, true);
  edv.setUint32(12, centralSize, true);
  edv.setUint32(16, offset, true);
  edv.setUint16(20, 0, true);
  const totalBytes = offset + centralSize + endRecord.length;
  const output = new Uint8Array(totalBytes);
  let cursor = 0;
  for (const chunk of localChunks) {
    output.set(chunk, cursor);
    cursor += chunk.length;
  }
  for (const chunk of centralChunks) {
    output.set(chunk, cursor);
    cursor += chunk.length;
  }
  output.set(endRecord, cursor);
  return output;
}
function buildWorksheetXml(rows) {
  const safeRows = rows.length > 0 ? rows : [{ Status: "No records" }];
  const keys = Object.keys(safeRows[0]);
  const colsXml = keys.map((key, idx) => {
    let maxLen = key.length;
    for (const row of safeRows.slice(0, 200)) {
      const len = String(row[key] ?? "").length;
      if (len > maxLen) maxLen = len;
    }
    const width = Math.min(48, Math.max(12, maxLen + 2));
    return `<col min="${idx + 1}" max="${idx + 1}" width="${width}" customWidth="1"/>`;
  }).join("");
  const headerCells = keys.map((k, idx) => {
    const ref = `${columnLetters(idx)}1`;
    return `<c r="${ref}" s="1" t="inlineStr"><is><t>${escapeXml(k)}</t></is></c>`;
  }).join("");
  const bodyRowsXml = safeRows.map((row, rIdx) => {
    const rowNum = rIdx + 2;
    const cells = keys.map((k, cIdx) => {
      const ref = `${columnLetters(cIdx)}${rowNum}`;
      const val = safeCellValue(row[k]);
      if (typeof val === "number" && Number.isFinite(val)) {
        return `<c r="${ref}"><v>${val}</v></c>`;
      }
      if (typeof val === "boolean") {
        return `<c r="${ref}" t="b"><v>${val ? 1 : 0}</v></c>`;
      }
      return `<c r="${ref}" t="inlineStr"><is><t>${escapeXml(String(val ?? ""))}</t></is></c>`;
    }).join("");
    return `<row r="${rowNum}">${cells}</row>`;
  }).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols>${colsXml}</cols><sheetData><row r="1">${headerCells}</row>${bodyRowsXml}</sheetData></worksheet>`;
}
function buildWorkbookXlsxBytes(sheets) {
  const encoder = new TextEncoder();
  const safeSheets = sheets.length > 0 ? sheets : [{ name: "Sheet1", rows: [] }];
  const sheetFiles = safeSheets.map((s, idx) => ({
    name: sanitizeSheetName(s.name),
    path: `xl/worksheets/sheet${idx + 1}.xml`,
    xml: buildWorksheetXml(s.rows),
    rid: `rId${idx + 2}`
  }));
  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` + sheetFiles.map(
    (sf) => `<Override PartName="/${sf.path}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
  ).join("") + `</Types>`;
  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`;
  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>` + sheetFiles.map(
    (sf, idx) => `<sheet name="${escapeXml(sf.name)}" sheetId="${idx + 1}" r:id="${sf.rid}"/>`
  ).join("") + `</sheets></workbook>`;
  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` + sheetFiles.map(
    (sf, idx) => `<Relationship Id="${sf.rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${idx + 1}.xml"/>`
  ).join("") + `</Relationships>`;
  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>`;
  return buildStoredZip([
    { name: "[Content_Types].xml", data: encoder.encode(contentTypesXml) },
    { name: "_rels/.rels", data: encoder.encode(rootRelsXml) },
    { name: "xl/workbook.xml", data: encoder.encode(workbookXml) },
    { name: "xl/_rels/workbook.xml.rels", data: encoder.encode(workbookRelsXml) },
    { name: "xl/styles.xml", data: encoder.encode(stylesXml) },
    ...sheetFiles.map((sf) => ({ name: sf.path, data: encoder.encode(sf.xml) }))
  ]);
}
function exportWorkbookXlsx(filename, sheets) {
  try {
    const bytes = buildWorkbookXlsxBytes(sheets);
    const safeName = filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`;
    const copy = new Uint8Array(bytes.length);
    copy.set(bytes);
    const blob = new Blob([copy.buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = safeName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error("Excel export failed:", err instanceof Error ? err.message : err);
  }
}
function neutralizeSpreadsheetCell(value) {
  const raw = String(value ?? "");
  return /^[\s]*[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
}
function downloadSafeCsv(filename, rows) {
  const csv = rows.map(
    (row) => row.map((cell) => {
      const safe = neutralizeSpreadsheetCell(cell);
      return `"${safe.replace(/"/g, '""')}"`;
    }).join(",")
  ).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
function parseCsvLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}
async function inflateRawBytes(compressed) {
  const copy = new Uint8Array(compressed.length);
  copy.set(compressed);
  const stream = new Blob([copy.buffer]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  const ab = await new Response(stream).arrayBuffer();
  return new Uint8Array(ab);
}
const MAX_UNZIPPED_ENTRY_BYTES = 12 * 1024 * 1024;
async function unzipEntries(buffer) {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const decoder = new TextDecoder();
  const files = /* @__PURE__ */ new Map();
  let eocdOffset = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (view.getUint32(i, true) === 101010256) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) {
    throw new Error("Invalid XLSX archive (missing central directory).");
  }
  const totalEntries = view.getUint16(eocdOffset + 10, true);
  let cdOffset = view.getUint32(eocdOffset + 16, true);
  for (let idx = 0; idx < totalEntries && cdOffset + 46 <= bytes.length; idx++) {
    if (view.getUint32(cdOffset, true) !== 33639248) break;
    const method = view.getUint16(cdOffset + 10, true);
    const compressedSize = view.getUint32(cdOffset + 20, true);
    const uncompressedSize = view.getUint32(cdOffset + 24, true);
    const nameLen = view.getUint16(cdOffset + 28, true);
    const extraLen = view.getUint16(cdOffset + 30, true);
    const commentLen = view.getUint16(cdOffset + 32, true);
    const localHeaderOffset = view.getUint32(cdOffset + 42, true);
    const name = decoder.decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));
    cdOffset += 46 + nameLen + extraLen + commentLen;
    if (name.includes("..") || name.startsWith("/") || name.includes("\\")) continue;
    if (uncompressedSize > MAX_UNZIPPED_ENTRY_BYTES || compressedSize > MAX_UNZIPPED_ENTRY_BYTES) {
      throw new Error("Spreadsheet XML entry exceeds safe size limits.");
    }
    if (localHeaderOffset + 30 > bytes.length || view.getUint32(localHeaderOffset, true) !== 67324752) {
      continue;
    }
    const lNameLen = view.getUint16(localHeaderOffset + 26, true);
    const lExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + lNameLen + lExtraLen;
    const payload = bytes.subarray(dataStart, dataStart + compressedSize);
    if (name.endsWith(".xml") || name.endsWith(".rels")) {
      let decodedBytes;
      if (method === 0) {
        decodedBytes = payload;
      } else if (method === 8) {
        decodedBytes = await inflateRawBytes(payload);
      } else {
        continue;
      }
      files.set(name, decoder.decode(decodedBytes));
    }
  }
  return files;
}
function parseSharedStringsXml(xml) {
  if (!xml) return [];
  const items = [];
  const siMatches = xml.match(/<si\b[^>]*>[\s\S]*?<\/si>/g) || [];
  for (const si of siMatches) {
    const texts = Array.from(si.matchAll(/<t(?:\s+[^>]*)?>([\s\S]*?)<\/t>/g)).map((m) => unescapeXml(m[1]));
    items.push(texts.join(""));
  }
  return items;
}
function parseWorksheetXml(xml, sharedStrings) {
  const rows = [];
  const rowMatches = xml.match(/<row\b[^>]*>[\s\S]*?<\/row>/g) || [];
  for (const rowXml of rowMatches) {
    const rowCells = [];
    const cellMatches = rowXml.match(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g) || [];
    for (const cellXml of cellMatches) {
      const refMatch = cellXml.match(/\br="([A-Z]+\d+)"/i);
      const typeMatch = cellXml.match(/\bt="([^"]+)"/i);
      const colIdx = refMatch ? colRefToZeroIndex(refMatch[1]) : rowCells.length;
      const cellType = typeMatch ? typeMatch[1] : "n";
      let value = "";
      if (cellType === "inlineStr") {
        const tMatches = Array.from(cellXml.matchAll(/<t(?:\s+[^>]*)?>([\s\S]*?)<\/t>/g));
        value = tMatches.map((m) => unescapeXml(m[1])).join("");
      } else {
        const vMatch = cellXml.match(/<v>([\s\S]*?)<\/v>/);
        const rawV = vMatch ? vMatch[1] : "";
        if (cellType === "s") {
          value = sharedStrings[Number(rawV)] ?? "";
        } else if (cellType === "str" || cellType === "e") {
          value = unescapeXml(rawV);
        } else {
          value = unescapeXml(rawV);
        }
      }
      rowCells[colIdx] = value.trim();
    }
    rows.push(rowCells);
  }
  return rows;
}
const MAX_IMPORT_BYTES = 5 * 1024 * 1024;
const MAX_IMPORT_ROWS = 2e3;
async function parseProductSpreadsheetBuffer(fileName, buffer) {
  if (buffer.byteLength > MAX_IMPORT_BYTES) {
    return { rows: [], errors: ["Spreadsheet exceeds the 5 MB upload limit."] };
  }
  const rawRows = [];
  if (/\.csv$/i.test(fileName) || /\.txt$/i.test(fileName)) {
    const text = new TextDecoder().decode(buffer);
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
      return { rows: [], errors: ["CSV file has no data rows."] };
    }
    const headers = parseCsvLine(lines[0]);
    for (const line of lines.slice(1, MAX_IMPORT_ROWS + 1)) {
      const cols = parseCsvLine(line);
      const record = {};
      headers.forEach((h, i) => {
        record[h] = cols[i] ?? "";
      });
      rawRows.push(record);
    }
  } else {
    const files = await unzipEntries(buffer);
    const sharedStrings = parseSharedStringsXml(files.get("xl/sharedStrings.xml"));
    const sheetXml = files.get("xl/worksheets/sheet1.xml") || Array.from(files.entries()).find(([k]) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k))?.[1];
    if (!sheetXml) {
      return { rows: [], errors: ["Spreadsheet has no worksheet data."] };
    }
    const matrix = parseWorksheetXml(sheetXml, sharedStrings);
    if (matrix.length < 2) {
      return { rows: [], errors: ["Spreadsheet has no data rows."] };
    }
    const headers = matrix[0].map((h) => String(h || "").trim());
    for (const rowCols of matrix.slice(1, MAX_IMPORT_ROWS + 1)) {
      const record = {};
      let hasValue = false;
      headers.forEach((h, colIdx) => {
        if (!h) return;
        const val = String(rowCols[colIdx] ?? "").trim();
        if (val) hasValue = true;
        record[h] = val;
      });
      if (hasValue) rawRows.push(record);
    }
  }
  const rows = [];
  const errors = [];
  rawRows.forEach((raw, idx) => {
    const get = (candidates) => {
      for (const k of Object.keys(raw)) {
        if (candidates.includes(k.trim().toLowerCase())) {
          return String(raw[k] ?? "").trim();
        }
      }
      return "";
    };
    const sku = get(["sku", "code", "product sku"]);
    const name = get(["name", "title", "product name", "product"]);
    const category = get(["category", "cat", "collection"]) || "Pooja Essentials";
    const priceRaw = Number(get(["price", "sale price", "selling price", "inr"]) || 0);
    const mrpRaw = Number(get(["mrp", "compare price", "list price"]) || 0);
    const stockRaw = Number(get(["stock", "qty", "quantity", "inventory"]) || 0);
    const description = get(["description", "desc", "details"]);
    const origin = get(["origin", "source"]);
    if (!name) {
      errors.push(`Row ${idx + 2}: skipped because product name is missing.`);
      return;
    }
    if (!Number.isFinite(priceRaw) || priceRaw <= 0) {
      errors.push(`Row ${idx + 2} (${name}): invalid price.`);
      return;
    }
    const price = Math.round(priceRaw);
    const mrp = mrpRaw >= price ? Math.round(mrpRaw) : price;
    const stock = Math.max(0, Math.round(Number.isFinite(stockRaw) ? stockRaw : 0));
    rows.push({
      sku,
      name,
      category,
      price,
      mrp,
      stock,
      description: description || void 0,
      origin: origin || void 0
    });
  });
  return { rows, errors };
}
async function parseProductSpreadsheet(file) {
  if (file.size > MAX_IMPORT_BYTES) {
    return { rows: [], errors: ["Spreadsheet exceeds the 5 MB upload limit."] };
  }
  const buffer = await file.arrayBuffer();
  return parseProductSpreadsheetBuffer(file.name, buffer);
}
export {
  buildWorkbookXlsxBytes,
  downloadSafeCsv,
  exportWorkbookXlsx,
  neutralizeSpreadsheetCell,
  parseProductSpreadsheet,
  parseProductSpreadsheetBuffer
};
