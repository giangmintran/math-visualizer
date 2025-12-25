import React from 'react';

const ControlPanel = ({ text, setText, onDraw }) => {
  return (
    <div className="control-panel" style={{
      width: '350px',
      padding: '20px',
      borderRight: '1px solid #444',
      backgroundColor: '#252525',
      color: 'white',
      display: 'flex',
      flexDirection: 'column',
      gap: '15px'
    }}>
      <h2 style={{ margin: '0 0 10px 0', color: '#61dafb' }}>Hình Học Không Gian</h2>
      
      <label style={{ fontSize: '14px', color: '#aaa' }}>Nhập đề bài tại đây:</label>
      <textarea
        style={{
          width: '100%',
          height: '250px',
          padding: '12px',
          borderRadius: '8px',
          border: '1px solid #555',
          backgroundColor: '#1e1e1e',
          color: '#d4d4d4',
          fontFamily: 'monospace',
          fontSize: '14px',
          outline: 'none',
          resize: 'none'
        }}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Ví dụ: Cho hình chóp S.ABCD..."
      />

      <button 
        onClick={onDraw}
        style={{
          padding: '12px',
          cursor: 'pointer',
          background: '#61dafb',
          color: '#20232a',
          border: 'none',
          borderRadius: '6px',
          fontWeight: 'bold',
          fontSize: '16px',
          transition: 'background 0.3s'
        }}
        onMouseOver={(e) => e.target.style.background = '#4fa8c7'}
        onMouseOut={(e) => e.target.style.background = '#61dafb'}
      >
        Vẽ Hình Ngay
      </button>

      <div style={{ marginTop: '20px', fontSize: '13px', lineHeight: '1.6' }}>
        <strong style={{ color: '#aaa' }}>Cú pháp hỗ trợ:</strong>
        <ul style={{ paddingLeft: '20px', color: '#888' }}>
          <li>Hình chóp S.ABCD</li>
          <li>Đáy ABCD là hình vuông</li>
          <li>SA vuông góc với (ABCD)</li>
          <li>M là trung điểm của AB</li>
        </ul>
      </div>
    </div>
  );
};

export default ControlPanel;