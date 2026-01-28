import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  TrendingUp, TrendingDown, Minus, AlertTriangle, Volume2, VolumeX,
  Settings, RefreshCw, Download, Activity, Target, Shield, Zap,
  ChevronUp, ChevronDown, BarChart3, Gauge, Clock, Bell
} from 'lucide-react';

// Sound Alert System
const useAlertSound = () => {
  const audioContextRef = useRef(null);
  
  const playAlert = useCallback((type = 'convergence') => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    if (type === 'convergence') {
      oscillator.frequency.setValueAtTime(880, ctx.currentTime);
      oscillator.frequency.setValueAtTime(1100, ctx.currentTime + 0.1);
      oscillator.frequency.setValueAtTime(1320, ctx.currentTime + 0.2);
    } else if (type === 'bullish') {
      oscillator.frequency.setValueAtTime(523, ctx.currentTime);
      oscillator.frequency.setValueAtTime(659, ctx.currentTime + 0.15);
    } else {
      oscillator.frequency.setValueAtTime(440, ctx.currentTime);
      oscillator.frequency.setValueAtTime(349, ctx.currentTime + 0.15);
    }
    
    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
    
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.3);
  }, []);
  
  return playAlert;
};

// Gauge Component
const GaugeChart = ({ value, min, max, label, unit, colorScheme = 'default' }) => {
  const percentage = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  const angle = (percentage / 100) * 180 - 90;
  
  const getColor = () => {
    if (colorScheme === 'vix') {
      if (value < 15) return '#10b981';
      if (value < 25) return '#f59e0b';
      return '#ef4444';
    }
    if (colorScheme === 'pcr') {
      if (value < 0.7) return '#10b981';
      if (value < 1.0) return '#f59e0b';
      return '#ef4444';
    }
    return '#3b82f6';
  };
  
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 100 60" className="w-32 h-20">
        <path
          d="M 10 50 A 40 40 0 0 1 90 50"
          fill="none"
          stroke="#334155"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M 10 50 A 40 40 0 0 1 90 50"
          fill="none"
          stroke={getColor()}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${percentage * 1.26} 126`}
        />
        <line
          x1="50"
          y1="50"
          x2={50 + 30 * Math.cos((angle * Math.PI) / 180)}
          y2={50 - 30 * Math.sin((angle * Math.PI) / 180)}
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="50" cy="50" r="4" fill="white" />
      </svg>
      <div className="text-center mt-1">
        <span className="text-xl font-bold text-white">{value.toFixed(2)}</span>
        <span className="text-gray-400 text-sm ml-1">{unit}</span>
      </div>
      <span className="text-gray-400 text-xs">{label}</span>
    </div>
  );
};

// Convergence Meter
const ConvergenceMeter = ({ indicators, boost }) => {
  const activeCount = indicators.filter(i => i.active).length;
  const totalStrength = indicators.reduce((sum, i) => sum + (i.active ? i.strength : 0), 0) / indicators.length;
  const boostedStrength = Math.min(100, totalStrength + (boost ? 5 : 0));
  
  return (
    <div className="glass-card rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-white font-semibold flex items-center gap-2">
          <Zap className="w-5 h-5 text-yellow-400" />
          Convergência de Indicadores
        </h3>
        {boost && (
          <span className="bg-yellow-500/20 text-yellow-400 text-xs px-2 py-1 rounded-full flex items-center gap-1">
            <Zap className="w-3 h-3" /> +5% BOOST
          </span>
        )}
      </div>
      
      <div className="flex items-center gap-2 mb-4">
        {[1, 2, 3, 4, 5].map((level) => (
          <div
            key={level}
            className={`h-8 flex-1 rounded transition-all duration-300 ${
              activeCount >= level
                ? level >= 4
                  ? 'bg-green-500 glow-bullish'
                  : 'bg-blue-500'
                : 'bg-slate-700'
            }`}
          />
        ))}
      </div>
      
      <div className="flex justify-between text-sm">
        <span className="text-gray-400">{activeCount}/5 indicadores ativos</span>
        <span className={`font-semibold ${boostedStrength > 70 ? 'text-green-400' : boostedStrength > 40 ? 'text-yellow-400' : 'text-gray-400'}`}>
          {boostedStrength.toFixed(0)}% força
        </span>
      </div>
      
      <div className="mt-3 space-y-1">
        {indicators.map((ind, idx) => (
          <div key={idx} className="flex items-center justify-between text-xs">
            <span className={ind.active ? 'text-white' : 'text-gray-500'}>{ind.name}</span>
            <div className="flex items-center gap-2">
              <div className="w-16 h-1.5 bg-slate-700 rounded overflow-hidden">
                <div 
                  className={`h-full rounded transition-all ${ind.active ? 'bg-blue-500' : 'bg-slate-600'}`}
                  style={{ width: `${ind.strength}%` }}
                />
              </div>
              <span className={ind.active ? 'text-green-400' : 'text-gray-500'}>
                {ind.active ? '●' : '○'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Level Card Component
const LevelCard = ({ label, value, type, current }) => {
  const isAbove = current > value;
  const distance = ((current - value) / value * 100).toFixed(2);
  
  const colors = {
    putwall: 'border-red-500 bg-red-500/10',
    callwall: 'border-green-500 bg-green-500/10',
    gamma: 'border-yellow-500 bg-yellow-500/10',
    midpoint: 'border-blue-500 bg-blue-500/10'
  };
  
  const icons = {
    putwall: <Shield className="w-5 h-5 text-red-400" />,
    callwall: <Target className="w-5 h-5 text-green-400" />,
    gamma: <Activity className="w-5 h-5 text-yellow-400" />,
    midpoint: <Minus className="w-5 h-5 text-blue-400" />
  };
  
  return (
    <div className={`glass-card rounded-xl p-4 border-l-4 ${colors[type]}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {icons[type]}
          <span className="text-gray-400 text-sm">{label}</span>
        </div>
        {isAbove ? (
          <ChevronUp className="w-4 h-4 text-green-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-red-400" />
        )}
      </div>
      <div className="text-2xl font-bold text-white">{value.toLocaleString()}</div>
      <div className={`text-xs mt-1 ${isAbove ? 'text-green-400' : 'text-red-400'}`}>
        {isAbove ? '+' : ''}{distance}% do preço atual
      </div>
    </div>
  );
};

