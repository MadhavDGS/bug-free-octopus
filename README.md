# Ethical AI Firewall - Avalanche Hackathon

A blockchain-based system that intercepts AI/robot actions and requires on-chain approval before execution. Built for the Avalanche Hyderabad Hackathon (Aug 23-24, 2025).

## 🎯 Project Overview

This project implements an "execution-time control layer" for AI systems that:
- **Blocks harmful actions** before they happen
- **Creates immutable audit trails** on Avalanche blockchain  
- **Adapts to local laws** without firmware updates
- **Provides transparent governance** through decentralized approvals

## 🏗️ Architecture

### Smart Contract (`EthicalAIFirewall.sol`)
- Risk-tiered approval system (GREEN/AMBER/RED)
- Auto-approval for low-risk tasks
- Human reviewer queue for high-risk tasks
- Expiring approval tokens prevent replay attacks

### React dApp 
- **Dashboard**: Overview of pending tasks and system stats
- **Robot Simulator**: Submit various task types for approval
- **Approver Interface**: Review and approve/reject pending tasks

### Risk Tiers
- 🟢 **GREEN**: Auto-approved (e.g., MOVE_OBJECT)
- 🟡 **AMBER**: Quick review needed (e.g., OPEN_DOOR, COLLECT_DATA)  
- 🔴 **RED**: Human approval required (e.g., ACCESS_DATABASE, MODIFY_SYSTEM)

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Deploy Smart Contract
```bash
# Add your private key to .env
echo "PRIVATE_KEY=your_private_key_here" > .env

# Deploy to Avalanche Fuji testnet
npx hardhat run scripts/deploy.js --network fuji
```

### 3. Update Contract Address
Copy the deployed contract address and update `CONTRACT_ADDRESS` in `src/App.jsx`

### 4. Start Development Server
```bash
npm run dev
```

### 5. Connect Core Wallet
- Install Core wallet browser extension
- Connect to Avalanche Fuji testnet  
- Get test AVAX from [Avalanche Faucet](https://faucet.avax.network/)

## 🎮 Demo Flow

1. **Connect Wallet**: Use Core wallet with Fuji testnet
2. **Robot Simulator**: Submit various task requests
3. **View Dashboard**: See pending tasks and system overview
4. **Approver Mode**: Review and approve/reject tasks
5. **Audit Trail**: All decisions recorded on-chain

## 💡 Why Avalanche?

- **Low Latency**: Sub-second finality for real-time approvals
- **Cost Effective**: Low gas fees for frequent task requests
- **Subnets**: Future region-specific compliance rules
- **ICM**: Cross-chain governance capabilities

## 🔮 Future Roadmap

- **Hardware Integration**: Tamper-resistant chips in robots
- **ZK Privacy**: Prove compliance without revealing sensitive data
- **Jurisdiction Subnets**: Region-specific legal compliance
- **Enterprise Pilots**: Industrial robot deployments

## 🛡️ Security Features

- Nonce-based replay protection
- Time-expiring approval tokens
- Multi-signature approver system
- Immutable audit logs
- Safe-mode fallback for network outages

## 📊 Tech Stack

- **Blockchain**: Avalanche (Fuji Testnet)
- **Smart Contracts**: Solidity 0.8.19
- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS
- **Web3**: Ethers.js v5
- **Development**: Hardhat

## 🏆 Hackathon Pitch

> "Replace purely trust-in-model alignment with an external, enforceable execution gate: every high-risk AI action must get an approval token from a smart contract + validator network."

This shifts AI safety from internal alignment to external enforcement - making it auditable, transparent, and impossible to bypass.

## 📝 License

MIT License - see [LICENSE](LICENSE) for details.

---

Built with ❤️ for Avalanche Hyderabad Hackathon 2025
