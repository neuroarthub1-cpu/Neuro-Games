import React, { useState, useEffect, useRef, useCallback } from 'react';

const SHAPES = [
    'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)', // Pentagon
    'polygon(20% 0%, 80% 0%, 100% 100%, 0% 100%)',           // Trapezoid
    'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',           // Diamond
    'polygon(0% 15%, 15% 15%, 15% 0%, 85% 0%, 85% 15%, 100% 15%, 100% 85%, 85% 85%, 85% 100%, 15% 100%, 15% 85%, 0% 85%)', // Cross
    'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)', // Hexagon
];

const TOTAL_TRIALS = 15;

export default function MentalRotationChallenge({ onBack, onFinish }) {
    const [phase, setPhase] = useState('pre');
    const [score, setScore] = useState(0);
    const [trial, setTrial] = useState(0);
    const [currentTrial, setCurrentTrial] = useState(null);
    const [feedback, setFeedback] = useState(null);
    const [timeLeft, setTimeLeft] = useState(100);

    // Metrics
    const [correct, setCorrect] = useState(0);
    const [streak, setStreak] = useState(0);
    const [bestStreak, setBestStreak] = useState(0);
    const [reactionTimes, setReactionTimes] = useState([]);
    const trialStartRef = useRef(null);
    const countdownRef = useRef(null);
    const speedRef = useRef(5000);

    const generateTrial = () => {
        const isMirror = Math.random() > 0.5;
        const shapeIdx = Math.floor(Math.random() * SHAPES.length);
        const rotationBase = Math.floor(Math.random() * 360);
        const rotationDist = Math.floor(Math.random() * 180) + 45;

        setCurrentTrial({
            shape: SHAPES[shapeIdx],
            rotA: rotationBase,
            rotB: rotationBase + rotationDist,
            isMirror,
        });
        setFeedback(null);
        setTimeLeft(100);
        trialStartRef.current = Date.now();

        // Start timer
        clearInterval(countdownRef.current);
        const tickInterval = speedRef.current / 50;
        let ticks = 50;
        countdownRef.current = setInterval(() => {
            ticks--;
            setTimeLeft((ticks / 50) * 100);
            if (ticks <= 0) {
                clearInterval(countdownRef.current);
                handleAnswer(null);
            }
        }, tickInterval);
    };

    const startGame = () => {
        setPhase('playing');
        setScore(0);
        setTrial(0);
        setCorrect(0);
        setStreak(0);
        setBestStreak(0);
        setReactionTimes([]);
        speedRef.current = 5000;
        setTimeout(() => {
            setTrial(1);
            generateTrial();
        }, 300);
    };

    const handleAnswer = useCallback(
        (answerMirror) => {
            clearInterval(countdownRef.current);
            const reactionTime = trialStartRef.current ? Date.now() - trialStartRef.current : 0;

            if (currentTrial && answerMirror === currentTrial.isMirror) {
                setScore((s) => s + 50);
                setCorrect((c) => c + 1);
                setFeedback('correct');
                setStreak((s) => {
                    const next = s + 1;
                    setBestStreak((b) => Math.max(b, next));
                    return next;
                });
                speedRef.current = Math.max(2000, speedRef.current - 150);
                if (reactionTime > 0) setReactionTimes((t) => [...t, reactionTime]);
            } else {
                setScore((s) => Math.max(0, s - 20));
                setFeedback('incorrect');
                setStreak(0);
            }

            const nextTrial = trial + 1;
            if (nextTrial > TOTAL_TRIALS) {
                setTimeout(() => finishGame(), 500);
                return;
            }

            setTimeout(() => {
                setTrial(nextTrial);
                generateTrial();
            }, 500);
        },
        [currentTrial, trial]
    );

    const finishGame = () => {
        clearInterval(countdownRef.current);
        const avgReaction =
            reactionTimes.length > 0
                ? Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length)
                : 0;
        const accuracy = trial > 0 ? Math.round((correct / trial) * 100) : 0;

        onFinish({
            score,
            metrics: {
                accuracy,
                avgReaction,
                streak: bestStreak,
                trials: trial,
            },
        });
    };

    const pause = () => {
        clearInterval(countdownRef.current);
        setPhase('paused');
    };

    const resume = () => {
        setPhase('playing');
        const tickInterval = speedRef.current / 50;
        let ticks = Math.round((timeLeft / 100) * 50);
        countdownRef.current = setInterval(() => {
            ticks--;
            setTimeLeft((ticks / 50) * 100);
            if (ticks <= 0) {
                clearInterval(countdownRef.current);
                handleAnswer(null);
            }
        }, tickInterval);
    };

    useEffect(() => {
        return () => clearInterval(countdownRef.current);
    }, []);

    // Pre-game
    if (phase === 'pre') {
        return (
            <div className="game-container">
                <div className="game-header">
                    <button className="game-back-btn" onClick={onBack}>←</button>
                    <div className="game-header-title">Mental Rotation</div>
                    <div style={{ width: 36 }} />
                </div>
                <div className="pre-game">
                    <div
                        className="pre-game-icon"
                        style={{
                            backgroundColor: 'rgba(251, 146, 60, 0.08)',
                            borderColor: 'rgba(251, 146, 60, 0.2)',
                            border: '1px solid rgba(251, 146, 60, 0.2)',
                        }}
                    >
                        🔄
                    </div>
                    <div className="pre-game-title">Mental Rotation</div>
                    <div className="pre-game-domain" style={{ color: 'var(--domain-visuospatial)' }}>
                        Visuospatial
                    </div>
                    <p className="pre-game-desc">
                        Two shapes are shown with different rotations. Decide quickly whether they are
                        identical or mirror-images. {TOTAL_TRIALS} trials with decreasing time limits.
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
            <div className="game-header">
                <button className="game-back-btn" onClick={onBack}>←</button>
                <div className="game-header-title">Mental Rotation</div>
                <button className="game-pause-btn" onClick={pause}>⏸</button>
            </div>

            <div className="score-hud">
                <div className="score-hud-item">
                    <div className="score-hud-label">Score</div>
                    <div className="score-hud-value accent">{score}</div>
                </div>
                <div className="score-hud-item">
                    <div className="score-hud-label">Trial</div>
                    <div className="score-hud-value">{trial}/{TOTAL_TRIALS}</div>
                </div>
                <div className="score-hud-item">
                    <div className="score-hud-label">Streak</div>
                    <div className="score-hud-value success">{streak}</div>
                </div>
                <div className="score-hud-item">
                    <div className="score-hud-label">Acc</div>
                    <div className="score-hud-value warning">
                        {trial > 0 ? `${Math.round((correct / trial) * 100)}%` : '—'}
                    </div>
                </div>
            </div>

            <div
                className={`play-area ${feedback === 'correct' ? 'feedback-correct' : feedback === 'incorrect' ? 'feedback-incorrect' : ''}`}
            >
                {/* Timer */}
                <div
                    className="timer-bar"
                    style={{
                        width: `${timeLeft}%`,
                        background: timeLeft > 30 ? 'var(--domain-visuospatial)' : 'var(--danger)',
                    }}
                />

                {currentTrial && (
                    <div style={{
                        display: 'flex',
                        gap: 'clamp(24px, 6vw, 48px)',
                        alignItems: 'center',
                        marginBottom: 'auto',
                        marginTop: 'auto',
                    }}>
                        {/* Shape A */}
                        <div style={{ textAlign: 'center' }}>
                            <div style={{
                                width: 'clamp(80px, 18vw, 120px)',
                                height: 'clamp(80px, 18vw, 120px)',
                                background: 'linear-gradient(135deg, var(--accent), #818CF8)',
                                clipPath: currentTrial.shape,
                                transform: `rotate(${currentTrial.rotA}deg)`,
                                transition: 'clip-path 0.3s',
                                filter: 'drop-shadow(0 4px 12px rgba(56, 189, 248, 0.3))',
                            }} />
                        </div>

                        {/* VS indicator */}
                        <div style={{
                            fontFamily: "'IBM Plex Mono', monospace",
                            fontSize: 10,
                            fontWeight: 600,
                            letterSpacing: '0.15em',
                            color: 'var(--text-muted)',
                        }}>
                            VS
                        </div>

                        {/* Shape B */}
                        <div style={{ textAlign: 'center' }}>
                            <div style={{
                                width: 'clamp(80px, 18vw, 120px)',
                                height: 'clamp(80px, 18vw, 120px)',
                                background: 'linear-gradient(135deg, var(--domain-visuospatial), var(--warning))',
                                clipPath: currentTrial.shape,
                                transform: `rotate(${currentTrial.rotB}deg) ${currentTrial.isMirror ? 'scaleX(-1)' : ''}`,
                                transition: 'clip-path 0.3s',
                                filter: 'drop-shadow(0 4px 12px rgba(251, 146, 60, 0.3))',
                            }} />
                        </div>
                    </div>
                )}

                {/* Answer buttons */}
                <div style={{
                    display: 'flex',
                    width: '100%',
                    justifyContent: 'center',
                    gap: 16,
                    padding: '0 20px',
                    marginTop: 'auto',
                    marginBottom: 24,
                }}>
                    <button
                        className="btn btn-game btn-left"
                        style={{ flex: 1, maxWidth: 160 }}
                        onClick={() => handleAnswer(false)}
                    >
                        Identical
                    </button>
                    <button
                        className="btn btn-game btn-right"
                        style={{ flex: 1, maxWidth: 160 }}
                        onClick={() => handleAnswer(true)}
                    >
                        Mirrored
                    </button>
                </div>

                {/* Pause */}
                {phase === 'paused' && (
                    <div className="pause-overlay">
                        <div className="pause-title">Paused</div>
                        <div className="pause-actions">
                            <button className="btn btn-primary" onClick={resume}>Resume</button>
                            <button className="btn btn-secondary" onClick={onBack}>Quit to Hub</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
