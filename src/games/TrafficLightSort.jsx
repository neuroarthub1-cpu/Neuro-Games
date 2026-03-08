import React, { useState, useEffect, useRef, useCallback } from 'react';

const RULESETS = [
    {
        id: 'type',
        label: 'LETTER / NUMBER',
        leftLabel: 'Letters',
        rightLabel: 'Numbers',
        checkFn: (item) => (isNaN(item) ? 'left' : 'right'),
    },
    {
        id: 'parity',
        label: 'ODD / EVEN',
        leftLabel: 'Odd',
        rightLabel: 'Even',
        checkFn: (item) =>
            !isNaN(item) && parseInt(item) % 2 !== 0 ? 'left' : !isNaN(item) ? 'right' : 'none',
    },
];

const TOTAL_ROUNDS = 20;

export default function TrafficLightSort({ onBack, onFinish }) {
    const [phase, setPhase] = useState('pre'); // 'pre' | 'playing' | 'paused'
    const [score, setScore] = useState(0);
    const [round, setRound] = useState(0);
    const [currentRuleIndex, setCurrentRuleIndex] = useState(0);
    const [currentItem, setCurrentItem] = useState('');
    const [feedback, setFeedback] = useState(null);
    const [timeLeft, setTimeLeft] = useState(100);

    // Metrics
    const [correct, setCorrect] = useState(0);
    const [total, setTotal] = useState(0);
    const [streak, setStreak] = useState(0);
    const [bestStreak, setBestStreak] = useState(0);
    const [switches, setSwitches] = useState(0);
    const [reactionTimes, setReactionTimes] = useState([]);
    const trialStartRef = useRef(null);

    const timerRef = useRef(null);
    const countdownRef = useRef(null);
    const speedRef = useRef(2500);

    const generateItem = (ruleIndex) => {
        if (ruleIndex === 0) {
            const isNum = Math.random() > 0.5;
            if (isNum) return Math.floor(Math.random() * 9) + 1;
            const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
            return letters[Math.floor(Math.random() * letters.length)];
        } else {
            return Math.floor(Math.random() * 9) + 1;
        }
    };

    const nextTrial = useCallback(() => {
        if (round >= TOTAL_ROUNDS) {
            finishGame();
            return;
        }

        let ruleIdx = currentRuleIndex;
        if (round > 0 && Math.random() < 0.3) {
            ruleIdx = ruleIdx === 0 ? 1 : 0;
            setCurrentRuleIndex(ruleIdx);
            setSwitches((s) => s + 1);
        }

        setCurrentItem(generateItem(ruleIdx));
        setFeedback(null);
        setTimeLeft(100);
        trialStartRef.current = Date.now();

        // Start countdown
        clearInterval(countdownRef.current);
        const tickInterval = speedRef.current / 50;
        let ticks = 50;
        countdownRef.current = setInterval(() => {
            ticks--;
            setTimeLeft((ticks / 50) * 100);
            if (ticks <= 0) {
                clearInterval(countdownRef.current);
                handleAnswer('none');
            }
        }, tickInterval);
    }, [round, currentRuleIndex]);

    const handleAnswer = useCallback(
        (direction) => {
            clearInterval(countdownRef.current);
            const rule = RULESETS[currentRuleIndex];
            const correctDir = rule.checkFn(currentItem);

            const reactionTime = trialStartRef.current ? Date.now() - trialStartRef.current : 0;

            if (direction === correctDir) {
                setScore((s) => s + 10);
                setCorrect((c) => c + 1);
                setFeedback('correct');
                setStreak((s) => {
                    const next = s + 1;
                    setBestStreak((b) => Math.max(b, next));
                    return next;
                });
                speedRef.current = Math.max(800, speedRef.current - 60);
                if (reactionTime > 0) setReactionTimes((t) => [...t, reactionTime]);
            } else {
                setScore((s) => Math.max(0, s - 5));
                setFeedback('incorrect');
                setStreak(0);
            }

            setTotal((t) => t + 1);
            setRound((r) => r + 1);

            setTimeout(() => {
                setFeedback(null);
                nextTrial();
            }, 350);
        },
        [currentRuleIndex, currentItem, nextTrial]
    );

    const startGame = () => {
        setPhase('playing');
        setScore(0);
        setRound(0);
        setCorrect(0);
        setTotal(0);
        setStreak(0);
        setBestStreak(0);
        setSwitches(0);
        setReactionTimes([]);
        speedRef.current = 2500;
        setCurrentRuleIndex(0);
        setTimeout(() => nextTrial(), 300);
    };

    const pause = () => {
        clearInterval(countdownRef.current);
        setPhase('paused');
    };

    const resume = () => {
        setPhase('playing');
        // restart timer for current trial
        const tickInterval = speedRef.current / 50;
        let ticks = Math.round((timeLeft / 100) * 50);
        countdownRef.current = setInterval(() => {
            ticks--;
            setTimeLeft((ticks / 50) * 100);
            if (ticks <= 0) {
                clearInterval(countdownRef.current);
                handleAnswer('none');
            }
        }, tickInterval);
    };

    const finishGame = () => {
        clearInterval(countdownRef.current);
        const avgReaction =
            reactionTimes.length > 0
                ? Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length)
                : 0;
        const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

        onFinish({
            score,
            metrics: {
                accuracy,
                avgReaction,
                streak: bestStreak,
                switches,
            },
        });
    };

    useEffect(() => {
        return () => {
            clearInterval(countdownRef.current);
            clearTimeout(timerRef.current);
        };
    }, []);

    // Pre-game
    if (phase === 'pre') {
        return (
            <div className="game-container">
                <div className="game-header">
                    <button className="game-back-btn" onClick={onBack}>←</button>
                    <div className="game-header-title">Traffic Light Sort</div>
                    <div style={{ width: 36 }} />
                </div>
                <div className="pre-game">
                    <div
                        className="pre-game-icon"
                        style={{
                            background: 'var(--domain-executive)15',
                            border: '1px solid var(--domain-executive)30',
                            borderColor: 'rgba(52, 211, 153, 0.2)',
                            backgroundColor: 'rgba(52, 211, 153, 0.08)',
                        }}
                    >
                        🚦
                    </div>
                    <div className="pre-game-title">Traffic Light Sort</div>
                    <div className="pre-game-domain" style={{ color: 'var(--domain-executive)' }}>
                        Executive Function
                    </div>
                    <p className="pre-game-desc">
                        Sort items according to rapidly changing rules. When the rule switches, you must
                        inhibit the old pattern and adapt instantly. {TOTAL_ROUNDS} rounds of increasing speed.
                    </p>
                    <button className="btn btn-primary" onClick={startGame}>
                        Start Training
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="game-container">
            {/* Header */}
            <div className="game-header">
                <button className="game-back-btn" onClick={onBack}>←</button>
                <div className="game-header-title">Traffic Light Sort</div>
                <button className="game-pause-btn" onClick={pause}>⏸</button>
            </div>

            {/* HUD */}
            <div className="score-hud">
                <div className="score-hud-item">
                    <div className="score-hud-label">Score</div>
                    <div className="score-hud-value accent">{score}</div>
                </div>
                <div className="score-hud-item">
                    <div className="score-hud-label">Round</div>
                    <div className="score-hud-value">{round}/{TOTAL_ROUNDS}</div>
                </div>
                <div className="score-hud-item">
                    <div className="score-hud-label">Streak</div>
                    <div className="score-hud-value success">{streak}</div>
                </div>
                <div className="score-hud-item">
                    <div className="score-hud-label">Rule</div>
                    <div className="score-hud-value warning" style={{ fontSize: 10 }}>
                        {RULESETS[currentRuleIndex].id.toUpperCase()}
                    </div>
                </div>
            </div>

            {/* Play Area */}
            <div
                className={`play-area ${feedback === 'correct' ? 'feedback-correct' : feedback === 'incorrect' ? 'feedback-incorrect' : ''}`}
            >
                {/* Timer bar */}
                <div
                    className="timer-bar"
                    style={{
                        width: `${timeLeft}%`,
                        background: timeLeft > 30 ? 'var(--accent)' : 'var(--danger)',
                    }}
                />

                {/* Rule indicator */}
                <div
                    style={{
                        position: 'absolute',
                        top: 16,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        fontFamily: "'IBM Plex Mono', monospace",
                        fontSize: 10,
                        fontWeight: 600,
                        letterSpacing: '0.15em',
                        textTransform: 'uppercase',
                        color: 'var(--warning)',
                        background: 'var(--warning-dim)',
                        padding: '4px 12px',
                        borderRadius: 'var(--r-full)',
                        animation: 'slideDown 0.3s var(--ease-out-expo)',
                    }}
                >
                    {RULESETS[currentRuleIndex].label}
                </div>

                {/* Stimulus */}
                <div
                    style={{
                        fontFamily: "'Syne', sans-serif",
                        fontSize: 'clamp(72px, 15vw, 120px)',
                        fontWeight: 800,
                        color: 'var(--text)',
                        transition: 'transform 0.1s',
                        userSelect: 'none',
                        lineHeight: 1,
                    }}
                >
                    {currentItem}
                </div>

                {/* Answer buttons */}
                <div
                    style={{
                        display: 'flex',
                        width: '100%',
                        justifyContent: 'space-between',
                        padding: '0 20px',
                        marginTop: 'auto',
                        marginBottom: 24,
                        gap: 16,
                    }}
                >
                    <button
                        className="btn btn-game btn-left"
                        style={{ flex: 1 }}
                        onClick={() => handleAnswer('left')}
                    >
                        {RULESETS[currentRuleIndex].leftLabel}
                    </button>
                    <button
                        className="btn btn-game btn-right"
                        style={{ flex: 1 }}
                        onClick={() => handleAnswer('right')}
                    >
                        {RULESETS[currentRuleIndex].rightLabel}
                    </button>
                </div>

                {/* Pause overlay */}
                {phase === 'paused' && (
                    <div className="pause-overlay">
                        <div className="pause-title">Paused</div>
                        <div className="pause-actions">
                            <button className="btn btn-primary" onClick={resume}>
                                Resume
                            </button>
                            <button className="btn btn-secondary" onClick={onBack}>
                                Quit to Hub
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
