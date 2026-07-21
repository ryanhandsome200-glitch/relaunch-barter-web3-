// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title BarterExchange
 * @dev Handles barter payments with automatic token fee collection and distribution.
 *
 * Fee Structure (per side, buyer AND seller):
 *   - 2.5% token fee total per side
 *     - 1.5% to network operator
 *     - 1.0% to platform (you)
 *   - Cash fees (7.5% per side) handled off-chain by operators
 */
contract BarterExchange is Ownable, ReentrancyGuard {
    IERC20 public immutable tradeToken;

    uint256 public constant FEE_BPS = 250;           // 2.5% per side
    uint256 public constant OPERATOR_SHARE_BPS = 150; // 1.5% of tx value
    uint256 public constant PLATFORM_SHARE_BPS = 100; // 1.0% of tx value
    uint256 public constant BPS_DENOMINATOR = 10000;

    struct Network {
        string name;
        address operator;
        bool active;
        uint256 memberCount;
        uint256 totalVolume;
    }

    mapping(uint256 => Network) public networks;
    mapping(address => uint256) public memberNetwork;
    mapping(bytes32 => bool) public processedPayments;

    uint256 public networkCount;
    address public platformWallet;

    event NetworkCreated(uint256 indexed networkId, string name, address operator);
    event MemberAdded(uint256 indexed networkId, address indexed member);
    event PaymentProcessed(
        bytes32 indexed paymentId,
        address indexed buyer,
        address indexed seller,
        uint256 amount,
        uint256 buyerFee,
        uint256 sellerFee,
        uint256 networkId
    );

    constructor(address _tradeToken, address _platformWallet) Ownable(msg.sender) {
        tradeToken = IERC20(_tradeToken);
        platformWallet = _platformWallet;
    }

    function createNetwork(string calldata name, address operator) external onlyOwner returns (uint256) {
        networkCount++;
        networks[networkCount] = Network({
            name: name,
            operator: operator,
            active: true,
            memberCount: 0,
            totalVolume: 0
        });
        emit NetworkCreated(networkCount, name, operator);
        return networkCount;
    }

    function addMember(uint256 networkId, address member) external {
        Network storage network = networks[networkId];
        require(network.active, "Network inactive");
        require(
            msg.sender == network.operator || msg.sender == owner(),
            "Not authorized"
        );
        require(memberNetwork[member] == 0, "Already a member");

        memberNetwork[member] = networkId;
        network.memberCount++;
        emit MemberAdded(networkId, member);
    }

    function processPayment(
        address seller,
        uint256 amount,
        bytes32 paymentId
    ) external nonReentrant {
        require(amount > 0, "Amount must be > 0");
        require(seller != msg.sender, "Cannot pay yourself");
        require(!processedPayments[paymentId], "Payment already processed");

        uint256 buyerNetworkId = memberNetwork[msg.sender];
        uint256 sellerNetworkId = memberNetwork[seller];
        require(buyerNetworkId > 0, "Buyer not in a network");
        require(sellerNetworkId > 0, "Seller not in a network");

        uint256 fee = (amount * FEE_BPS) / BPS_DENOMINATOR;
        uint256 operatorFee = (amount * OPERATOR_SHARE_BPS) / BPS_DENOMINATOR;
        uint256 platformFee = (amount * PLATFORM_SHARE_BPS) / BPS_DENOMINATOR;
        uint256 totalDeduction = amount + fee;

        require(
            tradeToken.transferFrom(msg.sender, seller, amount),
            "Transfer to seller failed"
        );
        require(
            tradeToken.transferFrom(msg.sender, platformWallet, platformFee),
            "Platform fee failed"
        );

        address buyerOperator = networks[buyerNetworkId].operator;
        address sellerOperator = networks[sellerNetworkId].operator;

        if (buyerNetworkId == sellerNetworkId) {
            require(
                tradeToken.transferFrom(msg.sender, buyerOperator, operatorFee * 2),
                "Operator fee failed"
            );
        } else {
            require(
                tradeToken.transferFrom(msg.sender, buyerOperator, operatorFee),
                "Buyer operator fee failed"
            );
            require(
                tradeToken.transferFrom(msg.sender, sellerOperator, operatorFee),
                "Seller operator fee failed"
            );
        }

        uint256 buyerExtraFee = fee - operatorFee - platformFee;
        if (buyerExtraFee > 0) {
            require(
                tradeToken.transferFrom(msg.sender, platformWallet, buyerExtraFee),
                "Extra fee failed"
            );
        }

        processedPayments[paymentId] = true;
        networks[buyerNetworkId].totalVolume += amount;
        if (sellerNetworkId != buyerNetworkId) {
            networks[sellerNetworkId].totalVolume += amount;
        }

        emit PaymentProcessed(
            paymentId,
            msg.sender,
            seller,
            amount,
            fee,
            fee,
            buyerNetworkId
        );
    }

    function setPlatformWallet(address wallet) external onlyOwner {
        platformWallet = wallet;
    }

    function getNetwork(uint256 networkId) external view returns (
        string memory name,
        address operator,
        bool active,
        uint256 memberCount,
        uint256 totalVolume
    ) {
        Network storage n = networks[networkId];
        return (n.name, n.operator, n.active, n.memberCount, n.totalVolume);
    }
}