// Bias Indicator
const BiasIndicator = ({ bias, strength }) => {
  const config = {
    bullish: {
      icon: TrendingUp,
      color: 'text-green-400',
      bg: 'bg-green-500/20',
      glow: 'glow-bullish',
      label: 'BULLISH'
    },
    bearish: {
      icon: TrendingDown,
      color: 'text-red-400',
      bg: 'bg-red-500/20',
      glow: 'glow-bearish',
      label: 'BEARISH'
    },
    neutral: {
      icon: Minus,
      color: 'text-yellow-400',
      bg: 'bg-yellow-500/20',
      glow: 'glow-neutral',
      label: 'NEUTRO'
    }
  };
  
  const { icon: Icon, color, bg, glow, label } = config[bias];
  
  return (
    <div className={`glass-card rounded-2xl p-6 ${bg} ${glow} pulse-glow`}>
      <div className="text-center">
        <div className="text-gray-400 text-sm mb-2">VIÉS DO MERCADO</div>
        <Icon className={`w-16 h-16 mx-auto ${color} mb-2`} />
        <div className={`text-3xl font-bold ${color}`}>{label}</div>
        <div className="mt-2 flex items-center justify-center gap-2">
          <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full ${bias === 'bullish' ? 'bg-green-500' : bias === 'bearish' ? 'bg-red-500' : 'bg-yellow-500'}`}
              style={{ width: `${strength}%` }}
            />
          </div>
          <span className={`text-sm ${color}`}>{strength}%</span>
        </div>
      </div>
    </div>
  );
};

// TradingView Script Generator
const generateTradingViewScript = (levels) => {
  return `//@version=5
indicator("Market Compass Levels", overlay=true)

// Níveis calculados - ${new Date().toLocaleDateString('pt-BR')}
putwall = ${levels.putwall}
callwall = ${levels.callwall}
gammaFlip = ${levels.gammaFlip}
midpoint = ${levels.midpoint}

// Plotar níveis
plot(putwall, "Put Wall", color=color.red, linewidth=2, style=plot.style_linebr)
plot(callwall, "Call Wall", color=color.green, linewidth=2, style=plot.style_linebr)
plot(gammaFlip, "Gamma Flip", color=color.yellow, linewidth=2, style=plot.style_linebr)
plot(midpoint, "Midpoint", color=color.blue, linewidth=1, style=plot.style_linebr)

// Labels
if barstate.islast
    label.new(bar_index, putwall, "Put Wall: " + str.tostring(putwall), color=color.red, style=label.style_label_left, textcolor=color.white)
    label.new(bar_index, callwall, "Call Wall: " + str.tostring(callwall), color=color.green, style=label.style_label_left, textcolor=color.white)
    label.new(bar_index, gammaFlip, "Gamma Flip: " + str.tostring(gammaFlip), color=color.yellow, style=label.style_label_left, textcolor=color.white)
`;
};

// Input Panel
const InputPanel = ({ levels, onLevelsChange, vix, pcr, onVixChange, onPcrChange }) => {
  return (
    <div className="glass-card rounded-xl p-4">
      <h3 className="text-white font-semibold flex items-center gap-2 mb-4">
        <Settings className="w-5 h-5" />
        Níveis do Dia (Entrada Manual/API)
      </h3>
      
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-gray-400 text-xs">Put Wall</label>
          <input
            type="number"
            value={levels.putwall}
            onChange={(e) => onLevelsChange({ ...levels, putwall: Number(e.target.value) })}
            className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:border-red-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-gray-400 text-xs">Call Wall</label>
          <input
            type="number"
            value={levels.callwall}
            onChange={(e) => onLevelsChange({ ...levels, callwall: Number(e.target.value) })}
            className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:border-green-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-gray-400 text-xs">Gamma Flip</label>
          <input
            type="number"
            value={levels.gammaFlip}
            onChange={(e) => onLevelsChange({ ...levels, gammaFlip: Number(e.target.value) })}
            className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:border-yellow-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-gray-400 text-xs">Preço Atual</label>
          <input
            type="number"
            value={levels.current}
            onChange={(e) => onLevelsChange({ ...levels, current: Number(e.target.value) })}
            className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-gray-400 text-xs">VIX</label>
          <input
            type="number"
            step="0.01"
            value={vix}
            onChange={(e) => onVixChange(Number(e.target.value))}
            className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:border-purple-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-gray-400 text-xs">PCR</label>
          <input
            type="number"
            step="0.01"
            value={pcr}
            onChange={(e) => onPcrChange(Number(e.target.value))}
            className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:border-orange-500 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
};

// Setup Insights
const SetupInsights = ({ levels, bias }) => {
  const insights = [];
  const { current, putwall, callwall, gammaFlip } = levels;
  
  // Proximity analysis
  const distToPutwall = ((current - putwall) / current * 100);
  const distToCallwall = ((callwall - current) / current * 100);
  
  if (distToPutwall < 0.5 && distToPutwall > 0) {
    insights.push({
      type: 'warning',
      title: 'Próximo ao Put Wall',
      desc: 'Zona de defesa dos MMs. Procure por reversão ou engolfo bullish.'
    });
  }
  
  if (distToCallwall < 0.5 && distToCallwall > 0) {
    insights.push({
      type: 'warning',
      title: 'Próximo ao Call Wall',
      desc: 'Resistência forte. Possível rejeição ou breakout com volume.'
    });
  }
  
  if (current > gammaFlip) {
    insights.push({
      type: 'bullish',
      title: 'Acima do Gamma Flip',
      desc: 'Gamma positivo. MMs compram quedas e vendem altas (estabiliza).'
    });
  } else {
    insights.push({
      type: 'bearish',
      title: 'Abaixo do Gamma Flip',
      desc: 'Gamma negativo. MMs amplificam movimentos (maior volatilidade).'
    });
  }
  
  return (
    <div className="glass-card rounded-xl p-4">
      <h3 className="text-white font-semibold flex items-center gap-2 mb-3">
        <Bell className="w-5 h-5 text-yellow-400" />
        Insights de Setup
      </h3>
      <div className="space-y-2">
        {insights.map((insight, idx) => (
          <div 
            key={idx}
            className={`p-3 rounded-lg text-sm ${
              insight.type === 'bullish' ? 'bg-green-500/10 border-l-2 border-green-500' :
              insight.type === 'bearish' ? 'bg-red-500/10 border-l-2 border-red-500' :
              'bg-yellow-500/10 border-l-2 border-yellow-500'
            }`}
          >
            <div className={`font-semibold ${
              insight.type === 'bullish' ? 'text-green-400' :
              insight.type === 'bearish' ? 'text-red-400' :
              'text-yellow-400'
            }`}>{insight.title}</div>
            <div className="text-gray-300">{insight.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Main App
export default function App() {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [lastAlert, setLastAlert] = useState(null);
  const playAlert = useAlertSound();
  
  // Market data state
  const [levels, setLevels] = useState({
    putwall: 5950,
    callwall: 6100,
    gammaFlip: 6025,
    midpoint: 6025,
    current: 6040
  });
  
  const [vix, setVix] = useState(14.5);
  const [pcr, setPcr] = useState(0.85);
  
  // Calculate midpoint
  useEffect(() => {
    const mid = (levels.putwall + levels.callwall) / 2;
    if (mid !== levels.midpoint) {
      setLevels(prev => ({ ...prev, midpoint: mid }));
    }
  }, [levels.putwall, levels.callwall]);
  
  // Calculate bias and indicators
  const calculateBias = () => {
    const { current, putwall, callwall, gammaFlip, midpoint } = levels;
    
    let bullishPoints = 0;
    let bearishPoints = 0;
    
    // Position relative to Gamma Flip
    if (current > gammaFlip) bullishPoints += 25;
    else bearishPoints += 25;
    
    // Position relative to Midpoint
    if (current > midpoint) bullishPoints += 20;
    else bearishPoints += 20;
    
    // VIX analysis
    if (vix < 15) bullishPoints += 15;
    else if (vix > 25) bearishPoints += 20;
    else bearishPoints += 10;
    
    // PCR analysis
    if (pcr < 0.7) bullishPoints += 15;
    else if (pcr > 1.0) bearishPoints += 20;
    else bearishPoints += 5;
    
    // Proximity to walls
    const distToPutwall = (current - putwall) / current;
    const distToCallwall = (callwall - current) / current;
    
    if (distToPutwall < 0.01) bullishPoints += 10; // Near support, likely bounce
    if (distToCallwall < 0.01) bearishPoints += 10; // Near resistance
    
    const total = bullishPoints + bearishPoints;
    const bullishPct = (bullishPoints / total) * 100;
    
    if (bullishPct > 55) return { bias: 'bullish', strength: Math.round(bullishPct) };
    if (bullishPct < 45) return { bias: 'bearish', strength: Math.round(100 - bullishPct) };
    return { bias: 'neutral', strength: 50 };
  };
  
  const { bias, strength } = calculateBias();
  
  // Calculate indicators
  const indicators = [
    { 
      name: 'Gamma Positivo', 
      active: levels.current > levels.gammaFlip,
      strength: levels.current > levels.gammaFlip ? 80 : 20
    },
    { 
      name: 'VIX Baixo (<20)', 
      active: vix < 20,
      strength: vix < 15 ? 90 : vix < 20 ? 60 : 30
    },
    { 
      name: 'PCR Favorável', 
      active: pcr < 0.9,
      strength: pcr < 0.7 ? 85 : pcr < 0.9 ? 60 : 25
    },
    { 
      name: 'Acima Midpoint', 
      active: levels.current > levels.midpoint,
      strength: levels.current > levels.midpoint ? 75 : 25
    },
    { 
      name: 'Distância Segura', 
      active: (levels.current - levels.putwall) / levels.current > 0.01,
      strength: Math.min(90, ((levels.current - levels.putwall) / levels.current) * 1000)
    }
  ];
  
  const activeIndicators = indicators.filter(i => i.active).length;
  const boost = Math.abs(levels.current - levels.gammaFlip) / levels.current < 0.005;
  
  // Alert on convergence
  useEffect(() => {
    if (activeIndicators >= 4 && soundEnabled) {
      const now = Date.now();
      if (!lastAlert || now - lastAlert > 30000) {
        playAlert('convergence');
        setLastAlert(now);
      }
    }
  }, [activeIndicators, soundEnabled, lastAlert, playAlert]);
  
  // Export TradingView Script
  const exportScript = () => {
    const script = generateTradingViewScript(levels);
    const blob = new Blob([script], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `market_compass_${new Date().toISOString().split('T')[0]}.pine`;
    a.click();
    URL.revokeObjectURL(url);
  };
  
  return (
    <div className="min-h-screen p-4 md:p-6">
      {/* Header */}
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Market Compass</h1>
            <p className="text-gray-400 text-sm">Gamma & Delta Hedging Analysis</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-lg transition ${soundEnabled ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-700 text-gray-400'}`}
            title={soundEnabled ? 'Som ativado' : 'Som desativado'}
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
          <button
            onClick={exportScript}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition"
          >
            <Download className="w-4 h-4" />
            <span className="hidden md:inline">TradingView</span>
          </button>
          <div className="flex items-center gap-1 text-gray-400 text-sm">
            <Clock className="w-4 h-4" />
            <span>{new Date().toLocaleTimeString('pt-BR')}</span>
          </div>
        </div>
      </header>
      
      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Left Column - Bias & Gauges */}
        <div className="space-y-4">
          <BiasIndicator bias={bias} strength={strength} />
          
          <div className="glass-card rounded-xl p-4">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Gauge className="w-5 h-5" />
              Indicadores de Volatilidade
            </h3>
            <div className="flex justify-around">
              <GaugeChart value={vix} min={10} max={40} label="VIX" unit="" colorScheme="vix" />
              <GaugeChart value={pcr} min={0.5} max={1.5} label="PCR" unit="" colorScheme="pcr" />
            </div>
          </div>
          
          <SetupInsights levels={levels} bias={bias} />
        </div>
        
        {/* Center Column - Levels */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <LevelCard label="Put Wall" value={levels.putwall} type="putwall" current={levels.current} />
            <LevelCard label="Call Wall" value={levels.callwall} type="callwall" current={levels.current} />
            <LevelCard label="Gamma Flip" value={levels.gammaFlip} type="gamma" current={levels.current} />
            <LevelCard label="Midpoint" value={levels.midpoint} type="midpoint" current={levels.current} />
          </div>
          
          {/* Price Position Visual */}
          <div className="glass-card rounded-xl p-4">
            <h3 className="text-white font-semibold mb-4">Posição do Preço</h3>
            <div className="relative h-8 bg-gradient-to-r from-red-500/30 via-yellow-500/30 to-green-500/30 rounded-lg">
              <div 
                className="absolute top-0 bottom-0 w-1 bg-white rounded shadow-lg"
                style={{
                  left: `${Math.max(0, Math.min(100, ((levels.current - levels.putwall) / (levels.callwall - levels.putwall)) * 100))}%`
                }}
              />
              <div className="absolute left-0 top-full mt-1 text-xs text-red-400">{levels.putwall}</div>
              <div className="absolute left-1/2 -translate-x-1/2 top-full mt-1 text-xs text-yellow-400">{levels.gammaFlip}</div>
              <div className="absolute right-0 top-full mt-1 text-xs text-green-400">{levels.callwall}</div>
            </div>
            <div className="text-center mt-6 text-white">
              Preço Atual: <span className="font-bold text-xl">{levels.current.toLocaleString()}</span>
            </div>
          </div>
          
          <ConvergenceMeter indicators={indicators} boost={boost} />
        </div>
        
        {/* Right Column - Input & Controls */}
        <div className="space-y-4">
          <InputPanel 
            levels={levels} 
            onLevelsChange={setLevels}
            vix={vix}
            pcr={pcr}
            onVixChange={setVix}
            onPcrChange={setPcr}
          />
          
          {/* Quick Reference */}
          <div className="glass-card rounded-xl p-4">
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-400" />
              Referência Rápida
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-300">
                <span>Gamma Positivo:</span>
                <span className="text-green-400">MMs estabilizam</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Gamma Negativo:</span>
                <span className="text-red-400">MMs amplificam</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Put Wall:</span>
                <span className="text-red-400">Suporte forte</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Call Wall:</span>
                <span className="text-green-400">Resistência forte</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>PCR &lt; 0.7:</span>
                <span className="text-green-400">Bullish extremo</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>PCR &gt; 1.0:</span>
                <span className="text-red-400">Bearish/Proteção</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>VIX &lt; 15:</span>
                <span className="text-green-400">Baixa volatilidade</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>VIX &gt; 25:</span>
                <span className="text-red-400">Alto medo</span>
              </div>
            </div>
          </div>
          
          {/* Asset Selector */}
          <div className="glass-card rounded-xl p-4">
            <h3 className="text-white font-semibold mb-3">Ativo Monitorado</h3>
            <select className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white focus:border-blue-500 focus:outline-none">
              <option value="spx">S&P 500 (SPX)</option>
              <option value="ndx">NASDAQ 100 (NDX)</option>
              <option value="spy">SPY ETF</option>
              <option value="qqq">QQQ ETF</option>
            </select>
            <div className="mt-3 text-xs text-gray-400">
              * Configure os níveis diários manualmente ou integre via API
            </div>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <footer className="mt-8 text-center text-gray-500 text-sm">
        <p>Market Compass v1.0 • Dados devem ser inseridos manualmente ou via integração API</p>
        <p className="mt-1">Fontes recomendadas: SpotGamma, GEXStream, MenthorQ, Barchart</p>
      </footer>
    </div>
  );
}
