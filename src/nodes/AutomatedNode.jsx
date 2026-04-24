import React from 'react';
import { Handle, Position } from '@xyflow/react';

const nodeStyle = { padding: '10px 15px', borderRadius: '8px', border: '2px solid', fontSize: '12px', fontWeight: 'bold', minWidth: '120px', textAlign: 'center', background: 'white' };

export const AutomatedNode = ({ data }) => (
  <div style={{ ...nodeStyle, borderColor: '#f97316', background: '#fff7ed' }}>
    <Handle type="target" position={Position.Top} />
     {data.title || 'Automated Step'}
    <Handle type="source" position={Position.Bottom} />
  </div>
);