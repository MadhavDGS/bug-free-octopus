const fs = require('fs');
const path = require('path');

// Read deployment info
const deploymentPath = path.join(__dirname, '../deployments/avalanche-fuji.json');

if (!fs.existsSync(deploymentPath)) {
  console.error('❌ Deployment file not found. Please deploy the contract first.');
  process.exit(1);
}

const deploymentInfo = JSON.parse(fs.readFileSync(deploymentPath, 'utf8'));
const contractAddress = deploymentInfo.contractAddress;

console.log('🔧 Updating blockchain service configuration...');
console.log(`📋 Contract Address: ${contractAddress}`);

// Update blockchain service file
const blockchainServicePath = path.join(__dirname, '../src/services/blockchainService.js');
let blockchainServiceContent = fs.readFileSync(blockchainServicePath, 'utf8');

// Replace the placeholder contract address
const updatedContent = blockchainServiceContent.replace(
  /const CONTRACT_ADDRESS = "0x[a-fA-F0-9]{40}"/,
  `const CONTRACT_ADDRESS = "${contractAddress}"`
);

// Write the updated file
fs.writeFileSync(blockchainServicePath, updatedContent);

console.log('✅ Blockchain service updated with deployed contract address');

// Also update any other configuration files that might need the address
const configFiles = [
  '../src/config/contracts.js',
  '../src/utils/constants.js'
];

configFiles.forEach(configFile => {
  const fullPath = path.join(__dirname, configFile);
  if (fs.existsSync(fullPath)) {
    let content = fs.readFileSync(fullPath, 'utf8');
    content = content.replace(
      /CONTRACT_ADDRESS.*=.*"0x[a-fA-F0-9]{40}"/g,
      `CONTRACT_ADDRESS = "${contractAddress}"`
    );
    fs.writeFileSync(fullPath, content);
    console.log(`✅ Updated ${configFile}`);
  }
});

console.log('\n🎉 Configuration update completed!');
console.log('📝 Summary:');
console.log(`   Contract Address: ${contractAddress}`);
console.log(`   Network: Avalanche Fuji Testnet`);
console.log(`   Explorer: ${deploymentInfo.explorerUrl}`);
console.log('\n🚀 Your app is now connected to the real blockchain!');
console.log('   - Start your app with: npm run dev');
console.log('   - Make sure MetaMask is connected to Avalanche Fuji testnet');
console.log('   - Try executing tasks to see real blockchain transactions');
