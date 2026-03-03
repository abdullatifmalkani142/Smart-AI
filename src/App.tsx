import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Settings, 
  LogOut, 
  Trash2, 
  FileUp, 
  Volume2, 
  VolumeX, 
  Moon, 
  Sun, 
  CheckCircle, 
  Terminal, 
  Calculator, 
  Smile, 
  Calendar, 
  User,
  Copy,
  Check,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";

// --- Types ---
interface Message {
  id: string;
  text: string;
  sender: 'ai' | 'user';
  timestamp: string;
  type?: 'text' | 'code' | 'math' | 'joke' | 'status' | 'image';
  html?: string;
  image?: string;
  groundingLinks?: { uri: string; title: string }[];
}

interface UserData {
  userId: string;
  username: string;
  email: string;
  loginTime: string;
  imageGenCount: number;
  imageAnalysisCount: number;
}

// --- Constants & Data ---
const LANG_DICT: Record<string, any> = {
  en: {
    hello: "Hello there! 👋 I'm your AI Agent! I can provide full coding solutions, solve math, and tell jokes! What can I build for you today? 🚀",
    joke: "Why don't scientists trust atoms? Because they make up everything? 😄",
    math: "Easy! Math is fun! 🎯",
    help: "🤔 Need Code? I can build full projects for you! Try asking 'Full landing page code' or 'Create a login form'.",
    cleared: "Chat history cleared! How can I help you now?",
    how: "I'm doing great, thank you! Ready to architect some amazing code for you. What's on your mind? 💡"
  },
  ur: {
    hello: "اسلام علیکم! 👋 میں آپ کا AI ایجنٹ ہوں۔ میں پروگرامنگ، حساب کتاب اور لطیفوں میں آپ کی مدد کر سکتا ہوں۔ میں آج آپ کے لیے کیا بنا سکتا ہوں؟ 🚀",
    joke: "استاد: تم ہوم ورک کیوں نہیں کر کے لائے؟ شاگرد: سر، گھر میں لائٹ نہیں تھی۔ استاد: تو موم بتی جلا لیتے۔ شاگرد: سر! ماچس بھی نہیں تھی۔ 😄",
    math: "بہت آسان! ریاضی بہت دلچسپ ہے! 🎯",
    help: "🤔 مدد چاہیے؟ میں آپ کے لیے مکمل پراجیکٹس بنا سکتا ہوں۔ کوشش کریں: 'مکمل ویب سائٹ کا کوڈ' یا 'لاگ ان فارم بنائیں'۔",
    cleared: "چیٹ کی ہسٹری ختم کر دی گئی ہے! اب میں آپ کی کیا مدد کر سکتا ہوں؟",
    how: "میں بالکل ٹھیک ہوں، شکریہ! آپ کے لیے بہترین کوڈ ڈیزائن کرنے کے لیے تیار ہوں۔ آپ کیا سوچ رہے ہیں؟ 💡"
  },
  hi: {
    hello: "नमस्ते! 👋 मैं आपका AI एजेंट हूँ! मैं कोडिंग, गणित और चुटकुलों में आपकी मदद कर सकता हूँ। आज मैं आपके लिए क्या बना सकता हूँ? 🚀",
    joke: "पप्पू: पापा, मुझे एक कुत्ता चाहिए। पापा: बेटा, काटता तो नहीं? पप्पू: नहीं पापा, बस भौंकता है। 😄",
    math: "बहुत आसान! गणित मजेदार है! 🎯",
    help: "🤔 मदद चाहिए? मैं आपके लिए पूरे प्रोजेक्ट बना सकता हूँ। कोशिश करें: 'वेबसाइट कोड' या 'लॉगिन फॉर्म'۔",
    how: "मैं ठीक हूँ, पूछने के लिए धन्यवाद! मैं आपके लिए शानदार कोड बनाने के लिए तैयार हूँ। 💡"
  }
};

