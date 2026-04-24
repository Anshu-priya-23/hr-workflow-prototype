import React from 'react';
import { Handle, Position } from '@xyflow/react';

const nodeStyle = { padding: '10px 15px', borderRadius: '8px', border: '2px solid', fontSize: '12px', fontWeight: 'bold', minWidth: '120px', textAlign: 'center', background: 'white' };

export const TaskNode = ({ data }) => (
  <div style={{ ...nodeStyle, borderColor: '#22c55e', background: '#f0fdf4' }}>
    <Handle type="target" position={Position.Top} />
     {data.title || 'Task'}
    <Handle type="source" position={Position.Bottom} />
  </div>
);