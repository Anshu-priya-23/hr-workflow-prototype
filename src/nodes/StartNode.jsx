import React from 'react';
import { Handle, Position } from '@xyflow/react';

const nodeStyle = { padding: '10px 15px', borderRadius: '8px', border: '2px solid', fontSize: '12px', fontWeight: 'bold', minWidth: '120px', textAlign: 'center', background: 'white' };

export const StartNode = ({ data }) => (
  <div style={{ ...nodeStyle, borderColor: '#3b82f6', borderRadius: '50px', background: '#eff6ff' }}>
     {data.title || 'Start'}
    <Handle type="source" position={Position.Bottom} />
  </div>
);