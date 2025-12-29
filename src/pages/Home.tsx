import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Brain, Heart, TrendingUp, Lock, Eye, CheckCircle, ArrowRight } from 'lucide-react';
import Button from '../components/shared/Button';

export default function Home() {
  const features = [
    {
      icon: <Brain className="w-8 h-8" />,
      title: 'Multi-Signal Analysis',
      description: 'AI examines voice patterns, text communication, and behavioral trends to detect early warning signs.'
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: 'Early Detection',
      description: 'Identifies concerning patterns 2-3 weeks before clinical symptoms typically appear.'
    },
    {
      icon: <Heart className="w-8 h-8" />,
      title: 'Gentle Interventions',
      description: 'Personalized recommendations for grounding exercises or professional support when needed.'
    }
  ];

  const howItWorks = [
    {
      step: '1',
      title: 'Connect',
      description: '5-minute onboarding to understand your baseline patterns'
    },
    {
      step: '2',
      title: 'Monitor',
      description: 'Regular check-ins through voice and chat interfaces'
    },
    {
      step: '3',
      title: 'Analyze',
      description: 'AI detects subtle changes in patterns over time'
    },
    {
      step: '4',
      title: 'Intervene',
      description: 'Receive alerts and personalized recommendations'
    }
  ];

  const trustPoints = [
    'HIPAA compliant with end-to-end encryption',
    'Responsible AI with explainable decisions',
    'Complete data control and deletion options',
    'Privacy-first design'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      <nav className="fixed top-0 w-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-md shadow-sm z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Shield className="w-8 h-8 text-cyan-600" />
              <span className="text-xl font-display font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
                SENTINEL
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/login">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link to="/signup">
                <Button>Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-16">
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            <h1 className="text-5xl md:text-6xl font-display font-bold mb-6 bg-gradient-to-r from-cyan-600 via-blue-600 to-blue-700 bg-clip-text text-transparent">
              Detect Silent Depression Before It's Too Late
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
              An intelligent early-warning system that detects patterns of social withdrawal and mental health drift weeks before they become critical.
            </p>
            <div className="flex gap-4 justify-center">
              <Link to="/signup">
                <Button size="lg" className="gap-2">
                  Start Free Trial <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="outline">
                  Learn More
                </Button>
              </Link>
            </div>
            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
              14-day free trial. No credit card required.
            </p>
          </motion.div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold text-center mb-16">
              How Sentinel Works
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow"
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center text-white mb-6">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-display font-semibold mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        <section className="bg-gray-100 dark:bg-gray-800 py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-center mb-16">
              The Process
            </h2>
            <div className="grid md:grid-cols-4 gap-8">
              {howItWorks.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="text-center"
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-display font-semibold mb-2">
                    {item.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    {item.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-white dark:bg-gray-800 rounded-3xl p-12 shadow-2xl"
          >
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Lock className="w-6 h-6 text-cyan-600" />
                  <Eye className="w-6 h-6 text-cyan-600" />
                </div>
                <h2 className="text-3xl md:text-4xl font-display font-bold mb-6">
                  Trust & Transparency
                </h2>
                <p className="text-gray-600 dark:text-gray-300 mb-6">
                  Your mental health data is sensitive. We take privacy and security seriously with enterprise-grade protection and transparent AI decisions.
                </p>
                <div className="space-y-3">
                  {trustPoints.map((point, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700 dark:text-gray-300">{point}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="relative">
                <div className="aspect-square bg-gradient-to-br from-cyan-100 to-blue-100 dark:from-cyan-900/30 dark:to-blue-900/30 rounded-3xl flex items-center justify-center">
                  <Shield className="w-32 h-32 text-cyan-600 animate-float" />
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-6">
              Ready to Get Started?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
              Join thousands who are taking proactive steps toward better mental health.
            </p>
            <Link to="/signup">
              <Button size="lg" className="gap-2">
                Start Your Free Trial <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </motion.div>
        </section>
      </main>

      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center gap-2 mb-4 md:mb-0">
              <Shield className="w-6 h-6 text-cyan-500" />
              <span className="text-lg font-display font-bold text-white">SENTINEL</span>
            </div>
            <p className="text-sm text-gray-400">
              Built with privacy-first principles and responsible AI
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
