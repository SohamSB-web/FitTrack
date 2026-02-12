import React, { useState, useRef, useEffect } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Send, MessageCircle, Plus, Trash2, Bot, RefreshCw } from 'lucide-react';
import { api } from '../api/axios';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
}

// Helper function to format AI response text
const formatAIResponse = (text: string) => {
  // Split text into lines for better formatting
  const lines = text.split('\n');
  
  return lines.map((line, index) => {
    // Skip empty lines
    if (!line.trim()) {
      return <div key={index} className="h-2" />;
    }
    
    // Handle section headers (text between **)
    if (line.includes('**')) {
      const headerText = line.replace(/\*\*(.*?)\*\*/g, '$1');
      return (
        <div key={index} className="font-bold text-gray-900 mb-1 mt-2">
          {headerText}
        </div>
      );
    }
    
    // Handle bullet points
    if (line.trim().startsWith('•')) {
      return (
        <div key={index} className="ml-4 text-gray-800">
          {line}
        </div>
      );
    }
    
    // Regular text
    return (
      <div key={index} className="text-gray-800">
        {line}
      </div>
    );
  });
};

export const Chat: React.FC = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Helper function to fetch conversations
  const fetchConversations = async () => {
    try {
      setLoadingConversations(true);
      const response = await api.get('/chat/conversations');
      
      // Map raw API data to Conversation interface
      const mappedConversations: Conversation[] = response.data.map((conv: any) => ({
        id: conv.id.toString(),
        title: conv.title,
        messages: [], // Will be loaded separately when conversation is selected
        createdAt: new Date(conv.created_at)
      }));
      
      setConversations(mappedConversations);
      
      // Select first conversation if available and none is currently active
      if (mappedConversations.length > 0 && !activeConversationId) {
        setActiveConversationId(mappedConversations[0].id);
      } else if (mappedConversations.length === 0) {
        setActiveConversationId(null);
      }
      
      return mappedConversations;
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
      return [];
    } finally {
      setLoadingConversations(false);
    }
  };

  // Fetch conversations on mount
  useEffect(() => {
    fetchConversations();
  }, []);

  // Refresh conversations when window regains focus (helps with stale data)
  useEffect(() => {
    const handleFocus = () => {
      fetchConversations();
    };
    
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  // Fetch messages when conversation changes
  useEffect(() => {
    const fetchMessages = async () => {
      if (!activeConversationId) {
        setMessages([]);
        return;
      }

      try {
        const response = await api.get(`/chat/conversations/${activeConversationId}/messages`);
        setMessages(response.data.map((msg: any) => ({
          role: msg.role,
          content: msg.content,
          timestamp: new Date(msg.created_at)
        })));
      } catch (error) {
        console.error('Failed to fetch messages:', error);
        setMessages([]);
      }
    };

    fetchMessages();
  }, [activeConversationId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !activeConversationId) return;

    const userMessage: Message = {
      role: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    // Optimistically add user message
    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await api.post(`/chat/conversations/${activeConversationId}/messages`, {
        role: 'user',
        content: userMessage.content
      });

      // Add AI response - the backend returns both user and AI messages
      const aiMessage: Message = {
        role: 'assistant',
        content: response.data.aiMessage?.content || response.data.content,
        timestamp: new Date(response.data.aiMessage?.created_at || response.data.createdAt || response.data.created_at || new Date())
      };
      
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Failed to send message:', error);
      // Remove optimistic message on error
      setMessages(prev => prev.slice(0, -1));
      alert('Failed to send message. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const createNewConversation = async () => {
    try {
      const response = await api.post('/chat/conversations', {});
      const newConv: Conversation = {
        id: response.data.id.toString(),
        title: response.data.title || 'New Conversation',
        messages: [],
        createdAt: new Date(response.data.created_at)
      };
      setConversations(prev => [newConv, ...prev]);
      setActiveConversationId(newConv.id);
    } catch (error) {
      console.error('Failed to create conversation:', error);
      alert('Failed to create new conversation. Please try again.');
    }
  };

  const deleteConversation = async (id: string) => {
    try {
      await api.delete(`/chat/conversations/${id}`);
      
      // Update conversations state by filtering out the deleted one
      setConversations(prev => {
        const updated = prev.filter(c => c.id !== id);
        
        // If the deleted conversation was active, select the first remaining one or null
        if (activeConversationId === id) {
          setActiveConversationId(updated.length > 0 ? updated[0].id : null);
        }
        
        return updated;
      });
    } catch (error: any) {
      console.error('Failed to delete conversation:', error);
      
      // If conversation not found (404), it might already be deleted
      // In this case, just remove it from the UI state
      if (error.response?.status === 404) {
        console.log('Conversation not found, removing from UI state');
        setConversations(prev => {
          const updated = prev.filter(c => c.id !== id);
          
          if (activeConversationId === id) {
            setActiveConversationId(updated.length > 0 ? updated[0].id : null);
          }
          
          return updated;
        });
      } else {
        alert('Failed to delete conversation. Please try again.');
      }
    }
  };

  // Force refresh conversations from server
  const refreshConversations = async () => {
    await fetchConversations();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">AI Fitness Coach</h1>
        <p className="text-gray-600 mt-1">Get personalized fitness advice and guidance</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="lg:col-span-1 h-[calc(100vh-250px)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Conversations</h2>
            <div className="flex items-center space-x-1">
              <button
                onClick={refreshConversations}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Refresh conversations"
              >
                <RefreshCw size={18} />
              </button>
              <button
                onClick={createNewConversation}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="New conversation"
              >
                <Plus size={20} />
              </button>
            </div>
          </div>
          <div className="space-y-2 overflow-y-auto" style={{ maxHeight: 'calc(100% - 60px)' }}>
            {loadingConversations ? (
              <p className="text-gray-500 text-center py-4">Loading conversations...</p>
            ) : conversations.length > 0 ? (
              conversations.map(conv => (
                <div
                  key={conv.id}
                  className={`p-3 rounded-lg cursor-pointer transition-colors group ${
                    activeConversationId === conv.id.toString()
                      ? 'bg-blue-50 border-2 border-blue-200'
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                  onClick={() => setActiveConversationId(conv.id.toString())}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 truncate">{conv.title}</div>
                      <div className="text-xs text-gray-500 mt-1">
                        {new Date(conv.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteConversation(conv.id.toString());
                      }}
                      className="p-1 opacity-0 group-hover:opacity-100 hover:bg-red-100 rounded transition-all"
                    >
                      <Trash2 size={16} className="text-red-600" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No conversations yet. Create one to start!</p>
            )}
          </div>
        </Card>

        <Card className="lg:col-span-3 flex flex-col h-[calc(100vh-250px)]">
          {activeConversationId ? (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <div className="bg-blue-100 p-6 rounded-full mb-4">
                      <Bot className="text-blue-600" size={48} />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      Start a conversation with your AI Coach
                    </h3>
                    <p className="text-gray-600 max-w-md">
                      Ask me anything about workouts, nutrition, form, recovery, or general fitness advice!
                    </p>
                  </div>
                ) : (
                  <>
                    {messages.map((message, index) => (
                      <div
                        key={index}
                        className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[80%] p-4 rounded-lg ${
                            message.role === 'user'
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-100 text-gray-900'
                          }`}
                        >
                          <div className="flex items-start space-x-2">
                            {message.role === 'assistant' && (
                              <Bot size={20} className="mt-1 flex-shrink-0" />
                            )}
                            <div className="flex-1">
                              {message.role === 'assistant' ? (
                                <div className="space-y-1">
                                  {formatAIResponse(message.content)}
                                </div>
                              ) : (
                                <p className="whitespace-pre-wrap">{message.content}</p>
                              )}
                              <span className={`text-xs mt-2 block ${
                                message.role === 'user' ? 'text-blue-100' : 'text-gray-500'
                              }`}>
                                {message.timestamp.toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    {isLoading && (
                      <div className="flex justify-start">
                        <div className="max-w-[80%] p-4 rounded-lg bg-gray-100">
                          <div className="flex items-center space-x-2">
                            <Bot size={20} />
                            <div className="flex space-x-1">
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>

              <div className="border-t border-gray-200 p-4">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Ask me anything about fitness..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={isLoading}
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={!inputMessage.trim() || isLoading}
                  >
                    <Send size={18} />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <MessageCircle className="mx-auto text-gray-400 mb-4" size={48} />
                <p className="text-gray-600">Select a conversation to start chatting</p>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
