import { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { SHOP_ITEMS } from '../game/data';
import { DialoguePayload } from '../game/types';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface PlayerChatContext {
  playerName: string;
  realmName: string;
  tuViPct: number;
  spiritStones: number;
  weaponName: string;
  activeQuestTitle: string;
  isArenaChampion: boolean;
  unlockedMounts: string[];
  zoneName: string;
  sectPath?: string;
  sectName?: string;
}

interface DialogueBoxProps {
  dialogue: DialoguePayload;
  spiritStones: number;
  unlockedMounts: Array<'fox' | 'crane' | 'golden_gourd'>;
  playerContext: PlayerChatContext;
  onTypeTick: () => void;
  onReplyChime: () => void;
  onInputFocusChange: (focused: boolean) => void;
  onStoryAction: () => void;
  onSwitchMode: (mode: 'chat' | 'shop') => void;
  onBuyItem: (id: (typeof SHOP_ITEMS)[number]['id']) => void;
  onStartSiege: () => void;
  onClose: () => void;
}

const QUICK_PROMPTS = [
  'Làm sao độ kiếp an toàn?',
  'Mẹo đánh Boss Thanh Long?',
  'Cách lấy thú cưỡi Tiên Hạc?',
];

const FALLBACK_MSG =
  'Thiên cơ lúc này mịt mờ, đạo hữu hãy quay lại thỉnh giáo sau ít khắc.';

export function DialogueBox({
  dialogue,
  spiritStones,
  unlockedMounts,
  playerContext,
  onTypeTick,
  onReplyChime,
  onInputFocusChange,
  onStoryAction,
  onSwitchMode,
  onBuyItem,
  onStartSiege,
  onClose,
}: DialogueBoxProps) {
  const [shownLen, setShownLen] = useState(0);
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [thinking, setThinking] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setShownLen(0);
    setChatOpen(false);
    let idx = 0;
    const timer = window.setInterval(() => {
      idx += 2;
      setShownLen(idx);
      if (idx % 4 === 0 && idx < dialogue.text.length) onTypeTick();
      if (idx >= dialogue.text.length) window.clearInterval(timer);
    }, 28);
    return () => window.clearInterval(timer);
  }, [dialogue.npcId, dialogue.text, dialogue.mode, onTypeTick]);

  useEffect(() => {
    if (chatOpen) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinking, chatOpen]);

  useEffect(() => {
    return () => onInputFocusChange(false);
  }, [onInputFocusChange]);

  const sendQuestion = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || thinking) return;

    const historySlice = messages.slice(-8);
    const nextWithUser: ChatMessage[] = [
      ...messages,
      { role: 'user' as const, text },
    ].slice(-8);
    setMessages(nextWithUser);
    setDraft('');
    setThinking(true);

    try {
      const resp = await fetch('/api/ask-master', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: historySlice,
          playerContext,
        }),
      });
      const data = (await resp.json().catch(() => null)) as { reply?: string } | null;
      const reply = data?.reply?.trim() || FALLBACK_MSG;
      setMessages((prev) =>
        [...prev, { role: 'assistant' as const, text: reply }].slice(-8),
      );
      onReplyChime();
    } catch {
      setMessages((prev) =>
        [...prev, { role: 'assistant' as const, text: FALLBACK_MSG }].slice(-8),
      );
      onReplyChime();
    } finally {
      setThinking(false);
    }
  };

  const visibleText = dialogue.text.slice(0, shownLen);
  const doneTyping = shownLen >= dialogue.text.length;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[94vw] max-w-2xl flex flex-col gap-2 pointer-events-auto">
      {/* Compact Ancient-style Gemini Chat Panel above DialogueBox for Chưởng Môn Thanh Hư */}
      {chatOpen && dialogue.npcId === 'thanh_hu' && (
        <div
          className="p-3.5 border-2 border-[#c8a252] shadow-[0_12px_36px_rgba(0,0,0,0.8)] space-y-2.5"
          style={{ background: 'linear-gradient(180deg, rgba(22,19,14,0.97) 0%, rgba(14,20,18,0.97) 100%)' }}
        >
          <div className="flex items-center justify-between border-b border-[#c8a252]/30 pb-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#fde68a]">
              <MessageCircle className="w-3.5 h-3.5 text-[#6be0c2]" />
              <span>Thỉnh Giáo Chưởng Môn Thanh Hư</span>
            </div>
            <button
              type="button"
              aria-label="Đóng khung thỉnh giáo"
              onClick={() => {
                onInputFocusChange(false);
                setChatOpen(false);
              }}
              className="text-[#c9b996] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="max-h-[210px] overflow-y-auto space-y-2 pr-1 text-xs">
            {messages.length === 0 && (
              <div className="text-[#b8aa8b] italic text-[11px] py-2">
                “Đồ nhi có điều gì còn băn khoăn trên con đường tu tiên, cứ hỏi Bổn tọa...”
              </div>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={`px-3 py-2 border leading-relaxed ${
                  m.role === 'user'
                    ? 'ml-8 bg-[#1b2e28] border-[#6be0c2]/60 text-[#e8fff9]'
                    : 'mr-6 bg-[#241c11] border-[#caa962]/65 text-[#fef3c7]'
                }`}
              >
                <div className="text-[9.5px] font-mono mb-0.5 opacity-75">
                  {m.role === 'user' ? playerContext.playerName : 'Chưởng Môn Thanh Hư'}
                </div>
                <div>{m.text}</div>
              </div>
            ))}
            {thinking && (
              <div className="mr-6 px-3 py-2 bg-[#241c11] border border-[#caa962]/50 text-[#fde68a] italic flex items-center gap-1.5">
                <span>Chưởng Môn đang bấm quẻ trầm tư</span>
                <span className="inline-flex gap-0.5">
                  <span className="animate-bounce">.</span>
                  <span className="animate-bounce" style={{ animationDelay: '0.15s' }}>.</span>
                  <span className="animate-bounce" style={{ animationDelay: '0.3s' }}>.</span>
                </span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* 3 Quick Prompt Chips */}
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={thinking}
                onClick={() => sendQuestion(q)}
                className="px-2 py-1 text-[10.5px] bg-[#1a2420] hover:bg-[#25362f] border border-[#7c6638] hover:border-[#fde047] text-[#e8dcc0] cursor-pointer disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input + Send */}
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(draft);
            }}
          >
            <input
              type="text"
              data-master-chat-input="true"
              value={draft}
              maxLength={240}
              onFocus={() => onInputFocusChange(true)}
              onBlur={() => onInputFocusChange(false)}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Nhập lời thỉnh giáo Chưởng Môn..."
              className="flex-1 px-3 py-1.5 text-xs bg-[#0d1311] border border-[#8e743c] focus:border-[#fde047] text-[#f7eed6] focus:outline-none"
            />
            <button
              type="submit"
              disabled={thinking || !draft.trim()}
              className="px-3 py-1.5 text-xs font-bold bg-[#b53425] hover:bg-[#cc3e2d] border border-[#fde047] text-white flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              Gửi
            </button>
          </form>
        </div>
      )}

      {/* Main NPC Dialogue Box */}
      <div className="xianxia-panel p-4 max-h-[55vh] overflow-y-auto">
        <div className="flex items-start gap-3.5">
          <img
            src={dialogue.portraitDataUrl}
            alt={dialogue.npcName}
            className="w-16 h-16 shrink-0 border-2 border-[#e5c16a] bg-[#141c19]"
            style={{ imageRendering: 'pixelated' }}
          />

          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between gap-2 mb-1">
              <div className="flex items-baseline gap-2 min-w-0">
                <span
                  className="text-base font-bold text-[#fde68a] truncate"
                  style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}
                >
                  {dialogue.npcName}
                </span>
                <span className="text-[11px] text-[#6be0c2] whitespace-nowrap">{dialogue.npcTitle}</span>
              </div>
              <span className="text-[11px] font-mono text-[#7dd3fc] whitespace-nowrap tabular-nums">
                {spiritStones} Linh thạch
              </span>
            </div>

            {dialogue.mode === 'chat' ? (
              <>
                <p
                  className="text-xs sm:text-sm leading-relaxed text-[#f3ead2] min-h-[42px] cursor-pointer"
                  onClick={() => !doneTyping && setShownLen(dialogue.text.length)}
                >
                  {visibleText}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {(dialogue.canAcceptStory || dialogue.canClaimStory) && dialogue.storyActionLabel && (
                    <button
                      type="button"
                      onClick={onStoryAction}
                      className="px-3.5 py-1.5 text-xs font-bold bg-[#f2cb67] hover:bg-[#ffe082] text-[#14110b] border border-[#fff3bf] cursor-pointer"
                    >
                      {dialogue.storyActionLabel}
                    </button>
                  )}
                  {dialogue.npcId === 'thanh_hu' && (
                    <button
                      type="button"
                      data-open-master-chat="true"
                      onClick={() => setChatOpen((prev) => !prev)}
                      className="px-3.5 py-1.5 text-xs font-semibold bg-[#1d443d] hover:bg-[#26584f] border border-[#6be0c2] text-[#e8fff9] flex items-center gap-1.5 cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Thỉnh Giáo (Trò chuyện AI)
                    </button>
                  )}
                  {dialogue.npcId === 'mac_phong' && (
                    <button
                      type="button"
                      onClick={() => {
                        onStartSiege();
                        onClose();
                      }}
                      className="px-3.5 py-1.5 text-xs font-bold bg-[#991b1b] hover:bg-[#b91c1c] border border-[#fde047] text-white cursor-pointer"
                    >
                      Phát Động Yêu Thú Công Thành (5 Đợt)
                    </button>
                  )}
                  {dialogue.npcId === 'bach_lien' && (
                    <button
                      type="button"
                      onClick={() => onSwitchMode('shop')}
                      className="px-3.5 py-1.5 text-xs font-semibold bg-[#1d443d] hover:bg-[#26584f] border border-[#6be0c2] text-[#e8fff9] cursor-pointer"
                    >
                      Mở Cửa Hàng Đan Dược
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onInputFocusChange(false);
                      onClose();
                    }}
                    className="px-3.5 py-1.5 text-xs font-medium bg-[#1a221f] hover:bg-[#25302c] border border-[#7c6638] text-[#e8dcc0] cursor-pointer ml-auto"
                  >
                    Rời đi
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-2 mt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {SHOP_ITEMS.map((item) => {
                    const ownedFox = item.id === 'mount_fox' && unlockedMounts.includes('fox');
                    const isPill = item.id === 'heal_pill' || item.id === 'guard_pill';
                    const discountMult = isPill && playerContext.sectPath === 'chinh_dao' ? 0.85 : 1;
                    const finalCost = Math.round(item.costStones * discountMult);
                    const canBuy = !ownedFox && spiritStones >= finalCost;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 p-2 bg-[#111815] border border-[#5e4d2c]"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#f7eed6] truncate">{item.name}</div>
                          <div className="text-[10px] text-[#b8b09c] truncate">{item.desc}</div>
                        </div>
                        <button
                          type="button"
                          disabled={!canBuy}
                          onClick={() => onBuyItem(item.id)}
                          className={`px-2.5 py-1 text-[11px] font-mono font-bold border whitespace-nowrap ${
                            ownedFox
                              ? 'bg-[#1a2420] border-[#42524c] text-[#7f8c87] cursor-default'
                              : canBuy
                                ? 'bg-[#b53425] hover:bg-[#cc3e2d] border-[#e5c16a] text-white cursor-pointer'
                                : 'bg-[#1a221f] border-[#3d4542] text-[#7a827f] cursor-not-allowed'
                          }`}
                        >
                          {ownedFox ? 'Đã có' : discountMult < 1 ? `${finalCost} (-15%)` : `${finalCost}`}
                        </button>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => onSwitchMode('chat')}
                    className="px-3 py-1 text-xs border border-[#7c6638] text-[#e8dcc0] hover:border-[#e5c16a] cursor-pointer"
                  >
                    Quay lại
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3 py-1 text-xs border border-[#7c6638] text-[#e8dcc0] hover:border-[#e5c16a] cursor-pointer"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
