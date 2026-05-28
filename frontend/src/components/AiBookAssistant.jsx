import React, { useState, useEffect, useRef } from 'react';
import Tesseract from 'tesseract.js';
import axios from 'axios';
import { 
  BookOpen, Camera, Upload, Trash2, RefreshCw, Play, Key, 
  Sparkles, FileText, CheckCircle, HelpCircle, Globe, List, 
  HelpCircle as QuestionIcon, Plus, Copy, Check, Download, Printer 
} from 'lucide-react';

const AiBookAssistant = () => {
  const [scannedPages, setScannedPages] = useState([]);
  const [extractedText, setExtractedText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrStatus, setOcrStatus] = useState('');
  const [apiKey, setApiKey] = useState(localStorage.getItem('gemini_api_key') || '');
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [activeTab, setActiveTab] = useState('upload');
  
  // Camera scanning state
  const [cameraStream, setCameraStream] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  // AI response state
  const [aiResponse, setAiResponse] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [copiedState, setCopiedState] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('Spanish');
  const [qaQuery, setQaQuery] = useState('');
  const [activeAiAction, setActiveAiAction] = useState('');

  // Handle URL parameters for tab switching
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'camera') {
      setActiveTab('camera');
      setCameraActive(true);
    } else if (tabParam === 'upload') {
      setActiveTab('upload');
      setCameraActive(false);
    }
  }, []);

  // Handle camera start/stop
  useEffect(() => {
    if (cameraActive) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [cameraActive]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } 
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Camera access failed:', err);
      alert('Camera access denied or unavailable. Please check system permissions.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
  };

  const captureFrame = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const context = canvas.getContext('2d');
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/png');
      
      const newPage = {
        id: Date.now() + Math.random(),
        src: dataUrl,
        name: `Captured Page ${scannedPages.length + 1}.png`,
        type: 'image/png'
      };
      setScannedPages(prev => [...prev, newPage]);
      triggerToast('Snapshot added to scan queue!');
    }
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      if (file.type === 'application/pdf') {
        const newPage = {
          id: Date.now() + Math.random(),
          src: null,
          name: file.name,
          type: file.type,
          file: file
        };
        setScannedPages(prev => [...prev, newPage]);
      } else {
        const reader = new FileReader();
        reader.onloadend = () => {
          const newPage = {
            id: Date.now() + Math.random(),
            src: reader.result,
            name: file.name,
            type: file.type,
            file: file
          };
          setScannedPages(prev => [...prev, newPage]);
        };
        reader.readAsDataURL(file);
      }
    });
    triggerToast(`${files.length} document(s) added to scan queue!`);
    e.target.value = null; // reset input
  };

  const removePage = (id) => {
    setScannedPages(prev => prev.filter(p => p.id !== id));
  };

  const clearQueue = () => {
    setScannedPages([]);
  };

  const saveApiKey = (key) => {
    setApiKey(key);
    localStorage.setItem('gemini_api_key', key);
    setShowKeyInput(false);
    triggerToast('Gemini API Key updated!');
  };

  const triggerToast = (msg, type = 'info') => {
    window.dispatchEvent(new CustomEvent('show-toast', { detail: { message: msg, type } }));
  };

  // Run Tesseract.js / Backend PDF Text Extraction
  const processOCR = async () => {
    if (scannedPages.length === 0) {
      triggerToast('Please upload or scan pages first!', 'warning');
      return;
    }

    setIsProcessing(true);
    setOcrProgress(0);
    setOcrStatus('Initializing OCR Engines...');

    let textCompiled = '';

    try {
      for (let i = 0; i < scannedPages.length; i++) {
        const page = scannedPages[i];
        setOcrStatus(`Extracting page ${i + 1} of ${scannedPages.length}...`);
        
        if (page.type === 'application/pdf') {
          // Process PDF on the backend
          const formData = new FormData();
          formData.append('file', page.file);
          const response = await axios.post('http://localhost:8080/api/ai-assistant/extract-pdf-text', formData);
          
          if (response.data.text) {
            textCompiled += `--- [Page ${page.name}] ---\n` + response.data.text + '\n\n';
          }
          if (response.data.warning) {
            triggerToast(response.data.warning, 'warning');
          }
          setOcrProgress(Math.round(((i + 1) / scannedPages.length) * 100));
        } else {
          // Process image using Tesseract.js client side
          const result = await Tesseract.recognize(
            page.src,
            'eng',
            {
              logger: m => {
                if (m.status === 'recognizing text') {
                  const base = (i / scannedPages.length) * 100;
                  const add = (m.progress * 100) / scannedPages.length;
                  setOcrProgress(Math.round(base + add));
                }
              }
            }
          );
          textCompiled += `--- [Page ${page.name}] ---\n` + result.data.text + '\n\n';
        }
      }

      setExtractedText(prev => prev ? prev + '\n' + textCompiled : textCompiled);
      setOcrStatus('OCR Extraction completed!');
      setOcrProgress(100);
      triggerToast('OCR Text extraction completed successfully!', 'success');
      setTimeout(() => {
        setIsProcessing(false);
        setOcrProgress(0);
        setOcrStatus('');
      }, 1500);
    } catch (error) {
      console.error(error);
      setOcrStatus('Error during OCR processing.');
      triggerToast('OCR extraction encountered an error.', 'error');
      setIsProcessing(false);
    }
  };

  // Perform AI understanding action
  const handleAiAction = async (actionType, additionalPrompt = '') => {
    if (!extractedText.trim()) {
      triggerToast('Please extract text from book pages first!', 'warning');
      return;
    }

    setIsAiLoading(true);
    setActiveAiAction(actionType);
    setAiResponse('');

    let prompt = '';
    switch (actionType) {
      case 'summary':
        prompt = `Generate a short, clear, and structured summary highlighting the main ideas and core takeaways from this text:\n\n${extractedText}`;
        break;
      case 'explain':
        prompt = `Provide a comprehensive, detailed explanation and conceptual analysis of this text. Break down the components and summarize the flow of ideas:\n\n${extractedText}`;
        break;
      case 'concepts':
        prompt = `Act as an expert teacher. Identify difficult terms, jargon, or complex concepts in the following text and explain them in very simple, conversational language with analogies where possible:\n\n${extractedText}`;
        break;
      case 'chapters':
        prompt = `Based on the following text, group the topics and partition them into a clean chapter-wise or section-wise outline. Under each chapter, write a clear bulleted summary explaining the contents:\n\n${extractedText}`;
        break;
      case 'keywords':
        prompt = `Identify the 5-10 most important keywords, names, or technical terms in this text. Provide a dictionary-style glossary defining each in context:\n\n${extractedText}`;
        break;
      case 'notes':
        prompt = `Create a structured student revision note set. Include a "Cheat Sheet" summary section, a key points list, structured notes under clear headers, and 3-5 study highlights or memory tips based on this text:\n\n${extractedText}`;
        break;
      case 'mcq':
        prompt = `Generate 5 high-quality Multiple Choice Questions (MCQs) with options A, B, C, D (showing the correct answer) and 3 short-answer interview questions with answers based on the following text:\n\n${extractedText}`;
        break;
      case 'formulas':
        prompt = `Identify and extract all formulas, equations, mathematical/scientific assertions, models, and critical rules/laws in the following text. Format formulas in clear markdown code blocks or quotes, and explain what each variable stands for:\n\n${extractedText}`;
        break;
      case 'translate':
        prompt = `Translate the following text into ${selectedLanguage}. Keep the original formatting, headings, and meaning as accurate as possible:\n\n${extractedText}`;
        break;
      case 'qa':
        prompt = `Using the following text as your context, answer this question: "${additionalPrompt}". If the answer is not present, respond stating that the context doesn't contain enough details. Context:\n${extractedText}`;
        break;
      default:
        prompt = `Analyze the following text and summarize key highlights:\n\n${extractedText}`;
    }

    try {
      if (apiKey.trim()) {
        // Direct call to Gemini API
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
        const body = {
          contents: [{ parts: [{ text: prompt }] }]
        };
        const response = await axios.post(url, body);
        const output = response.data.candidates[0].content.parts[0].text;
        setAiResponse(output);
        triggerToast('AI response generated!', 'success');
      } else {
        // Fallback to local Spring Boot API
        const response = await axios.post('http://localhost:8080/api/ai-assistant/analyze-text', {
          text: extractedText,
          action: actionType,
          targetLanguage: selectedLanguage
        });
        setAiResponse(response.data.response);
        triggerToast('Local AI response generated (Fallback Active)', 'info');
      }
    } catch (err) {
      console.error(err);
      triggerToast('AI request failed. Please check your network or API Key.', 'error');
      setAiResponse('### Error Processing AI Command\n\nWe could not connect to the AI model. Please verify your internet connection or try checking your Gemini API Key in the settings at the top right of this page.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(aiResponse);
    setCopiedState(true);
    triggerToast('Copied to clipboard!', 'success');
    setTimeout(() => setCopiedState(false), 2000);
  };

  const printResponse = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>AI Book Assistant Output</title>
          <style>
            body { font-family: system-ui, sans-serif; padding: 2rem; line-height: 1.6; color: #1e293b; }
            h2, h3 { color: #6366f1; }
            pre { background: #f1f5f9; padding: 1rem; border-radius: 8px; }
            blockquote { border-left: 4px solid #6366f1; padding-left: 1rem; margin-left: 0; color: #475569; }
          </style>
        </head>
        <body>
          ${aiResponse.replace(/\n/g, '<br/>')}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const downloadTextFile = () => {
    const blob = new Blob([aiResponse], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `AI-Book-Understanding-${activeAiAction || 'analysis'}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast('File downloaded successfully!');
  };

  return (
    <div className="main-content" style={{ padding: 0, background: 'none' }}>
      {/* Upper Navigation & Settings */}
      <div className="glass-card" style={{ padding: '1.25rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', background: 'var(--header-gradient)', color: 'white' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ background: 'rgba(255,255,255,0.2)', padding: '10px', borderRadius: '12px' }}>
            <BookOpen size={26} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 'bold', margin: 0 }}>AI Book Scanner & Understanding Workspace</h1>
            <span style={{ fontSize: '0.8rem', opacity: 0.9 }}>Scan pages, extract text with OCR, and use AI to generate notes, MCQs, or summarize.</span>
          </div>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <button 
            className="btn-add" 
            onClick={() => setShowKeyInput(!showKeyInput)}
            style={{ 
              background: apiKey ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255,255,255,0.15)',
              border: apiKey ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.2)', 
              color: 'white',
              fontSize: '0.85rem',
              padding: '0.5rem 1rem'
            }}
          >
            <Key size={16} /> 
            {apiKey ? 'API Key Saved' : 'Set Gemini Key'}
          </button>
        </div>
      </div>

      {/* API Key Modal Form */}
      {showKeyInput && (
        <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem', border: '1px solid var(--accent-purple)', background: 'rgba(124, 58, 237, 0.05)' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Key size={18} className="accent-purple" /> Google Gemini API Key Settings
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Entering your API key allows you to request premium understanding from Gemini 1.5. If empty, the system runs a smart offline rules engine on the server.
          </p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input 
              type="password" 
              placeholder="Paste AIzaSy... Gemini Key" 
              defaultValue={apiKey}
              id="gemini-key-field"
              className="chat-input"
              style={{ flex: 1, height: '40px', background: 'var(--glass-bg)', color: 'var(--text-primary)' }}
            />
            <button 
              className="btn-action" 
              onClick={() => saveApiKey(document.getElementById('gemini-key-field').value)}
              style={{ background: 'var(--accent-purple)', height: '40px', display: 'flex', alignItems: 'center' }}
            >
              Save Key
            </button>
            <button 
              className="btn-action-small" 
              onClick={() => setShowKeyInput(false)}
              style={{ border: '1px solid var(--text-secondary)', color: 'var(--text-secondary)' }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Main Grid Workspace */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', height: 'calc(100vh - 200px)' }}>
        
        {/* Left Hand Column: Scanning & Uploading Workspace */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
          
          {/* Tab Selector */}
          <div style={{ display: 'flex', borderBottom: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.02)' }}>
            <button 
              onClick={() => { setActiveTab('upload'); setCameraActive(false); }}
              className={`nav-item`}
              style={{ 
                flex: 1, 
                justifyContent: 'center', 
                borderRadius: 0, 
                borderBottom: activeTab === 'upload' ? '3px solid var(--accent-purple)' : 'none',
                color: activeTab === 'upload' ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontWeight: activeTab === 'upload' ? 'bold' : 'normal',
                background: activeTab === 'upload' ? 'rgba(124, 58, 237, 0.05)' : 'transparent',
                padding: '1rem'
              }}
            >
              <Upload size={18} /> Upload Files
            </button>
            <button 
              onClick={() => { setActiveTab('camera'); setCameraActive(true); }}
              className={`nav-item`}
              style={{ 
                flex: 1, 
                justifyContent: 'center', 
                borderRadius: 0, 
                borderBottom: activeTab === 'camera' ? '3px solid var(--accent-purple)' : 'none',
                color: activeTab === 'camera' ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontWeight: activeTab === 'camera' ? 'bold' : 'normal',
                background: activeTab === 'camera' ? 'rgba(124, 58, 237, 0.05)' : 'transparent',
                padding: '1rem'
              }}
            >
              <Camera size={18} /> Camera Scanner
            </button>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '1.25rem', overflowY: 'auto', gap: '1rem' }}>
            {activeTab === 'upload' ? (
              <div 
                onClick={() => fileInputRef.current.click()}
                style={{ 
                  border: '2px dashed var(--accent-purple)', 
                  borderRadius: '12px', 
                  padding: '2rem 1rem', 
                  textAlign: 'center', 
                  cursor: 'pointer',
                  background: 'rgba(99, 102, 241, 0.03)',
                  transition: 'background 0.3s ease'
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFileUpload({ target: { files: e.dataTransfer.files } });
                }}
              >
                <Upload size={40} className="accent-purple" style={{ margin: '0 auto 10px', opacity: 0.8 }} />
                <h4 style={{ margin: '0 0 5px', fontSize: '0.95rem' }}>Drag & Drop Book Files Here</h4>
                <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Supports JPG, PNG, and PDF formats</p>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  multiple 
                  style={{ display: 'none' }} 
                  accept=".jpg,.jpeg,.png,.pdf" 
                  onChange={handleFileUpload} 
                />
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ 
                  position: 'relative', 
                  borderRadius: '12px', 
                  overflow: 'hidden', 
                  background: 'black', 
                  aspectRatio: '16/9',
                  border: '1.5px solid var(--glass-border)'
                }}>
                  {cameraActive ? (
                    <>
                      <video 
                        ref={videoRef} 
                        autoPlay 
                        playsInline 
                        muted 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                      />
                      {/* Scanning visual effect overlay */}
                      <div className="scanning-line" style={{ 
                        position: 'absolute', 
                        top: 0, 
                        left: 0, 
                        width: '100%', 
                        height: '4px', 
                        background: 'linear-gradient(to bottom, transparent, #818cf8, transparent)', 
                        boxShadow: '0 0 8px #818cf8',
                        animation: 'scanLine 3s linear infinite'
                      }}></div>
                    </>
                  ) : (
                    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', flexDirection: 'column', gap: '10px' }}>
                      <Camera size={36} />
                      <span style={{ fontSize: '0.85rem' }}>Camera is currently inactive.</span>
                    </div>
                  )}
                </div>
                
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    className="btn-add" 
                    onClick={() => setCameraActive(!cameraActive)}
                    style={{ flex: 1, justifyContent: 'center', background: cameraActive ? '#ef4444' : 'var(--accent-purple)' }}
                  >
                    {cameraActive ? 'Stop Stream' : 'Activate Camera'}
                  </button>
                  {cameraActive && (
                    <button 
                      className="btn-add" 
                      onClick={captureFrame} 
                      style={{ flex: 1, justifyContent: 'center', background: '#10b981' }}
                    >
                      Capture Page Frame
                    </button>
                  )}
                </div>
                <canvas ref={canvasRef} style={{ display: 'none' }} />
              </div>
            )}

            {/* Document Queue Workspace */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '5px' }}>
                <h4 style={{ margin: 0, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <List size={16} /> Scan & Upload Queue ({scannedPages.length})
                </h4>
                {scannedPages.length > 0 && (
                  <button 
                    onClick={clearQueue} 
                    style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '0.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <Trash2 size={12} /> Clear Queue
                  </button>
                )}
              </div>

              {scannedPages.length === 0 ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', fontSize: '0.8rem', border: '1.5px dashed var(--glass-border)', borderRadius: '10px', minHeight: '120px' }}>
                  No pages in scan queue. Capture snapshots or upload book pages.
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '10px', maxHeight: '180px', overflowY: 'auto', padding: '5px' }}>
                  {scannedPages.map(page => (
                    <div 
                      key={page.id} 
                      style={{ 
                        position: 'relative', 
                        borderRadius: '8px', 
                        overflow: 'hidden', 
                        border: '1.5px solid var(--glass-border)',
                        background: 'rgba(0,0,0,0.05)',
                        aspectRatio: '3/4',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center'
                      }}
                    >
                      {page.type === 'application/pdf' ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px', padding: '5px' }}>
                          <FileText size={24} className="accent-purple" />
                          <span style={{ fontSize: '0.65rem', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', width: '100%', wordBreak: 'break-all' }}>{page.name}</span>
                        </div>
                      ) : (
                        <img src={page.src} alt={page.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      )}
                      <button 
                        onClick={() => removePage(page.id)}
                        style={{ 
                          position: 'absolute', 
                          top: '3px', 
                          right: '3px', 
                          background: 'rgba(239, 68, 68, 0.8)', 
                          color: 'white', 
                          border: 'none', 
                          borderRadius: '50%', 
                          width: '18px', 
                          height: '18px', 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          cursor: 'pointer' 
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* OCR Extract trigger */}
            {scannedPages.length > 0 && (
              <div className="glass-card" style={{ padding: '0.8rem 1rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                  <span>{isProcessing ? ocrStatus : 'Queue ready for processing'}</span>
                  {ocrProgress > 0 && <span style={{ fontWeight: 'bold' }}>{ocrProgress}%</span>}
                </div>
                {ocrProgress > 0 && (
                  <div style={{ width: '100%', height: '6px', background: 'rgba(0,0,0,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${ocrProgress}%`, height: '100%', background: 'var(--accent-purple)', transition: 'width 0.2s ease' }}></div>
                  </div>
                )}
                <button 
                  className="btn-add" 
                  disabled={isProcessing}
                  onClick={processOCR}
                  style={{ width: '100%', justifyContent: 'center', background: isProcessing ? 'var(--text-secondary)' : 'var(--grad-purple)', backgroundStyle: 'linear-gradient' }}
                >
                  {isProcessing ? <RefreshCw className="spinning" size={16} /> : <Play size={16} />}
                  {isProcessing ? 'Performing OCR Extraction...' : 'Extract Text from Scanned Queue'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Hand Column: Document Workspace & AI Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', height: '100%' }}>
          
          {/* Split 1: Raw Text Editor Workspace */}
          <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '1.25rem' }}>
            <h4 style={{ margin: '0 0 10px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <FileText size={16} /> Extracted Book Text Workspace
            </h4>
            <textarea 
              value={extractedText}
              onChange={(e) => setExtractedText(e.target.value)}
              placeholder="Extracted book text will display here. You can also paste, edit, or clean up text manually to improve AI matching."
              style={{ 
                flex: 1, 
                width: '100%', 
                background: 'rgba(0,0,0,0.02)', 
                border: '1.5px solid var(--glass-border)', 
                borderRadius: '8px', 
                padding: '0.8rem', 
                fontSize: '0.85rem', 
                color: 'var(--text-primary)', 
                fontFamily: 'monospace', 
                resize: 'none', 
                outline: 'none' 
              }}
            />
          </div>

          {/* Split 2: AI Actions Dashboard Panel */}
          <div className="glass-card" style={{ flex: 1.5, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '1.25rem' }}>
            <h4 style={{ margin: '0 0 10px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sparkles size={16} className="accent-purple" /> AI Book Understanding Console
            </h4>

            {/* Actions Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '10px' }}>
              
              <button 
                className="btn-action-small" 
                onClick={() => handleAiAction('summary')}
                style={{ display: 'flex', flexDirection: 'column', gap: '5px', padding: '8px', alignItems: 'center', justifyContent: 'center', background: 'var(--glass-bg)', height: '70px', borderRadius: '10px', border: '1.5px solid var(--glass-border)', color: 'var(--text-primary)' }}
              >
                <Sparkles size={16} color="var(--accent-purple)" />
                <span style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>Summary</span>
              </button>

              <button 
                className="btn-action-small" 
                onClick={() => handleAiAction('explain')}
                style={{ display: 'flex', flexDirection: 'column', gap: '5px', padding: '8px', alignItems: 'center', justifyContent: 'center', background: 'var(--glass-bg)', height: '70px', borderRadius: '10px', border: '1.5px solid var(--glass-border)', color: 'var(--text-primary)' }}
              >
                <BookOpen size={16} color="var(--accent-blue)" />
                <span style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>Explanation</span>
              </button>

              <button 
                className="btn-action-small" 
                onClick={() => handleAiAction('concepts')}
                style={{ display: 'flex', flexDirection: 'column', gap: '5px', padding: '8px', alignItems: 'center', justifyContent: 'center', background: 'var(--glass-bg)', height: '70px', borderRadius: '10px', border: '1.5px solid var(--glass-border)', color: 'var(--text-primary)' }}
              >
                <Sparkles size={16} color="#ef4444" />
                <span style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>Simplifier</span>
              </button>

              <button 
                className="btn-action-small" 
                onClick={() => handleAiAction('chapters')}
                style={{ display: 'flex', flexDirection: 'column', gap: '5px', padding: '8px', alignItems: 'center', justifyContent: 'center', background: 'var(--glass-bg)', height: '70px', borderRadius: '10px', border: '1.5px solid var(--glass-border)', color: 'var(--text-primary)' }}
              >
                <List size={16} color="#f59e0b" />
                <span style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>Chapters</span>
              </button>

              <button 
                className="btn-action-small" 
                onClick={() => handleAiAction('keywords')}
                style={{ display: 'flex', flexDirection: 'column', gap: '5px', padding: '8px', alignItems: 'center', justifyContent: 'center', background: 'var(--glass-bg)', height: '70px', borderRadius: '10px', border: '1.5px solid var(--glass-border)', color: 'var(--text-primary)' }}
              >
                <Globe size={16} color="#06b6d4" />
                <span style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>Keywords</span>
              </button>

              <button 
                className="btn-action-small" 
                onClick={() => handleAiAction('notes')}
                style={{ display: 'flex', flexDirection: 'column', gap: '5px', padding: '8px', alignItems: 'center', justifyContent: 'center', background: 'var(--glass-bg)', height: '70px', borderRadius: '10px', border: '1.5px solid var(--glass-border)', color: 'var(--text-primary)' }}
              >
                <FileText size={16} color="#ec4899" />
                <span style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>Student Notes</span>
              </button>

              <button 
                className="btn-action-small" 
                onClick={() => handleAiAction('mcq')}
                style={{ display: 'flex', flexDirection: 'column', gap: '5px', padding: '8px', alignItems: 'center', justifyContent: 'center', background: 'var(--glass-bg)', height: '70px', borderRadius: '10px', border: '1.5px solid var(--glass-border)', color: 'var(--text-primary)' }}
              >
                <HelpCircle size={16} color="#10b981" />
                <span style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>MCQs / Qs</span>
              </button>

              <button 
                className="btn-action-small" 
                onClick={() => handleAiAction('formulas')}
                style={{ display: 'flex', flexDirection: 'column', gap: '5px', padding: '8px', alignItems: 'center', justifyContent: 'center', background: 'var(--glass-bg)', height: '70px', borderRadius: '10px', border: '1.5px solid var(--glass-border)', color: 'var(--text-primary)' }}
              >
                <BookOpen size={16} color="#6366f1" />
                <span style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>Formulas</span>
              </button>

              {/* Translate Wrapper */}
              <div style={{ display: 'flex', flexDirection: 'column', background: 'var(--glass-bg)', height: '70px', borderRadius: '10px', border: '1.5px solid var(--glass-border)', overflow: 'hidden' }}>
                <select 
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  style={{ background: 'transparent', border: 'none', fontSize: '0.7rem', padding: '2px 5px', color: 'var(--text-primary)', outline: 'none', textAlign: 'center', flex: 1 }}
                >
                  <option value="Spanish">Spanish</option>
                  <option value="French">French</option>
                  <option value="German">German</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Japanese">Japanese</option>
                  <option value="Chinese">Chinese</option>
                </select>
                <button 
                  onClick={() => handleAiAction('translate')}
                  style={{ border: 'none', background: 'var(--accent-purple)', color: 'white', fontSize: '0.75rem', fontWeight: 'bold', padding: '6px', cursor: 'pointer', flex: 1 }}
                >
                  Translate
                </button>
              </div>

            </div>

            {/* Q&A Chat Field */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
              <input 
                type="text" 
                className="chat-input"
                placeholder="Ask specific questions about the scanned book content..."
                value={qaQuery}
                onChange={(e) => setQaQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && qaQuery.trim() && handleAiAction('qa', qaQuery)}
                style={{ flex: 1, height: '40px', background: 'rgba(0,0,0,0.02)', color: 'var(--text-primary)' }}
              />
              <button 
                className="btn-action" 
                onClick={() => qaQuery.trim() && handleAiAction('qa', qaQuery)}
                style={{ background: 'var(--accent-purple)', height: '40px', display: 'flex', alignItems: 'center' }}
              >
                Ask Book
              </button>
            </div>

            {/* AI Output Result Board */}
            <div style={{ flex: 1, border: '1.5px solid var(--glass-border)', borderRadius: '8px', background: 'rgba(0,0,0,0.01)', overflowY: 'auto', padding: '1rem', position: 'relative' }}>
              {isAiLoading ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '10px' }}>
                  <RefreshCw className="spinning accent-purple" size={32} />
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>AI Assistant is studying the book text...</span>
                </div>
              ) : aiResponse ? (
                <>
                  <div style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', gap: '8px', zIndex: 10 }}>
                    <button 
                      onClick={copyToClipboard}
                      style={{ background: 'var(--glass-bg)', border: '1.5px solid var(--glass-border)', borderRadius: '6px', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)' }}
                      title="Copy Output"
                    >
                      {copiedState ? <Check size={16} color="#10b981" /> : <Copy size={16} />}
                    </button>
                    <button 
                      onClick={downloadTextFile}
                      style={{ background: 'var(--glass-bg)', border: '1.5px solid var(--glass-border)', borderRadius: '6px', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)' }}
                      title="Download Markdown File"
                    >
                      <Download size={16} />
                    </button>
                    <button 
                      onClick={printResponse}
                      style={{ background: 'var(--glass-bg)', border: '1.5px solid var(--glass-border)', borderRadius: '6px', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)' }}
                      title="Print / PDF Save"
                    >
                      <Printer size={16} />
                    </button>
                  </div>
                  
                  {/* Markdown content rendering wrapper */}
                  <div className="markdown-response" style={{ fontSize: '0.85rem', lineHeight: '1.6', whiteSpace: 'pre-wrap', color: 'var(--text-primary)', paddingRight: '40px' }}>
                    {aiResponse.split('\n').map((line, idx) => {
                      if (line.startsWith('## ')) {
                        return <h2 key={idx} style={{ color: 'var(--accent-purple)', fontSize: '1.15rem', marginTop: '1.25rem', marginBottom: '0.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '3px' }}>{line.replace('## ', '')}</h2>;
                      }
                      if (line.startsWith('### ')) {
                        return <h3 key={idx} style={{ color: 'var(--accent-blue)', fontSize: '0.95rem', marginTop: '1rem', marginBottom: '0.4rem' }}>{line.replace('### ', '')}</h3>;
                      }
                      if (line.startsWith('- ') || line.startsWith('* ') || line.startsWith('• ')) {
                        return <div key={idx} style={{ display: 'flex', gap: '8px', marginLeft: '12px', marginBottom: '4px' }}>
                          <span style={{ color: 'var(--accent-purple)' }}>•</span>
                          <span>{line.replace(/^[-*•]\s+/, '')}</span>
                        </div>;
                      }
                      if (line.startsWith('> ')) {
                        return <blockquote key={idx} style={{ borderLeft: '3px solid var(--accent-purple)', background: 'rgba(124, 58, 237, 0.03)', padding: '8px 12px', margin: '8px 0', borderRadius: '4px', fontStyle: 'italic' }}>{line.replace('> ', '')}</blockquote>;
                      }
                      if (line.startsWith('| ')) {
                        // Render simple key value line
                        return <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1.5fr 3.5fr', background: 'rgba(0,0,0,0.02)', padding: '5px 8px', borderBottom: '1px solid var(--glass-border)', fontSize: '0.8rem' }}>
                          {line.split('|').filter(x => x.trim()).map((cell, cIdx) => (
                            <span key={cIdx} style={{ fontWeight: cIdx === 0 ? 'bold' : 'normal' }}>{cell.trim().replace(/\*\*/g, '')}</span>
                          ))}
                        </div>;
                      }
                      return <p key={idx} style={{ margin: '0 0 10px 0' }}>{line}</p>;
                    })}
                  </div>
                </>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-secondary)', gap: '10px' }}>
                  <Sparkles size={26} style={{ opacity: 0.6 }} />
                  <span style={{ fontSize: '0.8rem', textAlign: 'center', maxWidth: '300px' }}>Select an action card above or ask a custom question to see the AI analysis output.</span>
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default AiBookAssistant;
