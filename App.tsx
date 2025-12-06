import React, { useState, useEffect } from 'react';
import { calculatePremiumForAge } from './calculations';
import { Gender, PremiumResult } from './types';

// --- Confetti Effect (Simple CSS) ---
const ConfettiCanvas = () => {
  const [particles, setParticles] = useState<any[]>([]);

  useEffect(() => {
    const colors = ['#A8E6CF', '#DCEDC1', '#FFD3B6', '#FFAAA5', '#FF8B94'];
    const p = Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: -10 - Math.random() * 20,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 8 + 4,
      rotation: Math.random() * 360,
      duration: Math.random() * 3 + 2,
      delay: Math.random() * 2
    }));
    setParticles(p);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute animate-fall"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size * 0.6}px`,
            backgroundColor: p.color,
            transform: `rotate(${p.rotation}deg)`,
            opacity: 0.8,
            animation: `fall ${p.duration}s linear ${p.delay}s forwards`
          }}
        />
      ))}
      <style>{`
        @keyframes fall {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
        .animate-fall {
          animation-name: fall;
          animation-timing-function: ease-out;
        }
      `}</style>
    </div>
  );
};

// --- Custom Icons (Muji / Line Art Style) ---

const LineIcon = ({ d, color = "currentColor" }: { d: string, color?: string }) => (
  <svg viewBox="0 0 24 24" className={`w-8 h-8 mx-auto mb-3 text-[${color}]`} fill="none" stroke={color} strokeWidth="1.2">
    <path d={d} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Icons = {
  Angel: () => <LineIcon d="M12 4a4 4 0 100 8 4 4 0 000-8z M6 20v-2a6 6 0 0112 0v2 M4 10l-2-2m20 2l2-2" color="#7F7268" />,
  CarCrash: () => <LineIcon d="M14 16H9m10 0h3v-3.15a1 1 0 00-.53-.91l-2.7-1.35a1 1 0 00-1.07.14l-2.7 2.7a1 1 0 01-1.42 0l-2.7-2.7a1 1 0 00-1.07-.14L2.53 11.94a1 1 0 00-.53.91V16h3 M8 6h8" color="#7F7268" />,
  Ribbon: () => <LineIcon d="M12 21.5c-1.5-4-5-8-5-12a5 5 0 1110 0c0 4-3.5 8-5 12z M12 9.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" color="#7F7268" />,
  HandBandage: () => <LineIcon d="M9 12l2 2 4-4 M6 6h12v12H6z M12 16v2m0-12V4" color="#7F7268" />,
  Wheelchair: () => <LineIcon d="M12 4a2 2 0 110 4 2 2 0 010-4z M12 17a5 5 0 005 5m-5-5a5 5 0 01-5 5m5-5V7h3l2 4 M8 17h8" color="#7F7268" />,
  Fire: () => <LineIcon d="M12 2c0 3-3 5-3 8 0 1.5 1 3 3 4 3 0 5-3 5-6 0-3-2-6-5-6zm0 14c-4.4 0-8 3.6-8 8h16c0-4.4-3.6-8-8-8z" color="#7F7268" />,
  HospitalBed: () => <LineIcon d="M4 12h16M4 16h16 M6 12v-4a2 2 0 012-2h8a2 2 0 012 2v4 M4 18v2m16-2v2 M20 12v6M4 12v6" color="#7F7268" />,
  Scalpel: () => <LineIcon d="M18 6L6 18 M15 3l6 6-3 3-6-6 3-3z M3 21l6-6" color="#7F7268" />,
  Money: () => <LineIcon d="M2 6h20v12H2z M12 12a2 2 0 100-4 2 2 0 000 4z M6 12h.01M18 12h.01" color="#7F7268" />,
  MagnifyingGlass: () => <LineIcon d="M11 11m-8 0a8 8 0 1016 0a8 8 0 10-16 0 M21 21l-4.35-4.35" color="#7F7268" />,
  Crutch: () => <LineIcon d="M9 4a2 2 0 110 4 2 2 0 010-4z M9 18l-1.5 3 M9 8v6 m0 0l-2 4 M9 14h2 M15 4h1a2 2 0 012 2v14a1 1 0 01-2 0V6h-1" color="#7F7268" />
};

// --- View Components ---

const InputView: React.FC<{ onCalculate: (age: number, gender: Gender, lifeIns: number, ltcIns: number) => void }> = ({ onCalculate }) => {
  const [age, setAge] = useState<number | string>(30);
  const [gender, setGender] = useState<Gender>(Gender.MALE);
  const [needLifeIns, setNeedLifeIns] = useState<boolean>(false);
  const [lifeInsAmount, setLifeInsAmount] = useState<number>(100);
  const [needLtcIns, setNeedLtcIns] = useState<boolean>(false);
  const [ltcInsAmount, setLtcInsAmount] = useState<number>(3);

  const handleAgeChange = (val: string) => {
    if (val === '') {
      setAge('');
      return;
    }
    const num = parseInt(val);
    if (!isNaN(num) && num >= 0 && num <= 80) {
      setAge(num);
    }
  };

  const finalAge = typeof age === 'number' ? age : 0;

  return (
    <div className="max-w-md mx-auto min-h-[60vh] flex flex-col justify-center animate-fade-in p-4">
      <div className="bg-white rounded-3xl shadow-sm border border-[#E5E5E5] p-8 md:p-10 relative overflow-hidden">
        <h1 className="text-2xl font-medium text-[#4A4A4A] mb-8 text-center tracking-widest">
          各年齡合理保費計算機 REV.1
        </h1>

        <div className="space-y-8">
          {/* Gender */}
          <div>
            <label className="block text-xs font-bold text-[#999] mb-3 uppercase tracking-wider text-center">性別</label>
            <div className="flex gap-4">
              <button 
                onClick={() => setGender(Gender.MALE)}
                className={`flex-1 py-4 rounded-2xl text-sm transition-all duration-300 border ${
                  gender === Gender.MALE 
                    ? 'bg-[#7F7268] text-white border-[#7F7268]' 
                    : 'bg-[#FAF9F6] text-[#999] border-[#EEE] hover:border-[#DDD]'
                }`}
              >
                男性
              </button>
              <button 
                onClick={() => setGender(Gender.FEMALE)}
                className={`flex-1 py-4 rounded-2xl text-sm transition-all duration-300 border ${
                  gender === Gender.FEMALE 
                    ? 'bg-[#7F7268] text-white border-[#7F7268]' 
                    : 'bg-[#FAF9F6] text-[#999] border-[#EEE] hover:border-[#DDD]'
                }`}
              >
                女性
              </button>
            </div>
          </div>

          {/* Age Input */}
          <div>
            <label className="block text-xs font-bold text-[#999] mb-3 uppercase tracking-wider text-center">年齡</label>
            <div className="flex justify-center">
              <input 
                type="number" 
                value={age} 
                onChange={(e) => handleAgeChange(e.target.value)}
                className="w-full text-center text-5xl font-light text-[#4A4A4A] bg-[#FAF9F6] outline-none tabular-nums rounded-2xl py-6 border border-transparent focus:border-[#DCC8BC] transition-colors"
                placeholder="30"
              />
            </div>
          </div>

          {/* Life Insurance Option */}
          <div className="pt-4 border-t border-[#F0F0F0]">
             <div className="flex items-center justify-between mb-4 cursor-pointer" onClick={() => setNeedLifeIns(!needLifeIns)}>
                <label className="text-sm text-[#666] cursor-pointer select-none">是否有壽險需求?</label>
                <div 
                  className={`w-12 h-7 rounded-full p-1 transition-colors duration-300 ${needLifeIns ? 'bg-[#7F7268]' : 'bg-[#E5E5E5]'}`}
                >
                  <div className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform duration-300 ${needLifeIns ? 'translate-x-5' : 'translate-x-0'}`}></div>
                </div>
             </div>
             
             {needLifeIns && (
               <div className="bg-[#FAF9F6] p-5 rounded-2xl animate-fade-in-down">
                 <label className="block text-xs text-[#999] mb-2">請輸入需求額度 (萬)</label>
                 <div className="flex items-center border-b border-[#CCC] pb-1">
                   <input 
                      type="number" 
                      value={lifeInsAmount}
                      onChange={(e) => setLifeInsAmount(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full bg-transparent outline-none text-xl text-[#4A4A4A] font-medium placeholder-gray-300"
                      placeholder="100"
                   />
                   <span className="text-sm text-[#666]">萬</span>
                 </div>
               </div>
             )}
          </div>

          {/* LTC Option */}
          <div className="pt-4 border-t border-[#F0F0F0]">
             <div className="flex items-center justify-between mb-4 cursor-pointer" onClick={() => setNeedLtcIns(!needLtcIns)}>
                <label className="text-sm text-[#666] cursor-pointer select-none">是否有長照需求?</label>
                <div 
                  className={`w-12 h-7 rounded-full p-1 transition-colors duration-300 ${needLtcIns ? 'bg-[#7F7268]' : 'bg-[#E5E5E5]'}`}
                >
                  <div className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform duration-300 ${needLtcIns ? 'translate-x-5' : 'translate-x-0'}`}></div>
                </div>
             </div>
             
             {needLtcIns && (
               <div className="bg-[#FAF9F6] p-5 rounded-2xl animate-fade-in-down">
                 <label className="block text-xs text-[#999] mb-2">請輸入每月需求額度 (萬)</label>
                 <div className="flex items-center border-b border-[#CCC] pb-1">
                   <input 
                      type="number" 
                      value={ltcInsAmount}
                      onChange={(e) => setLtcInsAmount(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full bg-transparent outline-none text-xl text-[#4A4A4A] font-medium placeholder-gray-300"
                      placeholder="3"
                   />
                   <span className="text-sm text-[#666]">萬</span>
                 </div>
               </div>
             )}
          </div>

          <button 
            onClick={() => onCalculate(finalAge, gender, needLifeIns ? lifeInsAmount : 0, needLtcIns ? ltcInsAmount : 0)}
            className="w-full bg-[#4A4A4A] text-white py-4 rounded-2xl hover:bg-[#333] transition-all text-sm tracking-widest uppercase font-medium mt-4 shadow-sm active:translate-y-[1px]"
          >
            開始計算
          </button>
        </div>
      </div>
    </div>
  );
};

const LoadingView = () => (
  <div className="max-w-md mx-auto min-h-[500px] flex flex-col items-center justify-center p-8">
    <div className="w-16 h-16 border-2 border-[#E5E5E5] border-t-[#7F7268] rounded-full animate-spin mb-8"></div>
    <h2 className="text-xl font-medium text-[#4A4A4A] mb-2 tracking-wide">搜尋資料庫商品比對中</h2>
    <p className="text-[#999] text-xs font-light">請稍候...</p>
  </div>
);

// --- Result Components ---

const InfoCard = ({ icon, title, amount, note, cols = 1, isHighlighted = false }: any) => (
  <div className={`bg-white rounded-2xl p-5 text-center border ${isHighlighted ? 'border-[#DCC8BC] bg-[#FCFBF9]' : 'border-[#EAEAEA]'} flex flex-col items-center justify-between h-full transition-all hover:border-[#CCC] ${cols > 1 ? `col-span-${cols}` : ''}`}>
    <div className="opacity-80 scale-90 mb-2">{icon}</div>
    <div className="flex-1 flex flex-col justify-center">
      <div className="text-xs text-[#888] mb-2 font-medium tracking-wide">{title}</div>
      <div className={`text-lg font-medium tabular-nums tracking-tight leading-tight ${isHighlighted ? 'text-[#8C7B70]' : 'text-[#4A4A4A]'}`}>{amount}</div>
    </div>
    {note && <div className="text-[10px] text-[#AAA] mt-3 bg-[#F5F5F0] px-2 py-0.5 rounded-lg w-full">{note}</div>}
  </div>
);

const SectionHeader = ({ title }: { title: string }) => (
  <div className="text-center mb-6 mt-2">
    <h3 className="text-sm font-bold text-[#7F7268] tracking-widest uppercase border-b border-[#E0E0E0] pb-2 inline-block px-4">
      {title}
    </h3>
  </div>
);

const ResultView: React.FC<{ age: number; gender: Gender; result: PremiumResult; onReset: () => void }> = ({ age, gender, result, onReset }) => {
  const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

  const handleShare = async () => {
    const shareData = {
        title: '各年齡合理保費計算機',
        text: `我算出來了！${age}歲${gender === Gender.MALE ? '男性' : '女性'}的合理保費試算結果。`,
        url: window.location.href
    };

    if (navigator.share) {
        try {
            await navigator.share(shareData);
        } catch (err) {
            console.log('Share canceled or failed', err);
        }
    } else {
        try {
            await navigator.clipboard.writeText(window.location.href);
            alert('連結已複製到剪貼簿！');
        } catch (err) {
            alert('無法分享，請手動複製網址。');
        }
    }
  };

  const handleRequestProposal = () => {
    window.open('https://line.me/R/ti/p/%40125pnakf?oat_content=url&ts=03181851&utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAb21jcAOhHZ9leHRuA2FlbQIxMQBzcnRjBmFwcF9pZA81NjcwNjczNDMzNTI0MjcAAaczYZ-PJMhJWzZC36lxVj0pWs2WsR4m5Bfc06d6q-XomGZvOn923I5TlqfdVw_aem_qVP9hIb4Tzj3bf4MfOFkMw', '_blank');
  };

  return (
    <div className="max-w-4xl mx-auto pb-32 px-4 md:px-8 pt-8 animate-fade-in relative">
      <ConfettiCanvas />
      
      {/* Header Result */}
      <div className="text-center mb-12 relative z-10">
        <h2 className="text-xl text-[#4A4A4A] mb-4 font-light tracking-widest">您這年齡合理保費為</h2>
        <div className="inline-block relative">
           <span className="text-6xl font-light text-[#4A4A4A] tracking-tighter tabular-nums border-b-2 border-[#DCC8BC] px-4 pb-2">
             <span className="text-2xl align-top mr-1 text-[#999]">$</span>
             {fmt(result.totalPremium)}
           </span>
        </div>
        <p className="text-[#999] text-xs mt-6 tracking-wide">
          資料庫比對商品以一年期商品為主
        </p>
        <div className="mt-2 text-xs text-[#BBB] font-light">
          {age} 歲 • {gender === Gender.MALE ? '男性' : '女性'}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-10 relative z-10">
        
        {/* Section 1 */}
        <div className="flex flex-col h-full">
          <SectionHeader title="身故 / 完全失能" />
          <div className="grid grid-cols-2 gap-4 h-full">
             <div className="col-span-2">
                <InfoCard 
                  icon={<Icons.Angel />} 
                  title="一般身故與失能" 
                  amount={`${20 + result.lifeInsuranceAmount} 萬`} 
                  note={result.lifeInsuranceAmount > 0 ? `含自選壽險 ${result.lifeInsuranceAmount} 萬` : "基本額度"}
                  isHighlighted={result.lifeInsuranceAmount > 0}
                  cols={2}
                />
             </div>
             <InfoCard 
                icon={<Icons.CarCrash />} 
                title="意外身故與失能" 
                amount={`${200 + result.lifeInsuranceAmount} 萬`}
                note={result.lifeInsuranceAmount > 0 ? `含壽險累加 ${result.lifeInsuranceAmount} 萬` : ""}
                isHighlighted={result.lifeInsuranceAmount > 0}
             />
             <InfoCard icon={<Icons.Wheelchair />} title="意外失能保險金" amount="200 萬" />
          </div>
        </div>

        {/* Section 2 */}
        <div className="flex flex-col h-full">
          <SectionHeader title="醫療保障" />
          <div className="grid grid-cols-2 gap-4 h-full">
             <InfoCard icon={<Icons.HospitalBed />} title="病房費(實支實付)" amount="4,000 /日" />
             <InfoCard icon={<Icons.HospitalBed />} title="病房費(日額)" amount="2,000 /日" />
             <InfoCard icon={<Icons.Money />} title="住院補貼(日額)" amount="500 /日" />
             <InfoCard icon={<Icons.Money />} title="住院慰問金" amount="2,000" />
             <div className="col-span-2">
               <InfoCard icon={<Icons.Scalpel />} title="住院雜費(限額)" amount="40 萬" cols={2} />
             </div>
             <InfoCard icon={<Icons.Scalpel />} title="住院/門診手術" amount="4.5/1.5 萬" />
             <InfoCard icon={<Icons.Scalpel />} title="門診雜費" amount="2 萬" />
          </div>
        </div>

        {/* Section 3 */}
        <div className="flex flex-col h-full">
           <SectionHeader title="意外傷害" />
           <div className="grid grid-cols-2 gap-4 h-full">
              <InfoCard icon={<Icons.HandBandage />} title="意外醫療限額" amount="5 萬" />
              <InfoCard icon={<Icons.HandBandage />} title="骨折醫療(最高)" amount="3 萬" />
              <InfoCard icon={<Icons.Wheelchair />} title="意外失能扶助" amount="2 萬/月" />
              <InfoCard icon={<Icons.Fire />} title="重大燒燙傷" amount="80 萬" />
           </div>
        </div>

        {/* Section 4 */}
        <div className="flex flex-col h-full">
           <SectionHeader title="特定重疾 / 癌症" />
           <div className="grid grid-cols-2 gap-4 h-full">
              <div className="col-span-2">
                 <InfoCard icon={<Icons.MagnifyingGlass />} title="重大傷病(卡)" amount="100 萬" cols={2} />
              </div>
              <InfoCard icon={<Icons.Ribbon />} title="重度癌症" amount="110 萬" />
              <InfoCard icon={<Icons.Ribbon />} title="輕度癌症" amount="16.5 萬" />
           </div>
        </div>

        {/* Section 5 - LTC (Conditional) */}
        {result.ltcAmount > 0 && (
          <div className="md:col-span-2">
             <SectionHeader title="長期照顧" />
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <InfoCard 
                  icon={<Icons.Crutch />} 
                  title="長期照顧(一次金)" 
                  amount={`${result.ltcAmount * 24} 萬`} 
                  isHighlighted={true}
                />
                <InfoCard 
                  icon={<Icons.Crutch />} 
                  title="長期照顧/每月" 
                  amount={`${result.ltcAmount} 萬`} 
                  note="給付20年"
                  isHighlighted={true}
                />
                <InfoCard icon={<Icons.Scalpel />} title="住院特定手術" amount="3,000" />
                <InfoCard icon={<Icons.Scalpel />} title="門診特定手術" amount="3,000" />
             </div>
          </div>
        )}

      </div>

      <div className="mt-16 text-center">
         <button 
           onClick={onReset}
           className="text-[#999] hover:text-[#666] transition-colors flex items-center justify-center mx-auto gap-2 text-sm tracking-widest uppercase border-b border-transparent hover:border-[#CCC] pb-1"
         >
           <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
           重新計算
         </button>
      </div>

      {/* Floating Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-[#EEE] py-4 px-4 z-50">
         <div className="max-w-4xl mx-auto flex gap-4">
            <button 
              onClick={handleShare}
              className="flex-1 bg-white border border-[#DDD] text-[#666] py-3 rounded-2xl text-sm hover:bg-[#FAF9F6] transition-colors"
            >
               分享給朋友
            </button>
            <button 
              onClick={handleRequestProposal}
              className="flex-[2] bg-[#4A4A4A] text-white py-3 rounded-2xl text-sm hover:bg-[#333] transition-colors shadow-lg shadow-gray-200"
            >
               索取專屬建議書
            </button>
         </div>
      </div>
    </div>
  );
};

// --- Main App ---

function App() {
  const [viewState, setViewState] = useState<'input' | 'loading' | 'result'>('input');
  const [data, setData] = useState<{age: number, gender: Gender, lifeIns: number, ltcIns: number, result: PremiumResult | null}>({
    age: 30,
    gender: Gender.MALE,
    lifeIns: 0,
    ltcIns: 0,
    result: null
  });

  const handleCalculate = (age: number, gender: Gender, lifeIns: number, ltcIns: number) => {
    setData({ ...data, age, gender, lifeIns, ltcIns });
    setViewState('loading');
    
    // 3 Seconds Delay as requested
    setTimeout(() => {
      const res = calculatePremiumForAge(gender, age, lifeIns, ltcIns);
      setData({ age, gender, lifeIns, ltcIns: ltcIns, result: res });
      setViewState('result');
    }, 3000);
  };

  const handleReset = () => {
    setViewState('input');
    setData({ ...data, result: null });
  };

  return (
    <div className="min-h-screen font-sans bg-[#F2F0EB] text-[#333]">
      {viewState === 'input' && <InputView onCalculate={handleCalculate} />}
      {viewState === 'loading' && <LoadingView />}
      {viewState === 'result' && data.result && (
        <ResultView 
          age={data.age} 
          gender={data.gender} 
          result={data.result} 
          onReset={handleReset} 
        />
      )}
    </div>
  );
}

export default App;