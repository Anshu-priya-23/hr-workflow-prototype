// src/api.js

export const fetchAutomations = async () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: "send_email", label: "Send Email", params: ["to", "subject"] },
        { id: "generate_doc", label: "Generate Document", params: ["template", "recipient"] },
        { id: "slack_msg", label: "Send Slack Message", params: ["channel", "message"] }
      ]);
    }, 400); 
  });
};

export const simulateWorkflow = async (workflowData) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const hasStart = workflowData.nodes.some(n => n.type === 'startNode' || n.data.nodeType === 'Start');
      if (!hasStart) {
        resolve({ status: 'error', logs: ['Error: Workflow must have a Start Node.'] });
        return;
      }
      
      const logs = workflowData.nodes.map((node, index) => 
        `Step ${index + 1}: Executed [${node.data.nodeType}] - ${node.data.title || 'Untitled'}`
      );
      logs.push("Workflow execution completed successfully.");
      
      resolve({ status: 'success', logs });
    }, 800);
  });
};