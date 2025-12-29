import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Brain, TrendingUp, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import Button from '../components/shared/Button';
import Card from '../components/shared/Card';
import Badge from '../components/shared/Badge';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { getRiskLevel, getRecommendations } from '../utils/riskAssessment';

interface PatternData {
  category: string;
  current: number;
  baseline: number;
}

export default function Insights() {
  const { user } = useAuth();
  const [riskScore, setRiskScore] = useState(35);
  const [loading, setLoading] = useState(true);
  const [patterns, setPatterns] = useState<PatternData[]>([]);

  useEffect(() => {
    if (user) {
      loadInsightsData();
    }
  }, [user]);

  const loadInsightsData = async () => {
    try {
      const { data: assessments } = await supabase
        .from('risk_assessments')
        .select('*')
        .eq('user_id', user?.id)
        .order('assessment_date', { ascending: false })
        .limit(1);

      if (assessments && assessments.length > 0) {
        setRiskScore(assessments[0].risk_score);
      }

      const mockPatterns: PatternData[] = [
        { category: 'Sleep Quality', current: 65, baseline: 80 },
        { category: 'Social Interaction', current: 45, baseline: 70 },
        { category: 'Activity Level', current: 55, baseline: 75 },
        { category: 'Communication', current: 60, baseline: 85 },
        { category: 'Emotional Expression', current: 50, baseline: 72 }
      ];
      setPatterns(mockPatterns);

      setLoading(false);
    } catch (error) {
      console.error('Error loading insights:', error);
      setLoading(false);
    }
  };

  const riskLevel = getRiskLevel(riskScore);
  const recommendations = getRecommendations(riskScore);

  const keyFindings = [
    {
      type: 'warning',
      title: 'Decreased Social Engagement',
      description: '28% reduction in social interactions over the past 2 weeks compared to baseline'
    },
    {
      type: 'info',
      title: 'Sleep Pattern Changes',
      description: 'Sleep quality has decreased by 18%, with later bedtimes and more fragmented sleep'
    },
    {
      type: 'positive',
      title: 'Consistent Check-ins',
      description: 'You\'ve maintained regular check-ins, which helps us better understand your patterns'
    }
  ];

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
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading insights...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="space-y-6"
        >
          <motion.div variants={item}>
            <div className="flex items-center gap-3 mb-2">
              <Brain className="w-8 h-8 text-cyan-600" />
              <h1 className="text-3xl font-display font-bold">Insights & Analysis</h1>
            </div>
            <p className="text-gray-600 dark:text-gray-400">
              Understanding your behavioral patterns and mental wellness trends
            </p>
          </motion.div>

          <motion.div variants={item}>
            <Card>
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-semibold mb-2">Current Assessment</h2>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Based on your recent activity and patterns
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-4xl font-bold text-cyan-600 mb-1">{riskScore}</div>
                  <Badge
                    variant={
                      riskLevel.level === 'low'
                        ? 'success'
                        : riskLevel.level === 'medium'
                        ? 'warning'
                        : 'danger'
                    }
                  >
                    {riskLevel.label}
                  </Badge>
                </div>
              </div>
              <div className={`mt-4 p-4 rounded-lg ${riskLevel.bgColor}`}>
                <p className={`text-sm ${riskLevel.color}`}>{riskLevel.description}</p>
              </div>
            </Card>
          </motion.div>

          <motion.div variants={item}>
            <Card>
              <h2 className="text-xl font-semibold mb-4">Behavioral Pattern Analysis</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                Comparison of current patterns vs. your baseline over the past 30 days
              </p>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={patterns}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="category"
                    stroke="#9ca3af"
                    angle={-15}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis stroke="#9ca3af" domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="baseline" fill="#94a3b8" name="Baseline" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="current" fill="#06b6d4" name="Current" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </motion.div>

          <motion.div variants={item}>
            <Card>
              <h2 className="text-xl font-semibold mb-4">Key Findings</h2>
              <div className="space-y-4">
                {keyFindings.map((finding, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border ${
                      finding.type === 'warning'
                        ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
                        : finding.type === 'positive'
                        ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                        : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {finding.type === 'warning' ? (
                        <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                      ) : finding.type === 'positive' ? (
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      ) : (
                        <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      )}
                      <div>
                        <h3 className="font-semibold mb-1">{finding.title}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {finding.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>

          <motion.div variants={item}>
            <Card>
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-6 h-6 text-cyan-600" />
                <h2 className="text-xl font-semibold">Personalized Recommendations</h2>
              </div>
              <div className="space-y-3">
                {recommendations.map((recommendation, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                  >
                    <div className="w-6 h-6 bg-cyan-500 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                      {index + 1}
                    </div>
                    <p className="text-gray-700 dark:text-gray-300">{recommendation}</p>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>

          <motion.div variants={item}>
            <Card className="bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-900/20 dark:to-blue-900/20 border-2 border-cyan-200 dark:border-cyan-800">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-cyan-500 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Brain className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">How We Analyze Your Data</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    Our AI system examines multiple behavioral signals including communication patterns,
                    emotional expression, sleep quality, and social engagement. We compare these against
                    your personal baseline to detect meaningful changes over time.
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    All analysis is performed with privacy-preserving techniques, and your data never
                    leaves our secure, encrypted systems.
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div variants={item} className="text-center">
            <Link to="/dashboard">
              <Button size="lg">Return to Dashboard</Button>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
