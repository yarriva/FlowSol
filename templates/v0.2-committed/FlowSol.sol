// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

// This token template enables a natural project flow, allowing seamless progress
// through milestones while adapting to real-world feedback. Created by YARRIVA.COM.
//
// PROPOSAL P-S1 (I2-6, docs/product/SCENARIOS.md). FOR TESTING ONLY. NOT DEPLOYED. NOT ADOPTED.
// Based on the configurable variant. The takeover ranks holders by COMMITTED tokens:
// min(tokens bought from the contract while the owner was active, current balance). Changes are marked `PS1`.
//   S2: tokens received by transfer (a creator's second wallet) carry no takeover weight.
//   S1: purchases made after the owner passed the inactivity threshold carry no takeover weight.
//   F3 intent kept: a holder who sold their tokens loses weight.
// TEMPLATE v0.2.0, CONFIGURABLE VARIANT (I2-2).
// Same logic as templates/v0.2/FlowSol.sol. The project settings that were compile-time constants are
// constructor parameters here, so the new-project wizard can create a project without recompiling.
// Changes vs v0.2 are marked `CFG`.
// TEMPLATE v0.2.0. FOR TESTING ONLY. NOT DEPLOYED.
// Derived from the deployed FlowToken 0.1.68 (contracts/flow.sol, which stays unchanged).
// Changes, each the smallest fix for a test-confirmed finding (docs/project/FINDINGS.md):
//   F1  raised funds are tracked per milestone, released when the owner closes that milestone,
//       and withdrawn by the owner with withdrawReleasedFunds()
//   F12 setProjectStatus() marks the project Completed or Archived (the original guide's step 5)
//   F19 addMilestone() rejects allocations beyond the unallocated supply
//   F13 getOwnerStatus() counts down to the real 180-day threshold and never reverts
//   F6  ReentrancyGuard is imported from OpenZeppelin v5 and used on the withdrawal and purchase
// Investor fixes (Stage 6):
//   F2  anyone can trigger the inactivity takeover with triggerInactivityTakeover()
//   F3  the top-holder ranking follows every token movement (ERC-20 _update hook), and the takeover
//       picks the largest current holder other than the owner
//   F16 purchases require the project to be Active
//   F5  the rounding refund uses call() instead of transfer()
//   F18 only one milestone can be Active at a time
// Quality and security (Stage 7):
//   F15 renounceOwnership() is disabled: abandoning the contract would freeze every milestone
//   F14 MilestoneStatusChanged and MilestoneClosed events make every milestone transition traceable
//       getOwnerStatus() uses OpenZeppelin Strings instead of a custom uint2str
//   F24 an owner action after the inactivity threshold hands control over and is then not performed
//   T2  the top-holder list is unsorted and packed (one slot per entry). The largest holder is found by a scan at takeover

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

