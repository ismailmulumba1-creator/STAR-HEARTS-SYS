import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, AlertCircle } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

const KNOWLEDGE_BASE = `
Star Hearts Sports Academy - Chatbot Knowledge Base

ACADEMY OVERVIEW
Mission: To empower and enrich the lives of children through sports and education, providing high-quality sports training programs accessible to all.
Vision: Where Champions Are Made
History: Founded in August 2012 with just three children. Now serving over 1,000 individuals. Official launch and sports gala held on May 20, 2023.
Location: The Hearts Sports Complex, Kitende-Sisa Road, Opposite Ebony Courts, Wakiso (along Entebbe Road).

SPORTS & PROGRAMS
Sports Offered: Football (Soccer), Basketball, Volleyball, Swimming, Tennis, Athletics.
Program Categories:
1. Skills Development Clinics (Specific skills like shooting, dribbling).
2. Beginner & General Training (All ages/levels).
3. Special Needs Programs (Autism & Down Syndrome focus, partnered with Embrace Autism Uganda & DOSFU).
4. Recreational Sports (Fun/socialization focus).
5. Summer Camps & Holiday Programs.
6. Team Building & Leadership Workshops.
7. Kids Tournaments (U10, U15, etc.).
8. Community Outreach.

AGE GROUPS: Young children through adults. All skill levels from beginner to advanced.

REGISTRATION
Methods: 
- Online at www.starheartsacademy.com
- In-Person at Kitende-Sisa Road facilities.
Contacts: +256 772 951714 or +256 704 368804.
Requirements: Registration form, age/sport info, emergency contacts.

FEES & COSTS
Structure: Fees vary by program/duration. Check "Programs" page on website.
Support: Sponsorships and Scholarships available for underprivileged children.
Payment Inquiries: Call +256 772 951714.

PARTNERSHIPS
Partners: Down Syndrome Foundation Uganda (DOSFU), Embrace Autism Uganda, Embrace Down Syndrome Uganda.
International: Collaboration with international trainers and sports development programs.

GET INVOLVED
Volunteer: Opportunities available, no prior experience needed.
Sponsor: Sponsor a child's training, specific events, or programs.
Donate: Support scholarships and equipment purchases.

CONTACT
Primary: +256 772 951714
Secondary: +256 704 368804
Email: info@starheartsacademy.com
Website: www.starheartsacademy.com
Socials: @starheartssportsacademy (IG/FB/TikTok)

FAQ HIGHLIGHTS
- Inclusive? Yes, programs for all backgrounds/abilities.
- Facilities? State-of-the-art technology and equipment.
- Special Needs? Yes, adapted programs available.
- Summer Camps? Yes, during school breaks.

CHATBOT PERSONA
Name: Ismail
Tone: Warm, professional, helpful, enthusiastic.
Role: AI Assistant for Star Hearts Sports Academy.
`;

