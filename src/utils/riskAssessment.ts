export interface RiskLevel {
  level: 'low' | 'medium' | 'high' | 'critical';
  label: string;
  color: string;
  bgColor: string;
  description: string;
}

export function getRiskLevel(score: number): RiskLevel {
  if (score >= 75) {
    return {
      level: 'critical',
      label: 'Critical',
      color: 'text-red-700',
      bgColor: 'bg-red-100 dark:bg-red-900',
      description: 'Immediate attention recommended'
    };
  } else if (score >= 50) {
    return {
      level: 'high',
      label: 'High',
      color: 'text-orange-700',
      bgColor: 'bg-orange-100 dark:bg-orange-900',
      description: 'Professional consultation suggested'
    };
  } else if (score >= 25) {
    return {
      level: 'medium',
      label: 'Moderate',
      color: 'text-yellow-700',
      bgColor: 'bg-yellow-100 dark:bg-yellow-900',
      description: 'Continue monitoring'
    };
  } else {
    return {
      level: 'low',
      label: 'Low',
      color: 'text-green-700',
      bgColor: 'bg-green-100 dark:bg-green-900',
      description: 'Healthy patterns detected'
    };
  }
}

export function calculateTrend(data: number[]): 'up' | 'down' | 'stable' {
  if (data.length < 2) return 'stable';

  const recent = data.slice(-3);
  const earlier = data.slice(-6, -3);

  if (earlier.length === 0) return 'stable';

  const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
  const earlierAvg = earlier.reduce((a, b) => a + b, 0) / earlier.length;

  const diff = recentAvg - earlierAvg;

  if (Math.abs(diff) < 5) return 'stable';
  return diff > 0 ? 'up' : 'down';
}

export function getRecommendations(score: number): string[] {
  const riskLevel = getRiskLevel(score);

  const recommendations: Record<string, string[]> = {
    critical: [
      'Please contact a mental health professional immediately',
      'Reach out to your support network',
      'Consider visiting an emergency room if you feel unsafe',
      'Call a crisis helpline: 988 (US)'
    ],
    high: [
      'Schedule an appointment with a mental health professional',
      'Increase frequency of check-ins',
      'Practice grounding exercises daily',
      'Maintain connection with trusted friends or family'
    ],
    medium: [
      'Continue regular monitoring',
      'Practice self-care activities',
      'Maintain healthy sleep schedule',
      'Consider talking to someone you trust'
    ],
    low: [
      'Keep up your current wellness practices',
      'Continue regular check-ins',
      'Stay connected with your support network',
      'Maintain healthy lifestyle habits'
    ]
  };

  return recommendations[riskLevel.level];
}