contract FlowToken is ERC20, Ownable, ReentrancyGuard {

    // --------------------- Constants & Configurations ---------------------
   
    // --------------------- Token Configuration ---------------------
    string private constant TOKEN_IMAGE_URI = "https://yarriva.com/Projects/FlowSol/Images/coin.svg"; 

    // Versioning - Defines the current version of the smart contract
    uint256 private constant VERSION_MAJOR = 0;  // Major version (significant changes)
    uint256 private constant VERSION_MINOR = 2;  // Minor version (feature updates)
    uint256 private constant VERSION_PATCH = 0; // Patch version (small fixes or improvements)

    // Token Supply & Pricing
    uint256 internal immutable INITIAL_SUPPLY;      // CFG: total supply, set at deployment
    uint256 private immutable MIN_TOKEN_PRICE_POL;  // CFG: price floor for future milestones

    // --------------------- Project Configuration ---------------------
    // Project Commitments & Milestone Descriptions
    string private PROJECT_COMMITMENT; // CFG

    // --------------------- Milestone Configuration ---------------------
    string private FIRST_MILESTONE_DESC; // CFG: tokens, price and title of milestone 0 are constructor parameters

    // --------------------- Security Parameters ---------------------
    uint256 private constant INACTIVITY_THRESHOLD = 180 days; // If the owner is inactive for this period, ownership may be reassigned
    uint256 private immutable MAX_ETH_PER_TX; // CFG: most coins one purchase may send
    uint256 private constant MAX_TOKENS_PER_TX = 10000 * (10 ** 18); // Maximum number of tokens purchasable per transaction
    uint256 private constant MIN_PURCHASE_AMOUNT = 0.1 * (10 ** 18);// Minimum number of tokens purchasable per transaction
    
    // ----------------------------------------------------------------------------------

    // --------------------- Events ---------------------
    event VersionUpdated(string version, string updateNote);
    event ProjectStatusUpdated(ProjectStatus newStatus);
    event MilestoneUpdated(uint256 milestoneIndex, uint256 tokensAllocated, uint256 price);
    event OwnershipTransferredToInvestor(address newOwner);
    event FundsReleased(uint256 milestoneIndex, uint256 amount); // v0.2 (F1)
    event FundsWithdrawn(address to, uint256 amount);            // v0.2 (F1)
    event MilestoneStatusChanged(uint256 milestoneIndex, MilestoneStatus newStatus); // v0.2 (F14)
    event MilestoneClosed(uint256 milestoneIndex, uint256 tokensSold, uint256 tokensUnsold); // v0.2 (F14)

    // --------------------- Enums & Structs ---------------------
    enum ProjectStatus { Active, Inactive, Completed, Archived }
    enum MilestoneStatus { Active, Inactive, Completed }

    struct Milestone {
        uint256 tokensAllocated;
        uint256 price;
        uint256 tokensPurchased;
        string title;
        string description;
        MilestoneStatus status;
    }

    struct TopInvestor {
        address investor;
        uint96 balance; // v0.2 (T2): packed into one storage slot. 360,000e18 fits easily in 96 bits
    }

    // --------------------- State Variables ---------------------
    ProjectStatus private projectStatus;
    mapping(uint256 => Milestone) private milestonesMap;
    uint256 private milestoneCount;
    uint256 private lastOwnerActivityTimestamp;
    TopInvestor[10] private topInvestors;
    mapping(address => uint8) private investorIndex; // 0 = not in list
    mapping(uint256 => uint256) private milestoneFunds; // v0.2 (F1): native funds raised per milestone
    uint256 private releasedFunds;                      // v0.2 (F1): released by closed milestones, not yet withdrawn
    uint256 private allocatedTokens;                    // v0.2 (F19): sum of all milestone allocations
    
    // --------------------- Constructor ---------------------
    // CFG: all project settings are parameters, with sanity checks.
    struct Config {
        string name; string symbol; uint256 totalSupply; uint256 minPrice; string commitment;
        uint256 firstTokens; uint256 firstPrice; string firstTitle; string firstDescription; uint256 maxCoinsPerPurchase;
    }

    constructor(address initialOwner, Config memory c) ERC20(c.name, c.symbol) Ownable(initialOwner) {
        require(c.totalSupply > 0, "Supply must be above zero");
        require(c.firstTokens > 0 && c.firstTokens <= c.totalSupply, "First milestone must fit the supply");
        require(c.minPrice > 0 && c.firstPrice >= c.minPrice, "First price must be at least the minimum price");
        require(c.maxCoinsPerPurchase > 0, "Purchase cap must be above zero");
        INITIAL_SUPPLY = c.totalSupply;
        MIN_TOKEN_PRICE_POL = c.minPrice;
        MAX_ETH_PER_TX = c.maxCoinsPerPurchase;
        PROJECT_COMMITMENT = c.commitment;
        FIRST_MILESTONE_DESC = c.firstDescription;
        _mint(address(this), INITIAL_SUPPLY); // Mint the total supply to the contract itself

        // Initialize first milestone
        milestonesMap[0] = Milestone(
            c.firstTokens, // Token allocation
            c.firstPrice,        // Token price in ETH
            0,                          // Initial funding received
            c.firstTitle,      // Milestone title
            c.firstDescription,            // Milestone description
            MilestoneStatus.Active // Milestone status
        );

        milestoneCount++; // Increment milestone count
        allocatedTokens = c.firstTokens; // v0.2 (F19)
        lastOwnerActivityTimestamp = block.timestamp; // Track owner activity for inactivity checks
        projectStatus = ProjectStatus.Active; // Set initial status to Active
    }

    // --------------------- Modifiers ---------------------
    modifier onlyWhenActive() {
        require(projectStatus == ProjectStatus.Active, "Project is not active");
        _;
    }
    
    // v0.2 (F24): if this call hands control to the largest holder, the old owner's action is not performed.
    // (Reverting would also undo the handover, so the function returns without running its body.)
    modifier checkOwnerActivity() {
        if (_takeoverIfInactive()) return;
        _;
    }

    // v0.2 (F2, F3): shared takeover logic. Hands ownership to the largest current holder (not the owner)
    // and starts a fresh activity clock for the new owner. The project stays Inactive until the new
    // owner calls updateOwnerLastActivity().
    function _takeoverIfInactive() internal returns (bool) {
        if (block.timestamp <= lastOwnerActivityTimestamp + INACTIVITY_THRESHOLD) return false;
        projectStatus = ProjectStatus.Inactive;
        emit ProjectStatusUpdated(ProjectStatus.Inactive);
        address newOwner = _topEligibleInvestor();
        require(newOwner != address(0), "No eligible investor found for ownership transfer");
        _transferOwnership(newOwner);
        lastOwnerActivityTimestamp = block.timestamp;
        emit OwnershipTransferredToInvestor(newOwner);
        return true;
    }

    // v0.2 (F2): anyone can trigger the takeover once the owner has been inactive past the threshold.
    function triggerInactivityTakeover() public {
        require(projectStatus != ProjectStatus.Completed && projectStatus != ProjectStatus.Archived, "Project is closed");
        require(_takeoverIfInactive(), "Owner is not inactive");
    }

    // v0.2 (F3, T2): the largest listed holder that isn't the owner. A view scan, run only at takeover.
    function _topEligibleInvestor() internal view returns (address best) {
        uint256 bestBal = 0;
        address currentOwner = owner();
        uint256 len = topInvestors.length;
        for (uint256 i = 0; i < len; i++) {
            TopInvestor memory t = topInvestors[i];
            if (t.investor != currentOwner && t.balance > bestBal) { bestBal = t.balance; best = t.investor; }
        }
    }

    // PS1: tokens each address bought from the contract while the owner was active.
    mapping(address => uint256) public committedPurchases;

    // PS1: takeover weight = min(committed purchases, current balance).
    function committedBalance(address a) public view returns (uint256) {
        uint256 b = balanceOf(a);
        uint256 c = committedPurchases[a];
        return c < b ? c : b;
    }

    // v0.2 (F3): keep the ranking in step with every token movement, not only purchases.
    // PS1: the ranking uses the committed balance instead of the raw balance.
    function _update(address from, address to, uint256 value) internal override {
        super._update(from, to, value);
        if (from != address(0) && from != address(this) && from != owner()) updateTopInvestors(from, committedBalance(from));
        if (to != address(0) && to != address(this) && to != owner()) updateTopInvestors(to, committedBalance(to));
    }

    // --------------------- Core Functions ---------------------
    function buyCurrentOpenMilestoneTokens() public payable onlyWhenActive nonReentrant { // v0.2 (F16)
        require(msg.value > 0, "Error: You must send ETH to buy tokens.");
        require(msg.value <= MAX_ETH_PER_TX, "Transaction exceeds maximum ETH limit");

        uint256 activeMilestoneIndex = getActiveMilestone();
        require(activeMilestoneIndex < milestoneCount, "Error: No active milestone for purchase.");

        Milestone storage milestone = milestonesMap[activeMilestoneIndex];
        require(milestone.status == MilestoneStatus.Active, "Error: No active milestone for purchase.");

        uint256 tokensToBuy = (msg.value * (10 ** 18)) / milestone.price;
        //uint256 tokensToBuy = msg.value / milestone.price;
        require(tokensToBuy >= MIN_PURCHASE_AMOUNT, string.concat("Error: Payment too low to purchase tokens. msg.value:", Strings.toString(msg.value)));
        require(tokensToBuy <= (milestone.tokensAllocated - milestone.tokensPurchased), "Error: Not enough tokens available.");
        require(tokensToBuy <= MAX_TOKENS_PER_TX, "Cannot purchase more than allowed.");

        // Intentional: tokens = payment / price, then the cost is rounded up so the contract never undercharges.
        // slither-disable-next-line divide-before-multiply
        uint256 cost = ((tokensToBuy * milestone.price) + (10**18 - 1)) / (10**18);
        require(msg.value >= cost, "Error: Insufficient ETH sent.");
        uint256 excess = msg.value - cost;

        milestone.tokensPurchased += tokensToBuy;
        milestoneFunds[activeMilestoneIndex] += cost; // v0.2 (F1)
        // PS1: counted before the transfer, so _update ranks with the new committed balance.
        if (block.timestamp <= lastOwnerActivityTimestamp + INACTIVITY_THRESHOLD) committedPurchases[msg.sender] += tokensToBuy;
        _transfer(address(this), msg.sender, tokensToBuy);

        // v0.2 (F3): the ranking is updated in _update.

        if (excess > 0) { // v0.2 (F5)
            (bool ok, ) = payable(msg.sender).call{value: excess}("");
            require(ok, "Refund failed");
        }
    }

    /*
    * @param tokens Number of tokens allocated to this milestone.
    * @param price Price per token in Wei.
    * @param title A short title describing the milestone.
    * @param description A longer explanation of what the milestone covers.
    *
    * Example usage in Remix (Milesstone #2):
    * addMilestone(30000000000000000000000, 3264000000000000000, "Making token purchasing more accessible", "Making it possible to purchase tokens through third-party intermediaries at the click of a button using a credit card | Writing a guide to implementing this solution | Refining and improving the existing guide on the project page")
    */
    function addMilestone(uint256 tokensAllocated, uint256 price, string memory title, string memory description) public onlyOwner onlyWhenActive checkOwnerActivity {
        require(price >= MIN_TOKEN_PRICE_POL, "Price per token must be at least the minimum defined");
        require(allocatedTokens + tokensAllocated <= INITIAL_SUPPLY, "Allocation exceeds remaining supply"); // v0.2 (F19)
        allocatedTokens += tokensAllocated;
        milestonesMap[milestoneCount] = Milestone(tokensAllocated, price, 0, title, description, MilestoneStatus.Inactive);
        emit MilestoneUpdated(milestoneCount, tokensAllocated, price);
        milestoneCount++;
    }

    function getActiveMilestone() public view returns (uint256) {
        for (uint256 i = 0; i < milestoneCount; i++) {
            if (milestonesMap[i].status == MilestoneStatus.Active) return i;
        }
        return milestoneCount;
    }

    function getVersion() public pure returns (string memory) {
        return string(abi.encodePacked(Strings.toString(VERSION_MAJOR), ".", Strings.toString(VERSION_MINOR), ".", Strings.toString(VERSION_PATCH)));
    }

    function tokenURI() public pure returns (string memory) {
        return TOKEN_IMAGE_URI;
    }

    function updateOwnerLastActivity() public onlyOwner {
        lastOwnerActivityTimestamp = block.timestamp;
        if (projectStatus == ProjectStatus.Inactive) {
            projectStatus = ProjectStatus.Active; // Reactivate the project
            emit ProjectStatusUpdated(ProjectStatus.Active);
        }
    }

    function closeMilestone(uint256 milestoneIndex) internal {
        Milestone storage milestone = milestonesMap[milestoneIndex];
        require(milestone.status == MilestoneStatus.Active, "Milestone is not active");

        uint256 remainingTokens = milestone.tokensAllocated - milestone.tokensPurchased;

        _transfer(address(this), msg.sender, remainingTokens);
        emit MilestoneClosed(milestoneIndex, milestone.tokensPurchased, remainingTokens); // v0.2 (F14): real sales, before the counter is filled
        milestone.status = MilestoneStatus.Completed;
        milestone.tokensPurchased = milestone.tokensAllocated;

        // v0.2 (F1): the funds raised by this milestone become withdrawable by the owner.
        uint256 funds = milestoneFunds[milestoneIndex];
        releasedFunds += funds;
        emit FundsReleased(milestoneIndex, funds);
    }

    // v0.2 (F1): the owner withdraws the funds released by closed milestones.
    // Funds of the active milestone stay in the contract until it is closed.
    function withdrawReleasedFunds() public onlyOwner nonReentrant {
        uint256 amount = releasedFunds;
        require(amount > 0, "No released funds");
        releasedFunds = 0;
        (bool ok, ) = payable(owner()).call{value: amount}("");
        require(ok, "Withdrawal failed");
        emit FundsWithdrawn(owner(), amount);
    }

    function getMilestoneFunds(uint256 milestoneIndex) public view returns (uint256) { return milestoneFunds[milestoneIndex]; } // v0.2
    function getReleasedFunds() public view returns (uint256) { return releasedFunds; }                                       // v0.2
    function getUnallocatedTokens() public view returns (uint256) { return INITIAL_SUPPLY - allocatedTokens; }                // v0.2

    // v0.2 (F15): ownership can't be renounced, because an ownerless contract freezes every milestone and its funds.
    function renounceOwnership() public view override onlyOwner {
        revert("Renouncing ownership is disabled");
    }

    // v0.2 (F12): close the project lifecycle. Requires that no milestone is active.
    function setProjectStatus(ProjectStatus newStatus) public onlyOwner {
        require(newStatus == ProjectStatus.Completed || newStatus == ProjectStatus.Archived, "Only Completed or Archived can be set");
        require(projectStatus != ProjectStatus.Archived, "Project is archived");
        require(getActiveMilestone() == milestoneCount, "Close the active milestone first");
        projectStatus = newStatus;
        emit ProjectStatusUpdated(newStatus);
    }

    function approveFinishMilestone(uint256 milestoneIndex) public onlyOwner onlyWhenActive checkOwnerActivity {
        uint256 activeMilestoneIndex = getActiveMilestone();
        require(milestoneIndex == activeMilestoneIndex, "Can only close the currently active milestone");

        closeMilestone(milestoneIndex);
    }

    function getOwnerStatus() public view returns (string memory) {
        uint256 inactivityPeriod = 90 days;
        uint256 timeSinceLastActivity = block.timestamp - lastOwnerActivityTimestamp;

        if (timeSinceLastActivity < inactivityPeriod) {
            return "Contract is active. Last owner activity was less than 3 months ago.";
        } else {
            // v0.2 (F13): count down to the real threshold and never underflow.
            uint256 timeUntilTokenDistribution = timeSinceLastActivity >= INACTIVITY_THRESHOLD ? 0 : INACTIVITY_THRESHOLD - timeSinceLastActivity;
            return string(abi.encodePacked("No activity for over 3 months. Remaining time until token distribution: ", Strings.toString(timeUntilTokenDistribution), " seconds."));
        }
    }

    // v0.2: uint2str removed, replaced by OpenZeppelin Strings.toString.

    // Get Functions
    function getInitialSupply() public view returns (uint256) { // CFG: view
        return INITIAL_SUPPLY;
    }

    function getProjectStatus() public view returns (string memory) {
        if (projectStatus == ProjectStatus.Active) {
            return "Active. The project is currently active and ongoing.";
        } else if (projectStatus == ProjectStatus.Inactive) {
            return "Pause. The project is paused.";
        } else if (projectStatus == ProjectStatus.Completed) {
            return "Completed. The project has been successfully completed.";
        } else if (projectStatus == ProjectStatus.Archived) {
            return "Archived. The project is archived and no longer in development.";
        } else {
            return "Unknown: The project status is unknown.";
        }
    }

    function getProjectCommitment() public view returns (string memory) { // CFG: view
        return PROJECT_COMMITMENT;
    }

    function getFirstMilestone() public view returns (string memory) { // CFG: view
        return FIRST_MILESTONE_DESC;
    }

    function getMilestoneCount() public view returns (uint256) {
        return milestoneCount;
    }

    function getLastOwnerActivityTimestamp() public view returns (uint256) {
        return lastOwnerActivityTimestamp;
    }

    function setMilestoneStatus(uint256 milestoneIndex, MilestoneStatus newStatus) public onlyOwner onlyWhenActive {
        require(milestoneIndex < milestoneCount, "Invalid milestone index");
        require(newStatus == MilestoneStatus.Active || newStatus == MilestoneStatus.Inactive, "Invalid status");

        Milestone storage milestone = milestonesMap[milestoneIndex];

        require(milestone.status != MilestoneStatus.Completed, "Cannot change status of a completed milestone");

        uint256 active = getActiveMilestone(); // v0.2 (F18): one active milestone at a time
        require(newStatus != MilestoneStatus.Active || active == milestoneCount || active == milestoneIndex, "Another milestone is active");
        milestone.status = newStatus;
        emit MilestoneStatusChanged(milestoneIndex, newStatus); // v0.2 (F14)
    }

    function getMilestone(uint256 index) public view returns (
        uint256 tokensAllocated,
        uint256 price,
        uint256 tokensPurchased,
        string memory title,
        string memory description,
        MilestoneStatus status
    ) {
        require(index < milestoneCount, "Milestone does not exist");
        Milestone storage milestone = milestonesMap[index];
        return (
            milestone.tokensAllocated,
            milestone.price,
            milestone.tokensPurchased,
            milestone.title,
            milestone.description,
            milestone.status
        );
    }

    function updateMilestoneStatus(uint256 milestoneIndex, MilestoneStatus newStatus) public onlyOwner {
        require(milestoneIndex < milestoneCount, "Invalid milestone index");
        Milestone storage milestone = milestonesMap[milestoneIndex];

        require(milestone.status != MilestoneStatus.Completed, "Cannot change status of a completed milestone");
        require(newStatus != MilestoneStatus.Completed, "Cannot manually set milestone to Completed");
        require(projectStatus != ProjectStatus.Completed && projectStatus != ProjectStatus.Archived, "Project is closed"); // v0.2 (F12)

        uint256 active = getActiveMilestone(); // v0.2 (F18): one active milestone at a time
        require(newStatus != MilestoneStatus.Active || active == milestoneCount || active == milestoneIndex, "Another milestone is active");
        milestone.status = newStatus;
        emit MilestoneStatusChanged(milestoneIndex, newStatus); // v0.2 (F14)
    }

    function getInactivityThreshold() public pure returns (uint256) {
        return INACTIVITY_THRESHOLD;
    }

    // v0.2 (T2): an unsorted list of the 10 largest known holders, one storage slot per entry.
    // A member's balance is updated in place. A newcomer replaces the smallest entry (or an empty one)
    // only if larger. The largest holder is found by a scan at takeover time, so no sorting is ever needed.
    // Replaces findTopInvestor() and sortTopInvestors() from 0.1.68.
    function updateTopInvestors(address investor, uint256 newBalance) internal {
        uint8 idx = investorIndex[investor];
        if (idx > 0) {
            topInvestors[idx - 1].balance = uint96(newBalance);
            return;
        }
        if (newBalance == 0) return;
        uint256 len = topInvestors.length;
        uint256 slot = len;
        uint256 minBal = type(uint256).max;
        for (uint256 i = 0; i < len; i++) {
            TopInvestor memory t = topInvestors[i];
            if (t.investor == address(0)) { slot = i; minBal = 0; break; }
            if (t.balance < minBal) { minBal = t.balance; slot = i; }
        }
        if (newBalance <= minBal) return;
        address removed = topInvestors[slot].investor;
        if (removed != address(0)) investorIndex[removed] = 0;
        topInvestors[slot] = TopInvestor(investor, uint96(newBalance));
        investorIndex[investor] = uint8(slot + 1);
    }
}