const hre = require("hardhat");
require('dotenv').config();

async function main() {
  console.log("🚀 Deploying EthicalAIFirewall to Avalanche Fuji...");

  try {
    // Get the signer
    const [deployer] = await hre.ethers.getSigners();
    console.log("📋 Deploying with account:", deployer.address);
    
    // Check balance
    const balance = await deployer.getBalance();
    const balanceInAVAX = hre.ethers.utils.formatEther(balance);
    console.log("💰 Account balance:", balanceInAVAX, "AVAX");
    
    if (parseFloat(balanceInAVAX) < 0.1) {
      throw new Error(`Insufficient balance: ${balanceInAVAX} AVAX`);
    }

    // Get the contract factory
    const EthicalAIFirewall = await hre.ethers.getContractFactory("EthicalAIFirewall");
    
    // Get current gas price
    const gasPrice = await deployer.provider.getGasPrice();
    console.log("⛽ Current gas price:", hre.ethers.utils.formatUnits(gasPrice, "gwei"), "GWEI");
    
    // Deploy with explicit gas settings
    console.log("📦 Deploying contract...");
    const ethicalAIFirewall = await EthicalAIFirewall.deploy({
      gasPrice: gasPrice.mul(110).div(100), // 10% buffer on gas price
      gasLimit: 5000000 // Explicit gas limit
    });

    console.log("⏳ Waiting for deployment...");
    await ethicalAIFirewall.deployed();

    console.log("✅ EthicalAIFirewall deployed to:", ethicalAIFirewall.address);
    console.log("🔗 View on Snowtrace:", `https://testnet.snowtrace.io/address/${ethicalAIFirewall.address}`);
    console.log("📦 Deployment transaction:", ethicalAIFirewall.deployTransaction.hash);

    // Wait for confirmations
    console.log("⏳ Waiting for block confirmations...");
    const receipt = await ethicalAIFirewall.deployTransaction.wait(2);
    console.log("✅ Confirmed in block:", receipt.blockNumber);
    console.log("⛽ Gas used:", receipt.gasUsed.toString());

    // Update the frontend configuration
    const fs = require('fs');
    const path = require('path');

    // Update blockchain service
    const blockchainServicePath = path.join(__dirname, '../src/services/blockchainService.js');
    let content = fs.readFileSync(blockchainServicePath, 'utf8');
    
    // Replace the contract address
    content = content.replace(
      /const CONTRACT_ADDRESS = "[^"]*"/,
      `const CONTRACT_ADDRESS = "${ethicalAIFirewall.address}"`
    );
    
    fs.writeFileSync(blockchainServicePath, content);
    console.log("✅ Updated blockchain service with contract address");

    // Save deployment info
    const deploymentInfo = {
      network: "avalanche-fuji",
      contractAddress: ethicalAIFirewall.address,
      deploymentBlock: receipt.blockNumber,
      deploymentHash: ethicalAIFirewall.deployTransaction.hash,
      gasUsed: receipt.gasUsed.toString(),
      timestamp: new Date().toISOString(),
      explorerUrl: `https://testnet.snowtrace.io/address/${ethicalAIFirewall.address}`
    };

    const deploymentsDir = path.join(__dirname, '../deployments');
    if (!fs.existsSync(deploymentsDir)) {
      fs.mkdirSync(deploymentsDir);
    }

    fs.writeFileSync(
      path.join(deploymentsDir, 'avalanche-fuji.json'),
      JSON.stringify(deploymentInfo, null, 2)
    );

    console.log('\n🎉 DEPLOYMENT COMPLETED SUCCESSFULLY!');
    console.log('📝 Summary:');
    console.log(`   Contract Address: ${ethicalAIFirewall.address}`);
    console.log(`   Network: Avalanche Fuji Testnet`);
    console.log(`   Explorer: ${deploymentInfo.explorerUrl}`);
    console.log(`   Gas Used: ${receipt.gasUsed.toString()}`);
    console.log(`   Block: ${receipt.blockNumber}`);
    console.log('\n🚀 Next steps:');
    console.log('1. Your frontend is now updated with the contract address');
    console.log('2. Connect Core Wallet to your app');
    console.log('3. Try executing tasks to see real blockchain transactions!');

  } catch (error) {
    console.error('❌ Deployment failed:', error.message);
    
    if (error.message.includes('insufficient funds')) {
      console.log('\n🔧 TROUBLESHOOTING:');
      console.log('1. Make sure your Core Wallet account has enough AVAX');
      console.log('2. Check that the private key matches the account with 5.5 AVAX');
      console.log('3. Try again in a few minutes (network might be congested)');
    }
    
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
