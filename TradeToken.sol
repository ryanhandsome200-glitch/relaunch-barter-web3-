// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title TradeToken
 * @dev Proprietary barter network token (BTX - Barter Exchange Token)
 * Used for cross-network trading, fee payments, and staking rewards.
 */
contract TradeToken is ERC20, Ownable {
    uint8 private constant DECIMALS = 18;

    mapping(address => uint256) public stakedBalance;
    mapping(address => uint256) public stakeTimestamp;
    mapping(address => bool) public minters;

    uint256 public constant STAKING_APY_BPS = 400; // 4% APY
    uint256 public constant BPS_DENOMINATOR = 10000;

    event Staked(address indexed user, uint256 amount);
    event Unstaked(address indexed user, uint256 amount, uint256 reward);
    event MinterUpdated(address indexed minter, bool allowed);

    constructor() ERC20("Barter Exchange Token", "BTX") Ownable(msg.sender) {
        minters[msg.sender] = true;
        _mint(msg.sender, 1_000_000 * 10 ** DECIMALS);
    }

    function setMinter(address minter, bool allowed) external onlyOwner {
        minters[minter] = allowed;
        emit MinterUpdated(minter, allowed);
    }

    function mint(address to, uint256 amount) external {
        require(minters[msg.sender], "Not authorized to mint");
        _mint(to, amount);
    }

    function stake(uint256 amount) external {
        require(amount > 0, "Amount must be > 0");
        require(balanceOf(msg.sender) >= amount, "Insufficient balance");

        _claimRewards(msg.sender);
        _transfer(msg.sender, address(this), amount);
        stakedBalance[msg.sender] += amount;
        stakeTimestamp[msg.sender] = block.timestamp;

        emit Staked(msg.sender, amount);
    }

    function unstake(uint256 amount) external {
        require(amount > 0, "Amount must be > 0");
        require(stakedBalance[msg.sender] >= amount, "Insufficient staked");

        uint256 reward = _calculateReward(msg.sender);
        stakedBalance[msg.sender] -= amount;

        if (stakedBalance[msg.sender] == 0) {
            stakeTimestamp[msg.sender] = 0;
        }

        _transfer(address(this), msg.sender, amount);
        if (reward > 0) {
            _mint(msg.sender, reward);
        }

        emit Unstaked(msg.sender, amount, reward);
    }

    function claimRewards() external {
        uint256 reward = _claimRewards(msg.sender);
        require(reward > 0, "No rewards to claim");
    }

    function pendingRewards(address user) external view returns (uint256) {
        return _calculateReward(user);
    }

    function _claimRewards(address user) internal returns (uint256) {
        uint256 reward = _calculateReward(user);
        if (reward > 0) {
            stakeTimestamp[user] = block.timestamp;
            _mint(user, reward);
        }
        return reward;
    }

    function _calculateReward(address user) internal view returns (uint256) {
        if (stakedBalance[user] == 0 || stakeTimestamp[user] == 0) {
            return 0;
        }
        uint256 elapsed = block.timestamp - stakeTimestamp[user];
        return (stakedBalance[user] * STAKING_APY_BPS * elapsed) / (BPS_DENOMINATOR * 365 days);
    }
}
