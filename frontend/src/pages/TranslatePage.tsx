import React, { useState, useCallback, useRef, useEffect } from 'react';
import { 
  ArrowLeftRight, 
  Volume2, 
  Copy, 
  Check, 
  Sparkles, 
  X, 
  RotateCcw,
  BookOpen,
  MessageCircle,
  ShoppingBag,
  Utensils,
  MapPin,
  AlertTriangle
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { useGamification } from '../context/GamificationContext';

interface PhraseItem {
  ja: string;
  reading: string;
  romaji: string;
  vi: string;
}

const COMMON_PHRASES: Record<string, { label: string; icon: React.ElementType; phrases: PhraseItem[] }> = {
  greetings: {
    label: 'Chào hỏi & Xã giao',
    icon: MessageCircle,
    phrases: [
      { ja: 'おはようございます', reading: 'おはようございます', romaji: 'ohayou gozaimasu', vi: 'Chào buổi sáng (lịch sự)' },
      { ja: 'こんにちは', reading: 'こんにちは', romaji: 'konnichiwa', vi: 'Xin chào (ban ngày)' },
      { ja: 'こんばんは', reading: 'こんばんは', romaji: 'konbanwa', vi: 'Chào buổi tối' },
      { ja: 'おやすみなさい', reading: 'おやすみなさい', romaji: 'oyasuminasai', vi: 'Chúc ngủ ngon' },
      { ja: 'ありがとうございます', reading: 'ありがとうございます', romaji: 'arigatou gozaimasu', vi: 'Cảm ơn bạn rất nhiều' },
      { ja: 'すみません', reading: 'すみません', romaji: 'sumimasen', vi: 'Xin lỗi / Cho tôi hỏi...' },
      { ja: 'はじめまして、よろしくお願いします', reading: 'はじめまして、よろしくおねがいします', romaji: 'hajimemashite, yoroshiku onegaishimasu', vi: 'Rất hân hạnh được gặp bạn, mong được giúp đỡ' }
    ]
  },
  dining: {
    label: 'Ăn uống & Nhà hàng',
    icon: Utensils,
    phrases: [
      { ja: 'これをください', reading: 'これ を ください', romaji: 'kore o kudasai', vi: 'Làm ơn cho tôi món này' },
      { ja: 'お会計をお願いします', reading: 'おかいけい を おねがいします', romaji: 'okaikei o onegaishimasu', vi: 'Làm ơn cho tôi tính tiền' },
      { ja: 'ごちそうさまでした', reading: 'ごちそうさまでした', romaji: 'gochisousama deshita', vi: 'Cảm ơn vì bữa ăn rất ngon' },
      { ja: 'お水をください', reading: 'おみず を ください', romaji: 'omizu o kudasai', vi: 'Cho tôi xin một cốc nước lọc' },
      { ja: 'とても美味しいです', reading: 'とても おいしい です', romaji: 'totemo oishii desu', vi: 'Món ăn rất là ngon' },
      { ja: 'おすすめは何ですか', reading: 'おすすめ は なん です か', romaji: 'osusume wa nan desu ka', vi: 'Nhà hàng có món nào gợi ý/đặc sản không?' }
    ]
  },
  shopping: {
    label: 'Mua sắm & Giá cả',
    icon: ShoppingBag,
    phrases: [
      { ja: 'これはいくらですか', reading: 'これ は いくら です か', romaji: 'kore wa ikura desu ka', vi: 'Cái này giá bao nhiêu tiền?' },
      { ja: 'これにします', reading: 'これ に します', romaji: 'kore ni shimasu', vi: 'Tôi chọn mua món này' },
      { ja: 'カードは使えますか', reading: 'カード は つかえます か', romaji: 'kaado wa tsukaemasu ka', vi: 'Có thanh toán bằng thẻ được không?' },
      { ja: '少し安くできますか', reading: 'すこし やすく できます か', romaji: 'sukoshi yasuku dekimasu ka', vi: 'Có thể giảm giá một chút được không?' },
      { ja: '袋をください', reading: 'ふくろ を ください', romaji: 'fukuro o kudasai', vi: 'Cho tôi xin một cái túi đựng' }
    ]
  },
  travel: {
    label: 'Đi lại & Hỏi đường',
    icon: MapPin,
    phrases: [
      { ja: '駅はどこですか', reading: 'えき は どこ です か', romaji: 'eki wa doko desu ka', vi: 'Nhà ga ở đâu vậy ạ?' },
      { ja: 'トイレはどこですか', reading: 'トイレ は どこ です か', romaji: 'toire wa doko desu ka', vi: 'Nhà vệ sinh ở đâu ạ?' },
      { ja: 'ここへ行きたいです', reading: 'ここ へ いきたい です', romaji: 'koko e ikitai desu', vi: 'Tôi muốn đến địa điểm này' },
      { ja: '写真を撮ってもいいですか', reading: 'しゃしん を とっても いい です か', romaji: 'shashin o tottemo ii desu ka', vi: 'Tôi chụp ảnh có được không?' },
      { ja: '英語が話せますか', reading: 'えいご が はなせます か', romaji: 'eigo ga hanasemasu ka', vi: 'Bạn có nói được tiếng Anh không?' }
    ]
  },
  emergency: {
    label: 'Khẩn cấp & Cứu trợ',
    icon: AlertTriangle,
    phrases: [
      { ja: '助けてください', reading: 'たすけて ください', romaji: 'tasukete kudasai', vi: 'Làm ơn cứu tôi với / Hãy giúp tôi!' },
      { ja: '病院はどこですか', reading: 'びょういん は どこ です か', romaji: 'byouin wa doko desu ka', vi: 'Bệnh viện ở đâu vậy ạ?' },
      { ja: '気分が悪いです', reading: 'きぶん が わるい です', romaji: 'kibun ga warui desu', vi: 'Tôi cảm thấy trong người không khỏe' },
      { ja: 'パスポートをなくしました', reading: 'パスポート を なくしました', romaji: 'pasupooto o nakushimashita', vi: 'Tôi đã làm mất hộ chiếu' }
    ]
  }
};

export const TranslatePage: React.FC = () => {
  const [sourceLang, setSourceLang] = useState<'ja' | 'vi'>('ja');
  const [inputText, setInputText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [readingText, setReadingText] = useState('');
  const [romajiText, setRomajiText] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('greetings');

  const { showToast } = useToast();
  const { gainXp } = useGamification();
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastAwardedTextRef = useRef<string>('');

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  const awardTranslateXp = (key: string, reason: string) => {
    if (lastAwardedTextRef.current === key) return;
    lastAwardedTextRef.current = key;
    gainXp(5, reason);
  };

  // Phát âm giọng chuẩn
  const playSpeech = useCallback((text: string, lang: 'ja-JP' | 'vi-VN' = 'ja-JP') => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  // Đổi chiều dịch
  const handleSwapLangs = () => {
    setSourceLang(prev => (prev === 'ja' ? 'vi' : 'ja'));
    setInputText(translatedText);
    setTranslatedText(inputText);
    setReadingText('');
    setRomajiText('');
  };

  // Xử lý dịch thuật
  const handleTranslate = async (textToTranslate = inputText) => {
    const text = textToTranslate.trim();
    if (!text) {
      setTranslatedText('');
      setReadingText('');
      setRomajiText('');
      return;
    }

    setLoading(true);
    const isJa = sourceLang === 'ja';
    const awardKey = `${sourceLang}:${text.toLowerCase()}`;

    // 1. Kiểm tra trong từ điển trước (bọc try/catch riêng để khi backend offline vẫn tiếp tục bước 2 & 3)
    try {
      const words = await api.dictionary.search(text);
      const dictMatch = words?.find(w =>
        isJa
          ? (w.word === text || w.reading === text || w.romaji.toLowerCase() === text.toLowerCase())
          : (w.meaning.toLowerCase().includes(text.toLowerCase()))
      );
      if (dictMatch) {
        setTranslatedText(isJa ? dictMatch.meaning : dictMatch.word);
        setReadingText(dictMatch.reading);
        setRomajiText(dictMatch.romaji);
        setLoading(false);
        awardTranslateXp(awardKey, 'Tra cứu dịch thuật thông minh');
        return;
      }
    } catch {
      // Tiếp tục tra mẫu câu cục bộ và API dịch trực tuyến
    }

    // 2. Kiểm tra trong danh mục mẫu câu thông dụng
    for (const cat of Object.values(COMMON_PHRASES)) {
      const found = cat.phrases.find(p =>
        isJa
          ? (p.ja === text || p.romaji.toLowerCase() === text.toLowerCase())
          : p.vi.toLowerCase() === text.toLowerCase()
      );
      if (found) {
        setTranslatedText(isJa ? found.vi : found.ja);
        setReadingText(found.reading);
        setRomajiText(found.romaji);
        setLoading(false);
        awardTranslateXp(awardKey, 'Dịch câu giao tiếp');
        return;
      }
    }

    // 3. Nếu là câu dài tự do: Gọi MyMemory Open Translation API
    try {
      const langpair = isJa ? 'ja|vi' : 'vi|ja';
      const apiUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${langpair}`;
      const res = await fetch(apiUrl, { signal: AbortSignal.timeout(4500) });
      if (res.ok) {
        const data = await res.json();
        if (data.responseData && data.responseData.translatedText) {
          setTranslatedText(data.responseData.translatedText);
          setReadingText('');
          setRomajiText('');
          setLoading(false);
          awardTranslateXp(awardKey, 'Dịch văn bản thành công');
          return;
        }
      }
    } catch {
      // Không có mạng hoặc API dịch lỗi
    }

    setTranslatedText('');
    setReadingText('');
    setRomajiText('');
    setLoading(false);
    showToast('Không thể dịch tự động lúc này. Hãy kiểm tra kết nối mạng hoặc chọn mẫu câu bên dưới.', 'error');
  };

  // Chọn câu mẫu nhanh
  const handleSelectPhrase = (phrase: PhraseItem) => {
    if (sourceLang === 'ja') {
      setInputText(phrase.ja);
      setTranslatedText(phrase.vi);
      setReadingText(phrase.reading);
      setRomajiText(phrase.romaji);
      playSpeech(phrase.ja);
    } else {
      setInputText(phrase.vi);
      setTranslatedText(phrase.ja);
      setReadingText(phrase.reading);
      setRomajiText(phrase.romaji);
      playSpeech(phrase.ja);
    }
  };

  // Sao chép
  const handleCopy = async () => {
    if (!translatedText) return;
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      showToast('Đã sao chép bản dịch vào bộ nhớ tạm!', 'success');
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Trình duyệt không cho phép sao chép tự động.', 'error');
    }
  };


  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
          Dịch thuật Nhật – Việt
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Dịch từ vựng, câu hội thoại, phát âm chuẩn giọng bản xứ.
        </p>
      </div>

      {/* Bộ Dịch Hai Chiều */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Thanh chuyển đổi ngôn ngữ */}
        <div className="bg-slate-50 border-b border-slate-200/80 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
              <span>{sourceLang === 'ja' ? '🇯🇵 Tiếng Nhật' : '🇻🇳 Tiếng Việt'}</span>
            </span>

            <button
              onClick={handleSwapLangs}
              title="Đổi chiều ngôn ngữ dịch"
              className="p-2 rounded-xl bg-white border border-slate-200 hover:border-red-400 text-slate-600 hover:text-red-600 transition shadow-2xs"
            >
              <ArrowLeftRight size={16} />
            </button>

            <span className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
              <span>{sourceLang === 'ja' ? '🇻🇳 Tiếng Việt' : '🇯🇵 Tiếng Nhật'}</span>
            </span>
          </div>

          <button
            onClick={() => handleTranslate()}
            disabled={loading || !inputText.trim()}
            className="px-5 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white font-bold rounded-xl text-xs transition shadow-sm flex items-center gap-1.5"
          >
            {loading ? <RotateCcw size={14} className="animate-spin" /> : <Sparkles size={14} />}
            <span>Dịch Ngay</span>
          </button>
        </div>

        {/* Khung nhập và Khung xuất kết quả */}
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100">
          {/* Ô Nhập Văn Bản */}
          <div className="p-6 flex flex-col justify-between min-h-[220px]">
            <div className="relative">
              <textarea
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                    handleTranslate();
                  }
                }}
                placeholder={
                  sourceLang === 'ja'
                    ? 'Nhập từ vựng, chữ Kanji, Hiragana hoặc Romaji (ví dụ: こんにちは, taberu, 先生)...'
                    : 'Nhập câu hoặc từ tiếng Việt cần dịch (ví dụ: xin chào, cảm ơn, bạn khỏe không, ăn cơm)...'
                }
                className="w-full h-36 bg-transparent text-slate-800 placeholder-slate-400 text-base resize-none focus:outline-none"
              />
              {inputText && (
                <button
                  onClick={() => {
                    setInputText('');
                    setTranslatedText('');
                    setReadingText('');
                    setRomajiText('');
                  }}
                  className="absolute top-0 right-0 p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-slate-50">
              <div className="flex items-center gap-2">
                {sourceLang === 'ja' && inputText.trim() && (
                  <button
                    onClick={() => playSpeech(inputText, 'ja-JP')}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 transition"
                    title="Nghe phát âm"
                  >
                    <Volume2 size={16} />
                  </button>
                )}
                <span>{inputText.length} ký tự</span>
              </div>
              <span className="text-[11px] text-slate-400 italic">Nhấn Ctrl + Enter để dịch nhanh</span>
            </div>
          </div>

          {/* Ô Kết Quả Bản Dịch */}
          <div className="p-6 flex flex-col justify-between min-h-[220px] bg-slate-50/50">
            <div>
              {translatedText ? (
                <div className="space-y-2 animate-fade-in">
                  <div className="text-xl md:text-2xl font-bold text-slate-900 leading-relaxed font-serif">
                    {translatedText}
                  </div>
                  {readingText && (
                    <div className="text-sm font-semibold text-red-600 font-mono">
                      【{readingText}】
                    </div>
                  )}
                  {romajiText && (
                    <div className="text-xs font-medium text-slate-500 font-mono">
                      /{romajiText}/
                    </div>
                  )}
                </div>
              ) : (
                <div className="h-36 flex items-center justify-center text-slate-400 text-sm italic">
                  {loading ? 'Đang phân tích & dịch nghĩa...' : 'Bản dịch sẽ xuất hiện tại đây'}
                </div>
              )}
            </div>

            {translatedText && (
              <div className="flex items-center justify-between pt-3 border-t border-slate-200/60 text-xs">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => playSpeech(translatedText, sourceLang === 'ja' ? 'vi-VN' : 'ja-JP')}
                    className="p-2 rounded-xl bg-white border border-slate-200 hover:border-red-400 text-slate-700 hover:text-red-600 transition shadow-2xs"
                    title="Phát âm"
                  >
                    <Volume2 size={16} />
                  </button>

                  <button
                    onClick={handleCopy}
                    className="p-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-700 transition shadow-2xs flex items-center gap-1.5"
                    title="Sao chép"
                  >
                    {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
                    <span className="text-[11px] font-bold">{copied ? 'Đã chép' : 'Sao chép'}</span>
                  </button>
                </div>

                
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Kho Mẫu Câu Giao Tiếp Thông Dụng (Quick Phrasebook) */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <BookOpen size={18} />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Mẫu Câu Giao Tiếp Nhanh Theo Chủ Đề</h3>
              <p className="text-xs text-slate-500">Chạm vào bất kỳ câu nào để dịch và nghe phát âm chuẩn ngay lập tức</p>
            </div>
          </div>
        </div>

        {/* Tab Chủ Đề Mẫu Câu */}
        <div className="flex gap-2 overflow-x-auto pb-1 border-b border-slate-100">
          {Object.entries(COMMON_PHRASES).map(([key, data]) => {
            const Icon = data.icon;
            const isActive = activeCategory === key;
            return (
              <button
                key={key}
                onClick={() => setActiveCategory(key)}
                className={`py-2 px-3.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                  isActive
                    ? 'bg-red-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Icon size={14} />
                <span>{data.label}</span>
              </button>
            );
          })}
        </div>

        {/* Lưới các câu giao tiếp */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
          {COMMON_PHRASES[activeCategory]?.phrases.map((phrase, idx) => (
            <div
              key={idx}
              onClick={() => handleSelectPhrase(phrase)}
              className="p-3.5 rounded-2xl border border-slate-200 hover:border-red-400 bg-slate-50/50 hover:bg-red-50/20 cursor-pointer transition flex items-center justify-between group"
            >
              <div className="space-y-0.5 pr-2">
                <div className="text-sm font-extrabold text-slate-900 font-serif group-hover:text-red-600 transition">
                  {phrase.ja}
                </div>
                <div className="text-[11px] text-red-600 font-mono font-semibold">
                  {phrase.reading} • /{phrase.romaji}/
                </div>
                <div className="text-xs text-slate-500 font-medium">
                  {phrase.vi}
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  playSpeech(phrase.ja);
                }}
                className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-300 transition shrink-0 shadow-2xs"
                title="Nghe"
              >
                <Volume2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
