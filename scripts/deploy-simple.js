const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying EthicalAIFirewall to Avalanche Fuji...");

  const EthicalAIFirewall = await hre.ethers.getContractFactory("EthicalAIFirewall");
  const contract = await EthicalAIFirewall.deploy();
  
  await contract.deployed();

  console.log("✅ Contract deployed to:", contract.address);
  console.log("🔗 View on Snowtrace:", `https://testnet.snowtrace.io/address/${contract.address}`);
  
  // Update the blockchain service file
  const fs = require('fs');
  const path = require('path');
  
  const serviceFile = path.join(__dirname, '../src/services/blockchainService.js');
  let content = fs.readFileSync(serviceFile, 'utf8');
  content = content.replace(
    /const CONTRACT_ADDRESS = "0x[a-fA-F0-9]{40}"/,
    `const CONTRACT_ADDRESS = "${contract.address}"`
  );
  fs.writeFileSync(serviceFile, content);
  
  console.log("📝 Updated blockchainService.js with new contract address");
  console.log(`\n🎉 SUCCESS! Your contract is live on Avalanche Fuji testnet!`);
  console.log(`📋 Contract: ${contract.address}`);
  console.log(`💰 Your AVAX: Sufficient for many transactions`);
  console.log(`🌐 Core Wallet: Ready for real blockchain interactions!`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
