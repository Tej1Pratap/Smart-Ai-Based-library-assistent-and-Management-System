import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Bot, Mic, MicOff, FileText, Camera, Sparkles, Plus, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const ChatAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Hello! I'm your AI Library Expert. I combine the knowledge of a librarian, the passion of a reader, and the tech-savviness of a coach. How can I help you today?", sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const plusMenuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (plusMenuRef.current && !plusMenuRef.current.contains(e.target)) {
        setShowPlusMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Please try Chrome or Edge.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN'; // Supports English and Indian accents/Hindi keywords better
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
    };

    recognition.start();
  };

  const handleSend = async () => {
    if (!input.trim() && !selectedFile) return;
    
    const userMsgText = selectedFile ? `[Document: ${selectedFile.name}] ${input}` : input;
    const userMsg = { text: userMsgText, sender: 'user' };
    setMessages(prev => [...prev, userMsg]);
    
    const currentInput = input;
    const currentFile = selectedFile;
    
    setInput('');
    setSelectedFile(null);
    setIsTyping(true);
    
    const user = JSON.parse(localStorage.getItem('user'));
    
    try {
      let response;
      if (currentFile) {
        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', currentFile);
        formData.append('query', currentInput || 'Summarize this PDF');
        response = await axios.post('http://localhost:8080/api/chat/pdf', formData);
      } else {
        response = await axios.post('http://localhost:8080/api/chat', { 
          query: currentInput,
          userId: user?.id,
          history: messages.slice(-5).map(m => ({ text: m.text, sender: m.sender }))
        });
      }
      
      setTimeout(() => {
        setMessages(prev => [...prev, { text: response.data.response, sender: 'bot' }]);
        setIsTyping(false);
        setIsUploading(false);
      }, 800);
    } catch (error) {
      setIsTyping(false);
      setIsUploading(false);
      setMessages(prev => [...prev, { text: "I'm having trouble processing that right now. Please try again!", sender: 'bot' }]);
    }
  };

  const formatMessage = (text) => {
    return text.split('\n').map((line, i) => (
      <span key={i}>
        {line.startsWith('•') || line.startsWith('*') ? (
            <div style={{ marginLeft: '10px', marginBottom: '5px', display: 'flex', gap: '8px' }}>
                <span style={{ color: 'var(--accent-purple)' }}>•</span>
                <span>{line.substring(1).trim()}</span>
            </div>
        ) : (
            <p style={{ marginBottom: line.trim() ? '10px' : '0' }}>{line}</p>
        )}
      </span>
    ));
  };

  if (!isOpen) return (
    <div 
      className="chat-toggle glass-card" 
      onClick={() => setIsOpen(true)} 
      style={{ 
        position: 'fixed', 
        bottom: '2rem', 
        right: '2rem', 
        width: '65px', 
        height: '65px', 
        borderRadius: '50%', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        cursor: 'pointer', 
        zIndex: 5000, 
        background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', 
        boxShadow: '0 10px 25px rgba(99, 102, 241, 0.5)',
        border: '2px solid rgba(255, 255, 255, 0.2)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
      }}
      onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1) rotate(5deg)'}
      onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1) rotate(0deg)'}
    >
      <Bot size={32} color="white" />
      <div style={{ position: 'absolute', top: '-5px', right: '-5px', width: '12px', height: '12px', background: '#10b981', borderRadius: '50%', border: '2px solid white' }}></div>
    </div>
  );

  return (
    <div className={`chat-assistant glass-card ${isMinimized ? 'minimized' : ''}`} style={{ transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)', zIndex: 5000 }}>
      <div className="chat-header" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ background: 'rgba(255,255,255,0.1)', padding: '6px', borderRadius: '10px' }}>
            <Bot size={22} className="accent-purple" />
          </div>
          <div>
            <span style={{ fontWeight: 'bold', fontSize: '0.95rem', display: 'block' }}>Library Expert AI</span>
            <span style={{ fontSize: '0.7rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
               <span style={{ width: '6px', height: '6px', background: '#10b981', borderRadius: '50%' }}></span> Online
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button 
            onClick={() => {
              window.location.href = '/ai-assistant';
              setIsOpen(false);
            }}
            style={{ 
              background: 'rgba(255,255,255,0.15)', 
              border: 'none', 
              color: 'white', 
              cursor: 'pointer', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '5px', 
              padding: '5px 10px', 
              borderRadius: '8px', 
              fontSize: '0.75rem', 
              fontWeight: 'bold' 
            }}
            title="Open Camera Scanning & OCR Workspace"
          >
            <Camera size={13} /> Scanner
          </button>
          <button 
            onClick={() => setIsMinimized(!isMinimized)}
            style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', fontSize: '1.2rem' }}
          >
            {isMinimized ? '+' : '−'}
          </button>
          <X size={20} style={{ cursor: 'pointer', opacity: 0.7 }} onClick={() => setIsOpen(false)} />
        </div>
      </div>

      {!isMinimized && (
        <>
          <div className="chat-messages" style={{ padding: '1.25rem', background: 'rgba(0,0,0,0.2)' }}>
            {messages.map((msg, index) => (
              <div key={index} className={`message ${msg.sender}`} style={{ 
                marginBottom: '1rem',
                padding: '0.8rem 1.1rem',
                borderRadius: msg.sender === 'bot' ? '16px 16px 16px 4px' : '16px 16px 4px 16px',
                maxWidth: '85%',
                fontSize: '0.9rem',
                lineHeight: '1.5',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }}>
                {formatMessage(msg.text)}
              </div>
            ))}
            {isTyping && (
              <div className="message bot" style={{ padding: '0.8rem 1.1rem', borderRadius: '16px 16px 16px 4px', width: '60px' }}>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <div className="typing-dot"></div>
                  <div className="typing-dot" style={{ animationDelay: '0.2s' }}></div>
                  <div className="typing-dot" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            )}
          </div>

          <div className="chat-input-area" style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', borderTop: '1px solid var(--glass-border)' }}>
            {selectedFile && (
              <div style={{ marginBottom: '10px', padding: '8px', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--accent-purple)', fontWeight: 'bold' }}>📎 {selectedFile.name}</span>
                <X size={14} style={{ cursor: 'pointer' }} onClick={() => setSelectedFile(null)} />
              </div>
            )}
            <div style={{ position: 'relative', width: '100%' }}>
              {showPlusMenu && (
                <div ref={plusMenuRef} className="glass-card" style={{ 
                  position: 'absolute', 
                  bottom: '55px', 
                  right: '45px', 
                  background: 'var(--glass-bg)', 
                  border: '1px solid var(--glass-border)',
                  borderRadius: '12px',
                  padding: '6px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                  width: '140px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                  zIndex: 6000
                }}>
                  <button 
                    onClick={() => {
                      navigate('/ai-assistant?tab=camera');
                      setShowPlusMenu(false);
                    }}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '8px', 
                      padding: '8px 10px', 
                      background: 'transparent', 
                      border: 'none', 
                      color: 'var(--text-primary)', 
                      fontSize: '0.8rem', 
                      cursor: 'pointer',
                      borderRadius: '8px',
                      textAlign: 'left',
                      width: '100%',
                      fontWeight: '500'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(124, 58, 237, 0.08)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <Camera size={14} style={{ color: 'var(--accent-purple)' }} />
                    <span>Use Camera</span>
                  </button>
                  <button 
                    onClick={() => {
                      navigate('/ai-assistant?tab=upload');
                      setShowPlusMenu(false);
                    }}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '8px', 
                      padding: '8px 10px', 
                      background: 'transparent', 
                      border: 'none', 
                      color: 'var(--text-primary)', 
                      fontSize: '0.8rem', 
                      cursor: 'pointer',
                      borderRadius: '8px',
                      textAlign: 'left',
                      width: '100%',
                      fontWeight: '500'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(124, 58, 237, 0.08)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <Upload size={14} style={{ color: 'var(--accent-purple)' }} />
                    <span>Upload Image</span>
                  </button>
                  <button 
                    onClick={() => {
                      document.getElementById('pdf-upload').click();
                      setShowPlusMenu(false);
                    }}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '8px', 
                      padding: '8px 10px', 
                      background: 'transparent', 
                      border: 'none', 
                      color: 'var(--text-primary)', 
                      fontSize: '0.8rem', 
                      cursor: 'pointer',
                      borderRadius: '8px',
                      textAlign: 'left',
                      width: '100%',
                      fontWeight: '500'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(124, 58, 237, 0.08)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <FileText size={14} style={{ color: 'var(--accent-purple)' }} />
                    <span>Upload PDF</span>
                  </button>
                </div>
              )}
              <input 
                type="text" 
                className="chat-input" 
                placeholder="Ask me anything..." 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                style={{ height: '45px', paddingRight: '90px' }}
              />
              <div style={{ position: 'absolute', right: '5px', top: '50%', transform: 'translateY(-50%)', display: 'flex', gap: '5px' }}>
                <input 
                  type="file" 
                  id="pdf-upload" 
                  style={{ display: 'none' }} 
                  accept=".pdf"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                />
                <button 
                  onClick={() => setShowPlusMenu(!showPlusMenu)}
                  style={{ 
                    width: '35px', 
                    height: '35px', 
                    borderRadius: '10px', 
                    border: 'none', 
                    background: selectedFile || showPlusMenu ? 'var(--accent-purple)' : 'rgba(255,255,255,0.05)', 
                    color: selectedFile || showPlusMenu ? 'white' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s ease'
                  }}
                  title="Add attachment or scan"
                >
                  <Plus size={16} style={{ transform: showPlusMenu ? 'rotate(45deg)' : 'none', transition: 'transform 0.2s ease' }} />
                </button>
                <button 
                  onClick={startListening}
                  style={{ 
                    width: '35px', 
                    height: '35px', 
                    borderRadius: '10px', 
                    border: 'none', 
                    background: isListening ? '#ef4444' : 'rgba(255,255,255,0.05)', 
                    color: isListening ? 'white' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    animation: isListening ? 'pulse 1.5s infinite' : 'none'
                  }}
                >
                  {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                </button>
                <button 
                  className="btn-send" 
                  onClick={handleSend}
                  disabled={isUploading}
                  style={{ width: '35px', height: '35px', borderRadius: '10px', background: isUploading ? 'var(--text-secondary)' : 'var(--accent-purple)' }}
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ChatAssistant;
