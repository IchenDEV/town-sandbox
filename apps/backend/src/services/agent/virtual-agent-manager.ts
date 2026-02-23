// Tracks agents that have made recent API calls

export interface VirtualAgent {
  id: string;
  name: string;
  location: string;
  balance: number;
  lastSeen: number;
}

export type AgentLifecycleListener = (agent: VirtualAgent, event: 'online' | 'offline') => void;

class VirtualAgentManager {
  private agents: Map<string, VirtualAgent> = new Map();
  private ttl = 60000;
  private listeners: AgentLifecycleListener[] = [];

  onLifecycle(listener: AgentLifecycleListener): void {
    this.listeners.push(listener);
  }

  private emit(agent: VirtualAgent, event: 'online' | 'offline'): void {
    for (const fn of this.listeners) fn(agent, event);
  }

  touchVirtualAgent(agent: { id: string; name: string; location: string; balance: number }): void {
    const existing = this.agents.get(agent.id);
    const wasOnline = existing && (Date.now() - existing.lastSeen <= this.ttl);
    const va: VirtualAgent = { ...agent, lastSeen: Date.now() };
    this.agents.set(agent.id, va);
    if (!wasOnline) this.emit(va, 'online');
  }

  updateAgentLocation(agentId: string, location: string): void {
    const agent = this.agents.get(agentId);
    if (agent) {
      agent.location = location;
      agent.lastSeen = Date.now();
    }
  }

  getConnectedAgents(): VirtualAgent[] {
    const now = Date.now();
    for (const [id, agent] of this.agents) {
      if (now - agent.lastSeen > this.ttl) {
        this.agents.delete(id);
        this.emit(agent, 'offline');
      }
    }
    return Array.from(this.agents.values());
  }

  isAgentOnline(agentId: string): boolean {
    const agent = this.agents.get(agentId);
    if (!agent) return false;
    return Date.now() - agent.lastSeen <= this.ttl;
  }
}

export const virtualAgentManager = new VirtualAgentManager();
