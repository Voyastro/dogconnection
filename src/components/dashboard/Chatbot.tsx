import { useState, useEffect, useRef } from 'react';
import { Send, Bot, User } from 'lucide-react';
import { supabase, type ChatbotKeyword } from '../../lib/supabase';

type ChatbotProps = {
  userProfile: any;
};

type Message = {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: Date;
};

export default function Chatbot({ userProfile }: ChatbotProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Bonjour ! Je suis votre assistant virtuel DogConnection. Comment puis-je vous aider aujourd\'hui ?',
      isBot: true,
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [keywords, setKeywords] = useState<ChatbotKeyword[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadKeywords();
    loadChatHistory();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadKeywords = async () => {
    try {
      const { data } = await supabase
        .from('chatbot_keywords')
        .select('*')
        .eq('is_active', true);

      setKeywords(data || []);
    } catch (error) {
      console.error('Error loading keywords:', error);
    }
  };

  const loadChatHistory = async () => {
    if (!userProfile) return;

    try {
      const { data } = await supabase
        .from('chat_conversations')
        .select('*')
        .eq('user_id', userProfile.id)
        .order('created_at', { ascending: true })
        .limit(20);

      if (data && data.length > 0) {
        const historyMessages: Message[] = [];
        data.forEach(conv => {
          historyMessages.push({
            id: `user-${conv.id}`,
            text: conv.message,
            isBot: false,
            timestamp: new Date(conv.created_at),
          });
          historyMessages.push({
            id: `bot-${conv.id}`,
            text: conv.response,
            isBot: true,
            timestamp: new Date(conv.created_at),
          });
        });
        setMessages(prev => [...prev, ...historyMessages]);
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  };

  const findResponse = (userMessage: string): { response: string; keyword: string | null } => {
    const lowerMessage = userMessage.toLowerCase();

    for (const kw of keywords) {
      if (lowerMessage.includes(kw.keyword.toLowerCase())) {
        return { response: kw.response, keyword: kw.keyword };
      }
    }

    return {
      response: 'Je ne suis pas sûr de comprendre votre question. Voici ce que je peux vous aider à faire : consulter vos formations, réserver un rendez-vous, accéder à vos vidéos, ou obtenir de l\'aide. Vous pouvez aussi nous contacter directement à contact@caninedu.fr pour une assistance personnalisée.',
      keyword: null,
    };
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputMessage,
      isBot: false,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);

    const { response, keyword } = findResponse(inputMessage);

    const botMessage: Message = {
      id: (Date.now() + 1).toString(),
      text: response,
      isBot: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, botMessage]);

    if (userProfile) {
      try {
        await supabase.from('chat_conversations').insert({
          user_id: userProfile.id,
          message: inputMessage,
          response: response,
          matched_keyword: keyword,
        });
      } catch (error) {
        console.error('Error saving conversation:', error);
      }
    }

    setInputMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-[600px]">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Assistant Virtuel</h2>

      <div className="flex-1 overflow-y-auto space-y-4 mb-4 p-4 bg-gray-50 rounded-xl">
        {messages.map(message => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.isBot ? 'justify-start' : 'justify-end'}`}
          >
            {message.isBot && (
              <div className="bg-primary-600 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="w-5 h-5 text-white" />
              </div>
            )}

            <div
              className={`max-w-[70%] p-4 rounded-xl ${
                message.isBot
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'bg-primary-600 text-white'
              }`}
            >
              <p className="text-sm leading-relaxed">{message.text}</p>
              <span className="text-xs opacity-70 mt-2 block">
                {message.timestamp.toLocaleTimeString('fr-FR', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>

            {!message.isBot && (
              <div className="bg-gray-600 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5 text-white" />
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="bg-white border-t pt-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Tapez votre message..."
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim()}
            className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="text-xs text-gray-500">Suggestions :</span>
          {['horaires', 'rendez-vous', 'video', 'aide'].map(suggestion => (
            <button
              key={suggestion}
              onClick={() => {
                setInputMessage(suggestion);
                setTimeout(() => handleSendMessage(), 100);
              }}
              className="text-xs px-3 py-1 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
