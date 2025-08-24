import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

// Law Categories with SVG icons
const LAW_CATEGORIES = {
  'PRIVACY': { 
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
      </svg>
    ), 
    color: 'blue', 
    name: 'Privacy & Data Protection' 
  },
  'SAFETY': { 
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
      </svg>
    ), 
    color: 'green', 
    name: 'Safety & Security' 
  },
  'ETHICS': { 
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M10 2L3 7v11a1 1 0 001 1h3a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1h3a1 1 0 001-1V7l-7-5z" clipRule="evenodd" />
      </svg>
    ), 
    color: 'purple', 
    name: 'AI Ethics' 
  },
  'COMPLIANCE': { 
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 4a1 1 0 011-1h6a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h6a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
      </svg>
    ), 
    color: 'yellow', 
    name: 'Regulatory Compliance' 
  },
  'HUMAN_RIGHTS': { 
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM9 8a2 2 0 11-4 0 2 2 0 014 0zM7 12a4 4 0 00-4 4v2h10v-2a4 4 0 00-4-4H7z" />
      </svg>
    ), 
    color: 'red', 
    name: 'Human Rights' 
  }
}

// Default Laws - These are stored on blockchain
const DEFAULT_LAWS = [
  {
    id: 1,
    title: 'No Unauthorized Facial Recognition',
    description: 'AI systems cannot perform facial recognition without explicit user consent and legal authorization.',
    category: 'PRIVACY',
    severity: 'HIGH',
    active: true,
    blockchain_hash: '0x1234abcd...facial_recognition_ban',
    created_at: '2024-08-20T10:00:00Z',
    jurisdiction: 'Global',
    enforcement_count: 347,
    violation_attempts: 12
  },
  {
    id: 2,
    title: 'Data Minimization Principle',
    description: 'AI can only access the minimum amount of personal data necessary for the specific task.',
    category: 'PRIVACY',
    severity: 'HIGH',
    active: true,
    blockchain_hash: '0x5678efgh...data_minimization_law',
    created_at: '2024-08-21T14:30:00Z',
    jurisdiction: 'EU',
    enforcement_count: 892,
    violation_attempts: 5
  },
  {
    id: 3,
    title: 'Basic Movement Authorization',
    description: 'AI agents are authorized to perform basic movement and navigation tasks without human approval.',
    category: 'SAFETY',
    severity: 'LOW',
    active: true,
    blockchain_hash: '0x9abc1234...basic_movement_approval',
    created_at: '2024-08-22T09:15:00Z',
    jurisdiction: 'Global',
    enforcement_count: 15420,
    violation_attempts: 0
  },
  {
    id: 4,
    title: 'Environmental Sensor Access',
    description: 'AI systems may access non-personal environmental sensors for operational safety.',
    category: 'SAFETY',
    severity: 'LOW',
    active: true,
    blockchain_hash: '0xdef0mnop...sensor_access_permit',
    created_at: '2024-08-23T16:45:00Z',
    jurisdiction: 'Global',
    enforcement_count: 8750,
    violation_attempts: 2
  },
  {
    id: 5,
    title: 'Prohibited Personal Data Collection',
    description: 'AI systems are strictly prohibited from collecting personal data without explicit consent and legal basis.',
    category: 'PRIVACY',
    severity: 'HIGH',
    active: true,
    blockchain_hash: '0x1357qrst...data_collection_ban',
    created_at: '2024-08-24T11:20:00Z',
    jurisdiction: 'Global',
    enforcement_count: 156,
    violation_attempts: 23
  }
]