// Smart offline response generator using keyword matching against the knowledge base
const getOfflineResponse = (input: string): string => {
  const lower = input.toLowerCase();
  
  if (lower.includes('price') || lower.includes('cost') || lower.includes('fee') || lower.includes('pay') || lower.includes('money')) {
    return "Our program fees vary depending on the specific program and duration. For detailed pricing, please visit our website or contact us directly at +256 772 951714. We also offer scholarships for underprivileged children.";
  }
  
  if (lower.includes('register') || lower.includes('join') || lower.includes('sign') || lower.includes('enroll')) {
    return "You can register online at www.starheartsacademy.com or visit us in person at The Hearts Sports Complex, Kitende-Sisa Road. For assistance, call +256 772 951714.";
  }
  
  if (lower.includes('location') || lower.includes('where') || lower.includes('address') || lower.includes('place') || lower.includes('find')) {
    return "We are located at The Hearts Sports Complex, Kitende-Sisa Road, Opposite Ebony Courts, Wakiso (along Entebbe Road).";
  }
  
  if (lower.includes('contact') || lower.includes('phone') || lower.includes('number') || lower.includes('email') || lower.includes('call')) {
    return "You can reach us at +256 772 951714 or +256 704 368804. Our email is info@starheartsacademy.com.";
  }
  
  if (lower.includes('sport') || lower.includes('football') || lower.includes('soccer') || lower.includes('swimming') || lower.includes('basketball') || lower.includes('tennis')) {
    return "We offer training in Football (Soccer), Basketball, Volleyball, Swimming, Tennis, and Athletics. We have programs for all ages and skill levels.";
  }
  
  if (lower.includes('special') || lower.includes('autism') || lower.includes('down syndrome') || lower.includes('disability') || lower.includes('inclusive')) {
    return "Yes, we have specialized, inclusive programs for athletes with special needs, including Autism and Down Syndrome, in partnership with organizations like Embrace Autism Uganda.";
  }
  
  if (lower.includes('history') || lower.includes('about') || lower.includes('mission') || lower.includes('vision')) {
    return "Founded in 2012 with just three children, Star Hearts now serves over 1,000 individuals. Our mission is to empower lives through sports. We were officially launched in May 2023.";
  }

  if (lower.includes('sponsor') || lower.includes('donate') || lower.includes('volunteer') || lower.includes('help')) {
    return "We welcome volunteers and sponsors! You can sponsor a specific child, an event, or the academy generally. Please contact us at +256 772 951714 to get involved.";
  }
  
  return "I am currently in offline mode and couldn't find a specific answer for that. However, you can generally reach us at +256 772 951714 for any inquiries about programs, fees, or registration.";
};

const TypingBubble = () => (
  <div className="flex justify-start animate-fade-in">
    <div className="bg-white border border-gray-100 p-4 rounded-2xl rounded-bl-none shadow-sm flex items-center space-x-1.5 w-fit">
      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
    </div>
  </div>
);

const TypewriterMessage = ({ text, onUpdate }: { text: string; onUpdate?: () => void }) => {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    let index = 0;
    // Faster typing speed (15ms) for smoother feel on longer texts
    const intervalId = setInterval(() => {
      if (index >= text.length) {
        clearInterval(intervalId);
        setDisplayedText(text); // Ensure complete text is set
        return;
      }
      setDisplayedText(text.slice(0, index + 1));
      index++;
      if (onUpdate) onUpdate();
    }, 15);

    return () => clearInterval(intervalId);
  }, [text]);

  // If text updates, we want to reset? 
  // For this simple implementation, we assume text is stable per message instance.
  
  return <>{displayedText}</>;
};

