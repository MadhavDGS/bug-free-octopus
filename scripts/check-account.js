const { ethers } = require('ethers');
require('dotenv').config();

async function checkAccount() {
  try {
    // Create wallet from private key
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY);
    console.log('🔑 Private Key Address:', wallet.address);
    
    // Connect to Fuji testnet
    const provider = new ethers.providers.JsonRpcProvider('https://api.avax-test.network/ext/bc/C/rpc');
    const connectedWallet = wallet.connect(provider);
    
    // Get balance
    const balance = await connectedWallet.getBalance();
    const balanceInAVAX = ethers.utils.formatEther(balance);
    
    console.log('💰 Balance:', balanceInAVAX, 'AVAX');
    console.log('💰 Balance (wei):', balance.toString(), 'wei');
    
    if (parseFloat(balanceInAVAX) < 0.1) {
      console.log('❌ This account has insufficient AVAX for deployment');
      console.log('');
      console.log('🔧 SOLUTION:');
      console.log('1. In Core Wallet, go to the account with 5.5 AVAX');
      console.log('2. Click on Account Details (or Settings)');
      console.log('3. Find "Export Private Key" or "Show Private Key"');
      console.log('4. Copy that private key to your .env file');
      console.log('');
      console.log('📱 Current account address:', wallet.address);
      console.log('   Check if this matches your Core Wallet account with 5.5 AVAX');
    } else {
      console.log('✅ This account has sufficient AVAX for deployment!');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkAccount();