const CODE_FRAGMENTS: Record<string, string> = {
  js_fetch: `// Async Fetch Pattern\nasync function getAPI() {\n    const res = await fetch("https://api.github.com/users");\n    const data = await res.json();\n    console.log(data);\n}`,
  js_event: `// Event Delegation\ndocument.addEventListener("click", (e) => {\n    if(e.target.matches(".btn")) {\n        console.log("Button clicked!", e.target);\n    }\n});`,
  react_hook: `// React useState & useEffect\nimport { useState, useEffect } from 'react';\nfunction App() {\n    const [count, setCount] = useState(0);\n    useEffect(() => { document.title = \`Count: \${count}\`; }, [count]);\n    return <button onClick={() => setCount(count + 1)}>Count: {count}</button>;\n}`,
  css_glass: `/* Glassmorphism Effect */\n.glass-panel {\n  background: rgba(255, 255, 255, 0.1);\n  backdrop-filter: blur(12px);\n  -webkit-backdrop-filter: blur(12px);\n  border: 1px solid rgba(255, 255, 255, 0.2);\n  border-radius: 16px;\n  padding: 2rem;\n}`,
  tw_card: `<!-- Tailwind CSS Card -->\n<div class="max-w-sm rounded overflow-hidden shadow-lg bg-white p-6">\n  <h2 class="font-bold text-xl mb-2 text-gray-800">Tailwind Card</h2>\n  <p class="text-gray-700 text-base">Effortless utility-first styling.</p>\n  <button class="mt-4 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">Click Me</button>\n</div>`,
  node_express: `// Express.js REST API\nconst express = require('express');\nconst app = express();\napp.use(express.json());\napp.get('/api/users', (req, res) => {\n    res.json([{ id: 1, name: 'AI Assistant' }]);\n});\napp.listen(3000, () => console.log('Server running on port 3000'));`,
  docker_file: `# Optimized Dockerfile\nFROM node:18-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm install --production\nCOPY . .\nEXPOSE 3000\nCMD ["node", "server.js"]`
};

// --- Components ---

const CodeBlock = ({ code }: { code: string }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative my-4 group">
      <button 
        onClick={handleCopy}
        className={`absolute top-2 right-2 p-2 rounded-lg transition-all ${copied ? 'bg-emerald-500 text-white' : 'bg-slate-800/50 text-slate-300 hover:bg-slate-700'}`}
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
      </button>
      <pre className="bg-slate-900 text-slate-100 p-4 pt-10 rounded-xl overflow-x-auto font-mono text-sm border border-slate-800">
        <code>{code}</code>
      </pre>
    </div>
  );
};