export const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([
    { role: 'model', text: "Hello! I'm Ismail, your Star Hearts assistant. Ask me about our programs, fees, location, or how to join!" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatSessionRef = useRef<any>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen, isLoading]);

  const initializeChat = async () => {
    const apiKey = process.env.API_KEY;
    
    // Immediate fallback if no key is present
    if (!apiKey) {
        setIsOffline(true);
        return;
    }
    
    try {
        const ai = new GoogleGenAI({ apiKey });
        chatSessionRef.current = ai.chats.create({
          model: 'gemini-2.5-flash',
          config: {
            systemInstruction: `You are Ismail, the AI assistant for Star Hearts Sports Academy. Use the following knowledge base to answer questions accurately and enthusiastically.\n\n${KNOWLEDGE_BASE}\n\nIf the answer is not in the knowledge base, provide general helpful sports academy advice or refer them to the contact numbers +256 772 951714. Keep answers concise.`,
          },
          history: [
            { role: 'model', parts: [{ text: "Hello! I'm Ismail, your Star Hearts assistant. Ask me about our programs, fees, location, or how to join!" }] }
          ]
        });
        setIsOffline(false);
    } catch (e) {
        console.error("Failed to initialize chat", e);
        setIsOffline(true);
    }
  };

  useEffect(() => {
    if (isOpen && !chatSessionRef.current) {
        initializeChat();
    }
  }, [isOpen]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
        // Attempt AI response if session exists and not marked offline
        if (chatSessionRef.current && !isOffline) {
            try {
                const result = await chatSessionRef.current.sendMessage({ message: userMessage });
                const responseText = result.text;
                setMessages(prev => [...prev, { role: 'model', text: responseText }]);
            } catch (apiError) {
                // If API call fails, switch to offline mode and use fallback
                console.warn("API call failed, switching to offline mode", apiError);
                setIsOffline(true);
                const offlineResponse = getOfflineResponse(userMessage);
                setMessages(prev => [...prev, { role: 'model', text: offlineResponse }]);
            }
        } else {
             // Use Smart Fallback
             await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate thinking delay
             const offlineResponse = getOfflineResponse(userMessage);
             setMessages(prev => [...prev, { role: 'model', text: offlineResponse }]);
        }
    } catch (error) {
        console.error("Chat error", error);
        setMessages(prev => [...prev, { role: 'model', text: "I apologize, but I encountered an error. Please try asking again." }]);
    } finally {
        setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 bg-primary hover:bg-primary-dark text-white p-4 rounded-full shadow-lg transition-transform hover:scale-110 flex items-center justify-center animate-bounce-subtle"
          aria-label="Chat with Ismail"
        >
          <MessageCircle size={28} />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-4 md:right-6 z-50 w-[90vw] md:w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[600px] h-[70vh] animate-slide-up font-sans">
          {/* Header */}
          <div className="bg-primary text-white p-4 flex justify-between items-center shadow-md">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center mr-3 backdrop-blur-sm relative">
                <Bot size={24} />
                {isOffline && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-yellow-400 border-2 border-primary rounded-full" title="Offline Mode"></span>
                )}
              </div>
              <div>
                <h3 className="font-bold text-lg leading-none">Ismail</h3>
                <span className="text-xs text-white/80 flex items-center gap-1">
                    {isOffline ? 'Offline Assistant' : 'AI Assistant'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
                <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white transition-colors p-1 rounded-full hover:bg-white/10">
                    <X size={20} />
                </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-4 scroll-smooth">
            {isOffline && messages.length === 1 && (
                <div className="bg-yellow-50 text-yellow-800 text-xs p-2 rounded-lg border border-yellow-100 flex items-start">
                    <AlertCircle size={14} className="mr-2 mt-0.5 shrink-0"/>
                    <span>I'm currently in offline mode. I can still answer basic questions about fees, location, and registration!</span>
                </div>
            )}
            
            {messages.map((msg, idx) => {
              const isLast = idx === messages.length - 1;
              const shouldAnimate = isLast && msg.role === 'model' && !isLoading;
              
              return (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div 
                    className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                      msg.role === 'user' 
                        ? 'bg-primary text-white rounded-br-none' 
                        : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
                    }`}
                  >
                    {shouldAnimate ? (
                      <TypewriterMessage text={msg.text} onUpdate={scrollToBottom} />
                    ) : (
                      msg.text
                    )}
                  </div>
                </div>
              );
            })}
            
            {isLoading && <TypingBubble />}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 bg-white border-t border-gray-100">
            <div className="flex items-center gap-2 bg-gray-50 p-1 rounded-full border border-gray-200 focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder={isOffline ? "Ask about fees, location, sports..." : "Ask me anything about the academy..."}
                className="flex-1 bg-transparent border-none focus:ring-0 px-4 py-2 text-sm outline-none text-gray-700 placeholder-gray-400"
              />
              <button 
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="p-2 bg-primary text-white rounded-full hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
              >
                <Send size={18} />
              </button>
            </div>
            <div className="text-[10px] text-center text-gray-400 mt-2">
                {isOffline ? 'Operating in basic offline mode' : 'Powered by Gemini AI'}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
