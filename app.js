// const contractAddress = "0x36b0E917d0C566b65444F53205D502c777125350";
const contractAddress = "0xC8505E97d19297ec4963A8e720bE8612367747E4";
const ABI = [
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "sender",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "newNumber",
				"type": "uint256"
			}
		],
		"name": "NumberUpdated",
		"type": "event"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_number",
				"type": "uint256"
			}
		],
		"name": "setNumber",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "getNumber",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
];

let provider;
let signer;
let contract;

async function connectWallet() {
    if (!window.ethereum) {
        alert("MetaMask tidak ditemukan!");
        return;
    }

    provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    signer = await provider.getSigner();
    document.getElementById("display-account").innerText = signer.address
    contract = new ethers.Contract(contractAddress, ABI, signer);

	listenToEvent()
}

async function isSepoliaNetwork() {
	const network = await provider.getNetwork();
	if (network.chainId !== 11155111n) {
		alert("Silakan ganti network ke Sepolia Testnet");
		return false;
	}
	return true;
}

async function getNumberOnBlockchain() {
	if(!isSepoliaNetwork()) return;
	
	let number = await contract.getNumber();
	document.getElementById('display-number').innerText = number
}

async function updateNumberOnBlockchain() {
	if(!isSepoliaNetwork()) return;
	let number = document.getElementById("input-number").value;

	try {
		const tx = await contract.setNumber(number);
		await tx.wait(); 
		// getNumberOnBlockchain();
	} catch(error) {
		if (error.code == "ACTION_REJECTED") {
			alert("Transaksi dibatalkan oleh pengguna");
		} else {
			alert("Transaksi gagal");
		}
	}
}

function listenToEvent(){
	if (!contract) return;

	contract.removeAllListeners("NumberUpdated");

	contract.on("NumberUpdated", (sender, newNumber) => {
        document.getElementById("display-number").innerText = newNumber;
    });
}
