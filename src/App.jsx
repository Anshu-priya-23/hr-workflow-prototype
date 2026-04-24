import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  Panel
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

// 1. API Imports
import { simulateWorkflow, fetchAutomations } from './api';

// 2. Component Imports
import { StartNode } from './nodes/StartNode.jsx';
import { TaskNode } from './nodes/TaskNode.jsx';
import { ApprovalNode } from './nodes/ApprovalNode.jsx';
import { AutomatedNode } from './nodes/AutomatedNode.jsx';
import { EndNode } from './nodes/EndNode.jsx';
// 3. Register Custom Nodes
const nodeTypes = {
  Start: StartNode,
  Task: TaskNode,
  Approval: ApprovalNode,
  Automated: AutomatedNode,
  End: EndNode,
};

let id = 0;
const getId = () => `node_${id++}`;

const WorkflowCanvas = () => {
  const reactFlowWrapper = useRef(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);

  const [simulationLogs, setSimulationLogs] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [automationsList, setAutomationsList] = useState([]);

  useEffect(() => {
    fetchAutomations().then(data => setAutomationsList(data));
  }, []);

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

      let defaultData = { title: `New ${type}`, nodeType: type };
      if (type === 'Start') defaultData = { ...defaultData, metadata: '' };
      if (type === 'Task') defaultData = { ...defaultData, description: '', assignee: '', dueDate: '' };
      if (type === 'Approval') defaultData = { ...defaultData, approverRole: 'Manager', autoApproveThreshold: 0 };
      if (type === 'Automated') defaultData = { ...defaultData, actionId: '', actionParams: '' };
      if (type === 'End') defaultData = { ...defaultData, endMessage: '', summaryFlag: false };

      const newNode = {
        id: getId(),
        type: type, 
        position,
        data: defaultData,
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

  const handleSimulate = async () => {
    setIsSimulating(true);
    setSimulationLogs(['Serializing workflow structure...']);
    try {
      const response = await simulateWorkflow({ nodes, edges });
      setSimulationLogs(response.logs);
    } catch (error) {
      setSimulationLogs(['System error during simulation.']);
    } finally {
      setIsSimulating(false);
    }
  };

  const inputStyle = { border: '1px solid #ccc', padding: '6px', borderRadius: '4px', fontSize: '14px', width: '100%' };
  const labelStyle = { fontSize: '12px', fontWeight: 'bold', color: '#4b5563', marginBottom: '4px' };
  const sidebarItemStyle = { padding: '10px 15px', borderRadius: '8px', border: '2px solid', fontSize: '12px', fontWeight: 'bold', textAlign: 'center', cursor: 'grab', marginBottom: '8px' };

  return (
    <div className="flex h-screen w-screen bg-gray-50 font-sans overflow-hidden">
      
      {/* LEFT: Sidebar */}
      {/* LEFT: Sidebar */}
      <aside className="w-64 bg-white p-4 flex flex-col gap-3 z-10 shadow-sm" style={{ borderRight: '1px solid #e5e7eb' }}>
        <h2 className="text-lg font-bold text-gray-800">Components</h2>
        <p className="text-xs text-gray-500 mb-2">Drag to canvas</p>
        <div onDragStart={(e) => onDragStart(e, 'Start')} draggable style={{...sidebarItemStyle, borderColor: '#3b82f6', background: '#eff6ff', borderRadius: '50px'}}>Start Node</div>
        <div onDragStart={(e) => onDragStart(e, 'Task')} draggable style={{...sidebarItemStyle, borderColor: '#22c55e', background: '#f0fdf4'}}>Task Node</div>
        <div onDragStart={(e) => onDragStart(e, 'Approval')} draggable style={{...sidebarItemStyle, borderColor: '#a855f7', background: '#faf5ff'}}>Approval Node</div>
        <div onDragStart={(e) => onDragStart(e, 'Automated')} draggable style={{...sidebarItemStyle, borderColor: '#f97316', background: '#fff7ed'}}>Automated Step</div>
        <div onDragStart={(e) => onDragStart(e, 'End')} draggable style={{...sidebarItemStyle, borderColor: '#ef4444', background: '#fef2f2', borderRadius: '50px'}}>End Node</div>
      </aside>

      {/* CENTER: Canvas */}
      <main className="flex-1 relative bg-gray-50" ref={reactFlowWrapper} style={{ height: '100vh' }}>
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
          nodeTypes={nodeTypes} 
          fitView
        >
          <Controls />
          <Background color="#ccc" gap={16} variant="dots" />
          
          <Panel position="top-right" style={{ background: 'white', padding: '15px', border: '1px solid #e5e7eb', borderRadius: '8px', width: '280px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', fontWeight: 'bold' }}>Workflow Sandbox</h3>
            <button 
              onClick={handleSimulate}
              disabled={isSimulating}
              style={{ width: '100%', padding: '8px', background: isSimulating ? '#94a3b8' : '#2563eb', color: 'white', border: 'none', borderRadius: '4px', cursor: isSimulating ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}
            >
              {isSimulating ? 'Running...' : '▶ Run / Simulate API'}
            </button>
            {simulationLogs.length > 0 && (
              <div style={{ marginTop: '10px', background: '#1e293b', color: '#10b981', padding: '10px', borderRadius: '4px', maxHeight: '150px', overflowY: 'auto', fontSize: '12px', fontFamily: 'monospace' }}>
                {simulationLogs.map((log, index) => (
                  <div key={index} style={{ marginBottom: '4px', color: log.includes('Error') ? '#ef4444' : '#10b981' }}>{log}</div>
                ))}
              </div>
            )}
          </Panel>
        </ReactFlow>
      </main>

      {/* RIGHT: Dynamic Config Panel */}
      <aside className="w-80 bg-white p-4 flex flex-col z-10 shadow-sm overflow-y-auto" style={{ borderLeft: '1px solid #e5e7eb', width: '320px' }}>
        <h2 className="text-lg font-bold border-b pb-2 mb-4 text-gray-800">Node Properties</h2>
        
        {selectedNode ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ padding: '4px 8px', background: '#f3f4f6', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', display: 'inline-block', width: 'fit-content' }}>
              Type: {selectedNode.data.nodeType}
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={labelStyle}>Title <span style={{color:'red'}}>*</span></label>
              <input value={selectedNode.data.title || ''} onChange={(e) => updateNodeData('title', e.target.value)} style={inputStyle} />
            </div>

            {selectedNode.data.nodeType === 'Start' && (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label style={labelStyle}>Optional Metadata (JSON)</label>
                <textarea rows={3} placeholder='{"source": "Portal"}' value={selectedNode.data.metadata || ''} onChange={(e) => updateNodeData('metadata', e.target.value)} style={inputStyle} />
              </div>
            )}

            {selectedNode.data.nodeType === 'Task' && (
              <>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <label style={labelStyle}>Assignee</label>
                  <input placeholder="e.g. John Doe" value={selectedNode.data.assignee || ''} onChange={(e) => updateNodeData('assignee', e.target.value)} style={inputStyle} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <label style={labelStyle}>Due Date</label>
                  <input type="date" value={selectedNode.data.dueDate || ''} onChange={(e) => updateNodeData('dueDate', e.target.value)} style={inputStyle} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <label style={labelStyle}>Description</label>
                  <textarea rows={3} value={selectedNode.data.description || ''} onChange={(e) => updateNodeData('description', e.target.value)} style={inputStyle} />
                </div>
              </>
            )}

            {selectedNode.data.nodeType === 'Approval' && (
              <>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <label style={labelStyle}>Approver Role</label>
                  <select value={selectedNode.data.approverRole || 'Manager'} onChange={(e) => updateNodeData('approverRole', e.target.value)} style={inputStyle}>
                    <option value="Manager">Manager</option>
                    <option value="HRBP">HRBP</option>
                    <option value="Director">Director</option>
                  </select>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <label style={labelStyle}>Auto-approve Threshold (Days)</label>
                  <input type="number" min="0" value={selectedNode.data.autoApproveThreshold || 0} onChange={(e) => updateNodeData('autoApproveThreshold', parseInt(e.target.value))} style={inputStyle} />
                </div>
              </>
            )}

            {selectedNode.data.nodeType === 'Automated' && (
              <>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <label style={labelStyle}>Select API Action</label>
                  <select value={selectedNode.data.actionId || ''} onChange={(e) => updateNodeData('actionId', e.target.value)} style={inputStyle}>
                    <option value="">-- Choose an action --</option>
                    {automationsList.map(action => (
                      <option key={action.id} value={action.id}>{action.label}</option>
                    ))}
                  </select>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <label style={labelStyle}>Action Params</label>
                  <input placeholder="{ 'to': 'user' }" value={selectedNode.data.actionParams || ''} onChange={(e) => updateNodeData('actionParams', e.target.value)} style={inputStyle} />
                </div>
              </>
            )}

            {selectedNode.data.nodeType === 'End' && (
              <>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <label style={labelStyle}>End Message</label>
                  <input placeholder="Complete." value={selectedNode.data.endMessage || ''} onChange={(e) => updateNodeData('endMessage', e.target.value)} style={inputStyle} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '10px' }}>
                  <input type="checkbox" checked={selectedNode.data.summaryFlag || false} onChange={(e) => updateNodeData('summaryFlag', e.target.checked)} style={{ width: '16px', height: '16px' }} />
                  <label style={labelStyle}>Generate Summary Report Flag</label>
                </div>
              </>
            )}

          </div>
        ) : (
          <p className="text-sm text-gray-500 italic mt-4 text-center">Select a node on the canvas to configure it.</p>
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