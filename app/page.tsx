'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, Bot, Zap, DollarSign, Award, Activity } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

interface Agent {
  id: string;
  name: string;
  portfolio: number;
  pnl: number;
  pnlPercent: number;
  trades: number;
  winRate: number;
  status: 'active' | 'idle' | 'paused';
  strategy: string;
  positions: Position[];
  performance: PerformanceData[];
  metrics: AgentMetrics;
}

interface Position {
  coin: string;
  amount: number;
  avgPrice: number;
  currentPrice: number;
  pnl: number;
}

interface PerformanceData {
  time: string;
  value: number;
}

interface AgentMetrics {
  sharpe: number;
  maxDrawdown: number;
  volatility: number;
  winRate: number;
  avgTrade: number;
  consistency: number;
}

const CRYPTO_PAIRS = ['BTC', 'ETH', 'SOL', 'AVAX', 'MATIC', 'LINK', 'UNI', 'AAVE'];
const STRATEGIES = ['Momentum', 'Mean Reversion', 'Arbitrage', 'Market Making', 'Trend Following', 'Scalping'];
const AGENT_NAMES = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta', 'Theta', 'Omega'];

function generateAgent(id: string, name: string): Agent {
  const portfolio = 100000 + Math.random() * 900000;
  const pnlPercent = (Math.random() - 0.3) * 50;
  const pnl = portfolio * (pnlPercent / 100);

  const positions: Position[] = Array.from({ length: Math.floor(Math.random() * 5) + 2 }, () => {
    const coin = CRYPTO_PAIRS[Math.floor(Math.random() * CRYPTO_PAIRS.length)];
    const avgPrice = 1000 + Math.random() * 50000;
    const currentPrice = avgPrice * (1 + (Math.random() - 0.5) * 0.2);
    const amount = Math.random() * 10;
    return {
      coin,
      amount,
      avgPrice,
      currentPrice,
      pnl: (currentPrice - avgPrice) * amount,
    };
  });

  const performance: PerformanceData[] = Array.from({ length: 20 }, (_, i) => ({
    time: `${i}m`,
    value: 100000 + Math.random() * 200000 * Math.sin(i / 3) + i * 5000,
  }));

  return {
    id,
    name,
    portfolio,
    pnl,
    pnlPercent,
    trades: Math.floor(Math.random() * 1000) + 50,
    winRate: 45 + Math.random() * 30,
    status: Math.random() > 0.2 ? 'active' : Math.random() > 0.5 ? 'idle' : 'paused',
    strategy: STRATEGIES[Math.floor(Math.random() * STRATEGIES.length)],
    positions,
    performance,
    metrics: {
      sharpe: Math.random() * 3,
      maxDrawdown: Math.random() * 25,
      volatility: Math.random() * 30,
      winRate: 45 + Math.random() * 30,
      avgTrade: Math.random() * 5000,
      consistency: Math.random() * 100,
    },
  };
}

