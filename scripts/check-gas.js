const { ethers } = require('ethers');

async function checkGasPrice() {
  try {
    const provider = new ethers.providers.JsonRpcProvider('https://api.avax-test.network/ext/bc/C/rpc');
    
    const gasPrice = await provider.getGasPrice();
    console.log('Current gas price:', ethers.utils.formatUnits(gasPrice, 'gwei'), 'GWEI');
    
    const feeData = await provider.getFeeData();
    console.log('Fee data:', {
      gasPrice: ethers.utils.formatUnits(feeData.gasPrice, 'gwei') + ' GWEI',
      maxFeePerGas: feeData.maxFeePerGas ? ethers.utils.formatUnits(feeData.maxFeePerGas, 'gwei') + ' GWEI' : 'null',
      maxPriorityFeePerGas: feeData.maxPriorityFeePerGas ? ethers.utils.formatUnits(feeData.maxPriorityFeePerGas, 'gwei') + ' GWEI' : 'null'
    });
    
  } catch (error) {
    console.error('Error checking gas price:', error.message);
  }
}

checkGasPrice();
