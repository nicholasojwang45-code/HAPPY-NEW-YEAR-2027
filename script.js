
document.addEventListener("DOMContentLoaded", function () {

    "use strict";

    // =====================================================
    // 1. GET HTML ELEMENTS
    // =====================================================

    const welcomeScreen = document.getElementById("welcomeScreen");
    const countdownScreen = document.getElementById("countdownScreen");
    const mainPage = document.getElementById("mainPage");

    const nameForm = document.getElementById("nameForm");
    const visitorNameInput = document.getElementById("visitorName");

    const recipient = document.getElementById("recipient");
    const greetingName = document.getElementById("greetingName");
    const surpriseName = document.getElementById("surpriseName");
    const letterName = document.getElementById("letterName");

    const surpriseBtn = document.getElementById("surpriseBtn");
    const surpriseMessage = document.getElementById("surpriseMessage");

    const envelopeWrapper = document.getElementById("envelopeWrapper");
    const openLetterBtn = document.getElementById("openLetterBtn");

    const musicBtn = document.getElementById("musicBtn");
    const musicIcon = document.getElementById("musicIcon");
    const musicText = document.getElementById("musicText");
    const musicStatus = document.getElementById("musicStatus");

    const celebrationMusic = document.getElementById("celebrationMusic");
    const backgroundVideo = document.getElementById("backgroundVideo");
    const welcomeVideo = document.querySelector(".welcome-video");

    // Countdown elements
    const countdownYear = document.getElementById("countdownYear");
    const countdownDay = document.getElementById("countdownDay");
    const countdownClock = document.getElementById("countdownClock");
    const countdownProgressBar = document.getElementById("countdownProgressBar");

    // Animation containers
    const countdownFireworks = document.getElementById("countdownFireworks");
    const fireworksContainer = document.getElementById("fireworks-container");
    const confettiContainer = document.getElementById("confetti-container");
    const petalsContainer = document.getElementById("petals-container");
    const flowersContainer = document.getElementById("flowers-container");


    // =====================================================
    // 2. CONFIGURATION
    // =====================================================

    // SIMULATED COUNT-UP TIMER
    // It always starts at 23:59:57.
    // It does NOT depend on the computer's date or time.

    const START_SECONDS = (23 * 3600) + (59 * 60) + 57;
    const MIDNIGHT_SECONDS = 24 * 3600;

    let simulatedSeconds = START_SECONDS;

    let visitorName = "Friend";

    let countdownStarted = false;
    let celebrationStarted = false;
    let celebrationEffectsStarted = false;
    let musicPlaying = false;
    let midnightReached = false;

    let countdownInterval = null;
    let transitionTimeout = null;

    let effectIntervals = [];

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;


    // =====================================================
    // 3. PERSONALISE THE GREETING
    // =====================================================

    function updatePersonalisedNames(name) {

        visitorName = name
            .trim()
            .replace(/\s+/g, " ")
            .slice(0, 40) || "Friend";

        if (recipient) {
            recipient.textContent = visitorName;
        }

        if (greetingName) {
            greetingName.textContent = visitorName;
        }

        if (surpriseName) {
            surpriseName.textContent = visitorName;
        }

        if (letterName) {
            letterName.textContent = visitorName;
        }
    }


    // =====================================================
    // 4. VIDEO BACKGROUND MANAGEMENT
    // =====================================================

    function playBackgroundVideo(video) {

        if (!video) return;

        video.muted = true;
        video.loop = true;
        video.playsInline = true;

        const playPromise = video.play();

        if (playPromise !== undefined) {

            playPromise.catch(function () {
                // Browser may delay video playback.
            });
        }
    }

    function pauseBackgroundVideo(video) {

        if (!video) return;

        video.pause();
    }

    // Start welcome background video.
    playBackgroundVideo(welcomeVideo);

    document.addEventListener("visibilitychange", function () {

        if (document.hidden) {

            pauseBackgroundVideo(welcomeVideo);
            pauseBackgroundVideo(backgroundVideo);

            return;
        }

        if (welcomeScreen && !welcomeScreen.classList.contains("hidden")) {

            playBackgroundVideo(welcomeVideo);

        } else if (
            mainPage &&
            !mainPage.classList.contains("hidden")
        ) {

            playBackgroundVideo(backgroundVideo);
        }
    });


    // =====================================================
    // 5. MUSIC CONTROLS
    // =====================================================

    function updateMusicButton() {

        if (!musicBtn) return;

        if (musicPlaying) {

            if (musicIcon) {
                musicIcon.textContent = "♫";
            }

            if (musicText) {
                musicText.textContent = "Pause Music";
            }

            if (musicStatus) {
                musicStatus.textContent =
                    "Enjoy the celebration music.";
            }

            musicBtn.classList.add("music-playing");

        } else {

            if (musicIcon) {
                musicIcon.textContent = "♪";
            }

            if (musicText) {
                musicText.textContent = "Play Music";
            }

            musicBtn.classList.remove("music-playing");
        }
    }

    async function startMusic() {

        if (!celebrationMusic) return;

        try {

            celebrationMusic.volume = 0.65;

            await celebrationMusic.play();

            musicPlaying = !celebrationMusic.paused;

            updateMusicButton();

        } catch (error) {

            musicPlaying = false;

            updateMusicButton();

            if (musicStatus) {
                musicStatus.textContent =
                    "Tap Play Music to start the celebration music.";
            }
        }
    }

    function pauseMusic() {

        if (!celebrationMusic) return;

        celebrationMusic.pause();

        musicPlaying = false;

        updateMusicButton();
    }

    if (celebrationMusic) {

        celebrationMusic.addEventListener("play", function () {

            musicPlaying = true;
            updateMusicButton();

        });

        celebrationMusic.addEventListener("pause", function () {

            musicPlaying = false;
            updateMusicButton();

        });

        celebrationMusic.addEventListener("error", function () {

            musicPlaying = false;
            updateMusicButton();

            if (musicStatus) {
                musicStatus.textContent =
                    "Music could not be loaded. Please check celebration.mp3.";
            }
        });
    }

    if (musicBtn) {

        musicBtn.addEventListener("click", function () {

            if (celebrationMusic && !celebrationMusic.paused) {

                pauseMusic();

            } else {

                startMusic();

            }
        });
    }


    // =====================================================
    // 6. NAME ENTRY
    // =====================================================

    if (visitorNameInput) {

        visitorNameInput.addEventListener("input", function () {

            visitorNameInput.setCustomValidity("");

        });
    }

    if (nameForm) {

        nameForm.addEventListener("submit", function (event) {

            event.preventDefault();

            if (countdownStarted) return;

            const enteredName = visitorNameInput.value
                .trim()
                .replace(/\s+/g, " ");

            if (enteredName.length < 2) {

                visitorNameInput.setCustomValidity(
                    "Please enter a name containing at least two characters."
                );

                visitorNameInput.reportValidity();
                visitorNameInput.focus();

                return;
            }

            countdownStarted = true;

            updatePersonalisedNames(enteredName);

            // Hide welcome screen.
            if (welcomeScreen) {
                welcomeScreen.classList.add("hidden");
            }

            // Pause welcome video.
            pauseBackgroundVideo(welcomeVideo);

            // Attempt to start music from visitor interaction.
            startMusic();

            // Show countdown screen.
            if (countdownScreen) {
                countdownScreen.classList.remove("hidden");
            }

            // Start simulated count-up.
            startCountdown();

        });
    }


    // =====================================================
    // 7. COUNT-UP DISPLAY HELPER
    // =====================================================

    function formatTime(totalSeconds) {

        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        return [
            String(hours).padStart(2, "0"),
            String(minutes).padStart(2, "0"),
            String(seconds).padStart(2, "0")
        ].join(":");
    }


    // =====================================================
    // 8. UPDATE SIMULATED COUNT-UP TIMER
    // =====================================================

    function updateCountdown() {

        // Increase the simulated timer by one second.
        simulatedSeconds++;

        // Midnight has arrived.
        if (simulatedSeconds >= MIDNIGHT_SECONDS) {

            simulatedSeconds = MIDNIGHT_SECONDS;

            clearInterval(countdownInterval);
            countdownInterval = null;

            midnightReached = true;

            if (countdownYear) {

                countdownYear.textContent = "2027";

                countdownYear.classList.remove("year-changing");
                countdownYear.classList.add("year-celebration");
            }

            if (countdownDay) {
                countdownDay.textContent = "Friday";
            }

            if (countdownClock) {
                countdownClock.textContent = "00:00:00";
            }

            if (countdownProgressBar) {
                countdownProgressBar.style.width = "100%";
            }

            // Final fireworks.
            createCountdownFireworks();
            createCountdownFireworks();
            createCountdownFireworks();

            // Show main celebration after fireworks.
            transitionTimeout = setTimeout(function () {

                showMainCelebration();

            }, 1800);

            return;
        }

        // Keep displaying 2026.
        if (countdownYear) {
            countdownYear.textContent = "2026";
        }

        // Display Friday.
        if (countdownDay) {
            countdownDay.textContent = "Friday";
        }

        // Display the increasing time.
        if (countdownClock) {

            countdownClock.textContent =
                formatTime(simulatedSeconds);
        }

        // Update progress bar.
        if (countdownProgressBar) {

            const elapsed = simulatedSeconds - START_SECONDS;

            const progress = (elapsed / 3) * 100;

            countdownProgressBar.style.width =
                Math.min(100, progress) + "%";
        }

        // Fireworks during the final seconds.
        if (simulatedSeconds >= 86398) {
            createCountdownFireworks();
        }
    }


    // =====================================================
    // 9. START SIMULATED NEW YEAR COUNT-UP
    // =====================================================

    function startCountdown() {

        if (!countdownYear || !countdownClock) {

            showMainCelebration();

            return;
        }

        // Clear previous timer if necessary.
        if (countdownInterval !== null) {

            clearInterval(countdownInterval);

            countdownInterval = null;
        }

        if (transitionTimeout) {

            clearTimeout(transitionTimeout);

            transitionTimeout = null;
        }

        // Reset everything.
        simulatedSeconds = START_SECONDS;

        midnightReached = false;

        celebrationStarted = false;

        // Initial year.
        countdownYear.textContent = "2026";

        countdownYear.classList.remove("year-celebration");

        // Initial day.
        if (countdownDay) {
            countdownDay.textContent = "Friday";
        }

        // Initial clock.
        countdownClock.textContent = "23:59:57";

        // Reset progress.
        if (countdownProgressBar) {
            countdownProgressBar.style.width = "0%";
        }

        // Begin counting upwards every second.
        countdownInterval = setInterval(function () {

            updateCountdown();

        }, 1000);
    }


    // =====================================================
    // 10. SHOW MAIN CELEBRATION
    // =====================================================

    function showMainCelebration() {

        if (celebrationStarted) return;

        celebrationStarted = true;

        if (countdownInterval !== null) {

            clearInterval(countdownInterval);

            countdownInterval = null;
        }

        if (transitionTimeout) {

            clearTimeout(transitionTimeout);

            transitionTimeout = null;
        }

        if (countdownScreen) {
            countdownScreen.classList.add("hidden");
        }

        if (mainPage) {
            mainPage.classList.remove("hidden");
        }

        // Start main celebration video.
        playBackgroundVideo(backgroundVideo);

        // Refresh music state.
        if (celebrationMusic) {
            musicPlaying = !celebrationMusic.paused;
        }

        updateMusicButton();

        // Start celebration effects.
        startCelebrationEffects();
    }


    // =====================================================
    // 11. FIREWORKS GENERATOR
    // =====================================================

    function createFirework(container) {

        if (!container || reducedMotion) return;

        const firework = document.createElement("span");

        firework.className = "firework";

        const x = Math.random() * 100;
        const y = 10 + Math.random() * 65;

        firework.style.left = x + "%";
        firework.style.top = y + "%";

        firework.style.setProperty(
            "--firework-hue",
            Math.floor(Math.random() * 360)
        );

        firework.style.animationDuration =
            (1 + Math.random() * 1.5) + "s";

        container.appendChild(firework);

        setTimeout(function () {

            firework.remove();

        }, 3000);
    }

    function createCountdownFireworks() {

        if (!countdownFireworks || reducedMotion) return;

        for (let i = 0; i < 12; i++) {

            setTimeout(function () {

                createFirework(countdownFireworks);

            }, i * 90);
        }
    }


    // =====================================================
    // 12. CONFETTI GENERATOR
    // =====================================================

    function createConfetti() {

        if (!confettiContainer || reducedMotion) return;

        const confetti = document.createElement("span");

        confetti.className = "confetti";

        confetti.style.left = Math.random() * 100 + "%";

        confetti.style.animationDuration =
            (3 + Math.random() * 4) + "s";

        confetti.style.animationDelay =
            Math.random() * 1.5 + "s";

        confetti.style.setProperty(
            "--confetti-hue",
            Math.floor(Math.random() * 360)
        );

        confettiContainer.appendChild(confetti);

        setTimeout(function () {

            confetti.remove();

        }, 9000);
    }


    // =====================================================
    // 13. FALLING PETALS
    // =====================================================

    function createPetal() {

        if (!petalsContainer || reducedMotion) return;

        const petal = document.createElement("span");

        petal.className = "petal";

        petal.style.left = Math.random() * 100 + "%";

        petal.style.animationDuration =
            (5 + Math.random() * 7) + "s";

        petal.style.animationDelay =
            Math.random() * 2 + "s";

        petalsContainer.appendChild(petal);

        setTimeout(function () {

            petal.remove();

        }, 15000);
    }


    // =====================================================
    // 14. FLOATING FLOWERS
    // =====================================================

    function createFlower() {

        if (!flowersContainer || reducedMotion) return;

        const flower = document.createElement("span");

        flower.className = "flower";

        flower.textContent = [
            "✿",
            "❀",
            "✾",
            "❋"
        ][Math.floor(Math.random() * 4)];

        flower.style.left = Math.random() * 100 + "%";

        flower.style.animationDuration =
            (6 + Math.random() * 5) + "s";

        flowersContainer.appendChild(flower);

        setTimeout(function () {

            flower.remove();

        }, 12000);
    }


    // =====================================================
    // 15. START CELEBRATION EFFECTS
    // =====================================================

    function startCelebrationEffects() {

        if (celebrationEffectsStarted || reducedMotion) return;

        celebrationEffectsStarted = true;

        // Fireworks.
        effectIntervals.push(setInterval(function () {

            if (document.hidden) return;

            for (let i = 0; i < 3; i++) {
                createFirework(fireworksContainer);
            }

        }, 650));


        // Confetti.
        effectIntervals.push(setInterval(function () {

            if (document.hidden) return;

            for (let i = 0; i < 5; i++) {
                createConfetti();
            }

        }, 350));


        // Falling petals.
        effectIntervals.push(setInterval(function () {

            if (!document.hidden) {
                createPetal();
            }

        }, 500));


        // Floating flowers.
        effectIntervals.push(setInterval(function () {

            if (!document.hidden) {
                createFlower();
            }

        }, 1200));


        // Initial fireworks burst.
        for (let i = 0; i < 25; i++) {

            setTimeout(function () {

                if (!document.hidden) {
                    createFirework(fireworksContainer);
                }

            }, i * 100);
        }


        // Initial confetti burst.
        for (let i = 0; i < 35; i++) {

            setTimeout(function () {

                if (!document.hidden) {
                    createConfetti();
                }

            }, i * 80);
        }
    }


    // =====================================================
    // 16. SURPRISE MESSAGE
    // =====================================================

    if (surpriseBtn && surpriseMessage) {

        surpriseBtn.addEventListener("click", function () {

            const isHidden = surpriseMessage.classList.toggle("hidden");

            if (isHidden) {

                surpriseBtn.textContent =
                    "🎁 Discover Your New Year Message";

            } else {

                surpriseBtn.textContent =
                    "🎁 Hide Your New Year Message";

                // Extra fireworks.
                if (!reducedMotion) {

                    for (let i = 0; i < 8; i++) {

                        setTimeout(function () {

                            createFirework(fireworksContainer);

                        }, i * 150);
                    }
                }
            }
        });
    }


    // =====================================================
    // 17. DIGITAL LETTER
    // =====================================================

    if (openLetterBtn && envelopeWrapper) {

        openLetterBtn.addEventListener("click", function () {

            const isOpen = envelopeWrapper.classList.toggle("open");

            if (isOpen) {

                openLetterBtn.textContent =
                    "Close Your New Year Note 💌";

            } else {

                openLetterBtn.textContent =
                    "💌 Open Your New Year Note";
            }
        });
    }


    // =====================================================
    // 18. INITIAL PAGE STATE
    // =====================================================

    if (countdownScreen) {
        countdownScreen.classList.add("hidden");
    }

    if (mainPage) {
        mainPage.classList.add("hidden");
    }

    if (surpriseMessage) {
        surpriseMessage.classList.add("hidden");
    }

    if (envelopeWrapper) {
        envelopeWrapper.classList.remove("open");
    }

    updateMusicButton();

});
