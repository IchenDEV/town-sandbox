import { describe, it, expect } from 'vitest';
import {
  activityIcons,
  getActivityIcon,
  locationIcons,
  getAgentAvatar,
  getPersonIcon,
} from '../src/constants/icons';

describe('activity-icons', () => {
  it('should have all required activity icons', () => {
    expect(activityIcons).toHaveProperty('work');
    expect(activityIcons).toHaveProperty('purchase');
    expect(activityIcons).toHaveProperty('sale');
    expect(activityIcons).toHaveProperty('move');
    expect(activityIcons).toHaveProperty('broadcast');
    expect(activityIcons).toHaveProperty('eat');
    expect(activityIcons).toHaveProperty('sleep');
    expect(activityIcons).toHaveProperty('default');
  });

  it('should return correct icon for work action', () => {
    const icon = getActivityIcon('work');
    expect(icon).toContain('<svg');
    expect(icon).toContain('viewBox="0 0 24 24"');
  });

  it('should return correct icon for purchase action', () => {
    const icon = getActivityIcon('purchase');
    expect(icon).toContain('<svg');
  });

  it('should return correct icon for sale action', () => {
    const icon = getActivityIcon('sale');
    expect(icon).toContain('<svg');
  });

  it('should return correct icon for move action', () => {
    const icon = getActivityIcon('move');
    expect(icon).toContain('<svg');
  });

  it('should return correct icon for broadcast action', () => {
    const icon = getActivityIcon('broadcast');
    expect(icon).toContain('<svg');
  });

  it('should return correct icon for eat action', () => {
    const icon = getActivityIcon('eat');
    expect(icon).toContain('<svg');
  });

  it('should return correct icon for sleep action', () => {
    const icon = getActivityIcon('sleep');
    expect(icon).toContain('<svg');
  });

  it('should return default icon for unknown action', () => {
    const icon = getActivityIcon('unknown_action');
    expect(icon).toBe(activityIcons.default);
  });

  it('should handle case-insensitive action names', () => {
    const iconUpper = getActivityIcon('WORK');
    const iconLower = getActivityIcon('work');
    expect(iconUpper).toBe(iconLower);
  });

  it('should match partial action names', () => {
    const icon = getActivityIcon('working');
    expect(icon).toBe(activityIcons.work);
  });
});

describe('location-icons', () => {
  it('should have all required location icons', () => {
    expect(locationIcons).toHaveProperty('town_square');
    expect(locationIcons).toHaveProperty('cafe');
    expect(locationIcons).toHaveProperty('park');
    expect(locationIcons).toHaveProperty('bank');
    expect(locationIcons).toHaveProperty('shop');
    expect(locationIcons).toHaveProperty('residential');
    expect(locationIcons).toHaveProperty('hospital');
    expect(locationIcons).toHaveProperty('restaurant');
    expect(locationIcons).toHaveProperty('gym');
    expect(locationIcons).toHaveProperty('school');
    expect(locationIcons).toHaveProperty('library');
    expect(locationIcons).toHaveProperty('theater');
    expect(locationIcons).toHaveProperty('market');
    expect(locationIcons).toHaveProperty('police');
    expect(locationIcons).toHaveProperty('real_estate');
    expect(locationIcons).toHaveProperty('stock_exchange');
    expect(locationIcons).toHaveProperty('job_center');
    expect(locationIcons).toHaveProperty('default');
  });

  it('should return valid SVG for each icon', () => {
    Object.values(locationIcons).forEach((icon) => {
      expect(icon).toContain('<svg');
      expect(icon).toContain('viewBox="0 0 64 64"');
    });
  });
});

describe('agent-icons', () => {
  it('getAgentAvatar should return valid SVG', () => {
    const icon = getAgentAvatar('agent-1');
    expect(icon).toContain('<svg');
    expect(icon).toContain('viewBox="0 0 64 64"');
  });

  it('getAgentAvatar should generate consistent avatars for same agent ID', () => {
    const icon1 = getAgentAvatar('agent-1');
    const icon2 = getAgentAvatar('agent-1');
    expect(icon1).toBe(icon2);
  });

  it('getAgentAvatar should generate different avatars for different agent IDs', () => {
    const icon1 = getAgentAvatar('agent-1');
    const icon2 = getAgentAvatar('agent-2');
    expect(icon1).not.toBe(icon2);
  });

  it('getPersonIcon should return valid SVG', () => {
    const icon = getPersonIcon();
    expect(icon).toContain('<svg');
    expect(icon).toContain('viewBox="0 0 64 64"');
    expect(icon).toContain('currentColor');
  });
});
