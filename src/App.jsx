// src/App.jsx
import React, { useState, useRef, useCallback } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

// A simple ID generator for new nodes we drag onto the canvas
let id = 0;
const getId = () => `node_${id++}`;

const WorkflowCanvas = () => {
  const reactFlowWrapper = useRef(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);

  // Handle connecting nodes together
  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  // When we start dragging from the sidebar
  const onDragStart = (event, nodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  // Allow the canvas to accept dropped items
  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  // When we drop an item onto the canvas
  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      if (typeof type === 'undefined' || !type) return;

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode = {
        id: getId(),
        type: 'default', // We'll build custom nodes in the next step!
        position,
        data: { label: `${type} node` },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes]
  );

  return (
    <div className="flex h-screen w-screen bg-gray-50 font-sans overflow-hidden">
      {/* LEFT: Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 p-4 flex flex-col gap-3 z-10 shadow-sm">
        <h2 className="text-lg font-bold text-gray-800 border-b pb-2">Components</h2>
        <p className="text-xs text-gray-500 mb-2">Drag nodes to the canvas</p>
        
        {/* Notice the draggable and onDragStart attributes! */}
        <div onDragStart={(e) => onDragStart(e, 'Start')} draggable className="p-3 bg-blue-50 border border-blue-200 rounded text-sm font-medium text-blue-700 cursor-grab active:cursor-grabbing">🚀 Start Node</div>
        <div onDragStart={(e) => onDragStart(e, 'Task')} draggable className="p-3 bg-green-50 border border-green-200 rounded text-sm font-medium text-green-700 cursor-grab active:cursor-grabbing">📝 Task Node</div>
        <div onDragStart={(e) => onDragStart(e, 'Approval')} draggable className="p-3 bg-purple-50 border border-purple-200 rounded text-sm font-medium text-purple-700 cursor-grab active:cursor-grabbing">✅ Approval Node</div>
        <div onDragStart={(e) => onDragStart(e, 'Automated')} draggable className="p-3 bg-orange-50 border border-orange-200 rounded text-sm font-medium text-orange-700 cursor-grab active:cursor-grabbing">🤖 Automated Step</div>
        <div onDragStart={(e) => onDragStart(e, 'End')} draggable className="p-3 bg-red-50 border border-red-200 rounded text-sm font-medium text-red-700 cursor-grab active:cursor-grabbing">🛑 End Node</div>
      </aside>

      {/* CENTER: Canvas */}
      <main className="flex-1 relative bg-white" ref={reactFlowWrapper}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onInit={setReactFlowInstance}
          onDrop={onDrop}
          onDragOver={onDragOver}
          fitView
        >
          <Controls />
          <Background color="#ccc" gap={16} variant="dots" />
        </ReactFlow>
      </main>

      {/* RIGHT: Config Panel Placeholder */}
      <aside className="w-80 bg-white border-l border-gray-200 p-4 flex flex-col z-10 shadow-sm">
        <h2 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4">Node Settings</h2>
        <p className="text-sm text-gray-500">Select a node on the canvas to edit its properties here.</p>
      </aside>
    </div>
  );
};

// React Flow requires the provider to be wrapped around the component using hooks
export default function App() {
  return (
    <ReactFlowProvider>
      <WorkflowCanvas />
    </ReactFlowProvider>
  );
}