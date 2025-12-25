export const calculateCoordinates = (data) => {
  if (!data || !data.top) return null;
  
  const coords = {};
  
  // --- HÀM BỔ TRỢ (Giữ nguyên) ---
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

  // 1. XỬ LÝ ĐÁY (Giữ nguyên logic cũ)
  const baseRel = data.relations.find(r => r.type === 'LENGTH' && r.target === 'đáy');
  const commonBaseLen = baseRel ? parseVal(baseRel.value) : 2; 

  let width = commonBaseLen; 
  let depth = commonBaseLen; 

  const lenAB = findLen('A', 'B') || findLen('C', 'D'); 
  if (lenAB !== null) width = lenAB;

  const lenAD = findLen('A', 'D') || findLen('B', 'C'); 
  if (lenAD !== null) depth = lenAD;

  coords['A'] = [0, 0, 0];
  coords['B'] = [width, 0, 0];
  coords['C'] = [width, 0, depth];
  coords['D'] = [0, 0, depth];

  // 2. XỬ LÝ ĐỈNH S (Giữ nguyên logic cũ)
  let h = width; 
  data.basePoints.forEach(p => {
    const val = findLen(data.top, p);
    if (val !== null) h = val;
  });

  const perpRel = data.relations.find(r => r.type === 'PERP' && r.line.startsWith(data.top));
  if (perpRel) {
    const footName = perpRel.line.replace(data.top, "");
    const footCoords = coords[footName] || [0, 0, 0];
    coords[data.top] = [footCoords[0], footCoords[1] + h, footCoords[2]];
  } else {
    coords[data.top] = [width / 2, h, depth / 2];
  }

  // 3. XỬ LÝ ĐIỂM PHỤ (MID & RATIO)
  // Lặp 2 lần để đảm bảo điểm phụ thuộc vào điểm phụ khác vẫn được tính (nếu có)
  for (let step = 0; step < 2; step++) {
    data.relations.forEach(rel => {
      // Case 1: Trung điểm (Cũ)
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

      // Case 2: Tỉ lệ (MỚI) - ND = 3NC
      if (rel.type === 'RATIO') {
        // segment: CD, lhs: ND, k: 3, rhs: NC
        // Logic: P nằm giữa A và B sao cho PA = k * PB
        // => P = (A + k*B) / (1 + k)
        // Trong đó: A là điểm "xa" (D trong ND), B là điểm "gần" (C trong NC)
        
        // Tìm toạ độ các đầu mút
        // rhs là "NC", vậy điểm "gần" (anchor) là C (chữ cái chung với điểm cần tìm N)
        const anchorChar = rel.rhs.replace(rel.point, ''); // C
        const farChar = rel.lhs.replace(rel.point, '');    // D
        
        const anchor = coords[anchorChar]; // C
        const far = coords[farChar];       // D

        if (anchor && far) {
          const k = rel.k;
          // Công thức vector: N = (1*Far + k*Anchor) / (1+k)
          // Giải thích: Vì N gần Anchor gấp k lần so với Far, nên Anchor có trọng số k
          coords[rel.point] = [
            (far[0] + k * anchor[0]) / (1 + k),
            (far[1] + k * anchor[1]) / (1 + k),
            (far[2] + k * anchor[2]) / (1 + k)
          ];
        }
      }
    });
  }

  return coords;
};