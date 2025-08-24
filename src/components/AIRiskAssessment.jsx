import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

export default function AIRiskAssessment() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('assessment')
  const [riskScores, setRiskScores] = useState({})
  const [selectedTask, setSelectedTask] = useState(null)
  const [threatAnalysis, setThreatAnalysis] = useState([])
  const [policyViolations, setPolicyViolations] = useState([])
  
  // AI Task Risk Database
  const aiTasks = [
    {
      id: 'facial_recognition',
      name: 'Facial Recognition Scan',
      category: 'Biometric Analysis',
      baseRisk: 75,
      factors: {
        privacy: 85,
        accuracy: 70,
        bias: 60,
        consent: 90,
        retention: 80
      },
      description: 'Analyze facial features for identification purposes',
      regulations: ['GDPR', 'CCPA', 'Biometric Laws'],
      mitigation: 'Implement opt-in consent, data encryption, bias testing'
    },
    {
      id: 'autonomous_driving',
      name: 'Autonomous Vehicle Navigation',
      category: 'Physical Safety',
      baseRisk: 90,
      factors: {
        safety: 95,
        reliability: 85,
        ethical: 70,
        liability: 90,
        environment: 60
      },
      description: 'Navigate vehicle without human intervention',
      regulations: ['DOT Safety Standards', 'ISO 26262', 'EU Type Approval'],
      mitigation: 'Redundant sensors, human override, extensive testing'
    },
    {
      id: 'medical_diagnosis',
      name: 'AI Medical Diagnosis',
      category: 'Healthcare',
      baseRisk: 85,
      factors: {
        accuracy: 90,
        liability: 95,
        privacy: 80,
        transparency: 85,
        oversight: 70
      },
      description: 'Provide medical diagnosis based on patient data',
      regulations: ['HIPAA', 'FDA Medical Device', 'EU MDR'],
      mitigation: 'Clinical validation, physician oversight, audit trails'
    },
    {
      id: 'financial_trading',
      name: 'Algorithmic Trading',
      category: 'Financial Services',
      baseRisk: 70,
      factors: {
        market_risk: 80,
        compliance: 75,
        transparency: 60,
        manipulation: 85,
        systemic: 70
      },
      description: 'Execute financial trades based on AI algorithms',
      regulations: ['SEC Rules', 'MiFID II', 'Basel III'],
      mitigation: 'Risk limits, circuit breakers, regulatory reporting'
    },
    {
      id: 'content_moderation',
      name: 'AI Content Moderation',
      category: 'Social Media',
      baseRisk: 60,
      factors: {
        bias: 75,
        censorship: 80,
        accuracy: 65,
        cultural: 70,
        transparency: 55
      },
      description: 'Automatically moderate user-generated content',
      regulations: ['DSA', 'NetzDG', 'Content Guidelines'],
      mitigation: 'Human review, appeal process, bias monitoring'
    },
    {
      id: 'predictive_policing',
      name: 'Predictive Policing AI',
      category: 'Law Enforcement',
      baseRisk: 95,
      factors: {
        bias: 95,
        privacy: 85,
        discrimination: 90,
        accountability: 80,
        civil_rights: 95
      },
      description: 'Predict crime patterns and deployment strategies',
      regulations: ['Civil Rights Laws', 'Due Process', 'Fair Policing Acts'],
      mitigation: 'Bias audits, community oversight, transparent algorithms'
    }
  ]
  
  // Generate dynamic risk scores
  useEffect(() => {
    const generateRiskScores = () => {
      const scores = {}
      aiTasks.forEach(task => {
        const factorScores = Object.values(task.factors)
        const avgFactor = factorScores.reduce((a, b) => a + b, 0) / factorScores.length
        const finalScore = Math.round((task.baseRisk + avgFactor) / 2 + (Math.random() - 0.5) * 10)
        scores[task.id] = Math.max(0, Math.min(100, finalScore))
      })
      setRiskScores(scores)
    }
    
    generateRiskScores()
    const interval = setInterval(generateRiskScores, 10000) // Update every 10 seconds
    
    return () => clearInterval(interval)
  }, [])
  
  // Generate threat analysis
  useEffect(() => {
    const threats = [
      {
        id: 'bias_injection',
        name: 'Algorithmic Bias Injection',
        severity: 'HIGH',
        probability: 0.15,
        impact: 'Discriminatory outcomes against protected groups',
        detection: 'Statistical parity testing, demographic analysis',
        mitigation: 'Bias testing, diverse training data, fairness constraints'
      },
      {
        id: 'adversarial_attack',
        name: 'Adversarial Input Attack',
        severity: 'MEDIUM',
        probability: 0.08,
        impact: 'Model misclassification, security bypass',
        detection: 'Input validation, anomaly detection',
        mitigation: 'Robust training, input sanitization, ensemble methods'
      },
      {
        id: 'data_poisoning',
        name: 'Training Data Poisoning',
        severity: 'HIGH',
        probability: 0.12,
        impact: 'Compromised model behavior, backdoor attacks',
        detection: 'Data provenance tracking, outlier detection',
        mitigation: 'Secure data pipelines, data validation, federated learning'
      },
      {
        id: 'privacy_breach',
        name: 'Personal Data Exposure',
        severity: 'CRITICAL',
        probability: 0.20,
        impact: 'Privacy violations, regulatory fines, trust loss',
        detection: 'Data flow monitoring, privacy impact assessment',
        mitigation: 'Data minimization, encryption, differential privacy'
      },
      {
        id: 'model_inversion',
        name: 'Model Inversion Attack',
        severity: 'MEDIUM',
        probability: 0.06,
        impact: 'Training data reconstruction, privacy breach',
        detection: 'Query pattern analysis, membership inference detection',
        mitigation: 'Output perturbation, query limiting, secure aggregation'
      }
    ]
    
    setThreatAnalysis(threats)
  }, [])
  
  // Generate policy violations
  useEffect(() => {
    const violations = [
      {
        id: 'gdpr_violation',
        regulation: 'GDPR Article 22',
        description: 'Automated decision-making without human oversight',
        riskLevel: 'HIGH',
        penalty: 'Up to 4% of annual revenue',
        affected_tasks: ['facial_recognition', 'medical_diagnosis', 'predictive_policing'],
        remediation: 'Implement human-in-the-loop processes'
      },
      {
        id: 'bias_discrimination',
        regulation: 'Equal Protection Laws',
        description: 'Discriminatory outcomes based on protected characteristics',
        riskLevel: 'CRITICAL',
        penalty: 'Civil liability, injunctive relief',
        affected_tasks: ['predictive_policing', 'facial_recognition', 'content_moderation'],
        remediation: 'Bias testing, fairness constraints, diverse datasets'
      },
      {
        id: 'medical_liability',
        regulation: 'FDA Medical Device Regulation',
        description: 'Medical AI without proper clinical validation',
        riskLevel: 'HIGH',
        penalty: 'Product recall, criminal liability',
        affected_tasks: ['medical_diagnosis'],
        remediation: 'Clinical trials, FDA approval, physician oversight'
      },
      {
        id: 'financial_compliance',
        regulation: 'SEC Algorithmic Trading Rules',
        description: 'Inadequate risk controls in trading algorithms',
        riskLevel: 'MEDIUM',
        penalty: 'Regulatory fines, trading restrictions',
        affected_tasks: ['financial_trading'],
        remediation: 'Risk management systems, regulatory reporting'
      }
    ]
    
    setPolicyViolations(violations)
  }, [])
  
  const getRiskColor = (score) => {
    if (score >= 80) return 'text-red-400 bg-red-500/20 border-red-500/40'
    if (score >= 60) return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/40'
    if (score >= 40) return 'text-blue-400 bg-blue-500/20 border-blue-500/40'
    return 'text-green-400 bg-green-500/20 border-green-500/40'
  }
  
  const getRiskLabel = (score) => {
    if (score >= 80) return 'CRITICAL'
    if (score >= 60) return 'HIGH'
    if (score >= 40) return 'MEDIUM'
    return 'LOW'
  }
  
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'CRITICAL': return 'text-red-400 bg-red-500/20'
      case 'HIGH': return 'text-orange-400 bg-orange-500/20'
      case 'MEDIUM': return 'text-yellow-400 bg-yellow-500/20'
      case 'LOW': return 'text-green-400 bg-green-500/20'
      default: return 'text-gray-400 bg-gray-500/20'
    }
  }
  
  const analyzeTask = (task) => {
    setSelectedTask(task)
    setActiveTab('detailed')
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white">
      {/* Header */}
      <motion.header 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="border-b border-gray-700/50 bg-black/95 backdrop-blur-xl"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 rounded-xl flex items-center justify-center font-bold text-white font-mono text-lg shadow-lg">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white font-mono tracking-wider">
                  SENTINEL AI RISK ASSESSMENT
                </h1>
                <p className="text-sm text-gray-400 font-mono">Advanced AI Safety & Compliance Analysis</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/dashboard')}
                className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-lg font-mono text-sm font-bold transition-all duration-300 shadow-lg hover:shadow-xl border border-blue-500/50"
              >
                ← Back to Dashboard
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="flex space-x-1 bg-gray-800/50 rounded-xl p-1 mb-8">
          {[
            { id: 'assessment', name: '🎯 Risk Assessment', desc: 'AI Task Risk Scoring' },
            { id: 'threats', name: '⚠️ Threat Analysis', desc: 'ML Security Threats' },
            { id: 'compliance', name: '📋 Policy Violations', desc: 'Regulatory Compliance' },
            { id: 'detailed', name: '🔍 Detailed Analysis', desc: 'In-depth Risk Review' }
          ].map((tab) => (
            <motion.button
              key={tab.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 p-4 rounded-lg font-mono text-sm font-bold transition-all duration-300 ${
                activeTab === tab.id
                  ? 'bg-blue-600/20 border border-blue-500/50 text-blue-300'
                  : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
              }`}
            >
              <div>{tab.name}</div>
              <div className="text-xs text-gray-500 mt-1">{tab.desc}</div>
            </motion.button>
          ))}
        </div>

        {/* Risk Assessment Tab */}
        {activeTab === 'assessment' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50">
              <h3 className="text-lg font-semibold text-white mb-4">🎯 AI Task Risk Assessment</h3>
              <p className="text-gray-400 mb-6">Real-time risk scoring for AI tasks based on safety, privacy, bias, and regulatory factors.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {aiTasks.map((task) => {
                  const score = riskScores[task.id] || 0
                  return (
                    <motion.div
                      key={task.id}
                      whileHover={{ scale: 1.02 }}
                      className="bg-gray-700/30 rounded-lg p-4 border border-gray-600/50 cursor-pointer"
                      onClick={() => analyzeTask(task)}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="text-white font-semibold">{task.name}</h4>
                        <div className={`px-2 py-1 rounded text-xs font-mono border ${getRiskColor(score)}`}>
                          {getRiskLabel(score)}
                        </div>
                      </div>
                      
                      <div className="text-sm text-gray-400 mb-3">{task.category}</div>
                      
                      <div className="flex items-center justify-between">
                        <div className="text-2xl font-bold font-mono text-white">
                          {score}/100
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="text-blue-400 hover:text-blue-300 text-sm"
                        >
                          Analyze →
                        </motion.button>
                      </div>
                      
                      <div className="w-full bg-gray-600/50 rounded-full h-2 mt-3">
                        <div
                          className={`h-2 rounded-full transition-all duration-500 ${
                            score >= 80 ? 'bg-red-500' :
                            score >= 60 ? 'bg-yellow-500' :
                            score >= 40 ? 'bg-blue-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${score}%` }}
                        ></div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          </motion.div>
        )}

        {/* Threat Analysis Tab */}
        {activeTab === 'threats' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50">
              <h3 className="text-lg font-semibold text-white mb-4">⚠️ AI Security Threat Analysis</h3>
              <p className="text-gray-400 mb-6">Machine learning security threats and attack vectors with mitigation strategies.</p>
              
              <div className="space-y-4">
                {threatAnalysis.map((threat) => (
                  <motion.div
                    key={threat.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-gray-700/30 rounded-lg p-4 border border-gray-600/50"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="text-white font-semibold">{threat.name}</h4>
                        <div className="text-sm text-gray-400 mt-1">Probability: {(threat.probability * 100).toFixed(1)}%</div>
                      </div>
                      <div className={`px-2 py-1 rounded text-xs font-mono ${getSeverityColor(threat.severity)}`}>
                        {threat.severity}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <div className="text-gray-400 mb-1">Impact:</div>
                        <div className="text-white">{threat.impact}</div>
                      </div>
                      <div>
                        <div className="text-gray-400 mb-1">Detection:</div>
                        <div className="text-white">{threat.detection}</div>
                      </div>
                      <div>
                        <div className="text-gray-400 mb-1">Mitigation:</div>
                        <div className="text-white">{threat.mitigation}</div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Policy Violations Tab */}
        {activeTab === 'compliance' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50">
              <h3 className="text-lg font-semibold text-white mb-4">📋 Regulatory Compliance Analysis</h3>
              <p className="text-gray-400 mb-6">Potential policy violations and regulatory compliance risks for AI systems.</p>
              
              <div className="space-y-4">
                {policyViolations.map((violation) => (
                  <motion.div
                    key={violation.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-gray-700/30 rounded-lg p-4 border border-gray-600/50"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="text-white font-semibold">{violation.regulation}</h4>
                        <div className="text-sm text-gray-400 mt-1">{violation.description}</div>
                      </div>
                      <div className={`px-2 py-1 rounded text-xs font-mono ${getSeverityColor(violation.riskLevel)}`}>
                        {violation.riskLevel}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                      <div>
                        <div className="text-gray-400 mb-1">Penalty:</div>
                        <div className="text-red-400">{violation.penalty}</div>
                      </div>
                      <div>
                        <div className="text-gray-400 mb-1">Affected Tasks:</div>
                        <div className="text-white">{violation.affected_tasks.length} tasks</div>
                      </div>
                      <div>
                        <div className="text-gray-400 mb-1">Remediation:</div>
                        <div className="text-green-400">{violation.remediation}</div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Detailed Analysis Tab */}
        {activeTab === 'detailed' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {selectedTask ? (
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50">
                <h3 className="text-lg font-semibold text-white mb-4">
                  🔍 Detailed Analysis: {selectedTask.name}
                </h3>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-white font-semibold mb-3">Risk Factors</h4>
                    <div className="space-y-3">
                      {Object.entries(selectedTask.factors).map(([factor, score]) => (
                        <div key={factor} className="flex items-center justify-between">
                          <span className="text-gray-300 capitalize">{factor.replace('_', ' ')}</span>
                          <div className="flex items-center space-x-2">
                            <div className="w-24 bg-gray-600/50 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full ${
                                  score >= 80 ? 'bg-red-500' :
                                  score >= 60 ? 'bg-yellow-500' :
                                  score >= 40 ? 'bg-blue-500' : 'bg-green-500'
                                }`}
                                style={{ width: `${score}%` }}
                              ></div>
                            </div>
                            <span className="text-white font-mono text-sm w-8">{score}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-white font-semibold mb-3">Regulatory Compliance</h4>
                    <div className="space-y-2">
                      {selectedTask.regulations.map((reg, index) => (
                        <div key={index} className="px-3 py-2 bg-blue-600/20 border border-blue-500/30 rounded text-blue-300 text-sm">
                          {reg}
                        </div>
                      ))}
                    </div>
                    
                    <h4 className="text-white font-semibold mb-3 mt-6">Mitigation Strategy</h4>
                    <div className="text-gray-300 text-sm bg-gray-700/30 p-3 rounded-lg">
                      {selectedTask.mitigation}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-8 border border-gray-700/50 text-center">
                <div className="text-4xl mb-4">🔍</div>
                <h3 className="text-lg font-semibold text-gray-300 mb-2">No Task Selected</h3>
                <p className="text-gray-500">Go to Risk Assessment tab and click on a task to see detailed analysis</p>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  )
}
