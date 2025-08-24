import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

export default function CostFeasibilityAnalysis() {
  const navigate = useNavigate()
  
  const [activeTab, setActiveTab] = useState('cost')
  
  // Cost breakdown from info.txt
  const costAnalysis = {
    hackathon: {
      title: "Hackathon MVP (FREE)",
      total: 0,
      timeframe: "2 Days",
      breakdown: [
        { item: "Avalanche Fuji Testnet", cost: 0, description: "Free testnet with faucet AVAX" },
        { item: "Smart Contract Development", cost: 0, description: "Solidity + Hardhat/Foundry (open source)" },
        { item: "Frontend Development", cost: 0, description: "React/Next.js + ethers.js (free tools)" },
        { item: "Backend Services", cost: 0, description: "Node.js/Python policy engine (local)" },
        { item: "Hosting & Deployment", cost: 0, description: "Vercel/Netlify free tier" },
        { item: "Collaboration Tools", cost: 0, description: "GitHub free tier" }
      ]
    },
    pilot: {
      title: "Enterprise Pilot (6 Months)",
      total: 45000,
      timeframe: "6 Months",
      breakdown: [
        { item: "Custom Avalanche Subnet", cost: 8000, description: "Dedicated subnet for latency & privacy" },
        { item: "Development Team", cost: 25000, description: "2 developers × 3 months" },
        { item: "Security Audit", cost: 5000, description: "Smart contract security review" },
        { item: "Enterprise Integration", cost: 4000, description: "API integration & custom UI" },
        { item: "Training & Support", cost: 2000, description: "Team training & documentation" },
        { item: "Infrastructure", cost: 1000, description: "Cloud hosting & monitoring" }
      ]
    },
    production: {
      title: "Full Production (Annual)",
      total: 180000,
      timeframe: "12 Months",
      breakdown: [
        { item: "Development & Maintenance", cost: 80000, description: "Full-time development team" },
        { item: "Blockchain Infrastructure", cost: 35000, description: "Subnet operations & validator rewards" },
        { item: "Security & Compliance", cost: 25000, description: "Ongoing audits & certifications" },
        { item: "ZK Integration", cost: 15000, description: "Zero-knowledge proof implementation" },
        { item: "Hardware Security Module", cost: 12000, description: "Tamper-resistant chip development" },
        { item: "Operations & Support", cost: 13000, description: "24/7 monitoring & customer support" }
      ]
    }
  }

  // Technical feasibility analysis
  const feasibilityMetrics = {
    technical: {
      title: "Technical Feasibility",
      score: 95,
      metrics: [
        { aspect: "Blockchain Infrastructure", status: "Ready", score: 100, description: "Avalanche Fuji testnet operational" },
        { aspect: "Smart Contract Development", status: "Proven", score: 98, description: "Solidity expertise, tested patterns" },
        { aspect: "Frontend Integration", status: "Ready", score: 95, description: "React + ethers.js well-established" },
        { aspect: "Risk Tier Classification", status: "Implemented", score: 92, description: "Green/Amber/Red system functional" },
        { aspect: "Government Dashboard", status: "Complete", score: 100, description: "Full oversight interface ready" },
        { aspect: "Violation Recording", status: "Operational", score: 90, description: "Blockchain violation logging active" }
      ]
    },
    business: {
      title: "Business Feasibility",
      score: 88,
      metrics: [
        { aspect: "Market Demand", status: "High", score: 95, description: "Enterprise compliance pain point" },
        { aspect: "Immediate Applications", status: "Ready", score: 92, description: "Treasury, API, supply chain use cases" },
        { aspect: "Regulatory Alignment", status: "Strong", score: 85, description: "Matches EU AI Act requirements" },
        { aspect: "Competitive Advantage", status: "Unique", score: 90, description: "First blockchain-based AI governance" },
        { aspect: "Scalability Path", status: "Clear", score: 80, description: "Robot integration roadmap defined" },
        { aspect: "Revenue Model", status: "Validated", score: 85, description: "SaaS + transaction fees proven model" }
      ]
    },
    operational: {
      title: "Operational Feasibility",
      score: 82,
      metrics: [
        { aspect: "Team Expertise", status: "Available", score: 90, description: "Blockchain + AI experience present" },
        { aspect: "Development Timeline", status: "Realistic", score: 85, description: "6-month pilot achievable" },
        { aspect: "Infrastructure Requirements", status: "Manageable", score: 80, description: "Standard cloud + blockchain setup" },
        { aspect: "Customer Onboarding", status: "Streamlined", score: 75, description: "Web3 wallet integration required" },
        { aspect: "Support & Maintenance", status: "Planned", score: 85, description: "24/7 monitoring architecture designed" },
        { aspect: "Compliance & Legal", status: "Aligned", score: 78, description: "Meets SOC2, GDPR requirements" }
      ]
    }
  }

  // ROI calculations
  const roiAnalysis = {
    costSavings: {
      title: "Annual Cost Savings",
      total: 847000,
      breakdown: [
        { category: "Compliance Software Replacement", savings: 350000, description: "Replace legacy GRC tools" },
        { category: "Audit Preparation Reduction", savings: 200000, description: "90% faster audit preparation" },
        { category: "Regulatory Penalty Avoidance", savings: 150000, description: "Immutable audit trails" },
        { category: "Manual Process Automation", savings: 97000, description: "Automated approval workflows" },
        { category: "Security Incident Prevention", savings: 50000, description: "Prevent data breaches" }
      ]
    },
    revenueOpportunities: {
      title: "Revenue Potential",
      total: 2400000,
      breakdown: [
        { category: "Enterprise SaaS Subscriptions", revenue: 1200000, description: "100 enterprises × $1k/month" },
        { category: "Transaction Fees", revenue: 600000, description: "0.1% fee on approved transactions" },
        { category: "Custom Integration Services", revenue: 400000, description: "Enterprise implementation" },
        { category: "Compliance Consulting", revenue: 200000, description: "Regulatory advisory services" }
      ]
    }
  }

  // Market readiness indicators
  const marketReadiness = [
    {
      indicator: "EU AI Act Implementation",
      status: "Active",
      impact: "High",
      description: "New regulations create immediate need for compliance tools",
      timeline: "Now - 2025"
    },
    {
      indicator: "Enterprise Digital Transformation",
      status: "Accelerating",
      impact: "High", 
      description: "Companies seeking blockchain solutions for transparency",
      timeline: "2024 - 2026"
    },
    {
      indicator: "DAO Treasury Management Growth",
      status: "Expanding",
      impact: "Medium",
      description: "$100B+ in DAO treasuries need governance tools",
      timeline: "2024 - 2025"
    },
    {
      indicator: "IoT Security Concerns",
      status: "Critical",
      impact: "Medium",
      description: "Supply chain attacks drive need for verification",
      timeline: "2024 - 2027"
    },
    {
      indicator: "Robot Deployment Timeline",
      status: "Future",
      impact: "Transformative",
      description: "Industrial robots will need compliance systems",
      timeline: "2025 - 2030"
    }
  ]

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-green-400 bg-green-500/20'
    if (score >= 80) return 'text-blue-400 bg-blue-500/20'
    if (score >= 70) return 'text-yellow-400 bg-yellow-500/20'
    return 'text-red-400 bg-red-500/20'
  }

  const getImpactColor = (impact) => {
    switch (impact) {
      case 'High': return 'bg-red-500/20 text-red-400 border-red-500/40'
      case 'Medium': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40'
      case 'Transformative': return 'bg-purple-500/20 text-purple-400 border-purple-500/40'
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/40'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white">
      {/* Header */}
      <motion.header 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="border-b border-gray-700/50 bg-black/95 backdrop-blur-xl fixed top-0 left-0 right-0 z-50 shadow-2xl shadow-black/50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 rounded-xl flex items-center justify-center font-bold text-white font-mono shadow-lg">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zM14 6a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2h6zM4 14a2 2 0 002 2h8a2 2 0 002-2v-2H4v2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white font-mono tracking-wider">
                  SENTINEL COST & FEASIBILITY ANALYSIS
                </h1>
                <p className="text-sm text-gray-400 font-mono">Comprehensive Business Case for AI Firewall</p>
              </div>
              <div className="flex items-center space-x-2 bg-green-500/20 px-4 py-2 rounded-full border border-green-500/40 shadow-lg">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-400 font-mono text-sm font-semibold">BUSINESS READY</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/dashboard')}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-xl font-mono text-sm font-bold transition-all duration-300 shadow-lg hover:shadow-xl border border-blue-500/50"
              >
                ← Back to Dashboard
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <div className="pt-20 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          
          {/* Executive Summary */}
          <motion.div 
            className="relative bg-gradient-to-br from-gray-900/90 to-gray-800/70 border border-gray-700/60 rounded-3xl p-8 overflow-hidden shadow-2xl"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="text-center">
              <h2 className="text-4xl font-bold text-white font-mono mb-6">💰 Executive Summary</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-black/50 border border-green-500/40 rounded-2xl p-6">
                  <div className="text-4xl mb-3">🆓</div>
                  <h3 className="text-green-400 font-mono font-bold text-xl mb-2">$0 to Start</h3>
                  <p className="text-gray-400 font-mono text-sm">Complete MVP buildable for free using open source tools and Avalanche testnet</p>
                </div>
                
                <div className="bg-black/50 border border-blue-500/40 rounded-2xl p-6">
                  <div className="text-4xl mb-3">⚡</div>
                  <h3 className="text-blue-400 font-mono font-bold text-xl mb-2">6 Month ROI</h3>
                  <p className="text-gray-400 font-mono text-sm">Break-even within 6 months through compliance cost savings and revenue</p>
                </div>
                
                <div className="bg-black/50 border border-purple-500/40 rounded-2xl p-6">
                  <div className="text-4xl mb-3">🚀</div>
                  <h3 className="text-purple-400 font-mono font-bold text-xl mb-2">High Feasibility</h3>
                  <p className="text-gray-400 font-mono text-sm">88% overall feasibility score with proven technology stack</p>
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-green-900/40 via-blue-900/30 to-purple-900/40 border border-green-500/40 rounded-2xl p-6">
                <h3 className="text-2xl font-bold text-green-400 font-mono mb-3">Key Finding: Ready for Immediate Deployment</h3>
                <p className="text-green-300 font-mono text-lg leading-relaxed">
                  The Ethical AI Firewall can be deployed as an enterprise governance solution <span className="text-white font-bold">today</span>, 
                  generating immediate value while building infrastructure for future robot compliance.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Tab Navigation */}
          <div className="flex space-x-1 bg-gray-800/50 p-1 rounded-2xl border border-gray-700/60">
            {['cost', 'feasibility', 'roi', 'market'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 px-6 rounded-xl font-mono font-bold transition-all duration-300 ${
                  activeTab === tab
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                }`}
              >
                {tab === 'cost' && '💰 Cost Analysis'}
                {tab === 'feasibility' && '📊 Feasibility'}
                {tab === 'roi' && '📈 ROI Analysis'}
                {tab === 'market' && '🎯 Market Readiness'}
              </button>
            ))}
          </div>

          {/* Cost Analysis Tab */}
          {activeTab === 'cost' && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {Object.entries(costAnalysis).map(([key, phase]) => (
                <motion.div
                  key={key}
                  className="bg-gradient-to-br from-gray-900/60 to-gray-800/40 border border-gray-700/60 rounded-2xl p-8"
                  whileHover={{ scale: 1.01 }}
                >
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-2xl font-bold text-white font-mono">{phase.title}</h3>
                      <p className="text-gray-400 font-mono">Timeline: {phase.timeframe}</p>
                    </div>
                    <div className="text-right">
                      <div className={`text-4xl font-bold font-mono ${phase.total === 0 ? 'text-green-400' : 'text-blue-400'}`}>
                        ${phase.total.toLocaleString()}
                      </div>
                      {phase.total === 0 && (
                        <div className="text-green-400 font-mono text-sm font-bold bg-green-500/20 px-3 py-1 rounded-full border border-green-500/40 mt-2">
                          FREE TO BUILD
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    {phase.breakdown.map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-black/30 rounded-xl border border-gray-700/40">
                        <div className="flex-1">
                          <h4 className="text-white font-mono font-bold">{item.item}</h4>
                          <p className="text-gray-400 font-mono text-sm mt-1">{item.description}</p>
                        </div>
                        <div className={`text-xl font-bold font-mono ${item.cost === 0 ? 'text-green-400' : 'text-blue-400'}`}>
                          {item.cost === 0 ? 'FREE' : `$${item.cost.toLocaleString()}`}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* Feasibility Analysis Tab */}
          {activeTab === 'feasibility' && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {Object.entries(feasibilityMetrics).map(([key, category]) => (
                <motion.div
                  key={key}
                  className="bg-gradient-to-br from-gray-900/60 to-gray-800/40 border border-gray-700/60 rounded-2xl p-8"
                  whileHover={{ scale: 1.01 }}
                >
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-bold text-white font-mono">{category.title}</h3>
                    <div className={`text-3xl font-bold font-mono px-4 py-2 rounded-xl border ${getScoreColor(category.score)}`}>
                      {category.score}%
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    {category.metrics.map((metric, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-black/30 rounded-xl border border-gray-700/40">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <h4 className="text-white font-mono font-bold">{metric.aspect}</h4>
                            <span className={`text-xs px-2 py-1 rounded-full font-mono font-bold border ${getScoreColor(metric.score)}`}>
                              {metric.status}
                            </span>
                          </div>
                          <p className="text-gray-400 font-mono text-sm mt-1">{metric.description}</p>
                        </div>
                        <div className={`text-xl font-bold font-mono px-3 py-1 rounded-lg ${getScoreColor(metric.score)}`}>
                          {metric.score}%
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* ROI Analysis Tab */}
          {activeTab === 'roi' && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {Object.entries(roiAnalysis).map(([key, analysis]) => (
                <motion.div
                  key={key}
                  className="bg-gradient-to-br from-gray-900/60 to-gray-800/40 border border-gray-700/60 rounded-2xl p-8"
                  whileHover={{ scale: 1.01 }}
                >
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-bold text-white font-mono">{analysis.title}</h3>
                    <div className="text-right">
                      <div className={`text-4xl font-bold font-mono ${key === 'costSavings' ? 'text-green-400' : 'text-purple-400'}`}>
                        ${analysis.total.toLocaleString()}
                      </div>
                      <div className="text-gray-400 font-mono text-sm">Annual</div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    {analysis.breakdown.map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-black/30 rounded-xl border border-gray-700/40">
                        <div className="flex-1">
                          <h4 className="text-white font-mono font-bold">{item.category}</h4>
                          <p className="text-gray-400 font-mono text-sm mt-1">{item.description}</p>
                        </div>
                        <div className={`text-xl font-bold font-mono ${key === 'costSavings' ? 'text-green-400' : 'text-purple-400'}`}>
                          ${(item.savings || item.revenue).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
              
              {/* ROI Summary */}
              <motion.div
                className="bg-gradient-to-r from-green-900/40 via-blue-900/30 to-purple-900/40 border border-green-500/40 rounded-2xl p-8"
                whileHover={{ scale: 1.01 }}
              >
                <div className="text-center">
                  <h3 className="text-3xl font-bold text-green-400 font-mono mb-4">💰 Net ROI Analysis</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className="bg-black/30 rounded-xl p-6">
                      <div className="text-3xl text-green-400 font-mono font-bold">$847K</div>
                      <div className="text-gray-300 font-mono">Annual Savings</div>
                    </div>
                    <div className="bg-black/30 rounded-xl p-6">
                      <div className="text-3xl text-purple-400 font-mono font-bold">$2.4M</div>
                      <div className="text-gray-300 font-mono">Revenue Potential</div>
                    </div>
                    <div className="bg-black/30 rounded-xl p-6">
                      <div className="text-3xl text-blue-400 font-mono font-bold">1,806%</div>
                      <div className="text-gray-300 font-mono">Annual ROI</div>
                    </div>
                  </div>
                  
                  <p className="text-xl text-green-300 font-mono leading-relaxed">
                    Break-even in <span className="text-white font-bold">3-4 months</span> with conservative projections
                  </p>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* Market Readiness Tab */}
          {activeTab === 'market' && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              <motion.div
                className="bg-gradient-to-br from-gray-900/60 to-gray-800/40 border border-gray-700/60 rounded-2xl p-8"
                whileHover={{ scale: 1.01 }}
              >
                <h3 className="text-2xl font-bold text-white font-mono mb-6">🎯 Market Readiness Indicators</h3>
                
                <div className="space-y-6">
                  {marketReadiness.map((indicator, index) => (
                    <div key={index} className="p-6 bg-black/30 rounded-xl border border-gray-700/40">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h4 className="text-white font-mono font-bold text-lg">{indicator.indicator}</h4>
                            <span className={`text-xs px-3 py-1 rounded-full font-mono font-bold border ${getImpactColor(indicator.impact)}`}>
                              {indicator.impact} IMPACT
                            </span>
                          </div>
                          <p className="text-gray-400 font-mono text-sm leading-relaxed">{indicator.description}</p>
                        </div>
                        <div className="text-right ml-6">
                          <div className="text-blue-400 font-mono font-bold">{indicator.status}</div>
                          <div className="text-gray-500 font-mono text-sm">{indicator.timeline}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
              
              {/* Market Opportunity */}
              <motion.div
                className="bg-gradient-to-r from-blue-900/40 via-purple-900/30 to-green-900/40 border border-blue-500/40 rounded-2xl p-8"
                whileHover={{ scale: 1.01 }}
              >
                <div className="text-center">
                  <h3 className="text-3xl font-bold text-blue-400 font-mono mb-6">🌍 Total Addressable Market</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-black/30 rounded-xl p-6">
                      <div className="text-3xl text-blue-400 font-mono font-bold">$12B</div>
                      <div className="text-gray-300 font-mono text-sm">GRC Software Market</div>
                    </div>
                    <div className="bg-black/30 rounded-xl p-6">
                      <div className="text-3xl text-purple-400 font-mono font-bold">$100B</div>
                      <div className="text-gray-300 font-mono text-sm">DAO Treasury Assets</div>
                    </div>
                    <div className="bg-black/30 rounded-xl p-6">
                      <div className="text-3xl text-green-400 font-mono font-bold">$25B</div>
                      <div className="text-gray-300 font-mono text-sm">IoT Security Market</div>
                    </div>
                    <div className="bg-black/30 rounded-xl p-6">
                      <div className="text-3xl text-orange-400 font-mono font-bold">$50B</div>
                      <div className="text-gray-300 font-mono text-sm">Future Robot Market</div>
                    </div>
                  </div>
                  
                  <div className="bg-black/30 rounded-2xl p-6">
                    <h4 className="text-2xl font-bold text-green-400 font-mono mb-3">Strategic Advantage</h4>
                    <p className="text-xl text-green-300 font-mono leading-relaxed">
                      First-mover advantage in blockchain-based governance captures enterprise clients <span className="text-white font-bold">before</span> robot deployment, 
                      establishing market position for the trillion-dollar autonomous economy.
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* Final CTA */}
          <motion.div 
            className="bg-gradient-to-r from-green-900/40 via-blue-900/30 to-purple-900/40 border border-green-500/40 rounded-2xl p-8 text-center"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.6 }}
          >
            <h3 className="text-3xl font-bold text-green-400 font-mono mb-4">🚀 Ready to Deploy</h3>
            <p className="text-xl text-green-300 font-mono leading-relaxed mb-6">
              The business case is clear: <span className="text-white font-bold">zero upfront cost</span>, immediate market demand, 
              and <span className="text-white font-bold">1,800% ROI potential</span> with proven technology.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.button
                className="px-8 py-4 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-mono font-bold rounded-2xl transition-all duration-300 shadow-2xl hover:shadow-green-500/25 text-lg"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                📞 Schedule Investor Meeting
              </motion.button>
              
              <motion.button
                className="px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-mono font-bold rounded-2xl transition-all duration-300 shadow-2xl hover:shadow-purple-500/25 text-lg"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                🏢 Request Enterprise Demo
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
