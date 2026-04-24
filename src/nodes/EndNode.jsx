import React from 'react';
import { Handle, Position } from '@xyflow/react';

const nodeStyle = { padding: '10px 15px', borderRadius: '8px', border: '2px solid', fontSize: '12px', fontWeight: 'bold', minWidth: '120px', textAlign: 'center', background: 'white' };

export const EndNode = ({ data }) => (
  <div style={{ ...nodeStyle, borderColor: '#ef4444', borderRadius: '50px', background: '#fef2f2' }}>
    <Handle type="target" position={Position.Top} />
     {data.title || 'End'}
  </div>
);