export const parseGeometryText = (text) => {
  const normalizedText = text.replace(/ và /gi, ",");
  const lines = normalizedText.split(/[\n,;]/).map(l => l.trim().replace(/\.$/, ""));
  
  const data = { type: "", top: "", basePoints: [], relations: [] };

  lines.forEach(line => {
    if (!line) return;

    // 1. Hình chóp (Giữ nguyên)
    const pyramidMatch = line.match(/hình chóp (\w+)\.(\w+)/i);
    if (pyramidMatch) {
      data.type = "pyramid";
      data.top = pyramidMatch[1];
      data.basePoints = pyramidMatch[2].split('');
    }

    // 2. Đáy (Giữ nguyên)
    const baseMatch = line.match(/Đáy (\w+) là hình (\w+)(?:.*cạnh\D*(\d+))?/i);
    if (baseMatch) {
      if (baseMatch[3]) {
        data.relations.push({ type: 'LENGTH', target: 'đáy', value: parseFloat(baseMatch[3]) });
      }
    }

    // 3. Vuông góc (Giữ nguyên)
    const perpMatch = line.match(/(\w+) vuông góc (?:với )?\(?(\w{4}|đáy)\)?/i);
    if (perpMatch) {
      data.relations.push({ type: 'PERP', line: perpMatch[1], plane: perpMatch[2] });
    }
    
    // 4. Trung điểm (Giữ nguyên)
    const midMatch = line.match(/(\w+) là trung điểm của (\w+)/i);
    if (midMatch) {
      data.relations.push({ type: 'MID', point: midMatch[1], segment: midMatch[2] });
    }

    // 5. Độ dài cụ thể (Giữ nguyên)
    const lengthMatch = line.match(/(?:độ dài|cạnh|với)?\s*\b([A-Z]{2})\b\s*(?:bằng|=|là)\s*(\d*\.?\d*a|\d+|a)\b/i);
    if (lengthMatch) {
      data.relations.push({ type: 'LENGTH', target: lengthMatch[1].toUpperCase(), value: lengthMatch[2] });
    }

    // --- MỚI: 6. Xử lý tỉ lệ (ND = 3NC) ---
    // Cú pháp bắt: "N ... thuộc ... CD ... ND = 3NC"
    const ratioMatch = line.match(/(\w+) (?:là điểm )?thuộc (?:cạnh )?(\w+) sao cho (\w+)\s*=\s*([\d\.]+)(\w+)/i);
    if (ratioMatch) {
      // Ví dụ: N thuộc CD sao cho ND = 3NC
      // point: N, segment: CD, lhs: ND, k: 3, rhs: NC
      data.relations.push({
        type: 'RATIO',
        point: ratioMatch[1], 
        segment: ratioMatch[2],
        lhs: ratioMatch[3],      // ND
        k: parseFloat(ratioMatch[4]), // 3
        rhs: ratioMatch[5]       // NC
      });
    }
  });

  return data;
};