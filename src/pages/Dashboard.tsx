import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Shield,
  LogOut,
  MessageSquare,
  Mic,
  Eye,
  TrendingUp,
  TrendingDown,
  Minus,
  AlertTriangle,
  Activity,
  User
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Button from '../components/shared/Button';
import Card from '../components/shared/Card';
import Badge from '../components/shared/Badge';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { getRiskLevel } from '../utils/riskAssessment';
import { formatRelativeTime } from '../utils/formatting';

interface TrendData {
  date: string;
  score: number;
}

interface Signal {
  name: string;
  score: number;
  trend: 'up' | 'down' | 'stable';
}

interface ActivityItem {
  id: string;
  type: string;
  description: string;
  created_at: string;
}

export default function Dashboard() {
  const { user, profile, signOut } = useAuth();
  const [riskScore, setRiskScore] = useState(35);
  const [trendData, setTrendData] = useState<TrendData[]>([]);
  const [signals, setSignals] = useState<Signal[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      const { data: assessments } = await supabase
        .from('risk_assessments')
        .select('*')
        .eq('user_id', user?.id)
        .order('assessment_date', { ascending: false })
        .limit(7);

      if (assessments && assessments.length > 0) {
        setRiskScore(assessments[0].risk_score);

        const chartData = assessments.reverse().map((a) => ({
          date: new Date(a.assessment_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          score: a.risk_score
        }));
        setTrendData(chartData);

        const latestSignals: Signal[] = [
          {
            name: 'Voice Analysis',
            score: assessments[0].voice_analysis_score || 0,
            trend: 'stable' as const
          },
          {
            name: 'Text Patterns',
            score: assessments[0].text_pattern_score || 0,
            trend: 'down' as const
          },
          {
            name: 'Social Engagement',
            score: assessments[0].social_engagement_score || 0,
            trend: 'up' as const
          }
        ];
        setSignals(latestSignals);
      } else {
        const mockData: TrendData[] = [
          { date: 'Dec 22', score: 32 },
          { date: 'Dec 23', score: 28 },
          { date: 'Dec 24', score: 35 },
          { date: 'Dec 25', score: 30 },
          { date: 'Dec 26', score: 38 },
          { date: 'Dec 27', score: 33 },
          { date: 'Dec 28', score: 35 }
        ];
        setTrendData(mockData);

        const mockSignals: Signal[] = [
          { name: 'Voice Analysis', score: 42, trend: 'stable' },
          { name: 'Text Patterns', score: 28, trend: 'down' },
          { name: 'Social Engagement', score: 35, trend: 'up' }
        ];
        setSignals(mockSignals);
      }

      const { data: userActivities } = await supabase
        .from('user_activities')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (userActivities && userActivities.length > 0) {
        setActivities(userActivities);
      } else {
        const mockActivities: ActivityItem[] = [
          { id: '1', type: 'voice', description: 'Completed voice check-in', created_at: new Date(Date.now() - 3600000).toISOString() },
          { id: '2', type: 'chat', description: 'Chat session completed', created_at: new Date(Date.now() - 7200000).toISOString() },
          { id: '3', type: 'insight', description: 'Viewed detailed insights', created_at: new Date(Date.now() - 86400000).toISOString() }
        ];
        setActivities(mockActivities);
      }

      setLoading(false);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setLoading(false);
    }
  };

  const riskLevel = getRiskLevel(riskScore);

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-red-600" />;
      case 'down':
        return <TrendingDown className="w-4 h-4 text-green-600" />;
      default:
        return <Minus className="w-4 h-4 text-gray-600" />;
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'voice':
        return <Mic className="w-4 h-4" />;
      case 'chat':
        return <MessageSquare className="w-4 h-4" />;
      case 'insight':
        return <Eye className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="sticky top-0 bg-white dark:bg-gray-800 shadow-sm z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Shield className="w-8 h-8 text-cyan-600" />
              <span className="text-xl font-display font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
                SENTINEL
              </span>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {profile?.full_name || 'User'}
                </span>
              </div>
              <Button variant="ghost" onClick={signOut} className="gap-2">
                <LogOut className="w-4 h-4" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="bg-yellow-50 dark:bg-yellow-900/20 border-b border-yellow-200 dark:border-yellow-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              <strong>Disclaimer:</strong> This is not a medical diagnosis. SENTINEL detects behavioral patterns for early awareness.
            </p>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="space-y-6"
        >
          <motion.div variants={item}>
            <h1 className="text-3xl font-display font-bold mb-2">
              Welcome back, {profile?.full_name?.split(' ')[0] || 'there'}
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Here's your mental wellness overview
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-6">
            <motion.div variants={item} className="lg:col-span-1">
              <Card className="text-center">
                <h2 className="text-lg font-semibold mb-4">Current Risk Score</h2>
                <div className={`risk-indicator mx-auto ${riskLevel.bgColor}`}>
                  <div className="relative z-10">
                    <div className="text-4xl font-bold">{riskScore}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">out of 100</div>
                  </div>
                </div>
                <div className="mt-4">
                  <Badge variant={riskLevel.level === 'low' ? 'success' : riskLevel.level === 'medium' ? 'warning' : 'danger'}>
                    {riskLevel.label}
                  </Badge>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                    {riskLevel.description}
                  </p>
                </div>
              </Card>
            </motion.div>

            <motion.div variants={item} className="lg:col-span-2">
              <Card>
                <h2 className="text-lg font-semibold mb-4">7-Day Trend</h2>
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px'
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="#06b6d4"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorScore)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Card>
            </motion.div>
          </div>

          <motion.div variants={item}>
            <Card>
              <h2 className="text-lg font-semibold mb-4">Signal Breakdown</h2>
              <div className="grid md:grid-cols-3 gap-6">
                {signals.map((signal, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{signal.name}</p>
                      <p className="text-2xl font-bold mt-1">{signal.score}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      {getTrendIcon(signal.trend)}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-6">
            <motion.div variants={item}>
              <Card>
                <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
                <div className="space-y-3">
                  <Link to="/voice-session">
                    <Button variant="outline" className="w-full justify-start gap-3">
                      <Mic className="w-5 h-5" />
                      <div className="text-left">
                        <div className="font-medium">Voice Check-in</div>
                        <div className="text-xs text-gray-500">Quick emotional state recording</div>
                      </div>
                    </Button>
                  </Link>
                  <Link to="/chat-session">
                    <Button variant="outline" className="w-full justify-start gap-3">
                      <MessageSquare className="w-5 h-5" />
                      <div className="text-left">
                        <div className="font-medium">Chat Session</div>
                        <div className="text-xs text-gray-500">Talk about what's on your mind</div>
                      </div>
                    </Button>
                  </Link>
                  <Link to="/insights">
                    <Button variant="outline" className="w-full justify-start gap-3">
                      <Eye className="w-5 h-5" />
                      <div className="text-left">
                        <div className="font-medium">View Insights</div>
                        <div className="text-xs text-gray-500">Understand your patterns</div>
                      </div>
                    </Button>
                  </Link>
                </div>
              </Card>
            </motion.div>

            <motion.div variants={item}>
              <Card>
                <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
                <div className="space-y-3">
                  {activities.length > 0 ? (
                    activities.map((activity) => (
                      <div key={activity.id} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <div className="w-8 h-8 bg-cyan-100 dark:bg-cyan-900 rounded-lg flex items-center justify-center text-cyan-600">
                          {getActivityIcon(activity.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {activity.description}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            {formatRelativeTime(activity.created_at)}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                      No recent activity yet
                    </p>
                  )}
                </div>
              </Card>
            </motion.div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
