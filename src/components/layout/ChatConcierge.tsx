import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  ExternalLink,
  MapPin,
  Navigation,
  Package,
  RefreshCw,
  Send,
  Sparkles,
  Store,
  Tag,
  User,
  X,
} from 'lucide-react';
import { useCart } from '../../hooks';
import { useChatConcierge } from '../../hooks/useChatConcierge';
import ChatOfferCard from '../chat/ChatOfferCard';
import ChatDirectOrderCard from '../chat/ChatDirectOrderCard';
import ChatPlacedOrderCard from '../chat/ChatPlacedOrderCard';

const INLINE_MD_RE = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g;

function renderInlineMarkdown(text: string, isUser: boolean): React.ReactNode[] {
  const parts = text.split(INLINE_MD_RE);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className={
            isUser
              ? 'px-1 py-0.5 rounded bg-white/15 font-mono text-xs'
              : 'px-1 py-0.5 rounded bg-slate-900/90 text-emerald-300 font-mono text-xs'
          }
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderFormattedMessage(content: string, isUser: boolean): React.ReactNode {
  const lines = String(content || '').split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let bulletBuffer: string[] = [];

  const flushBullets = (keyPrefix: number) => {
    if (bulletBuffer.length === 0) return;
    const items = bulletBuffer;
    bulletBuffer = [];
    blocks.push(
      <ul key={`ul-${keyPrefix}`} className="list-disc pl-4 space-y-1 my-1">
        {items.map((itemText, i) => (
          <li key={i} className="leading-relaxed">
            {renderInlineMarkdown(itemText, isUser)}
          </li>
        ))}
      </ul>
    );
  };

  lines.forEach((rawLine, idx) => {
    const bulletMatch = rawLine.match(/^\s*[-*•]\s+(.+)$/);
    if (bulletMatch) {
      bulletBuffer.push(bulletMatch[1]);
      return;
    }
    flushBullets(idx);
    if (!rawLine.trim()) {
      blocks.push(<div key={`sp-${idx}`} className="h-1.5" />);
      return;
    }
    blocks.push(
      <p key={`p-${idx}`} className="leading-relaxed">
        {renderInlineMarkdown(rawLine, isUser)}
      </p>
    );
  });

  flushBullets(lines.length);
  return <div className="space-y-0.5 text-sm leading-relaxed">{blocks}</div>;
}

const QUICK_ACTION_PILLS = {
  en: [
    { key: 'deals', label: 'Nearby deals', query: 'Nearby deals' },
    { key: 'track', label: 'Track my order', query: 'Track my order' },
    { key: 'stores', label: 'Browse stores', query: 'Browse nearby stores' },
  ],
  ne: [
    { key: 'deals', label: 'नजिकका डिलहरू', query: 'नजिकका डिलहरू' },
    { key: 'track', label: 'मेरो अर्डर ट्र्याक गर्नुहोस्', query: 'मेरो अर्डर ट्र्याक गर्नुहोस्' },
    { key: 'stores', label: 'पसलहरू हेर्नुहोस्', query: 'नजिकका पसलहरू देखाउनुहोस्' },
  ],
} as const;

class ChatErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('ChatConcierge render error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <button
          type="button"
          onClick={() => this.setState({ hasError: false })}
          className="fixed bottom-20 sm:bottom-6 right-5 z-40 flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-full shadow-xl text-sm font-bold cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-amber-700" />
          <span>Reload OyoPasal AI</span>
        </button>
      );
    }
    return this.props.children;
  }
}

