/* -------------------------------------------------------------
   JAVASCRIPT CONTROLLER - GRAMMAR INTERACTIVE & HANDOUT
------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
    
    /* =========================================================
       1. NAV TABS & CLASS MODE MANAGER
       ========================================================= */
    const tabSlideshow = document.getElementById('tab-slideshow');
    const tabPrep = document.getElementById('tab-prep');
    const tabHandout = document.getElementById('tab-handout');
    const btnPrintHandout = document.getElementById('btn-print-handout');
    const bodyEl = document.body;

    const switchMode = (modeName) => {
        // Reset active tab states
        [tabSlideshow, tabPrep, tabHandout].forEach(tab => {
            tab.classList.remove('active');
            tab.setAttribute('aria-selected', 'false');
        });

        // Set active mode class on body
        bodyEl.className = ''; // clear all mode classes
        
        if (modeName === 'slideshow') {
            tabSlideshow.classList.add('active');
            tabSlideshow.setAttribute('aria-selected', 'true');
            bodyEl.classList.add('mode-slideshow');
        } else if (modeName === 'prep') {
            tabPrep.classList.add('active');
            tabPrep.setAttribute('aria-selected', 'true');
            bodyEl.classList.add('mode-prep');
        } else if (modeName === 'handout') {
            tabHandout.classList.add('active');
            tabHandout.setAttribute('aria-selected', 'true');
            bodyEl.classList.add('mode-handout');
        }
    };

    tabSlideshow.addEventListener('click', () => switchMode('slideshow'));
    tabPrep.addEventListener('click', () => switchMode('prep'));
    tabHandout.addEventListener('click', () => switchMode('handout'));

    // Print Handout Trigger
    btnPrintHandout.addEventListener('click', () => {
        window.print();
    });


    /* =========================================================
       2. SLIDESHOW PRESENTATION DECK CONTROLLER
       ========================================================= */
    let currentSlide = 0;
    const totalSlides = 5;
    const btnPrevSlide = document.getElementById('btn-prev-slide');
    const btnNextSlide = document.getElementById('btn-next-slide');
    const dots = document.querySelectorAll('.slide-indicators .dot');
    const slideBlocks = document.querySelectorAll('.slides-deck .slide-block');

    const updateSlideshowUI = () => {
        // Update slide visibility classes
        slideBlocks.forEach((block, idx) => {
            if (idx === currentSlide) {
                block.classList.add('active-slide');
            } else {
                block.classList.remove('active-slide');
            }
        });

        // Update navigation dots
        dots.forEach((dot, idx) => {
            if (idx === currentSlide) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });

        // Disable/enable back/next buttons
        btnPrevSlide.disabled = currentSlide === 0;
        
        if (currentSlide === totalSlides - 1) {
            btnNextSlide.innerHTML = `
                Finish Lesson 
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            `;
        } else {
            btnNextSlide.innerHTML = `
                Next
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            `;
        }
    };

    // Go to specific slide
    const goToSlide = (slideIndex) => {
        if (slideIndex >= 0 && slideIndex < totalSlides) {
            currentSlide = slideIndex;
            updateSlideshowUI();
        }
    };

    // Button event listeners
    btnPrevSlide.addEventListener('click', () => {
        if (currentSlide > 0) goToSlide(currentSlide - 1);
    });

    btnNextSlide.addEventListener('click', () => {
        if (currentSlide < totalSlides - 1) {
            goToSlide(currentSlide + 1);
        } else {
            // Jump to handout tab as completion
            switchMode('handout');
        }
    });

    // Dot navigation listeners
    dots.forEach((dot, idx) => {
        dot.addEventListener('click', () => {
            goToSlide(idx);
        });
    });

    // Keyboard Arrow Navigation (Only active in Slideshow Mode)
    document.addEventListener('keydown', (e) => {
        if (bodyEl.classList.contains('mode-slideshow')) {
            if (e.key === 'ArrowRight' || e.key === 'Right') {
                if (currentSlide < totalSlides - 1) goToSlide(currentSlide + 1);
            } else if (e.key === 'ArrowLeft' || e.key === 'Left') {
                if (currentSlide > 0) goToSlide(currentSlide - 1);
            }
        }
    });

    // Initialize slideshow view
    updateSlideshowUI();


    /* =========================================================
       3. INTERACTIVE GRAMMAR TIMELINE WIDGET
       ========================================================= */
    const btnTimelineSimple = document.getElementById('btn-timeline-simple');
    const btnTimelineProgressive = document.getElementById('btn-timeline-progressive');
    const groupSimple = document.getElementById('group-simple');
    const groupProgressive = document.getElementById('group-progressive');
    const cardSimple = document.getElementById('info-simple-card');
    const cardProgressive = document.getElementById('info-progressive-card');

    const toggleTimeline = (type) => {
        if (type === 'simple') {
            btnTimelineSimple.classList.add('active');
            btnTimelineProgressive.classList.remove('active');
            
            groupSimple.classList.remove('hidden');
            groupProgressive.classList.add('hidden');
            
            cardSimple.classList.remove('hidden');
            cardProgressive.classList.add('hidden');
        } else {
            btnTimelineProgressive.classList.add('active');
            btnTimelineSimple.classList.remove('active');
            
            groupProgressive.classList.remove('hidden');
            groupSimple.classList.add('hidden');
            
            cardProgressive.classList.remove('hidden');
            cardSimple.classList.add('hidden');

            // Force restart of SVG path drawing animation
            const path = groupProgressive.querySelector('path');
            if (path) {
                path.style.animation = 'none';
                path.offsetHeight; /* trigger reflow */
                path.style.animation = null;
            }
        }
    };

    btnTimelineSimple.addEventListener('click', () => toggleTimeline('simple'));
    btnTimelineProgressive.addEventListener('click', () => toggleTimeline('progressive'));


    /* =========================================================
       4. INTERACTIVE QUIZ DATA & CONTROLLER
       ========================================================= */
    const quizQuestions = [
        {
            num: 1,
            blank: "had been burning",
            verb: "burn",
            text: "Detective Sterling walked into the library and noticed the fireplace. Someone <span class=\"quiz-blank\">had been burning</span> documents just minutes before he walked in because ash was still floating in the air.",
            options: {
                simple: "had burned",
                progressive: "had been burning"
            },
            correct: "progressive",
            explanation: "We use the Past Perfect Progressive here because the floating ash and still-warm fireplace are physical results of a continuous activity (burning documents) that was going on leading up to the detective's arrival."
        },
        {
            num: 2,
            blank: "had been running",
            verb: "run",
            text: "The detective checked the suspect's shoes and saw they were mud-splattered. The suspect <span class=\"quiz-blank\">had been running</span> through the muddy estate grounds.",
            options: {
                simple: "had run",
                progressive: "had been running"
            },
            correct: "progressive",
            explanation: "The mud on the shoes is the visible result in the past of a continuous activity (running) that had been taking place right before the observation."
        },
        {
            num: 3,
            blank: "had locked",
            verb: "lock",
            text: "By the time Sterling arrived, the butler <span class=\"quiz-blank\">had locked</span> all the ground-floor windows, except the one in the study.",
            options: {
                simple: "had locked",
                progressive: "had been locking"
            },
            correct: "simple",
            explanation: "We use the Past Perfect Simple because locking windows is a completed event with a clear count/result (he finished locking them, showing completion rather than ongoing duration)."
        },
        {
            num: 4,
            blank: "had been crying",
            verb: "cry",
            text: "The maid was hyperventilating when the police arrived. She <span class=\"quiz-blank\">had been crying</span> because of the shock.",
            options: {
                simple: "had cried",
                progressive: "had been crying"
            },
            correct: "progressive",
            explanation: "Her hyperventilating and red eyes are the direct result of the continuous emotional distress (crying) that happened leading up to that point."
        },
        {
            num: 5,
            blank: "had drunk",
            verb: "drink",
            text: "Upon searching the dining room, Sterling found that the thief <span class=\"quiz-blank\">had drunk</span> the master's expensive brandy, as the glass was empty.",
            options: {
                simple: "had drunk",
                progressive: "had been drinking"
            },
            correct: "simple",
            explanation: "Past Perfect Simple is correct here because we are focusing on the complete, finished event (the brandy is gone, the glass is empty—a final result)."
        },
        {
            num: 6,
            blank: "had been writing",
            verb: "write",
            text: "The suspect's typewriter was still warm to the touch. He <span class=\"quiz-blank\">had been writing</span> a letter just before the alarm went off.",
            options: {
                simple: "had written",
                progressive: "had been writing"
            },
            correct: "progressive",
            explanation: "The physical warmth of the typewriter keys is the result of the continuous activity (typing/writing) that was happening immediately before the alarm."
        },
        {
            num: 7,
            blank: "had been preparing",
            verb: "prepare",
            text: "Although the cook claimed she was asleep, her apron was dirty. She <span class=\"quiz-blank\">had been preparing</span> food in the kitchen.",
            options: {
                simple: "had prepared",
                progressive: "had been preparing"
            },
            correct: "progressive",
            explanation: "The dirty apron is the result of the continuous activity of preparation. It highlights the duration/effort rather than a single completed dish."
        },
        {
            num: 8,
            blank: "had fallen",
            verb: "fall",
            text: "Before the clock struck nine, the guard <span class=\"quiz-blank\">had fallen</span> asleep on duty.",
            options: {
                simple: "had fallen",
                progressive: "had been falling"
            },
            correct: "simple",
            explanation: "Falling asleep is a sudden, instantaneous transition (a state change). We use the Past Perfect Simple to show completion before the reference time (9:00 PM)."
        }
    ];

    let currentQ = 0;
    let selectedOption = null;
    let quizScore = 0;

    const quizQNum = document.getElementById('quiz-q-num');
    const quizQText = document.getElementById('quiz-q-text');
    const quizOptSimple = document.getElementById('opt-simple');
    const quizOptProgressive = document.getElementById('opt-progressive');
    const quizOptionBtns = document.querySelectorAll('.quiz-option-btn');
    const btnSubmitAnswer = document.getElementById('btn-submit-answer');
    const btnNextQuestion = document.getElementById('btn-next-question');
    const quizFeedback = document.getElementById('quiz-feedback');
    const feedbackIconBox = document.getElementById('feedback-icon-box');
    const feedbackTitle = document.getElementById('feedback-title');
    const feedbackExplanation = document.getElementById('feedback-explanation');
    const quizProgressIndicator = document.getElementById('quiz-progress-indicator');
    
    const quizQuestionContainer = document.getElementById('quiz-question-container');
    const quizScoreScreen = document.getElementById('quiz-score-screen');
    const scoreCircleProgress = document.getElementById('score-circle-progress');
    const scorePercentageText = document.getElementById('score-percentage-text');
    const scoreSummaryText = document.getElementById('score-summary-text');
    const btnRestartQuiz = document.getElementById('btn-restart-quiz');

    const loadQuestion = (index) => {
        const question = quizQuestions[index];
        selectedOption = null;
        
        // Reset buttons
        btnSubmitAnswer.disabled = true;
        btnSubmitAnswer.classList.remove('hidden');
        btnNextQuestion.classList.add('hidden');
        quizFeedback.classList.add('hidden');
        
        quizOptionBtns.forEach(btn => {
            btn.classList.remove('selected', 'correct-choice', 'incorrect-choice');
            btn.disabled = false;
            btn.setAttribute('aria-checked', 'false');
        });

        // Set content
        quizQNum.textContent = `Question ${index + 1} of ${quizQuestions.length}`;
        quizProgressIndicator.style.width = `${((index + 1) / quizQuestions.length) * 100}%`;
        
        // Highlight prompt context
        quizQText.innerHTML = question.text.replace(
            `<span class="quiz-blank">${question.blank}</span>`,
            `<span class="quiz-blank" id="quiz-blank-word">_________ (${question.verb})</span>`
        );

        quizOptSimple.textContent = question.options.simple;
        quizOptProgressive.textContent = question.options.progressive;
    };

    // Initialize first question
    loadQuestion(currentQ);

    // Option Selection
    quizOptionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (btnSubmitAnswer.classList.contains('hidden')) return; // Already checked

            quizOptionBtns.forEach(b => {
                b.classList.remove('selected');
                b.setAttribute('aria-checked', 'false');
            });

            btn.classList.add('selected');
            btn.setAttribute('aria-checked', 'true');
            selectedOption = btn.getAttribute('data-val');
            btnSubmitAnswer.disabled = false;
        });
    });

    // Check Answer
    btnSubmitAnswer.addEventListener('click', () => {
        const question = quizQuestions[currentQ];
        const isCorrect = selectedOption === question.correct;
        
        quizOptionBtns.forEach(btn => {
            btn.disabled = true;
            const val = btn.getAttribute('data-val');
            if (val === question.correct) {
                btn.classList.add('correct-choice');
            } else if (val === selectedOption) {
                btn.classList.add('incorrect-choice');
            }
        });

        // Reveal blank word in question text
        const blankSpan = document.getElementById('quiz-blank-word');
        if (blankSpan) {
            blankSpan.textContent = question.blank;
            blankSpan.style.borderBottomStyle = "solid";
        }

        // Show feedback box
        quizFeedback.classList.remove('hidden');
        if (isCorrect) {
            quizScore++;
            quizFeedback.className = "feedback-box correct";
            feedbackIconBox.textContent = "✓";
            feedbackTitle.textContent = "Correct!";
        } else {
            quizFeedback.className = "feedback-box incorrect";
            feedbackIconBox.textContent = "✗";
            feedbackTitle.textContent = "Incorrect";
        }
        feedbackExplanation.textContent = question.explanation;

        btnSubmitAnswer.classList.add('hidden');
        btnNextQuestion.classList.remove('hidden');
        
        if (currentQ === quizQuestions.length - 1) {
            btnNextQuestion.textContent = "View Final Score";
        } else {
            btnNextQuestion.textContent = "Next Question";
        }
    });

    // Next Question
    btnNextQuestion.addEventListener('click', () => {
        if (currentQ < quizQuestions.length - 1) {
            currentQ++;
            loadQuestion(currentQ);
        } else {
            showScoreScreen();
        }
    });

    // Show score screen
    const showScoreScreen = () => {
        quizQuestionContainer.classList.add('hidden');
        quizScoreScreen.classList.remove('hidden');

        const scorePercent = Math.round((quizScore / quizQuestions.length) * 100);
        scorePercentageText.textContent = `${scorePercent}%`;
        scoreSummaryText.textContent = `You got ${quizScore} out of ${quizQuestions.length} correct.`;
        
        // Circular progress transition
        setTimeout(() => {
            scoreCircleProgress.style.strokeDasharray = `${scorePercent}, 100`;
        }, 100);
    };

    // Restart Quiz
    btnRestartQuiz.addEventListener('click', () => {
        currentQ = 0;
        quizScore = 0;
        quizQuestionContainer.classList.remove('hidden');
        quizScoreScreen.classList.add('hidden');
        scoreCircleProgress.style.strokeDasharray = `0, 100`;
        loadQuestion(currentQ);
    });


    /* =========================================================
       5. SPEAKING GAME - SUSPECT DECK GENERATOR
       ========================================================= */
    const suspectsDeck = [
        {
            avatar: "🕰️",
            name: "Alistair Croft (The Butler)",
            role: "Relationship: Longtime employee",
            reference: "At 9:00 PM, the security alarm went off.",
            progressive: [
                "Polishing the silver tea set in the dining hall (since 7:30 PM).",
                "Listening to classical music on his radio."
            ],
            simple: [
                "Lock the heavy oak front doors.",
                "Pour and serve the master's evening tea."
            ]
        },
        {
            avatar: "🧑‍🍳",
            name: "Chef Pierre Dubois (The Cook)",
            role: "Relationship: Hired Chef",
            reference: "At 9:00 PM, the security alarm went off.",
            progressive: [
                "Preparing ingredients for tomorrow's grand breakfast feast (since 8:00 PM).",
                "Boiling a stock pot on the back burner."
            ],
            simple: [
                "Sharpen all the kitchen knives.",
                "Take out the trash bins to the driveway."
            ]
        },
        {
            avatar: "👩‍🏫",
            name: "Miss Higgins (The Governess)",
            role: "Relationship: Children's Tutor",
            reference: "At 9:00 PM, the security alarm went off.",
            progressive: [
                "Searching for a misplaced brass key in the library (since 8:15 PM).",
                "Reading the family's old leather-bound diaries."
            ],
            simple: [
                "Put the young children to bed in their rooms.",
                "Turn off the gas lamps in the study."
            ]
        },
        {
            avatar: "🌿",
            name: "Arthur Fletcher (The Gardener)",
            role: "Relationship: Estate Groundskeeper",
            reference: "At 9:00 PM, the security alarm went off.",
            progressive: [
                "Digging in the rosebeds near the east terrace (since 7:00 PM).",
                "Watering the greenhouse orchids."
            ],
            simple: [
                "Secure the side greenhouse doors.",
                "Sweep the mud off the main entrance steps."
            ]
        },
        {
            avatar: "💎",
            name: "Lady Beatrice (The High-Society Guest)",
            role: "Relationship: Family Friend",
            reference: "At 9:00 PM, the security alarm went off.",
            progressive: [
                "Drinking champagne in the drawing room (since dinner ended).",
                "Gossiping with the other houseguests about the inheritance."
            ],
            simple: [
                "Write a short telegram letter to her lawyer.",
                "Retrieve her diamond necklace from her bedroom vault."
            ]
        }
    ];

    const btnRandomScenario = document.getElementById('btn-random-scenario');
    const activeSuspectCard = document.getElementById('active-suspect-card');
    const suspectAvatar = document.getElementById('suspect-avatar-icon');
    const suspectName = document.getElementById('suspect-name');
    const suspectRole = document.getElementById('suspect-role');
    const suspectReference = document.getElementById('suspect-reference');
    const suspectProgressiveClues = document.getElementById('suspect-progressive-clues');
    const suspectSimpleClues = document.getElementById('suspect-simple-clues');

    let currentSuspectIndex = 0;

    const drawSuspect = () => {
        let newIndex = currentSuspectIndex;
        // Keep generating until we get a different card
        while (newIndex === currentSuspectIndex) {
            newIndex = Math.floor(Math.random() * suspectsDeck.length);
        }
        currentSuspectIndex = newIndex;
        const suspect = suspectsDeck[currentSuspectIndex];

        // Animate out and in
        activeSuspectCard.style.animation = 'none';
        activeSuspectCard.offsetHeight; /* trigger reflow */
        activeSuspectCard.style.animation = 'drawCard 0.4s cubic-bezier(0.18, 0.89, 0.32, 1.28)';

        // Set data
        suspectAvatar.textContent = suspect.avatar;
        suspectName.textContent = suspect.name;
        suspectRole.textContent = suspect.role;
        suspectReference.textContent = suspect.reference;

        // Render lists
        suspectProgressiveClues.innerHTML = suspect.progressive.map(clue => `<li>${clue}</li>`).join('');
        suspectSimpleClues.innerHTML = suspect.simple.map(clue => `<li>${clue}</li>`).join('');
    };

    btnRandomScenario.addEventListener('click', drawSuspect);


    /* =========================================================
       6. CLASSROOM TIMER WITH WEB AUDIO TONES
       ========================================================= */
    const timerDisplay = document.getElementById('timer-display-text');
    const btnTimerStart = document.getElementById('btn-timer-start');
    const btnTimerPause = document.getElementById('btn-timer-pause');
    const btnTimerReset = document.getElementById('btn-timer-reset');
    const durationBtns = document.querySelectorAll('.btn-duration');
    const timerContainer = document.querySelector('.classroom-timer');

    let timerInterval = null;
    let defaultDuration = 240; // 4 mins default
    let timeRemaining = defaultDuration;

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const updateTimerDisplay = () => {
        timerDisplay.textContent = formatTime(timeRemaining);
    };

    // Play classroom beep sound using Web Audio API (Self-contained synthesized chimes)
    const playAlarmBeep = () => {
        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextClass) return;
            const ctx = new AudioContextClass();
            
            // Tone 1: Medium Pitch
            const osc1 = ctx.createOscillator();
            const gain1 = ctx.createGain();
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(587.33, ctx.currentTime); // D5 note
            gain1.gain.setValueAtTime(0.3, ctx.currentTime);
            gain1.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
            
            osc1.connect(gain1);
            gain1.connect(ctx.destination);
            osc1.start();
            osc1.stop(ctx.currentTime + 0.35);

            // Tone 2: Higher Pitch after 150ms
            setTimeout(() => {
                const osc2 = ctx.createOscillator();
                const gain2 = ctx.createGain();
                osc2.type = 'sine';
                osc2.frequency.setValueAtTime(880.00, ctx.currentTime); // A5 note
                gain2.gain.setValueAtTime(0.35, ctx.currentTime);
                gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
                
                osc2.connect(gain2);
                gain2.connect(ctx.destination);
                osc2.start();
                osc2.stop(ctx.currentTime + 0.55);
            }, 150);

        } catch (e) {
            console.warn("Web Audio API not supported or blocked by browser policy:", e);
        }
    };

    const startTimer = () => {
        if (timerInterval) return;
        
        timerInterval = setInterval(() => {
            if (timeRemaining > 0) {
                timeRemaining--;
                updateTimerDisplay();
                
                if (timeRemaining <= 10) {
                    timerContainer.classList.add('pulse-red');
                }
            } else {
                clearInterval(timerInterval);
                timerInterval = null;
                playAlarmBeep();
                
                btnTimerStart.disabled = false;
                btnTimerPause.disabled = true;
            }
        }, 1000);

        btnTimerStart.disabled = true;
        btnTimerPause.disabled = false;
    };

    const pauseTimer = () => {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
        btnTimerStart.disabled = false;
        btnTimerPause.disabled = true;
    };

    const resetTimer = () => {
        pauseTimer();
        timerContainer.classList.remove('pulse-red');
        timeRemaining = defaultDuration;
        updateTimerDisplay();
    };

    btnTimerStart.addEventListener('click', startTimer);
    btnTimerPause.addEventListener('click', pauseTimer);
    btnTimerReset.addEventListener('click', resetTimer);

    durationBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            durationBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            defaultDuration = parseInt(btn.getAttribute('data-time'));
            resetTimer();
        });
    });

    // Initialize timer state
    resetTimer();

});
