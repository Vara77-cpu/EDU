import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { ScrollArea } from '../components/ui/scroll-area';
import { 
  Sparkles, Send, Bot, User, Loader2, MessageCircle, Trash2
} from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AITutorPage() {
  const { user, token } = useAuth();
  const { theme, mode } = useTheme();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    // Add welcome message based on mode
    const welcomeMessages = {
      kids: "Hi there, little learner! I'm EduBuddy, your fun learning friend! Ask me anything - I love helping you discover cool stuff! What would you like to learn today?",
      adults: "Hello! I'm EduGuide, your academic AI assistant. I'm here to help you with coursework, explain complex topics, and provide study guidance. What subject can I help you with?",
      professionals: "Welcome to EduPro AI. I provide concise, data-driven insights for professional development. How can I assist with your learning objectives?"
    };
    
    setMessages([{
      role: 'assistant',
      content: welcomeMessages[mode],
      timestamp: new Date().toISOString()
    }]);
  }, [mode]);

  useEffect(() => {
    // Scroll to bottom on new messages
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = {
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      };
      
      const res = await fetch(`${API}/chat`, {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          message: userMessage.content,
          mode
        })
      });

      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: data.response,
          timestamp: new Date().toISOString()
        }]);
      } else {
        throw new Error('Failed to get response');
      }
    } catch (error) {
      toast.error('AI service temporarily unavailable');
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "I'm sorry, I'm having trouble connecting right now. Please try again in a moment.",
        timestamp: new Date().toISOString(),
        error: true
      }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const clearChat = () => {
    const welcomeMessages = {
      kids: "Chat cleared! Ready for a fresh start - what would you like to learn about now?",
      adults: "Conversation reset. Feel free to start a new topic or continue with your studies.",
      professionals: "Session cleared. Ready for new inquiries."
    };
    
    setMessages([{
      role: 'assistant',
      content: welcomeMessages[mode],
      timestamp: new Date().toISOString()
    }]);
  };

  const suggestionsByMode = {
    kids: [
      "Tell me a fun fact about space!",
      "How do rainbows form?",
      "Why is the sky blue?",
      "Help me with my spelling"
    ],
    adults: [
      "Explain quantum physics basics",
      "Help me understand calculus derivatives",
      "Summarize World War II causes",
      "Tips for essay writing"
    ],
    professionals: [
      "Data science interview prep",
      "Leadership best practices",
      "Financial modeling techniques",
      "Machine learning fundamentals"
    ]
  };

  return (
    <div 
      className="min-h-screen pt-20 pb-4 px-4"
      style={{ backgroundColor: theme.background }}
      data-testid="ai-tutor-page"
    >
      <div 
        className="max-w-4xl mx-auto h-[calc(100vh-120px)] flex flex-col"
        style={{ 
          backgroundColor: theme.cardBg,
          borderRadius: theme.borderRadius,
          border: `1px solid ${theme.secondary}`
        }}
      >
        {/* Header */}
        <div 
          className="p-4 border-b flex items-center justify-between"
          style={{ borderColor: theme.secondary }}
        >
          <div className="flex items-center gap-3">
            <div 
              className="p-2 rounded-lg"
              style={{ backgroundColor: `${theme.primary}20` }}
            >
              <Sparkles size={24} color={theme.primary} />
            </div>
            <div>
              <h1 
                className="font-semibold"
                style={{ fontFamily: theme.headingFont }}
              >
                {mode === 'kids' && 'EduBuddy'}
                {mode === 'adults' && 'EduGuide'}
                {mode === 'professionals' && 'EduPro AI'}
              </h1>
              <p 
                className="text-xs opacity-60"
                style={{ fontFamily: theme.bodyFont }}
              >
                Powered by Gemini AI
              </p>
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={clearChat}
            style={{ color: theme.foreground }}
            data-testid="clear-chat-btn"
          >
            <Trash2 size={16} className="mr-1" />
            Clear
          </Button>
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          <div className="space-y-4">
            {messages.map((msg, i) => (
              <MessageBubble 
                key={i} 
                message={msg} 
                theme={theme}
                mode={mode}
              />
            ))}
            
            {loading && (
              <div className="flex items-center gap-2 text-sm opacity-70">
                <Loader2 size={16} className="animate-spin" />
                <span style={{ fontFamily: theme.bodyFont }}>
                  {mode === 'kids' ? 'Thinking...' : 'Generating response...'}
                </span>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Suggestions */}
        {messages.length <= 1 && (
          <div className="px-4 pb-2">
            <p 
              className="text-xs opacity-60 mb-2"
              style={{ fontFamily: theme.bodyFont }}
            >
              Try asking:
            </p>
            <div className="flex flex-wrap gap-2">
              {suggestionsByMode[mode].map((suggestion, i) => (
                <button
                  key={i}
                  onClick={() => setInput(suggestion)}
                  className="text-xs px-3 py-1.5 rounded-full hover:opacity-80 transition-opacity"
                  style={{ 
                    backgroundColor: `${theme.primary}15`,
                    color: theme.primary,
                    fontFamily: theme.bodyFont
                  }}
                  data-testid={`suggestion-${i}`}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <form 
          onSubmit={handleSubmit}
          className="p-4 border-t flex gap-2"
          style={{ borderColor: theme.secondary }}
        >
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === 'kids' 
                ? "Ask me anything!" 
                : "Type your question..."
            }
            disabled={loading}
            className="flex-1"
            style={{ 
              borderRadius: theme.borderRadius,
              backgroundColor: theme.background,
              borderColor: theme.secondary
            }}
            data-testid="chat-input"
          />
          <Button
            type="submit"
            disabled={!input.trim() || loading}
            style={{ 
              backgroundColor: theme.primary,
              color: mode === 'professionals' ? theme.foreground : '#fff',
              borderRadius: theme.borderRadius
            }}
            data-testid="send-btn"
          >
            <Send size={18} />
          </Button>
        </form>
      </div>
    </div>
  );
}

function MessageBubble({ message, theme, mode }) {
  const isUser = message.role === 'user';
  
  return (
    <div 
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
      data-testid={`message-${message.role}`}
    >
      <div 
        className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ 
          backgroundColor: isUser ? theme.primary : `${theme.accent}30`
        }}
      >
        {isUser ? (
          <User size={16} color={mode === 'professionals' ? theme.foreground : '#fff'} />
        ) : (
          <Bot size={16} color={theme.accent} />
        )}
      </div>
      
      <div 
        className={`max-w-[80%] p-3 ${isUser ? 'text-right' : ''}`}
        style={{ 
          backgroundColor: isUser ? theme.primary : theme.secondary,
          color: isUser 
            ? (mode === 'professionals' ? theme.foreground : '#fff')
            : theme.foreground,
          borderRadius: theme.borderRadius,
          fontFamily: theme.bodyFont
        }}
      >
        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        <p 
          className="text-xs mt-1 opacity-50"
        >
          {new Date(message.timestamp).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </p>
      </div>
    </div>
  );
}
