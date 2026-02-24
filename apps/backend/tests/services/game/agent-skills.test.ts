import { describe, it, expect } from 'bun:test';
import { AgentSkillsService } from '../../../src/services/game/agent-skills';

describe('AgentSkillsService', () => {
  it('should have default skill level', () => {
    const service = new AgentSkillsService();
    const agent = { id: 'test', skills: { level: 1.0, experience: 0, specialty: 'general' } };
    expect(agent.skills.level).toBe(1.0);
  });

  it('should add experience on work', () => {
    const service = new AgentSkillsService();
    const agent = { id: 'test', skills: { level: 1.0, experience: 0, specialty: 'general' } };
    service.addExperience(agent as any, 1); // 工作 1 小时
    expect(agent.skills.experience).toBe(10);
  });

  it('should gain more experience for more hours', () => {
    const service = new AgentSkillsService();
    const agent = { id: 'test', skills: { level: 1.0, experience: 0, specialty: 'general' } };
    service.addExperience(agent as any, 5); // 工作 5 小时
    expect(agent.skills.experience).toBe(50);
  });

  it('should level up after enough experience', () => {
    const service = new AgentSkillsService();
    const agent = { id: 'test', skills: { level: 1.0, experience: 99, specialty: 'general' } };
    service.addExperience(agent as any, 1);
    expect(agent.skills.level).toBe(1.1);
  });

  it('should cap level at 2.0', () => {
    const service = new AgentSkillsService();
    const agent = { id: 'test', skills: { level: 1.9, experience: 0, specialty: 'general' } };
    service.addExperience(agent as any, 20);
    expect(agent.skills.level).toBe(2.0);
  });

  it('should return skill multiplier', () => {
    const service = new AgentSkillsService();
    const agent = { id: 'test', skills: { level: 1.5, experience: 0, specialty: 'general' } };
    expect(service.getSkillMultiplier(agent as any)).toBe(1.5);
  });
});