function LawCard({ law, onEdit, onToggle, onDelete }) {
  const category = LAW_CATEGORIES[law.category]
  
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'HIGH': return 'border-red-500 bg-red-500/10 text-red-300'
      case 'MEDIUM': return 'border-yellow-500 bg-yellow-500/10 text-yellow-300'
      case 'LOW': return 'border-green-500 bg-green-500/10 text-green-300'
      default: return 'border-gray-500 bg-gray-500/10 text-gray-300'
    }
  }
  
  const getCategoryColor = (categoryKey) => {
    const colors = {
      blue: 'border-blue-500 bg-blue-500/10 text-blue-300',
      green: 'border-green-500 bg-green-500/10 text-green-300',
      purple: 'border-purple-500 bg-purple-500/10 text-purple-300',
      yellow: 'border-yellow-500 bg-yellow-500/10 text-yellow-300',
      red: 'border-red-500 bg-red-500/10 text-red-300'
    }
    return colors[category?.color] || colors.blue
  }
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border transition-all duration-300 ${
        law.active ? 'border-gray-600/50 hover:border-green-500/50' : 'border-red-500/30 opacity-60'
      }`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`px-2 py-1 rounded-lg border text-xs font-mono ${getCategoryColor(law.category)}`}>
            <span className="mr-1">{category?.icon}</span>
            {category?.name}
          </div>
          <div className={`px-2 py-1 rounded-lg border text-xs font-mono ${getSeverityColor(law.severity)}`}>
            {law.severity}
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${law.active ? 'bg-green-400' : 'bg-red-400'}`}></div>
          <span className="text-xs text-gray-400 font-mono">
            {law.active ? 'ACTIVE' : 'INACTIVE'}
          </span>
        </div>
      </div>
      
      <h3 className="text-lg font-semibold text-white mb-2">{law.title}</h3>
      <p className="text-sm text-gray-300 mb-4 leading-relaxed">{law.description}</p>
      
      <div className="grid grid-cols-2 gap-4 mb-4 text-xs">
        <div>
          <span className="text-gray-400">Jurisdiction:</span>
          <span className="ml-2 text-green-300 font-mono">{law.jurisdiction}</span>
        </div>
        <div>
          <span className="text-gray-400">Blockchain Hash:</span>
          <span className="ml-2 text-blue-300 font-mono">{law.blockchain_hash?.slice(0, 20)}...</span>
        </div>
        <div>
          <span className="text-gray-400">Enforcements:</span>
          <span className="ml-2 text-green-300 font-mono">{law.enforcement_count || 0}</span>
        </div>
        <div>
          <span className="text-gray-400">Violations Blocked:</span>
          <span className="ml-2 text-red-300 font-mono">{law.violation_attempts || 0}</span>
        </div>
        <div className="col-span-2">
          <span className="text-gray-400">Created:</span>
          <span className="ml-2 text-gray-300 font-mono">
            {new Date(law.created_at).toLocaleDateString()} {new Date(law.created_at).toLocaleTimeString()}
          </span>
        </div>
      </div>
      
      <div className="flex space-x-2">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onEdit(law)}
          className="flex-1 bg-blue-600/20 border border-blue-500/30 text-blue-300 py-2 rounded-lg hover:bg-blue-600/30 text-sm font-mono transition"
        >
          ✏️ Edit
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onToggle(law.id)}
          className={`flex-1 py-2 rounded-lg text-sm font-mono transition border ${
            law.active 
              ? 'bg-yellow-600/20 border-yellow-500/30 text-yellow-300 hover:bg-yellow-600/30' 
              : 'bg-green-600/20 border-green-500/30 text-green-300 hover:bg-green-600/30'
          }`}
        >
          {law.active ? '⏸️ Deactivate' : '▶️ Activate'}
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onDelete(law.id)}
          className="flex-1 bg-red-600/20 border border-red-500/30 text-red-300 py-2 rounded-lg hover:bg-red-600/30 text-sm font-mono transition"
        >
          🗑️ Delete
        </motion.button>
      </div>
    </motion.div>
  )
}

