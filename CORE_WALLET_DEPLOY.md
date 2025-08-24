# 🚀 Core Wallet Deployment Guide

## Quick Deploy with Your 5.5 AVAX

You have **5.5 AVAX on Avalanche Fuji testnet** - perfect for deployment! 

### Option 1: Deploy with Core Wallet Private Key (Recommended)

1. **Export your private key from Core Wallet:**
   - Open Core Wallet
   - Go to Account Settings → Security → Export Private Key
   - Copy the private key (starts with 0x...)

2. **Set environment variable (temporarily):**
   ```bash
   export PRIVATE_KEY="your_private_key_here"
   ```

3. **Deploy the contract:**
   ```bash
   npm run deploy-fuji
   npm run update-config
   ```

### Option 2: Deploy via Remix IDE (Browser-based)

1. **Go to Remix IDE:** https://remix.ethereum.org/
2. **Upload contract:** Copy `contracts/EthicalAIFirewall.sol` content
3. **Compile:** Set compiler to 0.8.19
4. **Deploy:**
   - Go to Deploy tab
   - Select "Injected Provider - Core"
   - Connect your Core Wallet
   - Deploy the contract
5. **Copy contract address** and update `blockchainService.js`

### Option 3: Use Hardhat Console

```bash
# Start interactive console
npx hardhat console --network fuji

# In console:
const EthicalAIFirewall = await ethers.getContractFactory("EthicalAIFirewall")
const firewall = await EthicalAIFirewall.deploy()
await firewall.deployed()
console.log("Contract deployed to:", firewall.address)
```

## After Deployment

1. **Copy the contract address**
2. **Update blockchainService.js:**
   ```javascript
   const CONTRACT_ADDRESS = "YOUR_DEPLOYED_ADDRESS_HERE"
   ```
3. **Start the app:**
   ```bash
   npm run dev
   ```

## 🎯 Expected Results

With your Core Wallet connected:
- ✅ Real blockchain transactions
- ✅ Actual gas fees paid in AVAX
- ✅ Smart contract validation
- ✅ Government oversight on-chain
- ✅ Explorer verification on Snowtrace

Your 5.5 AVAX is perfect for hundreds of transactions! 💰
