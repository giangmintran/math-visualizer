export const parseGeometryText = (text) => {
  // Thay thế " và " -> "," để tách câu tốt hơn
  const normalizedText = text.replace(/ và /gi, ",");
  const lines = normalizedText.split(/[\n,;]/).map(l => l.trim().replace(/\.$/, ""));
  
  const data = { type: "", top: "", basePoints: [], relations: [] };

  lines.forEach(line => {
    if (!line) return;

    // 1. Hình chóp
    const pyramidMatch = line.match(/hình chóp (\w+)\.(\w+)/i);
    if (pyramidMatch) {
      data.type = "pyramid";
      data.top = pyramidMatch[1];
      data.basePoints = pyramidMatch[2].split('');
    }

    // 2. Đáy & Kích thước chung (QUAN TRỌNG CHO CASE HÌNH VUÔNG)
    // Regex này bắt: "Đáy ABCD là hình vuông cạnh bằng 4"
    const baseMatch = line.match(/Đáy (\w+) là hình (\w+)(?:.*cạnh\D*(\d+))?/i);
    if (baseMatch) {
      // Nếu bắt được số "4" ở cuối câu
      if (baseMatch[3]) {
        data.relations.push({ 
          type: 'LENGTH', 
          target: 'đáy', 
          value: parseFloat(baseMatch[3]) 
        });
      }
    }

    // 3. Vuông góc
    const perpMatch = line.match(/(\w+) vuông góc (?:với )?\(?(\w{4}|đáy)\)?/i);
    if (perpMatch) {
      data.relations.push({ type: 'PERP', line: perpMatch[1], plane: perpMatch[2] });
    }
    
    // 4. Trung điểm
    const midMatch = line.match(/(\w+) là trung điểm của (\w+)/i);
    if (midMatch) {
      data.relations.push({ type: 'MID', point: midMatch[1], segment: midMatch[2] });
    }

    // 5. Độ dài cụ thể (AB = a, SA = 6...)
    const lengthMatch = line.match(/(?:độ dài|cạnh|với)?\s*\b([A-Z]{2})\b\s*(?:bằng|=|là)\s*(\d*\.?\d*a|\d+|a)\b/i);
    if (lengthMatch) {
      data.relations.push({ 
        type: 'LENGTH', 
        target: lengthMatch[1].toUpperCase(), 
        value: lengthMatch[2] 
      });
    }
  });

  return data;
};