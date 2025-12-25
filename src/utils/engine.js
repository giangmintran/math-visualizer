export const calculateCoordinates = (data) => {
  if (!data || !data.top) return null;
  
  const coords = {};
  
  // --- HÀM BỔ TRỢ ---
  const parseVal = (val) => {
    if (!val) return 0;
    if (typeof val === 'number') return val;
    const v = val.toString().trim().toLowerCase();
    if (v === 'a') return 2;
    if (v.endsWith('a')) {
      const num = parseFloat(v.replace('a', ''));
      return isNaN(num) ? 2 : num * 2;
    }
    return parseFloat(v) || 3;
  };

  const findLen = (p1, p2) => {
    const rel = data.relations.find(r => 
      r.type === 'LENGTH' && 
      (r.target === p1 + p2 || r.target === p2 + p1)
    );
    return rel ? parseVal(rel.value) : null;
  };

  // --- TÍNH TOÁN ---

  // 1. XỬ LÝ ĐÁY
  // Bước 1: Kiểm tra xem có độ dài chung cho "đáy" không (Case hình vuông cạnh 4)
  const baseRel = data.relations.find(r => r.type === 'LENGTH' && r.target === 'đáy');
  const commonBaseLen = baseRel ? parseVal(baseRel.value) : 2; // Mặc định là 2 (tương đương a)

  let width = commonBaseLen; // AB (Trục X)
  let depth = commonBaseLen; // AD (Trục Z)

  // Bước 2: Kiểm tra độ dài cụ thể, nếu có thì ghi đè (Case hình chữ nhật AB=a, AD=2a)
  const lenAB = findLen('A', 'B') || findLen('C', 'D'); // Tìm chiều ngang
  if (lenAB !== null) width = lenAB;

  const lenAD = findLen('A', 'D') || findLen('B', 'C'); // Tìm chiều sâu
  if (lenAD !== null) depth = lenAD;

  // Thiết lập tọa độ
  coords['A'] = [0, 0, 0];
  coords['B'] = [width, 0, 0];
  coords['C'] = [width, 0, depth];
  coords['D'] = [0, 0, depth];

  // 2. XỬ LÝ ĐỈNH S (Chiều cao)
  let h = width * 1.5; // Chiều cao mặc định
  data.basePoints.forEach(p => {
    const val = findLen(data.top, p);
    if (val !== null) h = val;
  });

  // Tìm chân đường cao
  const perpRel = data.relations.find(r => r.type === 'PERP' && r.line.startsWith(data.top));
  if (perpRel) {
    const footName = perpRel.line.replace(data.top, "");
    const footCoords = coords[footName] || [0, 0, 0];
    coords[data.top] = [footCoords[0], footCoords[1] + h, footCoords[2]];
  } else {
    // Mặc định tâm đáy
    coords[data.top] = [width / 2, h, depth / 2];
  }

  // 3. XỬ LÝ TRUNG ĐIỂM
  data.relations.forEach(rel => {
    if (rel.type === 'MID') {
      const p1 = coords[rel.segment[0]];
      const p2 = coords[rel.segment[1]];
      if (p1 && p2) {
        coords[rel.point] = [
          (p1[0] + p2[0]) / 2,
          (p1[1] + p2[1]) / 2,
          (p1[2] + p2[2]) / 2
        ];
      }
    }
  });

  return coords;
};