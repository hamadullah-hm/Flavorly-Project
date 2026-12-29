import { useEffect, useRef, useState } from 'react';
import { AlertCircle, ChefHat, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { gsap, prefersReducedMotion } from '../../utils/animations';
import { sendChefMessage } from '../../services/api';
import './AIChefWidget.css';

const WELCOME_MESSAGE = {
  id: 'welcome-msg',
  sender: 'ai',
  text: "Hey there! 👋 I'm your Flavorly AI Chef. I can help you discover delicious recipes, find meals using your available ingredients, and plan your weekly meals. What would you like to cook today?",
};

const SUGGESTED_QUESTIONS = [
  'What can I cook with chicken?',
  'Suggest a healthy dinner.',
  'How do I make Chicken Biryani?',
  'Plan my weekly meals.',
  'Suggest recipes with my ingredients.',
];

export default function AIChefWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isRendered, setIsRendered] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorInfo, setErrorInfo] = useState(null);

  const fabRef = useRef(null);
  const windowRef = useRef(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const typingRef = useRef(null);

  // Floating button hover GSAP animation
  useEffect(() => {
    const fab = fabRef.current;
    if (!fab || prefersReducedMotion()) return undefined;

    const ctx = gsap.context(() => {
      const onEnter = () => {
        gsap.to(fab, {
          scale: 1.08,
          y: -3,
          duration: 0.24,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      };

      const onLeave = () => {
        gsap.to(fab, {
          scale: 1,
          y: 0,
          duration: 0.24,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      };

      fab.addEventListener('mouseenter', onEnter);
      fab.addEventListener('mouseleave', onLeave);

      return () => {
        fab.removeEventListener('mouseenter', onEnter);
        fab.removeEventListener('mouseleave', onLeave);
      };
    }, fabRef);

    return () => ctx.revert();
  }, []);

  // Chat window open/close GSAP animation
  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
    }
  }, [isOpen]);

  useEffect(() => {
    const win = windowRef.current;
    if (!isRendered || !win) return undefined;

    if (prefersReducedMotion()) {
      if (!isOpen) setIsRendered(false);
      return undefined;
    }

    const ctx = gsap.context(() => {
      if (isOpen) {
        gsap.fromTo(
          win,
          { opacity: 0, y: 20, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.32,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      } else {
        gsap.to(win, {
          opacity: 0,
          y: 16,
          scale: 0.95,
          duration: 0.22,
          ease: 'power2.in',
          onComplete: () => setIsRendered(false),
        });
      }
    }, windowRef);

    return () => ctx.revert();
  }, [isOpen, isRendered]);

  // Animate newly added messages & scroll to bottom
  useEffect(() => {
    if (!isRendered) return undefined;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

    if (prefersReducedMotion() || !windowRef.current) return undefined;

    const msgNodes = windowRef.current.querySelectorAll('.ai-chef-msg');
    const latest = msgNodes[msgNodes.length - 1];
    if (!latest) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        latest,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.28,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      );
    }, windowRef);

    return () => ctx.revert();
  }, [messages, isRendered]);

  // Typing indicator GSAP dots animation
  useEffect(() => {
    if (!isLoading || !typingRef.current || prefersReducedMotion()) return undefined;

    const ctx = gsap.context(() => {
      gsap.to('.ai-chef-typing-dot', {
        y: -5,
        opacity: 1,
        duration: 0.38,
        stagger: 0.12,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, typingRef);

    return () => ctx.revert();
  }, [isLoading]);

  const handleChipClick = (question) => {
    setInputValue(question);
    inputRef.current?.focus();
  };

  const requestChefResponse = async (userText, historyForRequest) => {
    setIsLoading(true);
    setErrorInfo(null);

    try {
      const data = await sendChefMessage({
        message: userText,
        history: historyForRequest,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: data.reply,
        },
      ]);
    } catch (err) {
      setErrorInfo({
        message: err.message || 'Something went wrong. Please try again.',
        lastUserText: userText,
        historySnapshot: historyForRequest,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;

    const trimmed = inputValue.trim();
    if (!trimmed) return;

    const historySnapshot = messages
      .filter((msg) => msg.id !== WELCOME_MESSAGE.id)
      .map(({ sender, text }) => ({ sender, text }));

    setMessages((prev) => [
      ...prev,
      { id: `user-${Date.now()}`, sender: 'user', text: trimmed },
    ]);
    setInputValue('');

    await requestChefResponse(trimmed, historySnapshot);
  };

  const handleRetry = () => {
    if (!errorInfo || isLoading) return;
    requestChefResponse(errorInfo.lastUserText, errorInfo.historySnapshot);
  };

  return (
    <div className="ai-chef-root">
      {isRendered && (
        <section
          ref={windowRef}
          className="ai-chef-window"
          role="dialog"
          aria-label="Flavorly AI Chef Assistant"
        >
          {/* Header */}
          <header className="ai-chef-header">
            <div className="ai-chef-header-left">
              <span className="ai-chef-avatar" aria-hidden="true">
                <ChefHat size={20} />
              </span>
              <div>
                <h2 className="ai-chef-title">Flavorly AI Chef</h2>
                <span className="ai-chef-status">
                  <span className="ai-chef-status-dot" />
                  Online
                </span>
              </div>
            </div>

            <button
              type="button"
              className="ai-chef-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close AI Chef chat"
            >
              <X size={18} />
            </button>
          </header>

          {/* Chat Messages */}
          <div className="ai-chef-messages">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`ai-chef-msg ${
                  msg.sender === 'user' ? 'ai-chef-msg--user' : 'ai-chef-msg--ai'
                }`}
              >
                {msg.sender === 'ai' && (
                  <span className="ai-chef-msg-badge" aria-hidden="true">
                    <ChefHat size={14} />
                  </span>
                )}
                <div className="ai-chef-bubble">{msg.text}</div>
              </div>
            ))}

            {isLoading && (
              <div ref={typingRef} className="ai-chef-msg ai-chef-msg--ai">
                <span className="ai-chef-msg-badge" aria-hidden="true">
                  <ChefHat size={14} />
                </span>
                <div className="ai-chef-typing" aria-label="AI Chef is typing">
                  <span className="ai-chef-typing-dot" />
                  <span className="ai-chef-typing-dot" />
                  <span className="ai-chef-typing-dot" />
                </div>
              </div>
            )}

            {errorInfo && (
              <div className="ai-chef-error" role="alert">
                <div className="ai-chef-error-text">
                  <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{errorInfo.message}</span>
                </div>
                <button
                  type="button"
                  className="ai-chef-retry-btn"
                  onClick={handleRetry}
                  disabled={isLoading}
                >
                  <RotateCcw size={13} />
                  Retry
                </button>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Questions */}
          <div className="ai-chef-suggestions" aria-label="Suggested questions">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                className="ai-chef-chip"
                onClick={() => handleChipClick(q)}
                disabled={isLoading}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form className="ai-chef-input-bar" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              type="text"
              className="ai-chef-input"
              placeholder="Ask about recipes, ingredients, or meal plans..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={isLoading}
              maxLength={1000}
              aria-label="Message Flavorly AI Chef"
            />
            <button
              type="submit"
              className="ai-chef-send"
              disabled={isLoading || !inputValue.trim()}
              aria-label="Send message"
            >
              <Send size={17} />
            </button>
          </form>
        </section>
      )}

      {/* Floating Chat Button */}
      <button
        ref={fabRef}
        type="button"
        className="ai-chef-fab"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Close Flavorly AI Chef' : 'Open Flavorly AI Chef'}
        aria-expanded={isOpen}
      >
        {isOpen ? (
          <X size={24} />
        ) : (
          <>
            <ChefHat size={24} />
            <Sparkles size={12} className="ai-chef-fab-sparkle" />
          </>
        )}
        <span className="ai-chef-online-dot" aria-hidden="true" />
      </button>
    </div>
  );
}
