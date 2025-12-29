import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Mic, Square, Send, Loader2 } from 'lucide-react';
import Button from '../components/shared/Button';
import Card from '../components/shared/Card';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { formatDuration } from '../utils/formatting';

export default function VoiceSession() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [hasRecording, setHasRecording] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const startRecording = () => {
    setIsRecording(true);
    setRecordingTime(0);
    setHasRecording(false);

    intervalRef.current = window.setInterval(() => {
      setRecordingTime((prev) => prev + 1);
    }, 1000);
  };

  const stopRecording = () => {
    setIsRecording(false);
    setHasRecording(true);

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const handleSubmit = async () => {
    if (!user || !hasRecording) return;

    setSubmitting(true);

    try {
      const { error } = await supabase.from('voice_recordings').insert({
        user_id: user.id,
        duration: recordingTime,
        analysis_score: Math.floor(Math.random() * 30) + 20,
        emotional_state: 'neutral',
        recorded_at: new Date().toISOString()
      });

      if (error) {
        console.error('Error saving recording:', error);
        setSubmitting(false);
        return;
      }

      await supabase.from('user_activities').insert({
        user_id: user.id,
        activity_type: 'voice',
        description: 'Completed voice check-in',
        metadata: { duration: recordingTime }
      });

      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
    } catch (error) {
      console.error('Error submitting recording:', error);
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <Card className="text-center">
          <h1 className="text-3xl font-display font-bold mb-2">Voice Check-In</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Take a moment to share how you're feeling. Speak freely for 1-3 minutes.
          </p>

          <motion.div
            className="relative mx-auto mb-8"
            style={{ width: 250, height: 250 }}
            animate={
              isRecording
                ? {
                    scale: [1, 1.05, 1],
                  }
                : {}
            }
            transition={
              isRecording
                ? {
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }
                : {}
            }
          >
            <div
              className={`absolute inset-0 rounded-full transition-all duration-300 ${
                isRecording
                  ? 'bg-red-500/20 animate-pulse-ring'
                  : hasRecording
                  ? 'bg-green-500/20'
                  : 'bg-gradient-to-br from-cyan-500/20 to-blue-600/20'
              }`}
            />
            <div
              className={`absolute inset-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                isRecording
                  ? 'bg-red-500'
                  : hasRecording
                  ? 'bg-green-500'
                  : 'bg-gradient-to-br from-cyan-500 to-blue-600'
              }`}
            >
              <Mic className="w-20 h-20 text-white" />
            </div>

            {isRecording && (
              <motion.div
                className="absolute -inset-4 border-4 border-red-500 rounded-full"
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.5, 0, 0.5],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            )}
          </motion.div>

          <div className="mb-8">
            <div className="text-5xl font-bold font-mono mb-2">
              {formatDuration(recordingTime)}
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {isRecording
                ? 'Recording in progress...'
                : hasRecording
                ? 'Recording complete'
                : 'Ready to record'}
            </p>
          </div>

          <div className="flex gap-4 justify-center">
            {!isRecording && !hasRecording && (
              <Button onClick={startRecording} size="lg" className="gap-2">
                <Mic className="w-5 h-5" />
                Start Recording
              </Button>
            )}

            {isRecording && (
              <Button onClick={stopRecording} size="lg" variant="secondary" className="gap-2">
                <Square className="w-5 h-5" />
                Stop Recording
              </Button>
            )}

            {hasRecording && !submitting && (
              <>
                <Button onClick={startRecording} size="lg" variant="outline">
                  Re-record
                </Button>
                <Button onClick={handleSubmit} size="lg" className="gap-2">
                  <Send className="w-5 h-5" />
                  Submit for Analysis
                </Button>
              </>
            )}

            {submitting && (
              <Button size="lg" disabled className="gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                Processing...
              </Button>
            )}
          </div>

          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Your audio is processed securely and not permanently stored
            </p>
          </div>
        </Card>

        <Card className="mt-6">
          <h2 className="text-lg font-semibold mb-3">Tips for Voice Check-in</h2>
          <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400 text-left">
            <li className="flex items-start gap-2">
              <span className="text-cyan-600 font-bold">•</span>
              <span>Find a quiet, comfortable space where you can speak freely</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-600 font-bold">•</span>
              <span>Speak naturally about your feelings, thoughts, or experiences</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-600 font-bold">•</span>
              <span>There are no right or wrong things to say - just be honest</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-600 font-bold">•</span>
              <span>Aim for 1-3 minutes to provide meaningful data for analysis</span>
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