const ChatConciergeInner: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Strict Customer-Only Isolation: Never render on merchant / vendor / admin / rider routes
  const isVendorOrPortalRoute =
    location.pathname.startsWith('/seller') ||
    location.pathname.startsWith('/vendor') ||
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/rider') ||
    location.pathname === '/become-seller' ||
    location.pathname === '/track-application';

  if (isVendorOrPortalRoute) {
    return null;
  }

  const {
    language,
    t,
    formatPrice,
    user,
    setLocationModalOpen,
    addToCart,
    messages,
    input,
    setInput,
    loading,
    placingMessageId,
    verifyingMessageId,
    catalogBannerCount,
    assignedLocationLabel,
    handleSendMessage,
    handleClearHistory,
    handlePrepareOfferDirectBuy,
    updateOrderPreview,
    handleConfirmDirectPurchase,
    handleVerifyInlinePayment,
  } = useChatConcierge();

  const { cart } = useCart();
  const hasFloatingBasket = (cart?.item_count ?? 0) > 0 && location.pathname !== '/checkout';

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      try {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      } catch {
        // ignore environments without smooth scrollIntoView
      }
    }
  }, [
    messages,
    isOpen,
    isMinimized,
    loading,
  ]);

  const quickActions = QUICK_ACTION_PILLS[language] || QUICK_ACTION_PILLS.en;

  return (
    <>
      {!isOpen && (
          <button
          data-testid="chat-concierge-trigger"
          type="button"
          aria-expanded={false}
          aria-haspopup="dialog"
          aria-label="Ask OyoPasal AI"
          onClick={(e) => {
            e.stopPropagation();
            setIsMinimized(false);
            setIsOpen(true);
          }}
          className={`fixed ${
            hasFloatingBasket ? 'bottom-36 md:bottom-6' : 'bottom-20 md:bottom-6'
          } right-4 sm:right-6 z-50 flex flex-col items-center select-none cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-full transition-all duration-300 animate-gentle-float`}
          title="Ask OyoPasal AI"
        >
            {/* Standalone Full-Body Robot Character from Reference with Transparent Background & Soft Green Glow */}
            <div className="relative h-16 sm:h-20 w-auto flex items-center justify-center animate-drop-glow transition-transform duration-300 group-hover:scale-110 active:scale-95">
              <img
                src="/assets/images/oyopasal_robot_character.png"
                alt="OyoPasal AI Robot"
                className="h-16 sm:h-20 w-auto object-contain select-none pointer-events-none"
                draggable={false}
              />

                  {/* Glowing Online Pulsing Pip */}
                  <span className="absolute -top-0.5 right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-emerald-950 shadow-xs animate-ping" />
                  <span className="absolute -top-0.5 right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-emerald-950 shadow-xs" />
            </div>

                {/* Tooltip on hover: "Ask OyoPasal AI" */}
                <div className="pointer-events-none absolute -top-8.5 left-1/2 -translate-x-1/2 hidden group-hover:flex items-center px-2.5 py-1 rounded-lg bg-white text-slate-900 text-[11px] font-bold whitespace-nowrap shadow-xl border border-emerald-500/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-50 dark:bg-[#111827] dark:text-slate-100">
                  <span className="flex items-center gap-1">
                    <span>Ask OyoPasal AI</span>
                    <Sparkles className="w-3 h-3 text-[#FACC15] fill-[#FACC15]" />
                  </span>
                  <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-900" />
                </div>
            </button>
      )}

            {isOpen && (
              <div
                data-testid="chat-concierge-drawer"
                role="dialog"
                aria-label="OyoPasal Assistant"
                className={`fixed z-[52] ${isMinimized
                    ? `${hasFloatingBasket ? 'bottom-36 md:bottom-6' : 'bottom-20 md:bottom-6'} right-4 sm:right-5 w-80`
                    : 'bottom-4 sm:bottom-6 right-3 sm:right-6 w-[calc(100vw-24px)] sm:w-[460px] md:w-[480px] max-w-[500px] h-[min(640px,90vh)]'
                  } bg-slate-950 text-slate-100 rounded-[24px] shadow-2xl border border-slate-800 flex flex-col overflow-hidden opacity-100`}
              >
                {/* OyoPasal Assistant Header */}
                <div className="bg-gradient-to-b from-emerald-950/80 to-slate-900 border-b border-slate-800 px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between select-none shrink-0">
                  {/* Left Side: Green Storefront Badge + OyoPasal Assistant + Active Status */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-emerald-950/90 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 shadow-xs">
                      <Store className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-white truncate">
                        OyoPasal Assistant
                      </h3>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
                        <span className="text-xs text-emerald-400 font-medium">
                          Active
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Side Controls: Refresh, Collapse, Close */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={handleClearHistory}
                      title="New chat"
                      aria-label="New chat"
                      className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsMinimized(!isMinimized)}
                      title={isMinimized ? 'Expand' : 'Collapse'}
                      aria-label={isMinimized ? 'Expand' : 'Collapse'}
                      className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isMinimized ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        setIsMinimized(false);
                      }}
                      title="Close assistant"
                      aria-label="Close assistant"
                      className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {!isMinimized && (
                  <>
                    {/* Slim Delivery Location Bar */}
                    <div className="px-4 py-2 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between gap-2 text-xs shrink-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Navigation className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="text-slate-400 shrink-0">
                          {language === 'ne' ? 'डेलिभरी स्थान:' : 'Delivering to:'}
                        </span>
                        <span className="font-medium text-slate-100 truncate">
                          {assignedLocationLabel}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setLocationModalOpen(true)}
                        className="text-emerald-400 hover:text-emerald-300 hover:underline font-semibold shrink-0 cursor-pointer"
                      >
                        {language === 'ne' ? 'परिवर्तन' : 'Change'}
                      </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950 text-slate-100 text-sm">
                      {messages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          {msg.role === 'assistant' && (
                            <div className="w-7 h-7 rounded-lg bg-emerald-950 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                              <Store className="w-3.5 h-3.5" />
                            </div>
                          )}

                          <div
                            className={`max-w-[86%] space-y-2.5 ${msg.role === 'user'
                                ? 'bg-emerald-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 shadow-sm'
                                : 'bg-slate-800/80 border border-slate-700/60 rounded-2xl rounded-tl-sm px-4 py-3 text-sm text-slate-100 leading-relaxed shadow-sm'
                              }`}
                          >
                            {renderFormattedMessage(msg.content, msg.role === 'user')}

                            {msg.recommendedOffers && msg.recommendedOffers.length > 0 && (
                              <div className="pt-2 border-t border-slate-700/60 space-y-2">
                                <div className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                                  <Store className="w-3.5 h-3.5" />
                                  <span>
                                    {language === 'ne'
                                      ? 'उत्कृष्ट पसल र सस्तो मूल्य विकल्प'
                                      : 'Best Seller & Best Price Matches'}
                                  </span>
                                </div>
                                <div className="space-y-2">
                                  {msg.recommendedOffers.slice(0, 4).map((offer) => (
                                    <ChatOfferCard
                                      key={offer.product_id}
                                      offer={offer}
                                      language={language}
                                      formatPrice={formatPrice}
                                      onAddToCart={addToCart}
                                      onBuyNow={(selected) => handlePrepareOfferDirectBuy(msg.id, selected)}
                                    />
                                  ))}
                                </div>
                              </div>
                            )}

                            {msg.orderPreview && !msg.placedOrder && (
                              <ChatDirectOrderCard
                                preview={msg.orderPreview}
                                language={language}
                                assignedLocationLabel={assignedLocationLabel}
                                isAuthenticated={Boolean(user)}
                                isPlacing={placingMessageId === msg.id}
                                formatPrice={formatPrice}
                                onUpdatePreview={(updater) => updateOrderPreview(msg.id, updater)}
                                onConfirmPurchase={() => handleConfirmDirectPurchase(msg.id, msg.orderPreview!)}
                              />
                            )}

                            {msg.placedOrder && (
                              <ChatPlacedOrderCard
                                order={msg.placedOrder}
                                language={language}
                                assignedLocationLabel={assignedLocationLabel}
                                pendingPayment={msg.pendingPayment}
                                paymentVerified={msg.paymentVerified}
                                isVerifying={verifyingMessageId === msg.id}
                                formatPrice={formatPrice}
                                onVerifyPayment={() =>
                                  msg.pendingPayment && handleVerifyInlinePayment(msg.id, msg.pendingPayment)
                                }
                                onTrackOrder={() => {
                                  setIsOpen(false);
                                  navigate(`/orders/${msg.placedOrder!.id}`);
                                }}
                              />
                            )}

                            {msg.groundingChunks && msg.groundingChunks.length > 0 && (
                              <div className="pt-2 border-t border-slate-700/60 flex flex-wrap gap-1.5">
                                {msg.groundingChunks.map((chunk, idx) =>
                                  chunk.maps ? (
                                    <a
                                      key={idx}
                                      href={
                                        chunk.maps.uri ||
                                        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                          chunk.maps.title || 'Kathmandu'
                                        )}`
                                      }
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 text-xs bg-emerald-950/60 text-emerald-300 px-2.5 py-1 rounded-md border border-emerald-800/70 font-medium"
                                    >
                                      <MapPin className="w-3 h-3 text-red-400" />
                                      <span>{chunk.maps.title || 'View Map'}</span>
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  ) : null
                                )}
                              </div>
                            )}

                            <div
                              className={`text-[11px] mt-1.5 text-right ${
                                msg.role === 'user' ? 'text-emerald-100/80' : 'text-slate-400'
                              }`}
                            >
                              {msg.timestamp}
                            </div>
                          </div>

                          {msg.role === 'user' && (
                            <div className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                              <User className="w-4 h-4" />
                            </div>
                          )}
                        </div>
                      ))}

                      {loading && (
                        <div className="flex gap-2.5 justify-start">
                          <div className="w-7 h-7 rounded-lg bg-emerald-950 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                            <Store className="w-3.5 h-3.5" />
                          </div>
                          <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm flex items-center gap-2">
                            <div className="flex space-x-1.5">
                              <div
                                className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce"
                                style={{ animationDelay: '0ms' }}
                              />
                              <div
                                className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce"
                                style={{ animationDelay: '150ms' }}
                              />
                              <div
                                className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce"
                                style={{ animationDelay: '300ms' }}
                              />
                            </div>
                            <span className="text-xs text-slate-400 font-medium">
                              {t('chat.checking')}
                            </span>
                          </div>
                        </div>
                      )}

                      <div ref={messagesEndRef} />
                    </div>

                    {/* Bottom Quick Action Pills & Input Dock */}
                    <div className="px-3.5 pt-2.5 pb-3.5 bg-slate-950 border-t border-slate-800 shrink-0">
                      {messages.length <= 2 && (
                        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
                          {quickActions.map((action) => (
                            <button
                              key={action.key}
                              type="button"
                              onClick={() => handleSendMessage(action.query)}
                              className="bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 rounded-full px-3.5 py-2 text-xs font-medium text-slate-100 whitespace-nowrap inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                            >
                              {action.key === 'deals' && (
                                <Tag className="w-[14px] h-[14px] text-emerald-400 shrink-0" />
                              )}
                              {action.key === 'track' && (
                                <Package className="w-[14px] h-[14px] text-emerald-400 shrink-0" />
                              )}
                              {action.key === 'stores' && (
                                <Store className="w-[14px] h-[14px] text-emerald-400 shrink-0" />
                              )}
                              <span>{action.label}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleSendMessage();
                        }}
                        className="flex items-center gap-2"
                      >
                        <div className="flex-1 bg-slate-900 border border-slate-700/80 focus-within:border-emerald-500 rounded-xl px-3.5 py-2.5 text-sm text-white flex items-center">
                          <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={t('chat.placeholder')}
                            className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
                            disabled={loading}
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={!input.trim() || loading}
                          aria-label="Send message"
                          className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 rounded-xl p-2.5 transition-all shadow-sm flex items-center justify-center shrink-0 active:scale-95 cursor-pointer"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </form>
                    </div>
                  </>
                )}
              </div>
            )}
          </>
          );
};

export const ChatConcierge: React.FC = () => (
          <ChatErrorBoundary>
            <ChatConciergeInner />
          </ChatErrorBoundary>
          );
