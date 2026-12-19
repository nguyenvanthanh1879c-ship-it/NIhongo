/**
 * Tiện ích đọc file CSV / JSON và tạo file mẫu cho chức năng Admin Import (Từ vựng & Kanji)
 */

export function parseCsv(text: string): Record<string, string>[] {
  const clean = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field !== '' || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell !== '')) rows.push(row);
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim().toLowerCase().replace(/\s+/g, '_'));
  return rows.slice(1).map((cols) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = cols[idx] ?? '';
    });
    return obj;
  });
}

function normalizeVocabItem(raw: Record<string, unknown>): Record<string, unknown> {
  const get = (...keys: string[]) => {
    for (const k of keys) {
      const v = raw[k];
      if (v !== undefined && v !== null && String(v).trim() !== '') return String(v).trim();
    }
    return '';
  };

  const exampleJp = get('example_jp', 'examplejp', 'japanese', 'vi_du_jp');
  const exampleVn = get('example_vn', 'examplevn', 'vietnamese', 'vi_du_vn');
  const furigana = get('example_furigana', 'furigana');

  const item: Record<string, unknown> = {
    word: get('word', 'tu_vung', 'kanji', 'vocab'),
    reading: get('reading', 'cach_doc', 'kana', 'hiragana'),
    romaji: get('romaji'),
    han_viet: get('han_viet', 'hanviet', 'am_han'),
    word_type: get('word_type', 'loai_tu', 'type') || 'Danh từ',
    meaning: get('meaning', 'nghia', 'vietnamese_meaning'),
    jlpt_level: (get('jlpt_level', 'jlpt', 'level', 'cap_do') || 'N5').toUpperCase(),
    topic: get('topic', 'chu_de') || 'Tổng hợp'
  };

  if (Array.isArray(raw.examples) && raw.examples.length > 0) {
    item.examples = raw.examples;
  } else if (exampleJp && exampleVn) {
    item.example_jp = exampleJp;
    item.example_vn = exampleVn;
    if (furigana) item.furigana = furigana;
  }

  return item;
}

function normalizeKanjiItem(raw: Record<string, unknown>): Record<string, unknown> {
  const get = (...keys: string[]) => {
    for (const k of keys) {
      const v = raw[k];
      if (v !== undefined && v !== null && String(v).trim() !== '') return String(v).trim();
    }
    return '';
  };

  const strokes = parseInt(get('stroke_count', 'strokes', 'so_net') || '1', 10);

  return {
    character_kanji: get('character_kanji', 'kanji', 'character', 'chu_han'),
    on_reading: get('on_reading', 'onyomi', 'am_on'),
    kun_reading: get('kun_reading', 'kunyomi', 'am_kun'),
    han_viet: get('han_viet', 'hanviet', 'am_han'),
    meaning: get('meaning', 'nghia'),
    stroke_count: Number.isFinite(strokes) ? strokes : 1,
    radical: get('radical', 'bo_thu') || '一',
    jlpt_level: (get('jlpt_level', 'jlpt', 'level', 'cap_do') || 'N5').toUpperCase()
  };
}

export async function parseImportFile(
  file: File,
  kind: 'vocab' | 'kanji'
): Promise<Record<string, unknown>[]> {
  const text = await file.text();
  const isJson = file.name.toLowerCase().endsWith('.json') || text.trim().startsWith('[') || text.trim().startsWith('{');

  let rawRows: Record<string, unknown>[] = [];
  if (isJson) {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) rawRows = parsed;
    else if (parsed && Array.isArray(parsed.items)) rawRows = parsed.items;
    else if (parsed && Array.isArray(parsed.data)) rawRows = parsed.data;
    else throw new Error('File JSON phải là mảng đối tượng [...] hoặc có thuộc tính "items".');
  } else {
    rawRows = parseCsv(text);
  }

  if (rawRows.length === 0) {
    throw new Error('Không tìm thấy dữ liệu hợp lệ trong file.');
  }

  return rawRows.map((row) => (kind === 'vocab' ? normalizeVocabItem(row) : normalizeKanjiItem(row)));
}

export function downloadTemplate(kind: 'vocab' | 'kanji', format: 'csv' | 'json') {
  let content = '';
  let filename = '';
  let mime = 'text/plain;charset=utf-8';

  if (kind === 'vocab' && format === 'csv') {
    content =
      '\uFEFFword,reading,romaji,han_viet,word_type,meaning,jlpt_level,topic,example_jp,example_vn\n' +
      '図書館,としょかん,toshokan,ĐỒ THƯ QUÁN,Danh từ,Thư viện,N5,Trường học,図書館で本を読みます。,Tôi đọc sách ở thư viện.\n' +
      '病院,びょういん,byouin,BỆNH VIỆN,Danh từ,Bệnh viện,N5,Đời sống,明日病院へ行きます。,Ngày mai tôi sẽ đi bệnh viện.\n';
    filename = 'mau_tu_vung_nihongo_quest.csv';
    mime = 'text/csv;charset=utf-8';
  } else if (kind === 'vocab' && format === 'json') {
    content = JSON.stringify(
      [
        {
          word: '図書館',
          reading: 'としょかん',
          romaji: 'toshokan',
          han_viet: 'ĐỒ THƯ QUÁN',
          word_type: 'Danh từ',
          meaning: 'Thư viện',
          jlpt_level: 'N5',
          topic: 'Trường học',
          example_jp: '図書館で本を読みます。',
          example_vn: 'Tôi đọc sách ở thư viện.'
        },
        {
          word: '病院',
          reading: 'びょういん',
          romaji: 'byouin',
          han_viet: 'BỆNH VIỆN',
          word_type: 'Danh từ',
          meaning: 'Bệnh viện',
          jlpt_level: 'N5',
          topic: 'Đời sống',
          example_jp: '明日病院へ行きます。',
          example_vn: 'Ngày mai tôi sẽ đi bệnh viện.'
        }
      ],
      null,
      2
    );
    filename = 'mau_tu_vung_nihongo_quest.json';
    mime = 'application/json;charset=utf-8';
  } else if (kind === 'kanji' && format === 'csv') {
    content =
      '\uFEFFcharacter_kanji,on_reading,kun_reading,han_viet,meaning,stroke_count,radical,jlpt_level\n' +
      '木,MOKU,ki,MỘC,"Cây cối, gỗ",4,木,N5\n' +
      '金,KIN,kane,KIM,"Vàng, tiền bạc, kim loại",8,金,N5\n';
    filename = 'mau_kanji_nihongo_quest.csv';
    mime = 'text/csv;charset=utf-8';
  } else {
    content = JSON.stringify(
      [
        {
          character_kanji: '木',
          on_reading: 'MOKU',
          kun_reading: 'ki',
          han_viet: 'MỘC',
          meaning: 'Cây cối, gỗ',
          stroke_count: 4,
          radical: '木',
          jlpt_level: 'N5'
        },
        {
          character_kanji: '金',
          on_reading: 'KIN',
          kun_reading: 'kane',
          han_viet: 'KIM',
          meaning: 'Vàng, tiền bạc, kim loại',
          stroke_count: 8,
          radical: '金',
          jlpt_level: 'N5'
        }
      ],
      null,
      2
    );
    filename = 'mau_kanji_nihongo_quest.json';
    mime = 'application/json;charset=utf-8';
  }

  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
