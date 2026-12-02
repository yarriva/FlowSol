// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

// Test helper: a buyer contract whose receive() needs more than the 2,300 gas stipend of transfer().
interface IFlowToken { function buyCurrentOpenMilestoneTokens() external payable; }

contract GasHungryBuyer {
    uint256 public received;
    function buy(address token) external payable { IFlowToken(token).buyCurrentOpenMilestoneTokens{value: msg.value}(); }
    receive() external payable { received += msg.value; received += 1; } // two SSTOREs exceed 2,300 gas
}
