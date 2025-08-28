document.addEventListener('DOMContentLoaded', () => {
    // --- Configuration ---
    const SYMBOLS = [
        { name: "7", symbol: "7️⃣", payout: { '3': 50, '4': 200, '5': 1000 } },
        { name: "Grapes", symbol: "🍇", payout: { '3': 20, '4': 80, '5': 400 } },
        { name: "Watermelon", symbol: "🍉", payout: { '3': 20, '4': 80, '5': 400 } },
        { name: "Scatter", symbol: "💲", payout: { '3': 15, '4': 50, '5': 250 } },
        { name: "Orange", symbol: "🍊", payout: { '3': 10, '4': 30, '5': 150 } },
        { name: "Lemon", symbol: "🍋", payout: { '3': 10, '4': 30, '5': 150 } },
        { name: "Plum", symbol: "🍑", payout: { '3': 8, '4': 25, '5': 100 } },
        { name: "Cherry", symbol: "🍒", payout: { '3': 5, '4': 20, '5': 75 } },
    ];

    const WINNING_LINES = [
        [0, 1, 2], [5, 6, 7], [10, 11, 12], [0, 6, 12], [10, 6, 2],
        [0, 1, 2, 3], [5, 6, 7, 8], [10, 11, 12, 13], [0, 6, 12, 8], [10, 6, 2, 8],
        [0, 1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12, 13, 14], [0, 6, 12, 8, 4], [10, 6, 2, 8, 14],
    ];

    const GRID_SIZE = 15;
    let balance = 500;
    let currentBet = null;
    let reelElements = [];

    const balanceDisplay = document.getElementById('balance');
    const reelsGrid = document.getElementById('reels-grid');
    const spinBtn = document.getElementById('spin-btn');
    const betBtns = document.querySelectorAll('.bet-btn');
    const messageDisplay = document.getElementById('message');

    // --- NEW FUNCTION TO MANAGE BET BUTTONS ---
    function updateBetButtonsState() {
        betBtns.forEach(btn => {
            const betValue = parseInt(btn.getAttribute('data-bet'));
            // Disable the button if the bet is more than the current balance
            btn.disabled = betValue > balance;
        });

        // If the currently selected bet is now unaffordable, deselect it
        if (currentBet !== null && currentBet > balance) {
            const selectedBtn = document.querySelector('.bet-btn.selected');
            if (selectedBtn) {
                selectedBtn.classList.remove('selected');
            }
            currentBet = null;
            spinBtn.disabled = true;
            messageDisplay.textContent = "Your bet was too high! Please select a smaller one.";
        }
    }

    function createGrid() {
        for (let i = 0; i < GRID_SIZE; i++) {
            const reel = document.createElement('div');
            reel.classList.add('reel');
            reel.textContent = '❓';
            reelsGrid.appendChild(reel);
            reelElements.push(reel);
        }
    }

    function updateBalance() {
        balanceDisplay.textContent = balance;
    }

    function spinReels() {
        return Array.from({ length: GRID_SIZE }, () => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]);
    }

    function displayReels(reelResults) {
        reelElements.forEach((reel, index) => {
            reel.textContent = reelResults[index].symbol;
        });
    }

    function calculateTotalPayout(reelResults) {
        let totalPayout = 0;
        for (const line of WINNING_LINES) {
            const firstSymbolName = reelResults[line[0]].name;
            if (line.every(index => reelResults[index].name === firstSymbolName)) {
                const symbolData = SYMBOLS.find(s => s.name === firstSymbolName);
                totalPayout += symbolData.payout[line.length] * currentBet;
            }
        }
        return totalPayout;
    }

    function handleSpin() {
        if (currentBet === null || currentBet === 0) {
            messageDisplay.textContent = "Please select a bet amount!";
            return;
        }
        if (balance < currentBet) {
            messageDisplay.textContent = "Insufficient funds for this bet.";
            return;
        }

        balance -= currentBet;
        updateBalance();
        messageDisplay.textContent = "Spinning...";
        spinBtn.disabled = true;
        betBtns.forEach(btn => btn.disabled = true);

        let spinCount = 0;
        const spinInterval = setInterval(() => {
            displayReels(spinReels());
            if (++spinCount > 10) {
                clearInterval(spinInterval);
                finishSpin();
            }
        }, 100);
    }

    function finishSpin() {
        const finalReels = spinReels();
        displayReels(finalReels);

        const payout = calculateTotalPayout(finalReels);
        if (payout > 0) {
            balance += payout;
            messageDisplay.textContent = `WIN! You won R${payout}!`;
        } else {
            messageDisplay.textContent = "No win. Try again!";
        }

        updateBalance();
        
        if (balance === 0) {
            messageDisplay.textContent = "GAME OVER! You've run out of money.";
            spinBtn.disabled = true; 
        } else {
            
            spinBtn.disabled = false;
            updateBetButtonsState();
        }
    }

    function selectBet(event) {
        currentBet = parseInt(event.target.getAttribute('data-bet'));
        betBtns.forEach(btn => btn.classList.remove('selected'));
        event.target.classList.add('selected');
        spinBtn.disabled = false; // Enable spin button once a bet is selected
        messageDisplay.textContent = `Bet set to R${currentBet}. Ready to spin!`;
    }

    betBtns.forEach(button => button.addEventListener('click', selectBet));
    spinBtn.addEventListener('click', handleSpin);

    // --- Initial Setup ---
    createGrid();
    updateBalance();
    updateBetButtonsState(); 
    spinBtn.disabled = true; 

    // Add keydown event listener inside DOMContentLoaded so it has access to spinBtn and handleSpin
    document.addEventListener('keydown', (event) => {
        if (event.code === 'Space' && !spinBtn.disabled) {
            handleSpin();
        }
    });
});