export default function App() {
  // --- Auth State ---
  const [isAuth, setIsAuth] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [currentUser, setCurrentUser] = useState<UserData | null>(null);
  const [rememberMe, setRememberMe] = useState(true);
  const [authError, setAuthError] = useState('');

  // --- App State ---
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingStatus, setTypingStatus] = useState('AI is thinking...');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [aiName, setAiName] = useState('Smart AI');
  const [language, setLanguage] = useState('en');
  const [showSettings, setShowSettings] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedImageMime, setSelectedImageMime] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Initialization ---
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' || 'light';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);

    const savedAiName = localStorage.getItem('ai_name') || 'Smart AI';
    setAiName(savedAiName);

    const savedLang = localStorage.getItem('app_lang') || 'en';
    setLanguage(savedLang);

    // Auto login check
    const remembered = localStorage.getItem('rememberedUser');
    const session = sessionStorage.getItem('currentUser');

    if (remembered) {
      const userData = JSON.parse(remembered);
      setCurrentUser(userData);
      setIsAuth(true);
    } else if (session) {
      const userData = JSON.parse(session);
      setCurrentUser(userData);
      setIsAuth(true);
    }

    // Initial message
    setMessages([
      {
        id: '1',
        sender: 'ai',
        text: LANG_DICT[savedLang].hello,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'text'
      }
    ]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // --- Auth Handlers ---
  const handleAuth = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const username = formData.get('username') as string;

    const users = JSON.parse(localStorage.getItem('users') || '[]');

    if (authMode === 'register') {
      if (users.find((u: any) => u.email === email)) {
        setAuthError('Email already registered!');
        return;
      }
      const newUser = { 
        id: 'user_' + Date.now(), 
        username, 
        email, 
        password,
        imageGenCount: 0,
        imageAnalysisCount: 0
      };
      users.push(newUser);
      localStorage.setItem('users', JSON.stringify(users));
      
      const sessionData = { 
        userId: newUser.id, 
        username, 
        email, 
        loginTime: new Date().toISOString(),
        imageGenCount: 0,
        imageAnalysisCount: 0
      };
      setCurrentUser(sessionData);
      sessionStorage.setItem('currentUser', JSON.stringify(sessionData));
      if (rememberMe) localStorage.setItem('rememberedUser', JSON.stringify(sessionData));
      setIsAuth(true);
    } else {
      const user = users.find((u: any) => u.email === email && u.password === password);
      if (!user) {
        setAuthError('Invalid email or password!');
        return;
      }
      const sessionData = { 
        userId: user.id, 
        username: user.username, 
        email, 
        loginTime: new Date().toISOString(),
        imageGenCount: user.imageGenCount || 0,
        imageAnalysisCount: user.imageAnalysisCount || 0
      };
      setCurrentUser(sessionData);
      sessionStorage.setItem('currentUser', JSON.stringify(sessionData));
      if (rememberMe) localStorage.setItem('rememberedUser', JSON.stringify(sessionData));
      setIsAuth(true);
    }
  };

  const logout = () => {
    sessionStorage.removeItem('currentUser');
    localStorage.removeItem('rememberedUser');
    setIsAuth(false);
    setCurrentUser(null);
  };

  const updateUserInStorage = (updatedUser: UserData) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIdx = users.findIndex((u: any) => u.email === updatedUser.email);
    if (userIdx !== -1) {
      users[userIdx] = { ...users[userIdx], ...updatedUser };
      localStorage.setItem('users', JSON.stringify(users));
    }
    sessionStorage.setItem('currentUser', JSON.stringify(updatedUser));
    if (localStorage.getItem('rememberedUser')) {
      localStorage.setItem('rememberedUser', JSON.stringify(updatedUser));
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setSelectedImageMime(file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearSelectedImage = () => {
    setSelectedImage(null);
    setSelectedImageMime(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // --- AI Logic ---
  const speak = (text: string) => {
    if (!isVoiceEnabled) return;
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  const solveMath = (expr: string) => {
    try {
      const clean = expr.replace(/[^0-9+\-*/().\s]/g, '');
      const result = Function('"use strict"; return (' + clean + ')')();
      return result;
    } catch { return null; }
  };

  const getAiResponse = (input: string) => {
    const msg = input.toLowerCase();
    const content = LANG_DICT[language] || LANG_DICT.en;

    // Code logic
    if (msg.includes('code') || msg.includes('html') || msg.includes('css') || msg.includes('js')) {
      let code = '';
      if (msg.includes('fetch')) code = CODE_FRAGMENTS.js_fetch;
      else if (msg.includes('react')) code = CODE_FRAGMENTS.react_hook;
      else if (msg.includes('glass')) code = CODE_FRAGMENTS.css_glass;
      else if (msg.includes('tailwind')) code = CODE_FRAGMENTS.tw_card;
      else if (msg.includes('node')) code = CODE_FRAGMENTS.node_express;
      else if (msg.includes('docker')) code = CODE_FRAGMENTS.docker_file;
      else code = CODE_FRAGMENTS.js_event;

      return { text: "I've architected a solution for you:", type: 'code' as const, html: code };
    }

    // Math logic
    if (/[\d+\-*/]/.test(msg)) {
      const result = solveMath(msg);
      if (result !== null) return { text: `${content.math} Result: ${result}`, type: 'math' as const };
    }

    // Joke logic
    if (msg.includes('joke')) return { text: content.joke, type: 'joke' as const };

    // Greeting
    if (msg.includes('hello') || msg.includes('hi')) return { text: content.hello, type: 'text' as const };

    return { text: content.help, type: 'text' as const };
  };

  const sendMessage = async () => {
    if (!inputValue.trim() && !selectedImage) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: inputValue,
      image: selectedImage || undefined,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: selectedImage ? 'image' : 'text'
    };

    setMessages(prev => [...prev, userMsg]);
    const currentInput = inputValue;
    const currentImage = selectedImage;
    const currentMime = selectedImageMime;
    
    setInputValue('');
    clearSelectedImage();
    setIsTyping(true);

    const isImageGen = /generate|create|draw|paint|make|banao|dikhao|sketch/i.test(currentInput) && 
                      /image|picture|photo|pic|tasveer|art|illustration|portrait/i.test(currentInput);

    // Check limits
    if (isImageGen && currentUser && currentUser.imageGenCount >= 3) {
      setIsTyping(false);
      const limitMsg: Message = {
        id: Date.now().toString(),
        sender: 'ai',
        text: "You have reached your limit of 3 image generations per account.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'text'
      };
      setMessages(prev => [...prev, limitMsg]);
      return;
    }

    if (currentImage && currentUser && currentUser.imageAnalysisCount >= 3) {
      setIsTyping(false);
      const limitMsg: Message = {
        id: Date.now().toString(),
        sender: 'ai',
        text: "You have reached your limit of 3 image analysis requests per account.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'text'
      };
      setMessages(prev => [...prev, limitMsg]);
      return;
    }

    const statuses = isImageGen 
      ? ["Imagining...", "Painting...", "Finalizing Art...", "Generating..."]
      : ["Thinking...", "Searching Google...", "Analyzing Results...", "Generating..."];
    
    let sIdx = 0;
    const statusInterval = setInterval(() => {
      setTypingStatus(statuses[sIdx % statuses.length]);
      sIdx++;
    }, 400);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      let aiMsg: Message;

      if (isImageGen) {
        // Image Generation
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: [{ text: currentInput }],
          config: {
            imageConfig: {
              aspectRatio: "1:1",
            },
          },
        });

        let generatedImage = '';
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            generatedImage = `data:image/png;base64,${part.inlineData.data}`;
            break;
          }
        }

        aiMsg = {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: generatedImage ? "Here is the image I generated for you:" : "I tried to generate an image but couldn't. Please try a different prompt.",
          image: generatedImage || undefined,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'image'
        };

        // Update count
        if (currentUser) {
          const updatedUser = { ...currentUser, imageGenCount: currentUser.imageGenCount + 1 };
          setCurrentUser(updatedUser);
          updateUserInStorage(updatedUser);
        }
      } else if (currentImage && currentMime) {
        // Image Analysis
        const base64Data = currentImage.split(',')[1];
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: [
            {
              parts: [
                { inlineData: { data: base64Data, mimeType: currentMime } },
                { text: currentInput.trim() || "Please describe what is happening in this image in detail." }
              ]
            }
          ],
          config: {
            systemInstruction: `You are a helpful and intelligent AI Assistant named ${aiName}. 
            You were created by Abdullatif Malkani from Pakistan.
            You are a highly advanced AI capable of vision, search, and coding.
            You can see and analyze images in great detail. 
            You are multi-lingual and can understand and respond in any language requested (English, Urdu, Hindi, etc.).
            Respond in the language the user is using (${language}). 
            IMPORTANT: Do NOT include any URLs or links in your response.`,
          }
        });

        aiMsg = {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: response.text || "I've analyzed the image but couldn't generate a description. Please try again.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'text'
        };

        // Update count
        if (currentUser) {
          const updatedUser = { ...currentUser, imageAnalysisCount: currentUser.imageAnalysisCount + 1 };
          setCurrentUser(updatedUser);
          updateUserInStorage(updatedUser);
        }
      } else {
        // Standard Text/Search
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: currentInput,
          config: {
            systemInstruction: `You are a helpful and intelligent AI Assistant named ${aiName}. 
            You were created by Abdullatif Malkani from Pakistan.
            You are a highly advanced AI capable of vision, search, and coding.
            You have access to Google Search to provide accurate and up-to-date information. 
            You are multi-lingual and can understand and respond in any language requested (English, Urdu, Hindi, etc.).
            If the user asks for an image, do NOT provide code (like SVG or Canvas). 
            Instead, tell them you can generate images if they use words like 'generate', 'create', or 'draw'.
            Respond in the language the user is using (${language}). 
            If the user asks for code, provide it clearly. 
            IMPORTANT: Do NOT include any URLs or links (like YouTube, websites, etc.) in your response. 
            Provide the information directly without citing sources with links.`,
            tools: [{ googleSearch: {} }],
          },
        });

        const text = response.text || "I'm sorry, I couldn't generate a response.";
        
        let type: 'text' | 'code' = 'text';
        let html = '';
        if (text.includes('```')) {
          type = 'code';
          const codeMatch = text.match(/```(?:\w+)?\n([\s\S]*?)```/);
          if (codeMatch) {
            html = codeMatch[1];
          }
        }

        aiMsg = {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: text.replace(/```[\s\S]*?```/g, '').trim() || (type === 'code' ? "Here is the code you requested:" : text),
          html: html,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: type
        };
      }

      clearInterval(statusInterval);
      setIsTyping(false);
      setMessages(prev => [...prev, aiMsg]);
      speak(aiMsg.text);
    } catch (error) {
      console.error("Gemini API Error:", error);
      clearInterval(statusInterval);
      setIsTyping(false);
      
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: "I'm having trouble processing your request. Please try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'text'
      };
      setMessages(prev => [...prev, errorMsg]);
    }
  };

  // --- Renderers ---
  if (!isAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
        <div className="bg-animation">
          {[...Array(10)].map((_, i) => <span key={i} />)}
        </div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white/90 backdrop-blur-xl p-10 rounded-3xl shadow-2xl border border-white/20"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-200">
              <Terminal className="text-white" size={32} />
            </div>
            <h1 className="text-3xl font-bold text-slate-900">{authMode === 'login' ? 'Welcome Back' : 'Create Account'}</h1>
            <p className="text-slate-500 mt-2">Access your intelligent AI workspace</p>
          </div>

          {authError && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-sm flex items-center gap-2 border border-red-100">
              <LogOut size={16} /> {authError}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            {authMode === 'register' && (
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700 ml-1">Username</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    name="username"
                    required
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    placeholder="johndoe"
                  />
                </div>
              </div>
            )}
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700 ml-1">Email Address</label>
              <input 
                name="email"
                type="email"
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="you@example.com"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700 ml-1">Password</label>
              <input 
                name="password"
                type="password"
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="••••••••"
              />
            </div>

            <div className="flex items-center gap-2 py-2">
              <input 
                type="checkbox" 
                checked={rememberMe} 
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-sm text-slate-600">Remember me for next time</span>
            </div>

            <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 rounded-xl shadow-lg shadow-indigo-200 transition-all active:scale-[0.98]">
              {authMode === 'login' ? 'Sign In' : 'Get Started'}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-slate-500">
            {authMode === 'login' ? (
              <>Don't have an account? <button onClick={() => setAuthMode('register')} className="text-indigo-600 font-semibold hover:underline">Create one</button></>
            ) : (
              <>Already have an account? <button onClick={() => setAuthMode('login')} className="text-indigo-600 font-semibold hover:underline">Sign in</button></>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col ${theme === 'dark' ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
      <div className="bg-animation">
        {[...Array(10)].map((_, i) => <span key={i} />)}
      </div>

      {/* Navigation */}
      <nav className={`sticky top-0 z-50 backdrop-blur-md border-b ${theme === 'dark' ? 'bg-slate-900/80 border-slate-800' : 'bg-white/80 border-slate-200'}`}>
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <Terminal className="text-white" size={20} />
            </div>
            <span className="font-bold text-xl tracking-tight">Smart AI</span>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => {
                const newTheme = theme === 'light' ? 'dark' : 'light';
                setTheme(newTheme);
                localStorage.setItem('theme', newTheme);
                document.documentElement.setAttribute('data-theme', newTheme);
              }}
              className={`p-2 rounded-lg transition-all ${theme === 'dark' ? 'bg-slate-800 text-yellow-400' : 'bg-slate-100 text-slate-600'}`}
            >
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
            
            <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-800 mx-2" />

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center text-indigo-600 font-bold">
                {currentUser?.username[0].toUpperCase()}
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-semibold">{currentUser?.username}</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Pro Member</p>
              </div>
              <button onClick={logout} className="ml-2 p-2 text-slate-400 hover:text-red-500 transition-colors">
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-4xl w-full mx-auto p-6 flex flex-col">
        {/* Chat Container */}
        <div className={`flex-1 rounded-3xl shadow-2xl border overflow-hidden flex flex-col ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          {/* Chat Header */}
          <div className={`p-6 border-b flex items-center justify-between ${theme === 'dark' ? 'bg-slate-800/50 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                  <Terminal size={24} />
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full animate-pulse" />
              </div>
              <div>
                <h3 className="font-bold text-lg">{aiName}</h3>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <CheckCircle size={10} className="text-emerald-500" /> Online • Ready to assist
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button onClick={() => setIsVoiceEnabled(!isVoiceEnabled)} className={`p-2 rounded-lg transition-all ${isVoiceEnabled ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
                {isVoiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
              </button>
              <button onClick={() => setShowSettings(true)} className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-400 rounded-lg hover:text-indigo-600 transition-all">
                <Settings size={18} />
              </button>
              <button onClick={() => setMessages([])} className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-400 rounded-lg hover:text-red-500 transition-all">
                <Trash2 size={18} />
              </button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className={`px-6 py-3 flex gap-2 overflow-x-auto no-scrollbar border-b ${theme === 'dark' ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50/50 border-slate-200'}`}>
            <button onClick={() => { setInputValue('Generate an image of a beautiful landscape'); sendMessage(); }} className="whitespace-nowrap px-4 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-xs font-medium hover:border-indigo-500 transition-all flex items-center gap-2">
              <ImageIcon size={12} /> Generate Image
            </button>
            <button onClick={() => { setInputValue('What is 15 * 8?'); sendMessage(); }} className="whitespace-nowrap px-4 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-xs font-medium hover:border-indigo-500 transition-all flex items-center gap-2">
              <Calculator size={12} /> Math
            </button>
            <button onClick={() => { setInputValue('Tell me a joke'); sendMessage(); }} className="whitespace-nowrap px-4 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-xs font-medium hover:border-indigo-500 transition-all flex items-center gap-2">
              <Smile size={12} /> Joke
            </button>
            <button onClick={() => { setInputValue('Show me React code'); sendMessage(); }} className="whitespace-nowrap px-4 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-xs font-medium hover:border-indigo-500 transition-all flex items-center gap-2">
              <Terminal size={12} /> React Code
            </button>
            <button onClick={() => { setInputValue('What day is today?'); sendMessage(); }} className="whitespace-nowrap px-4 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-xs font-medium hover:border-indigo-500 transition-all flex items-center gap-2">
              <Calendar size={12} /> Today
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
            <AnimatePresence>
              {messages.map((msg) => (
                <motion.div 
                  key={msg.id}
                  initial={{ opacity: 0, x: msg.sender === 'user' ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] flex gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    {msg.sender === 'ai' && (
                      <div className="w-8 h-8 bg-indigo-600 rounded-lg flex-shrink-0 flex items-center justify-center text-white shadow-md">
                        <Terminal size={14} />
                      </div>
                    )}
                    <div className="space-y-1">
                      {msg.sender === 'ai' && <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">{aiName}</p>}
                      <div className={`p-4 rounded-2xl shadow-sm ${
                        msg.sender === 'user' 
                          ? 'bg-indigo-600 text-white rounded-tr-none' 
                          : theme === 'dark' ? 'bg-slate-800 text-slate-100 rounded-tl-none border border-slate-700' : 'bg-slate-100 text-slate-800 rounded-tl-none'
                      }`}>
                        {msg.image && (
                          <div className="mb-3 rounded-xl overflow-hidden border border-white/20">
                            <img src={msg.image} alt="Shared" className="w-full h-auto max-h-64 object-cover" referrerPolicy="no-referrer" />
                          </div>
                        )}
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                        {msg.html && <CodeBlock code={msg.html} />}

                        <span className={`text-[10px] block mt-2 opacity-60 ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                          {msg.timestamp}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
              {isTyping && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                  <div className="max-w-[85%] flex gap-3">
                    <div className="w-8 h-8 bg-indigo-600 rounded-lg flex-shrink-0 flex items-center justify-center text-white shadow-md">
                      <Terminal size={14} />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">{typingStatus}</p>
                      <div className={`p-4 rounded-2xl rounded-tl-none flex gap-1 ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'}`}>
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className={`p-6 border-t ${theme === 'dark' ? 'bg-slate-800/50 border-slate-800' : 'bg-white border-slate-200'}`}>
            {/* Image Preview */}
            <AnimatePresence>
              {selectedImage && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="mb-4 relative inline-block"
                >
                  <img src={selectedImage} alt="Preview" className="w-20 h-20 object-cover rounded-xl border-2 border-indigo-500" referrerPolicy="no-referrer" />
                  <button 
                    onClick={clearSelectedImage}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"
                  >
                    <X size={12} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="relative flex items-center gap-3">
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageSelect} 
                accept="image/*" 
                className="hidden" 
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className={`p-3 rounded-xl transition-colors ${selectedImage ? 'text-indigo-600 bg-indigo-50' : 'text-slate-400 hover:text-indigo-600'}`}
              >
                <FileUp size={20} />
              </button>
              <div className="flex-1 relative">
                <input 
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder={selectedImage ? "Describe this image or ask a question..." : "Type your message here..."}
                  className={`w-full pl-6 pr-14 py-4 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                    theme === 'dark' ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200'
                  } border`}
                />
                <button 
                  onClick={sendMessage}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200 transition-all active:scale-95"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
            <p className="text-[10px] text-center text-slate-400 mt-4 uppercase tracking-widest font-bold">
              Powered by Advanced AI Intelligence • v2.5.0
            </p>
          </div>
        </div>
      </main>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSettings(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className={`relative w-full max-w-md p-8 rounded-3xl shadow-2xl border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold">AI Settings</h2>
                <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                  <LogOut size={20} className="rotate-180" />
                </button>
              </div>

              <div className="space-y-6">
                <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-800/50">
                  <h3 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-3">Usage Limits</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-600 dark:text-slate-400">Image Generations</span>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">{currentUser?.imageGenCount || 0} / 3</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-indigo-600 h-full transition-all duration-500" 
                        style={{ width: `${Math.min(((currentUser?.imageGenCount || 0) / 3) * 100, 100)}%` }}
                      />
                    </div>
                    
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-sm text-slate-600 dark:text-slate-400">Image Analysis</span>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">{currentUser?.imageAnalysisCount || 0} / 3</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-emerald-500 h-full transition-all duration-500" 
                        style={{ width: `${Math.min(((currentUser?.imageAnalysisCount || 0) / 3) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-500 uppercase tracking-wider">AI Display Name</label>
                  <input 
                    value={aiName}
                    onChange={(e) => {
                      setAiName(e.target.value);
                      localStorage.setItem('ai_name', e.target.value);
                    }}
                    className={`w-full px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'} border`}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Preferred Language</label>
                  <select 
                    value={language}
                    onChange={(e) => {
                      setLanguage(e.target.value);
                      localStorage.setItem('app_lang', e.target.value);
                    }}
                    className={`w-full px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'} border`}
                  >
                    <option value="en">English (Default)</option>
                    <option value="ur">Urdu (اردو)</option>
                    <option value="hi">Hindi (हिन्दी)</option>
                  </select>
                </div>

                <button 
                  onClick={() => setShowSettings(false)}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-200 transition-all mt-4"
                >
                  Save Changes
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <footer className="p-6 text-center text-slate-400 text-xs">
        <p>© 2026 Smart AI • All Rights Reserved</p>
      </footer>
    </div>
  );
}