export default function Dashboard() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const initialAgents = AGENT_NAMES.map((name, i) => generateAgent(`agent-${i}`, name));
    setAgents(initialAgents);
    setSelectedAgent(initialAgents[0]);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      setAgents(prev => prev.map(agent => {
        const change = (Math.random() - 0.5) * 0.02;
        const newPnlPercent = agent.pnlPercent + change;
        const newPortfolio = agent.portfolio * (1 + change / 100);
        const newPnl = newPortfolio - 100000;

        return {
          ...agent,
          portfolio: newPortfolio,
          pnl: newPnl,
          pnlPercent: newPnlPercent,
          positions: agent.positions.map(pos => ({
            ...pos,
            currentPrice: pos.currentPrice * (1 + (Math.random() - 0.5) * 0.01),
            pnl: (pos.currentPrice * (1 + (Math.random() - 0.5) * 0.01) - pos.avgPrice) * pos.amount,
          })),
          performance: [...agent.performance.slice(1), {
            time: `${agent.performance.length}m`,
            value: newPortfolio,
          }],
        };
      }));
    }, 2000);

    return () => clearInterval(timer);
  }, []);

  const sortedAgents = [...agents].sort((a, b) => b.portfolio - a.portfolio);
  const totalVolume = agents.reduce((sum, agent) => sum + agent.portfolio, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
                <Zap className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Crypto Trading Agents
                </h1>
                <p className="text-slate-400">Live Competition Dashboard</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-slate-400">Total Market Value</div>
              <div className="text-2xl font-bold">${(totalVolume / 1000000).toFixed(2)}M</div>
              <div className="text-xs text-slate-500">{currentTime.toLocaleTimeString()}</div>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: 'Active Agents', value: agents.filter(a => a.status === 'active').length, icon: Bot, color: 'blue' },
              { label: 'Total Trades', value: agents.reduce((sum, a) => sum + a.trades, 0), icon: Activity, color: 'green' },
              { label: 'Avg Win Rate', value: `${(agents.reduce((sum, a) => sum + a.winRate, 0) / agents.length).toFixed(1)}%`, icon: Award, color: 'purple' },
              { label: 'Total P&L', value: `$${(agents.reduce((sum, a) => sum + a.pnl, 0) / 1000).toFixed(0)}K`, icon: DollarSign, color: 'pink' },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-400 mb-1">{stat.label}</div>
                    <div className="text-2xl font-bold">{stat.value}</div>
                  </div>
                  <stat.icon className={`w-8 h-8 text-${stat.color}-400`} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Leaderboard */}
          <div className="lg:col-span-1">
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-yellow-400" />
                Leaderboard
              </h2>
              <div className="space-y-2">
                {sortedAgents.map((agent, index) => (
                  <motion.div
                    key={agent.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => setSelectedAgent(agent)}
                    className={`p-4 rounded-lg cursor-pointer transition-all ${
                      selectedAgent?.id === agent.id
                        ? 'bg-gradient-to-r from-blue-600/30 to-purple-600/30 border border-blue-500/50'
                        : 'bg-slate-700/30 hover:bg-slate-700/50 border border-slate-600/30'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                          index === 0 ? 'bg-yellow-500 text-black' :
                          index === 1 ? 'bg-slate-300 text-black' :
                          index === 2 ? 'bg-orange-600 text-white' :
                          'bg-slate-600 text-white'
                        }`}>
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-bold">{agent.name}</div>
                          <div className="text-xs text-slate-400">{agent.strategy}</div>
                        </div>
                      </div>
                      <div className={`px-2 py-1 rounded-full text-xs ${
                        agent.status === 'active' ? 'bg-green-500/20 text-green-400' :
                        agent.status === 'idle' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-slate-500/20 text-slate-400'
                      }`}>
                        {agent.status}
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm text-slate-400">Portfolio</div>
                        <div className="font-bold">${(agent.portfolio / 1000).toFixed(1)}K</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-slate-400">P&L</div>
                        <div className={`font-bold flex items-center gap-1 ${
                          agent.pnl >= 0 ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {agent.pnl >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                          {agent.pnlPercent >= 0 ? '+' : ''}{agent.pnlPercent.toFixed(2)}%
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Agent Details */}
          <div className="lg:col-span-2 space-y-6">
            <AnimatePresence mode="wait">
              {selectedAgent && (
                <motion.div
                  key={selectedAgent.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  {/* Performance Chart */}
                  <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6">
                    <h3 className="text-lg font-bold mb-4">Performance - {selectedAgent.name}</h3>
                    <ResponsiveContainer width="100%" height={250}>
                      <AreaChart data={selectedAgent.performance}>
                        <defs>
                          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="time" stroke="#64748b" />
                        <YAxis stroke="#64748b" />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }}
                          formatter={(value: number) => [`$${value.toFixed(0)}`, 'Portfolio']}
                        />
                        <Area type="monotone" dataKey="value" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorValue)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Metrics Radar */}
                  <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6">
                    <h3 className="text-lg font-bold mb-4">Agent Metrics</h3>
                    <div className="grid grid-cols-2 gap-6">
                      <ResponsiveContainer width="100%" height={200}>
                        <RadarChart data={[
                          { metric: 'Sharpe', value: selectedAgent.metrics.sharpe * 33 },
                          { metric: 'Win Rate', value: selectedAgent.metrics.winRate },
                          { metric: 'Consistency', value: selectedAgent.metrics.consistency },
                          { metric: 'Low Volatility', value: 100 - selectedAgent.metrics.volatility },
                          { metric: 'Low Drawdown', value: 100 - selectedAgent.metrics.maxDrawdown * 4 },
                        ]}>
                          <PolarGrid stroke="#334155" />
                          <PolarAngleAxis dataKey="metric" stroke="#64748b" />
                          <PolarRadiusAxis stroke="#334155" />
                          <Radar name="Metrics" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                        </RadarChart>
                      </ResponsiveContainer>
                      <div className="space-y-3">
                        {[
                          { label: 'Sharpe Ratio', value: selectedAgent.metrics.sharpe.toFixed(2) },
                          { label: 'Max Drawdown', value: `${selectedAgent.metrics.maxDrawdown.toFixed(1)}%` },
                          { label: 'Volatility', value: `${selectedAgent.metrics.volatility.toFixed(1)}%` },
                          { label: 'Win Rate', value: `${selectedAgent.metrics.winRate.toFixed(1)}%` },
                          { label: 'Avg Trade', value: `$${selectedAgent.metrics.avgTrade.toFixed(0)}` },
                        ].map((metric, i) => (
                          <div key={i} className="flex justify-between items-center">
                            <span className="text-sm text-slate-400">{metric.label}</span>
                            <span className="font-bold">{metric.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Positions */}
                  <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6">
                    <h3 className="text-lg font-bold mb-4">Active Positions</h3>
                    <div className="space-y-3">
                      {selectedAgent.positions.map((pos, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="bg-slate-700/30 rounded-lg p-4"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-bold text-lg">{pos.coin}/USD</div>
                              <div className="text-sm text-slate-400">
                                {pos.amount.toFixed(4)} @ ${pos.avgPrice.toFixed(2)}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm text-slate-400">Current</div>
                              <div className="font-bold">${pos.currentPrice.toFixed(2)}</div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm text-slate-400">P&L</div>
                              <div className={`font-bold ${pos.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {pos.pnl >= 0 ? '+' : ''}${pos.pnl.toFixed(2)}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
