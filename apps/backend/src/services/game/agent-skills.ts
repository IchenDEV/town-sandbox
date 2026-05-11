export interface AgentSkills {
  level: number;        // 0.5 - 2.0
  experience: number;  // 累计经验
  specialty: string;    // 专业领域
}

const LEVEL_UP_THRESHOLD = 100; // 升一级需要的经验

/**
 * Agent 技能服务 - 差异化工资系统
 * 通过工作经验积累提升技能等级，增加工资收入
 */
export class AgentSkillsService {
  /**
   * 添加经验值（工作后调用）
   */
  addExperience(agent: { skills: AgentSkills }, hoursWorked: number): void {
    const expGained = hoursWorked * 10; // 每小时获得 10 经验
    agent.skills.experience += expGained;

    // 升级检查
    while (
      agent.skills.level < 2.0 &&
      agent.skills.experience >= agent.skills.level * LEVEL_UP_THRESHOLD
    ) {
      agent.skills.level = Math.min(2.0, Number((agent.skills.level + 0.1).toFixed(1)));
    }
  }

  /**
   * 获取技能乘数（用于工资计算）
   */
  getSkillMultiplier(agent: { skills: AgentSkills }): number {
    return agent.skills.level;
  }

  /**
   * 初始化新 Agent 的技能
   */
  initializeSkills(specialty: string = 'general'): AgentSkills {
    return {
      level: 1.0,
      experience: 0,
      specialty
    };
  }

  /**
   * 获取技能等级对应的收入加成
   */
  getLevelBonus(level: number): number {
    return (level - 1) * 50; // 每 0.1 级额外获得 5 金币时薪
  }
}

export const agentSkillsService = new AgentSkillsService();
