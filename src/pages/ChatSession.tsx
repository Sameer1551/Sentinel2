import { useState, useEffect, useRef, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Send, Loader2, Bot, User } from 'lucide-react';
import Button from '../components/shared/Button';
import Card from '../components/shared/Card';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface Message {
  id: string;
  message: string;
  is_user: boolean;
  created_at: string;
}

export default function ChatSession() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    initializeSession();
  }, [user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const initializeSession = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('chat_sessions')
      .insert({
        user_id: user.id,
        session_start: new Date().toISOString(),
        message_count: 0
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating session:', error);
      return;
    }

    if (data) {
      setSessionId(data.id);

      const welcomeMessage: Message = {
        id: 'welcome',
        message: "Hello! I'm here to listen. How are you feeling today? Feel free to share what's on your mind.",
        is_user: false,
        created_at: new Date().toISOString()
      };
      setMessages([welcomeMessage]);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !user || !sessionId) return;

    const userMessage: Message = {
      id: `temp-${Date.now()}`,
      message: inputMessage,
      is_user: true,
      created_at: new Date().toISOString()
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);

    try {
      await supabase.from('chat_messages').insert({
        session_id: sessionId,
        user_id: user.id,
        message: inputMessage,
        is_user: true
      });

      await supabase
        .from('chat_sessions')
        .update({ message_count: messages.length + 1 })
        .eq('id', sessionId);

      await supabase.from('user_activities').insert({
        user_id: user.id,
        activity_type: 'chat',
        description: 'Sent a chat message'
      });

      setTimeout(() => {
        const responses = [
          "I hear you. That sounds challenging. Can you tell me more about how that makes you feel?",
          "Thank you for sharing that with me. Your feelings are valid. What's been the hardest part?",
          "I understand. It takes courage to open up. How long have you been experiencing this?",
          "That's an important insight. How has this been affecting your daily life?",
          "I appreciate you being open. What kind of support do you feel you need right now?"
        ];

        const botResponse: Message = {
          id: `bot-${Date.now()}`,
          message: responses[Math.floor(Math.random() * responses.length)],
          is_user: false,
          created_at: new Date().toISOString()
        };

        setMessages((prev) => [...prev, botResponse]);

        supabase.from('chat_messages').insert({
          session_id: sessionId,
          user_id: user.id,
          message: botResponse.message,
          is_user: false
        });

        setLoading(false);
      }, 1500);
    } catch (error) {
      console.error('Error sending message:', error);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <Card className="h-[calc(100vh-12rem)] flex flex-col">
          <div className="border-b border-gray-200 dark:border-gray-700 pb-4 mb-4">
            <h1 className="text-2xl font-display font-bold">Chat Session</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              A safe space to express your thoughts and feelings
            </p>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 mb-4">
            {messages.map((msg, index) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className={`flex gap-3 ${msg.is_user ? 'justify-end' : 'justify-start'}`}
              >
                {!msg.is_user && (
                  <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                )}
                <div
                  className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                    msg.is_user
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100'
                  }`}
                >
                  <p className="text-sm leading-relaxed">{msg.message}</p>
                </div>
                {msg.is_user && (
                  <div className="w-8 h-8 bg-gray-300 dark:bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  </div>
                )}
              </motion.div>
            ))}
            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex gap-3 justify-start"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-3">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Type your message..."
              disabled={loading}
              className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent dark:bg-gray-700 dark:text-white disabled:opacity-50"
            />
            <Button type="submit" disabled={loading || !inputMessage.trim()} className="gap-2">
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Send
                </>
              )}
            </Button>
          </form>

          <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-4">
            Your conversations are confidential and used only for pattern analysis
          </p>
        </Card>
      </div>
    </div>
  );
}
