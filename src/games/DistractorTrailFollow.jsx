import React, { useState, useEffect, useRef, useCallback } from 'react';

const GAME_DURATION = 30; // seconds

export default function DistractorTrailFollow({ onBack, onFinish }) {
    const [phase, setPhase] = useState('pre'); // 'pre' | 'playing' | 'paused'
    const [score, setScore] = useState(0);
    const [distractors, setDistractors] = useState([]);
    const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
    const [level, setLevel] = useState(1);
    const [focusActive, setFocusActive] = useState(false);
    const [hitCount, setHitCount] = useState(0);
    const [dodgeCount, setDodgeCount] = useState(0);
    const [totalDistr, setTotalDistr] = useState(0);
    const [focusDuration, setFocusDuration] = useState(0);

    const areaRef = useRef(null);
    const gameLoopRef = useRef(null);
    const timerRef = useRef(null);
    const focusStartRef = useRef(null);
    const cursorPosRef = useRef({ x: 50, y: 50 });

    const startGame = () => {
        setPhase('playing');
        setScore(0);
        setTimeLeft(GAME_DURATION);
        setLevel(1);
        setDistractors([]);
        setHitCount(0);
        setDodgeCount(0);
        setTotalDistr(0);
        setFocusDuration(0);
        setFocusActive(false);
        startLoops();
    };

    const startLoops = () => {
        // Game loop
        gameLoopRef.current = setInterval(() => {
            setDistractors((prev) => {
                let updated = prev
                    .map((d) => ({
                        ...d,
                        x: d.x + d.vx,
                        y: d.y + d.vy,
                    }))
                    .filter((d) => d.x > -15 && d.x < 115 && d.y > -15 && d.y < 115);

                // Spawn new distractors
                if (Math.random() < 0.12) {
                    setTotalDistr((t) => t + 1);
                    updated.push({
                        id: Date.now() + Math.random(),
                        x: Math.random() > 0.5 ? -8 : 108,
                        y: Math.random() * 100,
                        vx: (Math.random() * 1.5 + 0.5) * (Math.random() > 0.5 ? 1 : -1),
                        vy: Math.random() * 1 - 0.5,
                        size: Math.random() * 18 + 12,
                        shape: Math.random() > 0.5 ? 'circle' : 'diamond',
                        hue: Math.random() * 360,
                    });
                }

                return updated;
            });

            // Score for holding focus
            setFocusActive((active) => {
                if (active) {
                    setScore((s) => s + 1);
                    setFocusDuration((d) => d + 1);
                }
                return active;
            });
        }, 50);

        // Timer countdown
        timerRef.current = setInterval(() => {
            setTimeLeft((t) => {
                if (t <= 1) {
                    finishGame();
                    return 0;
                }

                // Level up every 10 seconds
                if ((GAME_DURATION - t + 1) % 10 === 0) {
                    setLevel((l) => l + 1);
                }

                return t - 1;
            });
        }, 1000);
    };

    const finishGame = useCallback(() => {
        clearInterval(gameLoopRef.current);
        clearInterval(timerRef.current);

        // Calculate final score using refs would be complex,
        // so we use a callback pattern
        setScore((currentScore) => {
            setHitCount((currentHits) => {
                setDodgeCount((currentDodges) => {
                    setFocusDuration((currentFocus) => {
                        setLevel((currentLevel) => {
                            onFinish({
                                score: currentScore,
                                metrics: {
                                    accuracy: Math.round((currentFocus / (GAME_DURATION * 20)) * 100),
                                    focusTime: `${Math.round(currentFocus / 20)}s`,
                                    distractors: currentDodges,
                                    level: currentLevel,
                                },
                            });
                            return currentLevel;
                        });
                        return currentFocus;
                    });
                    return currentDodges;
                });
                return currentHits;
            });
            return currentScore;
        });
    }, [onFinish]);

    const handleFocusStart = () => {
        setFocusActive(true);
        focusStartRef.current = Date.now();
    };

    const handleFocusEnd = () => {
        setFocusActive(false);
    };

    const pause = () => {
        clearInterval(gameLoopRef.current);
        clearInterval(timerRef.current);
        setPhase('paused');
    };

    const resume = () => {
        setPhase('playing');
        startLoops();
    };

    useEffect(() => {
        return () => {
            clearInterval(gameLoopRef.current);
            clearInterval(timerRef.current);
        };
    }, []);

    // Track dodges: when a distractor passes through center zone without collision  
    useEffect(() => {
        if (phase !== 'playing') return;
        const passed = distractors.filter(
            (d) => (d.x < -10 || d.x > 110) && Math.abs(d.y - 50) < 25
        );
        if (passed.length > 0) {
            setDodgeCount((c) => c + passed.length);
        }
    }, [distractors, phase]);

    // Pre-game
    if (phase === 'pre') {
        return (
            <div className="game-container">
                <div className="game-header">
                    <button className="game-back-btn" onClick={onBack}>←</button>
                    <div className="game-header-title">Distractor Trail</div>
                    <div style={{ width: 36 }} />
                </div>
                <div className="pre-game">
                    <div
                        className="pre-game-icon"
                        style={{
                            backgroundColor: 'rgba(244, 114, 182, 0.08)',
                            borderColor: 'rgba(244, 114, 182, 0.2)',
                            border: '1px solid rgba(244, 114, 182, 0.2)',
                        }}
                    >
                        🎯
                    </div>
                    <div className="pre-game-title">Distractor Trail</div>
                    <div className="pre-game-domain" style={{ color: 'var(--domain-attention)' }}>
                        Attention
                    </div>
                    <p className="pre-game-desc">
                        Hold the focus zone to accumulate points while floating distractors try to break
                        your concentration. Survive {GAME_DURATION} seconds across increasing difficulty.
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
                <div className="game-header-title">Distractor Trail</div>
                <button className="game-pause-btn" onClick={pause}>⏸</button>
            </div>

            <div className="score-hud">
                <div className="score-hud-item">
                    <div className="score-hud-label">Score</div>
                    <div className="score-hud-value accent">{score}</div>
                </div>
                <div className="score-hud-item">
                    <div className="score-hud-label">Time</div>
                    <div className="score-hud-value" style={{
                        color: timeLeft <= 5 ? 'var(--danger)' : 'var(--text)',
                    }}>{timeLeft}s</div>
                </div>
                <div className="score-hud-item">
                    <div className="score-hud-label">Level</div>
                    <div className="score-hud-value warning">{level}</div>
                </div>
                <div className="score-hud-item">
                    <div className="score-hud-label">Focus</div>
                    <div className="score-hud-value" style={{
                        color: focusActive ? 'var(--success)' : 'var(--text-muted)',
                        fontSize: 10,
                    }}>
                        {focusActive ? 'ACTIVE' : 'HOLD'}
                    </div>
                </div>
            </div>

            <div className="play-area" ref={areaRef} style={{ position: 'relative', cursor: 'pointer', touchAction: 'none' }}>
                {/* Timer bar */}
                <div
                    className="timer-bar"
                    style={{
                        width: `${(timeLeft / GAME_DURATION) * 100}%`,
                        background: timeLeft > 5 ? 'var(--domain-attention)' : 'var(--danger)',
                    }}
                />

                {/* Focus target zone */}
                <div
                    onPointerDown={handleFocusStart}
                    onPointerUp={handleFocusEnd}
                    onPointerLeave={handleFocusEnd}
                    style={{
                        width: 80,
                        height: 80,
                        borderRadius: '50%',
                        background: focusActive
                            ? 'radial-gradient(circle, rgba(244, 114, 182, 0.3) 0%, rgba(244, 114, 182, 0.05) 70%)'
                            : 'radial-gradient(circle, rgba(244, 114, 182, 0.1) 0%, transparent 70%)',
                        border: `2px solid ${focusActive ? 'var(--domain-attention)' : 'rgba(244, 114, 182, 0.3)'}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s var(--ease-smooth)',
                        boxShadow: focusActive
                            ? '0 0 40px rgba(244, 114, 182, 0.3), inset 0 0 20px rgba(244, 114, 182, 0.1)'
                            : 'none',
                        transform: focusActive ? 'scale(1.05)' : 'scale(1)',
                        zIndex: 10,
                        userSelect: 'none',
                    }}
                >
                    <div style={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        background: focusActive ? 'var(--domain-attention)' : 'rgba(244, 114, 182, 0.4)',
                        transition: 'all 0.2s',
                        boxShadow: focusActive ? '0 0 12px var(--domain-attention)' : 'none',
                    }} />
                </div>

                {/* Instruction text */}
                {!focusActive && (
                    <div style={{
                        position: 'absolute',
                        bottom: 24,
                        fontFamily: "'IBM Plex Mono', monospace",
                        fontSize: 11,
                        color: 'var(--text-muted)',
                        letterSpacing: '0.08em',
                    }}>
                        Hold the target to score
                    </div>
                )}

                {/* Distractors */}
                {distractors.map((d) => (
                    <div
                        key={d.id}
                        style={{
                            position: 'absolute',
                            left: `${d.x}%`,
                            top: `${d.y}%`,
                            width: d.size,
                            height: d.size,
                            background: `hsla(${d.hue}, 60%, 55%, 0.6)`,
                            borderRadius: d.shape === 'circle' ? '50%' : '4px',
                            transform: d.shape === 'diamond' ? 'rotate(45deg)' : 'none',
                            pointerEvents: 'none',
                            transition: 'none',
                            filter: `blur(${d.size > 25 ? 1 : 0}px)`,
                        }}
                    />
                ))}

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