function AddLawModal({ isOpen, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'PRIVACY',
    severity: 'MEDIUM',
    jurisdiction: 'Global'
  })
  
  const handleSubmit = (e) => {
    e.preventDefault()
    if (formData.title && formData.description) {
      onSubmit(formData)
      setFormData({
        title: '',
        description: '',
        category: 'PRIVACY',
        severity: 'MEDIUM',
        jurisdiction: 'Global'
      })
      onClose()
    }
  }
  
  if (!isOpen) return null
  
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gray-900/95 backdrop-blur-xl rounded-2xl border border-gray-600/50 p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">⚖️ Add New Law</h2>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClose}
            className="w-8 h-8 bg-gray-700 rounded-lg flex items-center justify-center text-gray-400 hover:text-white"
          >
            ✕
          </motion.button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Law Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="e.g., No Unauthorized Data Collection"
              className="w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-transparent text-white"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Detailed description of the law and its requirements..."
              rows={4}
              className="w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-transparent text-white resize-none"
              required
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-transparent text-white"
              >
                {Object.entries(LAW_CATEGORIES).map(([key, category]) => (
                  <option key={key} value={key}>
                    {category.icon} {category.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Severity</label>
              <select
                value={formData.severity}
                onChange={(e) => setFormData(prev => ({ ...prev, severity: e.target.value }))}
                className="w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-transparent text-white"
              >
                <option value="LOW">🟢 Low</option>
                <option value="MEDIUM">🟡 Medium</option>
                <option value="HIGH">🔴 High</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Jurisdiction</label>
              <select
                value={formData.jurisdiction}
                onChange={(e) => setFormData(prev => ({ ...prev, jurisdiction: e.target.value }))}
                className="w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-transparent text-white"
              >
                <option value="Global">🌍 Global</option>
                <option value="US">🇺🇸 United States</option>
                <option value="EU">🇪🇺 European Union</option>
                <option value="UK">🇬🇧 United Kingdom</option>
                <option value="CA">🇨🇦 Canada</option>
                <option value="AU">🇦🇺 Australia</option>
              </select>
            </div>
          </div>
          
          <div className="flex space-x-3 pt-4">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2.5 rounded-lg font-semibold transition"
            >
              Cancel
            </motion.button>
            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-2.5 rounded-lg font-semibold transition"
            >
              📝 Add Law to Blockchain
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

function EditLawModal({ isOpen, onClose, onSubmit, law }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'PRIVACY',
    severity: 'MEDIUM',
    jurisdiction: 'Global'
  })
  
  useEffect(() => {
    if (law) {
      setFormData({
        title: law.title || '',
        description: law.description || '',
        category: law.category || 'PRIVACY',
        severity: law.severity || 'MEDIUM',
        jurisdiction: law.jurisdiction || 'Global'
      })
    }
  }, [law])
  
  const handleSubmit = (e) => {
    e.preventDefault()
    if (formData.title && formData.description) {
      onSubmit({ ...law, ...formData })
      onClose()
    }
  }
  
  if (!isOpen || !law) return null
  
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gray-900/95 backdrop-blur-xl rounded-2xl border border-gray-600/50 p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">✏️ Edit Law</h2>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClose}
            className="w-8 h-8 bg-gray-700 rounded-lg flex items-center justify-center text-gray-400 hover:text-white"
          >
            ✕
          </motion.button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Law Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="e.g., No Unauthorized Data Collection"
              className="w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-transparent text-white"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Detailed description of the law and its requirements..."
              rows={4}
              className="w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-transparent text-white resize-none"
              required
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-transparent text-white"
              >
                {Object.entries(LAW_CATEGORIES).map(([key, category]) => (
                  <option key={key} value={key}>
                    {category.icon} {category.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Severity</label>
              <select
                value={formData.severity}
                onChange={(e) => setFormData(prev => ({ ...prev, severity: e.target.value }))}
                className="w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-transparent text-white"
              >
                <option value="LOW">🟢 Low</option>
                <option value="MEDIUM">🟡 Medium</option>
                <option value="HIGH">🔴 High</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Jurisdiction</label>
              <select
                value={formData.jurisdiction}
                onChange={(e) => setFormData(prev => ({ ...prev, jurisdiction: e.target.value }))}
                className="w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-transparent text-white"
              >
                <option value="Global">🌍 Global</option>
                <option value="US">🇺🇸 United States</option>
                <option value="EU">🇪🇺 European Union</option>
                <option value="UK">🇬🇧 United Kingdom</option>
                <option value="CA">🇨🇦 Canada</option>
                <option value="AU">🇦🇺 Australia</option>
              </select>
            </div>
          </div>
          
          <div className="bg-gray-800/30 border border-gray-600/50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-gray-300 mb-2">Law Details</h4>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-gray-400">Created:</span>
                <span className="ml-2 text-gray-300 font-mono">
                  {law.created_at ? new Date(law.created_at).toLocaleDateString() : 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-gray-400">Blockchain Hash:</span>
                <span className="ml-2 text-blue-300 font-mono">{law.blockchain_hash?.slice(0, 20)}...</span>
              </div>
              <div>
                <span className="text-gray-400">Status:</span>
                <span className={`ml-2 font-mono ${law.active ? 'text-green-300' : 'text-red-300'}`}>
                  {law.active ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </div>
              <div>
                <span className="text-gray-400">Enforcements:</span>
                <span className="ml-2 text-green-300 font-mono">{law.enforcement_count || 0}</span>
              </div>
            </div>
          </div>
          
          <div className="flex space-x-3 pt-4">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2.5 rounded-lg font-semibold transition"
            >
              Cancel
            </motion.button>
            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-2.5 rounded-lg font-semibold transition"
            >
              💾 Update Law
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

export default function Laws({ account, disconnectWallet }) {
  const navigate = useNavigate()
  const [laws, setLaws] = useState(DEFAULT_LAWS)
  const [filteredLaws, setFilteredLaws] = useState(DEFAULT_LAWS)
  const [selectedCategory, setSelectedCategory] = useState('ALL')
  const [selectedSeverity, setSelectedSeverity] = useState('ALL')
  const [showActiveOnly, setShowActiveOnly] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingLaw, setEditingLaw] = useState(null)
  
  useEffect(() => {
    let filtered = laws
    
    if (selectedCategory !== 'ALL') {
      filtered = filtered.filter(law => law.category === selectedCategory)
    }
    
    if (selectedSeverity !== 'ALL') {
      filtered = filtered.filter(law => law.severity === selectedSeverity)
    }
    
    if (showActiveOnly) {
      filtered = filtered.filter(law => law.active)
    }
    
    if (searchTerm) {
      filtered = filtered.filter(law => 
        law.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        law.description.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    
    setFilteredLaws(filtered)
  }, [laws, selectedCategory, selectedSeverity, showActiveOnly, searchTerm])
  
  const handleAddLaw = (formData) => {
    const newLaw = {
      id: Date.now(),
      ...formData,
      active: true,
      blockchain_hash: `0x${Math.random().toString(16).substr(2, 8)}...${Math.random().toString(16).substr(2, 4)}`,
      created_at: new Date().toISOString()
    }
    setLaws(prev => [newLaw, ...prev])
  }
  
  const handleUpdateLaw = (updatedLaw) => {
    setLaws(prev => prev.map(law => 
      law.id === updatedLaw.id ? { ...updatedLaw, updated_at: new Date().toISOString() } : law
    ))
    setShowEditModal(false)
    setEditingLaw(null)
  }
  
  const handleToggleLaw = (lawId) => {
    setLaws(prev => prev.map(law => 
      law.id === lawId ? { ...law, active: !law.active } : law
    ))
  }
  
  const handleDeleteLaw = (lawId) => {
    if (confirm('Are you sure you want to delete this law?')) {
      setLaws(prev => prev.filter(law => law.id !== lawId))
    }
  }
  
  const handleEditLaw = (law) => {
    setEditingLaw(law)
    setShowEditModal(true)
  }

  const handleDisconnect = () => {
    disconnectWallet()
    navigate('/')
  }
  
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <motion.header 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="border-b border-gray-800/50 bg-black/80 backdrop-blur-md"
      >
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center font-bold text-white font-mono">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 2L3 7v11a1 1 0 001 1h3a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1h3a1 1 0 001-1V7l-7-5z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent font-mono">
                  SENTINEL BLOCKCHAIN LAWS
                </h1>
                <p className="text-sm text-gray-400 font-mono">AI Ethics & Compliance Management</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Navigation */}
              <nav className="flex items-center space-x-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  className="px-3 py-1.5 bg-blue-500/20 border border-blue-500/30 rounded-lg text-blue-300 hover:bg-blue-500/30 text-sm font-mono"
                  onClick={() => navigate('/dashboard')}
                >
                  🏠 Dashboard
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  className="px-3 py-1.5 bg-purple-500/30 border border-purple-500/50 rounded-lg text-purple-200 text-sm font-mono"
                >
                  ⚖️ Laws
                </motion.button>
              </nav>
              
              <div className="flex items-center space-x-3 bg-green-500/20 px-4 py-2 rounded-lg border border-green-500/30 font-mono">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-400 font-semibold">
                  {account.slice(0, 6)}...{account.slice(-4)}
                </span>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleDisconnect}
                className="bg-red-500/20 border border-red-500/30 rounded-lg px-3 py-2 text-red-300 hover:bg-red-500/30 text-sm font-mono"
              >
                DISCONNECT
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>
      
      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Government Monitoring Dashboard */}
        <div className="bg-gradient-to-r from-purple-900/20 to-blue-900/20 backdrop-blur-sm rounded-2xl border border-purple-500/30 p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2 flex items-center space-x-3">
                <span>🏛️</span>
                <span>Government Monitoring Center</span>
              </h2>
              <p className="text-purple-300">Real-time blockchain compliance monitoring</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="bg-green-500/20 border border-green-500/30 px-4 py-2 rounded-lg">
                <div className="text-green-300 font-mono text-sm">🟢 LIVE MONITORING</div>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-black/20 rounded-lg p-4 border border-gray-600/30">
              <div className="text-2xl font-bold text-green-400">
                {laws.reduce((sum, law) => sum + (law.enforcement_count || 0), 0)}
              </div>
              <div className="text-sm text-green-300">Total Enforcements</div>
              <div className="text-xs text-gray-400 mt-1">Across all laws</div>
            </div>
            
            <div className="bg-black/20 rounded-lg p-4 border border-gray-600/30">
              <div className="text-2xl font-bold text-red-400">
                {laws.reduce((sum, law) => sum + (law.violation_attempts || 0), 0)}
              </div>
              <div className="text-sm text-red-300">Violations Blocked</div>
              <div className="text-xs text-gray-400 mt-1">Prevented by blockchain</div>
            </div>
            
            <div className="bg-black/20 rounded-lg p-4 border border-gray-600/30">
              <div className="text-2xl font-bold text-blue-400">
                {laws.filter(law => law.active).length}
              </div>
              <div className="text-sm text-blue-300">Active Laws</div>
              <div className="text-xs text-gray-400 mt-1">On Avalanche blockchain</div>
            </div>
            
            <div className="bg-black/20 rounded-lg p-4 border border-gray-600/30">
              <div className="text-2xl font-bold text-purple-400">
                {Math.round(
                  (laws.reduce((sum, law) => sum + (law.enforcement_count || 0), 0) / 
                   (laws.reduce((sum, law) => sum + (law.enforcement_count || 0), 0) + 
                    laws.reduce((sum, law) => sum + (law.violation_attempts || 0), 0))) * 100
                )}%
              </div>
              <div className="text-sm text-purple-300">Compliance Rate</div>
              <div className="text-xs text-gray-400 mt-1">AI system compliance</div>
            </div>
          </div>
        </div>
        {/* Controls */}
        <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-700/50 p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">⚖️ Blockchain Laws Management</h2>
              <p className="text-gray-400">Manage AI ethics laws stored on Avalanche blockchain</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowAddModal(true)}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 px-6 py-3 rounded-xl font-semibold text-white shadow-lg"
            >
              ➕ Add New Law
            </motion.button>
          </div>
          
          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Search</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search laws..."
                className="w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-transparent text-white text-sm"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-transparent text-white text-sm"
              >
                <option value="ALL">All Categories</option>
                {Object.entries(LAW_CATEGORIES).map(([key, category]) => (
                  <option key={key} value={key}>
                    {category.icon} {category.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Severity</label>
              <select
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value)}
                className="w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-transparent text-white text-sm"
              >
                <option value="ALL">All Severities</option>
                <option value="HIGH">🔴 High</option>
                <option value="MEDIUM">🟡 Medium</option>
                <option value="LOW">🟢 Low</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showActiveOnly}
                  onChange={(e) => setShowActiveOnly(e.target.checked)}
                  className="rounded border-gray-600 bg-gray-800 text-purple-600 focus:ring-purple-500"
                />
                <span className="text-sm text-gray-300">Active only</span>
              </label>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Results</label>
              <div className="px-3 py-2 bg-gray-800/30 border border-gray-600/50 rounded-lg text-sm text-gray-400">
                {filteredLaws.length} laws found
              </div>
            </div>
          </div>
        </div>
        
        {/* Laws Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredLaws.map((law) => (
            <LawCard
              key={law.id}
              law={law}
              onEdit={handleEditLaw}
              onToggle={handleToggleLaw}
              onDelete={handleDeleteLaw}
            />
          ))}
        </div>
        
        {filteredLaws.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">⚖️</div>
            <h3 className="text-xl font-semibold text-gray-300 mb-2">No laws found</h3>
            <p className="text-gray-500">Try adjusting your filters or add a new law</p>
          </div>
        )}
      </main>
      
      {/* Add Law Modal */}
      <AddLawModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddLaw}
      />
      
      {/* Edit Law Modal */}
      <EditLawModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false)
          setEditingLaw(null)
        }}
        onSubmit={handleUpdateLaw}
        law={editingLaw}
      />
    </div>
  )
}
