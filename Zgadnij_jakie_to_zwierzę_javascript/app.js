document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.card');
    const player = document.querySelector('.player');
    const randomSoundButton = document.getElementById('random-sound-button');
    const resultPanel = document.getElementById('result-panel');
    const resultText = document.getElementById('result-text');
    const nextSoundButton = document.getElementById('next-sound-button');

    let currentSound = null;
    let soundTimeout = null;
    let timer = 60; // Timer w sekundach
    let timerInterval;
    let correctCount = 0; // Licznik poprawnych odpowiedzi
    let incorrectCount = 0; // Licznik błędnych odpowiedzi
    let fireworkTimeout = null;

    const playSound = (sound) => {
        clearTimeout(soundTimeout);
        player.setAttribute('src', `mp3/${sound}.mp3`);
        player.play();

        soundTimeout = setTimeout(() => {
            player.pause();
            player.currentTime = 0;
        }, 4000);
    };

    const playRandomSound = () => {
        if (!currentSound) {
            const randomCard = cards[Math.floor(Math.random() * cards.length)];
            currentSound = randomCard.dataset.sound;
        }
        playSound(currentSound);
    };


    const playCongratulationsSound = () => {
        const congratulationsAudio = new Audio('mp3/congratulations.mp3');
        congratulationsAudio.play();
    };

    const playGameLoseSound = () => {
        const gameLoseAudio = new Audio('mp3/game_lose.mp3');
        gameLoseAudio.play();
    };

    const showResultPanel = (message, showNextButton = true) => {
        resultText.innerHTML = `<span class="message">${message}</span>`;
        const panelContent = resultPanel.querySelector('.panel-content');
        panelContent.innerHTML = ''; // Czyszczenie zawartości

        const messageElement = document.createElement('p');
        messageElement.innerHTML = message;
        panelContent.appendChild(messageElement);

        if (message.includes('Dobrze!')) {
            const fireworkContainer = document.createElement('div');
            fireworkContainer.id = 'firework-animation';
            fireworkContainer.innerHTML = `
                <div class="firework"></div>
                <div class="firework"></div>
                <div class="firework"></div>
            `;
            panelContent.appendChild(fireworkContainer);

            fireworkTimeout = setTimeout(() => {
                fireworkContainer.remove();
            }, 10000);
            playCongratulationsSound();

            const fireworkImage = document.createElement('img');
            fireworkImage.src = 'img/fajerwerk.gif'; // Wstaw tutaj ścieżkę do pliku z fajerwerkami
            fireworkImage.alt = 'Fajerwerki';
            fireworkImage.style.width = '300px';
            fireworkImage.style.display = 'block';
            fireworkImage.style.margin = '20px auto';
            panelContent.appendChild(fireworkImage);
        } else if (message.includes('Źle!')) {
            playGameLoseSound();

            const losingImage = document.createElement('img');
            losingImage.src = 'img/losing.gif'; // Wstaw tutaj ścieżkę do pliku z animacją przegranej
            losingImage.alt = 'Przegrana';
            losingImage.style.width = '300px';
            losingImage.style.display = 'block';
            losingImage.style.margin = '20px auto';
            panelContent.appendChild(losingImage);
        }

        if (showNextButton) {
            const nextButton = document.createElement('button');
            nextButton.textContent = 'Następny dźwięk';
            nextButton.id = 'next-sound-button';
            nextButton.addEventListener('click', () => {
                hideResultPanel();
                currentSound = null;
            });
            panelContent.appendChild(nextButton);
        }

        resultPanel.classList.add('visible');
    };

    const hideResultPanel = () => {
        resultPanel.classList.remove('visible');
    };

    const startTimer = () => {
        const timerElement = document.createElement('div');
        timerElement.id = 'timer';
        timerElement.textContent = `Czas: ${timer}s`;
        document.body.prepend(timerElement);

        timerInterval = setInterval(() => {
            timer--;
            timerElement.textContent = `Czas: ${timer}s`;

            if (timer <= 0) {
                clearInterval(timerInterval);
                endGame();
            }
        }, 1000);
    };

    const endGame = () => {
        randomSoundButton.disabled = true;
        showResultPanel('Koniec gry', false); // Nie pokazuj przycisku "nextSoundButton"

        const panelContent = resultPanel.querySelector('.panel-content');
        const showResultsButton = document.createElement('button');
        showResultsButton.textContent = 'Pokaż wyniki';
        showResultsButton.id = 'show-results-button';
        showResultsButton.addEventListener('click', () => {
            openResultsPanel();
        });
        panelContent.appendChild(showResultsButton);
    };

    const openResultsPanel = () => {
        const totalAnswers = correctCount + incorrectCount;
        const correctPercentage = totalAnswers > 0 ? (correctCount / totalAnswers) * 100 : 0;
        let feedback = '';
        let color = '';

        if (correctPercentage >= 85) {
            feedback = 'Super! Świetnie znasz zwierzęta!';
            color = 'green';
        } else if (correctPercentage >= 50) {
            feedback = 'Dobrze! Znasz zwierzęta, ale niektórych mylisz!';
            color = 'orange';
        } else {
            feedback = 'Spróbuj jeszcze raz! Następnym razem będzie lepiej!';
            color = 'red';
        }

        const panelContent = resultPanel.querySelector('.panel-content');
        panelContent.innerHTML = `
            <p>Wyniki gry:</p>
            <p>Poprawne odpowiedzi: <span style="color: red;">${correctCount}</span></p>
            <p>Błędne odpowiedzi: <span style="color: red;">${incorrectCount}</span></p>
            <p style="color: ${color};">${feedback}</p>
        `;

        const retryButton = document.createElement('button');
        retryButton.textContent = 'Spróbować jeszcze raz';
        retryButton.id = 'retry-button';
        retryButton.addEventListener('click', () => {
            hideResultPanel();
            window.location.href = 'poczatkowa_strona.html'; // Otwiera początkową stronę
        });
        panelContent.appendChild(retryButton);

        const closeButton = document.createElement('button');
        closeButton.textContent = 'Zakończyć grę';
        closeButton.id = 'close-button';
        closeButton.addEventListener('click', () => {
            hideResultPanel();
            window.close(); // Zamyka okno programu
        });
        panelContent.appendChild(closeButton);
    };

    randomSoundButton.addEventListener('click', () => {
        hideResultPanel();
        playRandomSound();
    });

    cards.forEach(card => {
        card.addEventListener('click', () => {
            if (card.dataset.sound === currentSound) {
                correctCount++;
                showResultPanel(`Dobrze! To jest ${card.dataset.name}!`);
                currentSound = null;
            } else {
                incorrectCount++;
                showResultPanel('Źle!');
            }
        });
    });

    startTimer();
    let bestScore = localStorage.getItem('bestScore') ? parseInt(localStorage.getItem('bestScore')) : 0;

// Update the best score display
function updateBestScoreDisplay() {
    const bestScoreElement = document.getElementById('best-score');
    if (bestScoreElement) {
        bestScoreElement.textContent = `Best Score: ${bestScore} correct answers`;
    }
}

// Check and update best score after a game ends
function checkAndUpdateBestScore(correctAnswers) {
    if (correctAnswers > bestScore) {
        bestScore = correctAnswers;
        localStorage.setItem('bestScore', bestScore);
        updateBestScoreDisplay();
    }
}

// Initial setup
document.addEventListener('DOMContentLoaded', () => {
    updateBestScoreDisplay();
});
});
