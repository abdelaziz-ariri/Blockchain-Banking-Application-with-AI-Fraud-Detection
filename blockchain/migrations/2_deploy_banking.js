const BankingContract = artifacts.require("BankingContract");

module.exports = function (deployer) {
  deployer.deploy(BankingContract);
};

