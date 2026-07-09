import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { MessageSquare, X, Send, Trash2, HelpCircle, Activity } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Chatbot() {
  const { messages, addMessage, clearMessages, products } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Status check for Ollama
  const [ollamaStatus, setOllamaStatus] = useState('checking'); // 'online', 'offline', 'checking'
  const [availableModel, setAvailableModel] = useState('llama3'); // Default model

  const chatEndRef = useRef(null);

  // Auto-scroll to the bottom of messages
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Ping Ollama tags endpoint to check status and auto-detect models
  useEffect(() => {
    const checkOllama = async () => {
      try {
        const response = await fetch('http://localhost:11434/api/tags');
        if (response.ok) {
          const data = await response.json();
          if (data.models && data.models.length > 0) {
            setAvailableModel(data.models[0].name);
            setOllamaStatus('online');
          } else {
            setOllamaStatus('online'); // Running, but no models downloaded
          }
        } else {
          setOllamaStatus('offline');
        }
      } catch (err) {
        setOllamaStatus('offline');
      }
    };

    checkOllama();
    // Refresh status check every 30 seconds
    const interval = setInterval(checkOllama, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userText = inputValue.trim();
    setInputValue('');
    addMessage('user', userText);
    setIsLoading(true);

    if (ollamaStatus === 'online') {
      try {
        const response = await fetch('http://localhost:11434/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: availableModel,
            messages: [
              {
                role: 'system',
                content: `You are an AI assistant for "Coffee R Us", a premium coffee e-commerce store dashboard. 
                You help store admins manage inventory, analyze sales, configure prices, and recommend blends. 
                Here is the current active inventory for reference: ${JSON.stringify(products)}. 
                Respond concisely and professionally.`
              },
              ...messages.map(m => ({ role: m.role, content: m.content })),
              { role: 'user', content: userText }
            ],
            stream: false
          })
        });

        if (!response.ok) {
          throw new Error('Ollama server returned error');
        }

        const data = await response.json();
        addMessage('assistant', data.message.content);
      } catch (err) {
        console.error('Ollama API error, falling back to simulated response:', err);
        generateSimulatedResponse(userText);
      } finally {
        setIsLoading(false);
      }
    } else {
      // Simulate response offline after a short delay
      setTimeout(() => {
        generateSimulatedResponse(userText);
        setIsLoading(false);
      }, 1000);
    }
  };

  // Smart Offline Simulation Generator
  const generateSimulatedResponse = (query) => {
    const q = query.toLowerCase();
    let reply = '';

    const prefix = `*(Simulated AI Assistant - Ollama is currently offline)*\n\n`;

    if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
      reply = "Hello there! I'm your Coffee R Us store assistant. I can help you analyze products, calculate margins, suggest description copy, or answer admin questions. What can I do for you today?";
    } else if (q.includes('list') || q.includes('show') || q.includes('product') || q.includes('inventory')) {
      reply = `You currently have **${products.length} types of coffee** in your inventory:\n\n` +
        products.map(p => `- **${p.name}** (${p.origin}) - $${Number(p.price).toFixed(2)} | Stock: ${p.stock}`).join('\n') +
        `\n\nTo add more products, you can navigate to the **Add Product** tab in the top menu.`;
    } else if (q.includes('add') || q.includes('create') || q.includes('new product')) {
      reply = "To add a new coffee product to the catalog:\n1. Click on the **+ Add Product** button in the header.\n2. Fill out the form fields: name, origin, description, price, category, and initial stock.\n3. The app uses standard HTML inputs with `useId` and focuses the name field via a `useRef` hook.\n4. Click **Create Product** to send a POST request to our simulated backend.";
    } else if (q.includes('edit') || q.includes('update') || q.includes('price') || q.includes('change')) {
      reply = "To update or change coffee details (such as the price):\n1. Select the **Details** button on any coffee card in the catalog.\n2. On the details page, hover over the field (e.g. price or description) and click the Edit button.\n3. Enter the new value and press Save. This triggers a PATCH request to our JSON-server to maintain persistent changes.";
    } else if (q.includes('delete') || q.includes('remove')) {
      reply = "To delete a product from the database, look for the Trash icon 🗑️ on any card in the main catalog. Confirm the prompt to trigger a DELETE request which removes it from the catalog permanently.";
    } else if (q.includes('origin') || q.includes('where') || q.includes('colombia') || q.includes('vietnam')) {
      const origins = [...new Set(products.map(p => p.origin).filter(Boolean))];
      reply = `Our current coffee beans are sourced from **${origins.length} unique origins**: ${origins.join(', ')}.\n\nSingle-origin beans like **Ethiopian Yirgacheffe** and **Sumatra Mandheling** sell at premium prices, while blends like the **House Blend** provide consistent chocolatey notes.`;
    } else if (q.includes('stat') || q.includes('average') || q.includes('kpi') || q.includes('sales')) {
      const total = products.length;
      const avg = total ? (products.reduce((acc, curr) => acc + Number(curr.price), 0) / total).toFixed(2) : '0.00';
      const lowStock = products.filter(p => p.stock < 20).map(p => p.name);
      
      reply = `### Store Performance Metrics:\n` +
        `- **Total Coffee Products**: ${total}\n` +
        `- **Average Catalog Price**: $${avg}\n` +
        `- **Items with Low Stock (< 20 units)**: ${lowStock.length ? lowStock.join(', ') : 'None, all healthy!'}\n\n` +
        `Consider restocking single-origins to keep the catalog fresh!`;
    } else {
      reply = "I understand you're asking about store operations. As your AI helper, I can guide you through managing products, editing prices, or viewing inventory statistics. Let me know if you want a list of products, instructions on editing, or store statistics!";
    }

    addMessage('assistant', prefix + reply);
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          backgroundColor: 'var(--color-primary)',
          color: '#fff',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 30px rgba(217, 119, 6, 0.4), var(--shadow-glow)',
          zIndex: 1000,
          transition: 'transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.08)')}
        onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
        title="Open AI Assistant"
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
      </button>

      {/* Chat Dialog Drawer */}
      {isOpen && (
        <div
          className="card-glass"
          style={{
            position: 'fixed',
            bottom: '96px',
            right: '24px',
            width: '380px',
            height: '550px',
            maxHeight: 'calc(100vh - 120px)',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 1000,
            animation: 'fadeIn 0.25s ease-out',
            boxShadow: 'var(--shadow-lg), var(--shadow-accent-glow)',
            overflow: 'hidden'
          }}
        >
          {/* Header */}
          <div style={{
            padding: '1rem',
            borderBottom: '1px solid var(--border-light)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'rgba(255,255,255,0.01)'
          }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                ☕ Espresso AI Assistant
              </h3>
              {/* Status Badge */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.25rem' }}>
                <span style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: ollamaStatus === 'online' ? 'var(--color-success)' : ollamaStatus === 'offline' ? 'var(--color-danger)' : 'var(--color-warning)',
                  display: 'inline-block'
                }}></span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                  {ollamaStatus === 'online' ? `Ollama Active (${availableModel})` : ollamaStatus === 'offline' ? 'Ollama Offline (Simulated Mode)' : 'Checking Ollama...'}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={clearMessages}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
                title="Clear Chat History"
              >
                <Trash2 size={16} />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div style={{
            flex: 1,
            padding: '1rem',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            backgroundColor: 'rgba(0,0,0,0.1)'
          }}>
            {messages.map((msg, index) => (
              <div
                key={index}
                style={{
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div style={{
                  padding: '0.75rem 1rem',
                  borderRadius: '12px',
                  borderTopRightRadius: msg.role === 'user' ? '2px' : '12px',
                  borderTopLeftRadius: msg.role === 'user' ? '12px' : '2px',
                  backgroundColor: msg.role === 'user' ? 'var(--color-primary)' : 'var(--bg-surface-hover)',
                  color: msg.role === 'user' ? '#fff' : 'var(--text-primary)',
                  fontSize: '0.85rem',
                  border: msg.role === 'user' ? 'none' : '1px solid var(--border-light)',
                  lineHeight: '1.4',
                  boxShadow: 'var(--shadow-sm)'
                }}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.content}
                  </ReactMarkdown>
                </div>
                <span style={{
                  fontSize: '0.65rem',
                  color: 'var(--text-muted)',
                  marginTop: '4px',
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  textTransform: 'capitalize'
                }}>
                  {msg.role}
                </span>
              </div>
            ))}
            
            {isLoading && (
              <div style={{ alignSelf: 'flex-start', maxWidth: '85%', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <div style={{
                  padding: '0.75rem 1rem',
                  borderRadius: '12px',
                  borderTopLeftRadius: '2px',
                  backgroundColor: 'var(--bg-surface-hover)',
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  gap: '4px',
                  alignItems: 'center'
                }}>
                  <span className="dot" style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--text-muted)', display: 'inline-block', animation: 'bounce 1.4s infinite ease-in-out both' }}></span>
                  <span className="dot" style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--text-muted)', display: 'inline-block', animation: 'bounce 1.4s infinite ease-in-out both 0.2s' }}></span>
                  <span className="dot" style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--text-muted)', display: 'inline-block', animation: 'bounce 1.4s infinite ease-in-out both 0.4s' }}></span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Form Input Footer */}
          <form
            onSubmit={handleSend}
            style={{
              padding: '1rem',
              borderTop: '1px solid var(--border-light)',
              display: 'flex',
              gap: '0.5rem',
              backgroundColor: 'rgba(255,255,255,0.01)'
            }}
          >
            <input
              type="text"
              placeholder="Ask about inventory, editing prices..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={isLoading}
              style={{
                flex: 1,
                padding: '0.6rem 0.8rem',
                fontSize: '0.85rem',
                backgroundColor: 'var(--bg-main)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-primary)',
                outline: 'none',
                transition: 'border-color var(--transition-fast)'
              }}
              onFocus={(e) => (e.target.style.borderColor = 'var(--color-primary)')}
              onBlur={(e) => (e.target.style.borderColor = 'var(--border-light)')}
            />
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              style={{
                backgroundColor: 'var(--color-primary)',
                color: '#fff',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                opacity: (isLoading || !inputValue.trim()) ? 0.6 : 1,
                transition: 'all var(--transition-fast)'
              }}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      {/* Embedded Typing animation keyframes */}
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1.0); }
        }
      `}</style>
    </>
  );
}
