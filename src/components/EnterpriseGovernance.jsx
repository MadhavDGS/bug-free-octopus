import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import blockchainService from '../services/blockchainService'

export default function EnterpriseGovernance() {
  const navigate = useNavigate()
  
  // Enterprise governance scenarios
  const [enterpriseScenarios] = useState([
    {
      id: 'financial_approval',
      title: 'Financial Transaction Approval',
      description: 'High-risk financial transactions require multi-sig approval before execution',
      category: 'Financial Governance',
      riskLevel: 'RED',
      useCase: 'Enterprise Treasury Management',
      businessValue: 'Compliance with SOC 2, GDPR, financial regulations',
      status: 'active',
      approvals: 234,
      violations: 5,
      icon: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zM14 6a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2h6zM4 14a2 2 0 002 2h8a2 2 0 002-2v-2H4v2z" />
      </svg>
    },
    {
      id: 'data_access',
      title: 'Production Data Access',
      description: 'Access to production databases requires blockchain-verified approval',
      category: 'Data Governance',
      riskLevel: 'RED',
      useCase: 'IT Security & Compliance',
      businessValue: 'Prevents data breaches, ensures audit trails',
      status: 'active',
      approvals: 567,
      violations: 12,
      icon: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M5 4a3 3 0 00-3 3v6a3 3 0 003 3h10a3 3 0 003-3V7a3 3 0 00-3-3H5zm-1 9v-1a1 1 0 011-1h2a1 1 0 011 1v1a1 1 0 01-1 1H5a1 1 0 01-1-1zm6 0v-1a1 1 0 011-1h2a1 1 0 011 1v1a1 1 0 01-1 1h-2a1 1 0 01-1-1z" clipRule="evenodd" />
      </svg>
    },
    {
      id: 'api_gateway',
      title: 'Critical API Calls',
      description: 'High-impact API calls logged on blockchain for transparency',
      category: 'API Governance',
      riskLevel: 'AMBER',
      useCase: 'Decentralized API Gateway',
      businessValue: 'Immutable API audit logs, rate limiting, access control',
      status: 'active',
      approvals: 1456,
      violations: 3,
      icon: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M17.778 8.222c-4.296-4.296-11.26-4.296-15.556 0A1 1 0 01.808 6.808c5.076-5.077 13.308-5.077 18.384 0a1 1 0 01-1.414 1.414zM14.95 11.05a7 7 0 00-9.9 0 1 1 0 01-1.414-1.414 9 9 0 0112.728 0 1 1 0 01-1.414 1.414zM12.12 13.88a3 3 0 00-4.242 0 1 1 0 01-1.415-1.415 5 5 0 017.072 0 1 1 0 01-1.415 1.415zM9 16a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" />
      </svg>
    },
    {
      id: 'supply_chain',
      title: 'Supply Chain Authorization',
      description: 'Critical supply chain actions require blockchain verification',
      category: 'Supply Chain',
      riskLevel: 'AMBER',
      useCase: 'IoT & Physical Security',
      businessValue: 'Tamper-proof supply chain, container security',
      status: 'active',
      approvals: 892,
      violations: 1,
      icon: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M5 4a1 1 0 00-2 0v7.268a2 2 0 000 3.464V16a1 1 0 102 0v-1.268a2 2 0 000-3.464V4zM11 4a1 1 0 10-2 0v1.268a2 2 0 000 3.464V16a1 1 0 102 0V8.732a2 2 0 000-3.464V4zM15 4a1 1 0 10-2 0v7.268a2 2 0 000 3.464V16a1 1 0 102 0v-1.268a2 2 0 000-3.464V4z" clipRule="evenodd" />
      </svg>
    },
    {
      id: 'dao_treasury',
      title: 'DAO Treasury Management',
      description: 'DAO voting decisions executed only with blockchain approval tokens',
      category: 'DAO Governance',
      riskLevel: 'RED',
      useCase: 'Decentralized Treasury',
      businessValue: 'Transparent fund management, automated compliance',
      status: 'active',
      approvals: 45,
      violations: 0,
      icon: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732L14.146 12.8l-1.179 4.456a1 1 0 01-1.934 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732L9.854 7.2l1.179-4.456A1 1 0 0112 2z" clipRule="evenodd" />
      </svg>
    },
    {
      id: 'iot_control',
      title: 'IoT Device Control',
      description: 'Critical IoT operations require decentralized approval',
      category: 'IoT Security',
      riskLevel: 'AMBER',
      useCase: 'Smart Factory/Building',
      businessValue: 'Secure IoT operations, audit trail for all actions',
      status: 'active',
      approvals: 2341,
      violations: 8,
      icon: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 0l-2 2a1 1 0 101.414 1.414L8 10.414l1.293 1.293a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
      </svg>
    }
  ])

  const [activities, setActivities] = useState([
    {
      id: 1,
      timestamp: new Date(Date.now() - 2000),
      scenario: 'financial_approval',
      details: 'Treasury manager approved $50k vendor payment with blockchain verification',
      status: 'approved',
      businessImpact: 'high',
      complianceLevel: 'SOC2_COMPLIANT'
    },
    {
      id: 2,
      timestamp: new Date(Date.now() - 15000),
      scenario: 'api_gateway',
      details: 'Critical user data API call logged and approved via smart contract',
      status: 'approved',
      businessImpact: 'medium',
      complianceLevel: 'GDPR_COMPLIANT'
    },
    {
      id: 3,
      timestamp: new Date(Date.now() - 30000),
      scenario: 'supply_chain',
      details: 'Warehouse container #SC-4578 unlock authorized via blockchain',
      status: 'approved',
      businessImpact: 'medium',
      complianceLevel: 'SUPPLY_CHAIN_VERIFIED'
    },
    {
      id: 4,
      timestamp: new Date(Date.now() - 45000),
      scenario: 'data_access',
      details: 'Production database access denied - insufficient approval signatures',
      status: 'blocked',
      businessImpact: 'high',
      complianceLevel: 'SECURITY_ENFORCED'
    },
    {
      id: 5,
      timestamp: new Date(Date.now() - 60000),
      scenario: 'dao_treasury',
      details: 'DAO proposal #47 executed: $25k marketing budget approved and released',
      status: 'executed',
      businessImpact: 'high',
      complianceLevel: 'DAO_VERIFIED'
    }
  ])

  const [stats] = useState({
    totalApprovals: 5535,
    blockedActions: 29,
    complianceRate: 99.4,
    costSavings: 847000,
    auditReadiness: 100,
    enterpriseClients: 12
  })

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'RED': return 'bg-red-500/20 text-red-400 border-red-500/40'
      case 'AMBER': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40'
      case 'GREEN': return 'bg-green-500/20 text-green-400 border-green-500/40'
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/40'
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'text-green-400'
      case 'blocked': return 'text-red-400'
      case 'executed': return 'text-blue-400'
      default: return 'text-gray-400'
    }
  }

  const getBusinessImpactColor = (impact) => {
    switch (impact) {
      case 'high': return 'bg-purple-500/20 text-purple-400 border-purple-500/40'
      case 'medium': return 'bg-blue-500/20 text-blue-400 border-blue-500/40'
      case 'low': return 'bg-gray-500/20 text-gray-400 border-gray-500/40'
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
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 via-blue-500 to-green-500 rounded-xl flex items-center justify-center font-bold text-white font-mono shadow-lg">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4zM18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white font-mono tracking-wider">
                  SENTINEL ENTERPRISE GOVERNANCE
                </h1>
                <p className="text-sm text-gray-400 font-mono">Blockchain-Powered Business Compliance</p>
              </div>
              <div className="flex items-center space-x-2 bg-purple-500/20 px-4 py-2 rounded-full border border-purple-500/40 shadow-lg">
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                <span className="text-purple-400 font-mono text-sm font-semibold">ENTERPRISE</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/dashboard')}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-xl font-mono text-sm font-bold transition-all duration-300 shadow-lg hover:shadow-xl border border-blue-500/50"
              >
                ← Back to AI Dashboard
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <div className="pt-20 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          
          {/* Hero Section - Enterprise Value Proposition */}
          <motion.div 
            className="relative bg-gradient-to-br from-gray-900/90 to-gray-800/70 border border-gray-700/60 rounded-3xl p-8 overflow-hidden shadow-2xl"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-blue-500/5 to-green-500/10 rounded-3xl"></div>
            <div className="relative z-10">
              <div className="text-center mb-10">
                <h2 className="text-4xl font-bold text-white font-mono mb-3 tracking-wide">🏢 Enterprise Blockchain Governance</h2>
                <p className="text-gray-300 font-mono text-lg mb-6">Immediate real-world applications of AI Firewall technology for business compliance</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="bg-black/50 border border-purple-500/40 rounded-2xl p-6 text-center">
                    <div className="text-3xl mb-3">💼</div>
                    <h3 className="text-purple-400 font-mono font-bold text-lg mb-2">SOC 2 Compliance</h3>
                    <p className="text-gray-400 font-mono text-sm">Automated audit trails for enterprise security</p>
                  </div>
                  
                  <div className="bg-black/50 border border-blue-500/40 rounded-2xl p-6 text-center">
                    <div className="text-3xl mb-3">🔗</div>
                    <h3 className="text-blue-400 font-mono font-bold text-lg mb-2">API Gateway</h3>
                    <p className="text-gray-400 font-mono text-sm">Decentralized API access control & logging</p>
                  </div>
                  
                  <div className="bg-black/50 border border-green-500/40 rounded-2xl p-6 text-center">
                    <div className="text-3xl mb-3">📦</div>
                    <h3 className="text-green-400 font-mono font-bold text-lg mb-2">Supply Chain</h3>
                    <p className="text-gray-400 font-mono text-sm">IoT device security & verification</p>
                  </div>
                </div>
                
                <div className="bg-gradient-to-r from-green-900/40 via-emerald-900/30 to-green-900/40 border border-green-500/40 rounded-2xl p-6">
                  <h3 className="text-2xl font-bold text-green-400 font-mono mb-3">✅ Ready for Production Today!</h3>
                  <p className="text-green-300 font-mono text-lg leading-relaxed">
                    While robots are the future, our blockchain governance system solves <span className="text-white font-bold">immediate business problems</span> - 
                    treasury management, API security, supply chain verification, and compliance automation.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Enterprise Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <motion.div 
              className="bg-gradient-to-br from-gray-900/80 to-gray-800/60 border border-gray-700/60 rounded-xl p-6 hover:border-purple-500/60 transition-all duration-300 backdrop-blur-sm group"
              whileHover={{ y: -3, scale: 1.02 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm font-mono mb-1">Total Approvals</p>
                  <p className="text-3xl font-bold text-purple-400 font-mono">{stats.totalApprovals.toLocaleString()}</p>
                  <p className="text-xs text-gray-500 font-mono mt-1">Business transactions</p>
                </div>
                <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                  ✅
                </div>
              </div>
            </motion.div>

            <motion.div 
              className="bg-gradient-to-br from-gray-900/80 to-gray-800/60 border border-gray-700/60 rounded-xl p-6 hover:border-green-500/60 transition-all duration-300 backdrop-blur-sm group"
              whileHover={{ y: -3, scale: 1.02 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm font-mono mb-1">Compliance Rate</p>
                  <p className="text-3xl font-bold text-green-400 font-mono">{stats.complianceRate}%</p>
                  <p className="text-xs text-gray-500 font-mono mt-1">Audit ready</p>
                </div>
                <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                  📊
                </div>
              </div>
            </motion.div>

            <motion.div 
              className="bg-gradient-to-br from-gray-900/80 to-gray-800/60 border border-gray-700/60 rounded-xl p-6 hover:border-blue-500/60 transition-all duration-300 backdrop-blur-sm group"
              whileHover={{ y: -3, scale: 1.02 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm font-mono mb-1">Cost Savings</p>
                  <p className="text-3xl font-bold text-blue-400 font-mono">${(stats.costSavings / 1000).toFixed(0)}K</p>
                  <p className="text-xs text-gray-500 font-mono mt-1">Annual compliance costs</p>
                </div>
                <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                  💰
                </div>
              </div>
            </motion.div>
          </div>

          {/* Enterprise Use Cases */}
          <motion.div 
            className="bg-gradient-to-br from-gray-900/60 to-gray-800/40 border border-gray-700/60 rounded-2xl p-8 backdrop-blur-sm"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-white font-mono mb-2">🚀 Immediate Market Applications</h2>
                <p className="text-gray-400 font-mono">Ready-to-deploy blockchain governance solutions</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 bg-green-500/20 px-4 py-2 rounded-full border border-green-500/40">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-green-400 text-sm font-mono font-bold">PRODUCTION READY</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {enterpriseScenarios.map((scenario, index) => (
                <motion.div
                  key={scenario.id}
                  className="bg-gradient-to-br from-gray-900/95 to-gray-800/80 border border-gray-600/50 rounded-2xl p-6 hover:border-purple-500/50 hover:shadow-2xl hover:shadow-purple-500/10 transition-all duration-500 group backdrop-blur-sm"
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 + (index * 0.1), duration: 0.5 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                >
                  {/* Scenario Header */}
                  <div className="flex items-start justify-between mb-5">
                    <div className="flex items-center space-x-4">
                      <div className="text-2xl">{scenario.icon}</div>
                      <div>
                        <h4 className="text-white font-mono font-bold text-lg group-hover:text-purple-300 transition-colors">
                          {scenario.title}
                        </h4>
                        <span className="text-sm text-gray-400 font-mono">{scenario.category}</span>
                      </div>
                    </div>
                    <span className={`text-sm px-3 py-1 rounded-full font-mono font-bold border ${getRiskColor(scenario.riskLevel)}`}>
                      {scenario.riskLevel}
                    </span>
                  </div>
                  
                  {/* Description */}
                  <p className="text-gray-300 font-mono text-sm mb-5 leading-relaxed">{scenario.description}</p>
                  
                  {/* Business Value */}
                  <div className="bg-black/50 rounded-xl p-4 border border-gray-700/40 mb-5">
                    <h5 className="text-purple-400 font-mono font-bold text-sm mb-2">Business Value:</h5>
                    <p className="text-gray-300 font-mono text-sm">{scenario.businessValue}</p>
                  </div>
                  
                  {/* Use Case */}
                  <div className="bg-black/30 rounded-lg p-3 border border-gray-700/40 mb-5">
                    <span className="text-gray-400 font-mono text-xs">Use Case: </span>
                    <span className="text-blue-400 font-mono font-bold text-sm">{scenario.useCase}</span>
                  </div>
                  
                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4 mb-5">
                    <div className="bg-black/50 rounded-xl p-3 border border-gray-700/40 text-center">
                      <div className="text-green-400 font-mono text-xl font-bold">{scenario.approvals}</div>
                      <div className="text-gray-400 font-mono text-xs">Approvals</div>
                    </div>
                    <div className="bg-black/50 rounded-xl p-3 border border-gray-700/40 text-center">
                      <div className="text-red-400 font-mono text-xl font-bold">{scenario.violations}</div>
                      <div className="text-gray-400 font-mono text-xs">Violations</div>
                    </div>
                  </div>
                  
                  {/* Action Button */}
                  <motion.button
                    className="w-full px-4 py-3 bg-gradient-to-r from-purple-600/30 to-blue-600/30 hover:from-purple-600/50 hover:to-blue-600/50 text-purple-400 rounded-xl text-sm font-mono font-bold transition-all border border-purple-600/50 hover:border-purple-500/70"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    🔍 View Implementation Details
                  </motion.button>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Real-Time Enterprise Activity */}
          <motion.div 
            className="bg-gradient-to-br from-gray-900/60 to-gray-800/40 border border-gray-700/60 rounded-2xl p-8 backdrop-blur-sm"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.6 }}
          >
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-white font-mono mb-2">📈 Real-Time Enterprise Activity</h2>
                <p className="text-gray-400 font-mono">Live blockchain governance in action</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 bg-blue-500/20 px-4 py-2 rounded-full border border-blue-500/40">
                  <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
                  <span className="text-blue-400 text-sm font-mono font-bold">LIVE FEED</span>
                </div>
              </div>
            </div>

            <div className="space-y-4 max-h-96 overflow-y-auto scrollable-section pr-2">
              {activities.map((activity, index) => (
                <motion.div
                  key={activity.id}
                  className="flex items-start space-x-6 p-6 bg-black/40 rounded-2xl border border-gray-600/40 hover:border-gray-500/60 transition-all duration-300 backdrop-blur-sm group"
                  initial={{ x: -30, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.9 + (index * 0.05) }}
                >
                  {/* Activity Icon */}
                  <div className="flex-shrink-0">
                    <div className="w-4 h-4 bg-purple-400 rounded-full animate-pulse group-hover:scale-110 transition-transform"></div>
                  </div>
                  
                  {/* Activity Content */}
                  <div className="flex-grow min-w-0">
                    <div className="flex items-start justify-between mb-3">
                      <p className="text-white font-mono text-sm leading-relaxed pr-4">{activity.details}</p>
                      <div className="flex items-center space-x-3 flex-shrink-0">
                        <span className={`text-xs font-mono px-3 py-1 rounded-full font-bold border ${getBusinessImpactColor(activity.businessImpact)}`}>
                          {activity.businessImpact.toUpperCase()} IMPACT
                        </span>
                        <span className="text-xs px-3 py-1 rounded-full font-mono bg-green-500/20 text-green-400 border border-green-500/40 font-bold">
                          {activity.complianceLevel}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-6 text-sm text-gray-400 font-mono">
                        <span className="flex items-center space-x-2">
                          <span>🕒</span>
                          <span>{activity.timestamp.toLocaleTimeString()}</span>
                        </span>
                        <span className={`${getStatusColor(activity.status)} font-semibold`}>
                          {activity.status.toUpperCase()}
                        </span>
                      </div>
                      
                      <div className="text-xs text-gray-500 font-mono bg-gray-800/50 px-3 py-1 rounded-lg">
                        {enterpriseScenarios.find(s => s.id === activity.scenario)?.category.toUpperCase() || 'ENTERPRISE'}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Business Value Proposition */}
          <motion.div 
            className="bg-gradient-to-r from-green-900/40 via-emerald-900/30 to-blue-900/40 border border-green-500/40 rounded-2xl p-8 mb-8 overflow-hidden relative"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 1.0, duration: 0.6 }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-green-400/10 to-blue-400/10"></div>
            <div className="relative">
              <div className="text-center">
                <h3 className="text-3xl font-bold text-green-400 font-mono mb-4">💼 Enterprise ROI: Immediate Business Value</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="bg-black/30 rounded-2xl p-6 border border-green-500/30">
                    <div className="text-4xl mb-3">⚡</div>
                    <h4 className="text-green-400 font-mono font-bold text-lg mb-2">Replace Legacy Systems</h4>
                    <p className="text-green-300/80 font-mono text-sm">
                      Eliminate expensive compliance software with blockchain-native solutions
                    </p>
                  </div>
                  
                  <div className="bg-black/30 rounded-2xl p-6 border border-blue-500/30">
                    <div className="text-4xl mb-3">🛡️</div>
                    <h4 className="text-blue-400 font-mono font-bold text-lg mb-2">Risk Reduction</h4>
                    <p className="text-blue-300/80 font-mono text-sm">
                      Immutable audit trails reduce regulatory penalties by 90%
                    </p>
                  </div>
                  
                  <div className="bg-black/30 rounded-2xl p-6 border border-purple-500/30">
                    <div className="text-4xl mb-3">🚀</div>
                    <h4 className="text-purple-400 font-mono font-bold text-lg mb-2">Future-Ready</h4>
                    <p className="text-purple-300/80 font-mono text-sm">
                      When robots arrive, your governance infrastructure is ready
                    </p>
                  </div>
                </div>
                
                <div className="text-center">
                  <p className="text-xl text-green-300 font-mono leading-relaxed mb-6">
                    <span className="text-white font-bold">Today:</span> Enterprise governance, API security, treasury management<br/>
                    <span className="text-white font-bold">Tomorrow:</span> Robot control, AI compliance, autonomous operations
                  </p>
                  
                  <motion.button
                    className="px-8 py-4 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-mono font-bold rounded-2xl transition-all duration-300 shadow-2xl hover:shadow-green-500/25 text-lg"
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <span className="flex items-center space-x-3">
                      <span>📞</span>
                      <span>Schedule Enterprise Demo</span>
                    </span>
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
