// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract BankingContract {
    struct Account {
        string accountId;
        address owner;
        uint256 balance;
        bool exists;
    }

    struct Transaction {
        string transactionId;
        string senderAccount;
        string recipientAccount;
        uint256 amount;
        uint256 timestamp;
        bool exists;
    }

    mapping(string => Account) public accounts;
    mapping(string => Transaction) public transactions;
    mapping(address => string) public addressToAccountId;
    
    string[] public accountIds;
    string[] public transactionIds;

    address public admin;

    event AccountCreated(string indexed accountId, address indexed owner, uint256 initialBalance);
    event TransactionExecuted(
        string indexed transactionId,
        string indexed senderAccount,
        string indexed recipientAccount,
        uint256 amount,
        uint256 timestamp
    );

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can call this function");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    function createAccount(
        string memory _accountId,
        address _owner,
        uint256 _initialBalance
    ) public onlyAdmin {
        require(!accounts[_accountId].exists, "Account already exists");
        
        accounts[_accountId] = Account({
            accountId: _accountId,
            owner: _owner,
            balance: _initialBalance,
            exists: true
        });
        
        addressToAccountId[_owner] = _accountId;
        accountIds.push(_accountId);
        
        emit AccountCreated(_accountId, _owner, _initialBalance);
    }

    function getBalance(string memory _accountId) public view returns (uint256) {
        require(accounts[_accountId].exists, "Account does not exist");
        return accounts[_accountId].balance;
    }

    function executeTransaction(
        string memory _transactionId,
        string memory _senderAccount,
        string memory _recipientAccount,
        uint256 _amount
    ) public {
        require(accounts[_senderAccount].exists, "Sender account does not exist");
        require(accounts[_recipientAccount].exists, "Recipient account does not exist");
        require(accounts[_senderAccount].balance >= _amount, "Insufficient balance");
        require(!transactions[_transactionId].exists, "Transaction already exists");

        // Update balances
        accounts[_senderAccount].balance -= _amount;
        accounts[_recipientAccount].balance += _amount;

        // Record transaction
        transactions[_transactionId] = Transaction({
            transactionId: _transactionId,
            senderAccount: _senderAccount,
            recipientAccount: _recipientAccount,
            amount: _amount,
            timestamp: block.timestamp,
            exists: true
        });

        transactionIds.push(_transactionId);

        emit TransactionExecuted(
            _transactionId,
            _senderAccount,
            _recipientAccount,
            _amount,
            block.timestamp
        );
    }

    function getTransaction(string memory _transactionId) public view returns (
        string memory,
        string memory,
        string memory,
        uint256,
        uint256
    ) {
        require(transactions[_transactionId].exists, "Transaction does not exist");
        Transaction memory tx = transactions[_transactionId];
        return (
            tx.transactionId,
            tx.senderAccount,
            tx.recipientAccount,
            tx.amount,
            tx.timestamp
        );
    }

    function getAllAccountIds() public view returns (string[] memory) {
        return accountIds;
    }

    function getAccountCount() public view returns (uint256) {
        return accountIds.length;
    }

    function getTransactionCount() public view returns (uint256) {
        return transactionIds.length;
    }

    function getTransactionIdByIndex(uint256 index) public view returns (string memory) {
        require(index < transactionIds.length, "Index out of bounds");
        return transactionIds[index];
    }
}

