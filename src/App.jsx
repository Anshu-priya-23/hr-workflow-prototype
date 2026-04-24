import React, { useState, useRef, useCallback } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  Panel, // <-- NEW: Imported Panel
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { simulateWorkflow } from './api'; // <-- NEW: Imported our mock API

let id = 0;
const getId = () => `node_${id++}`;

const WorkflowCanvas = () => {
  const reactFlowWrapper = useRef(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);

  // NEW: Simulation State
  const [simulationLogs, setSimulationLogs] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);

  const onConnect = useCallback((params) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  const onDragStart = (event, nodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/reactflow');
      if (typeof type === 'undefined' || !type) return;

      const position = reactFlowInstance.screenToFlowPosition({ x: event.clientX, y: event.clientY });

      const newNode = {
        id: getId(),
        type: 'default',
        position,
        data: { label: `New ${type}`, nodeType: type, assignee: '', description: '' },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes]
  );

  const onSelectionChange = useCallback(({ nodes }) => {
    const selected = nodes.filter((n) => n.selected);
    setSelectedNode(selected.length > 0 ? selected[0] : null);
  }, []);

  const updateNodeData = (field, value) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === selectedNode.id) {
          if (field === 'title') {
            return { ...node, data: { ...node.data, title: value, label: value } };
          }
          return { ...node, data: { ...node.data, [field]: value } };
        }
        return node;
      })
    );
    setSelectedNode((prev) => ({
      ...prev,
      data: { ...prev.data, [field]: value },
    }));
  };

  // NEW: Function to handle the simulation click
  const handleSimulate = async () => {
    setIsSimulating(true);
    setSimulationLogs(['Serializing workflow...']);
    
    try {
      // Send our current nodes and edges to the mock API
      const response = await simulateWorkflow({ nodes, edges });
      setSimulationLogs(response.logs);
    } catch (error) {
      setSimulationLogs(['System error during simulation.']);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="flex h-screen w-screen bg-gray-50 font-sans overflow-hidden">
      
      {/* LEFT: Sidebar */}
      <aside className="w-64 bg-white p-4 flex flex-col gap-3 z-10 shadow-sm" style={{ borderRight: '1px solid #ccc' }}>
        <h2 className="text-lg font-bold">Components</h2>
        <div onDragStart={(e) => onDragStart(e, 'Start')} draggable style={{ padding: '10px', border: '1px solid blue', marginBottom: '5px', cursor: 'grab' }}>🚀 Start Node</div>
        <div onDragStart={(e) => onDragStart(e, 'Task')} draggable style={{ padding: '10px', border: '1px solid green', marginBottom: '5px', cursor: 'grab' }}>📝 Task Node</div>
        <div onDragStart={(e) => onDragStart(e, 'Approval')} draggable style={{ padding: '10px', border: '1px solid purple', marginBottom: '5px', cursor: 'grab' }}>✅ Approval Node</div>
        <div onDragStart={(e) => onDragStart(e, 'Automated')} draggable style={{ padding: '10px', border: '1px solid orange', marginBottom: '5px', cursor: 'grab' }}>🤖 Automated Step</div>
        <div onDragStart={(e) => onDragStart(e, 'End')} draggable style={{ padding: '10px', border: '1px solid red', marginBottom: '5px', cursor: 'grab' }}>🛑 End Node</div>
      </aside>

      {/* CENTER: Canvas */}
      <main className="flex-1 relative bg-white" ref={reactFlowWrapper} style={{ flex: 1, height: '100vh' }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onInit={setReactFlowInstance}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onSelectionChange={onSelectionChange}
          fitView
        >
          <Controls />
          <Background color="#ccc" gap={16} variant="dots" />
          
          {/* NEW: Simulation Panel Floating on Canvas */}
          <Panel position="top-right" style={{ background: 'white', padding: '15px', border: '1px solid #ccc', borderRadius: '8px', width: '250px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '14px' }}>Simulation Sandbox</h3>
            <button 
              onClick={handleSimulate}
              disabled={isSimulating}
              style={{ width: '100%', padding: '8px', background: isSimulating ? '#ccc' : '#2563eb', color: 'white', border: 'none', borderRadius: '4px', cursor: isSimulating ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}
            >
              {isSimulating ? 'Running...' : '▶ Run Workflow'}
            </button>
            
            {simulationLogs.length > 0 && (
              <div style={{ marginTop: '10px', background: '#f8fafc', padding: '10px', borderRadius: '4px', border: '1px solid #e2e8f0', maxHeight: '150px', overflowY: 'auto', fontSize: '12px', fontFamily: 'monospace' }}>
                {simulationLogs.map((log, index) => (
                  <div key={index} style={{ marginBottom: '4px', color: log.includes('Error') ? 'red' : '#334155' }}>
                    {log}
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </ReactFlow>
      </main>

      {/* RIGHT: Config Panel */}
      <aside className="w-80 bg-white border-l border-gray-200 p-4 flex flex-col z-10 shadow-sm" style={{ borderLeft: '1px solid #ccc', width: '300px' }}>
        <h2 className="text-lg font-bold border-b pb-2 mb-4">Node Settings</h2>
        
        {selectedNode ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <p><strong>Type:</strong> {selectedNode.data.nodeType}</p>
            
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label>Title</label>
              <input 
                value={selectedNode.data.title || selectedNode.data.label} 
                onChange={(e) => updateNodeData('title', e.target.value)}
                style={{ border: '1px solid #ccc', padding: '5px' }}
              />
            </div>

            {selectedNode.data.nodeType === 'Task' && (
              <>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <label>Assignee</label>
                  <input 
                    value={selectedNode.data.assignee || ''} 
                    onChange={(e) => updateNodeData('assignee', e.target.value)}
                    style={{ border: '1px solid #ccc', padding: '5px' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <label>Description</label>
                  <textarea 
                    value={selectedNode.data.description || ''} 
                    onChange={(e) => updateNodeData('description', e.target.value)}
                    style={{ border: '1px solid #ccc', padding: '5px' }}
                  />
                </div>
              </>
            )}

            {selectedNode.data.nodeType === 'Approval' && (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label>Approver Role</label>
                <select 
                  value={selectedNode.data.approverRole || 'Manager'} 
                  onChange={(e) => updateNodeData('approverRole', e.target.value)}
                  style={{ border: '1px solid #ccc', padding: '5px' }}
                >
                  <option value="Manager">Manager</option>
                  <option value="HRBP">HRBP</option>
                  <option value="Director">Director</option>
                </select>
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-gray-500">Select a node to edit.</p>
        )}
      </aside>
    </div>
  );
};

export default function App() {
  return (
    <ReactFlowProvider>
      <WorkflowCanvas />
    </ReactFlowProvider>
  );
}