import React, { useState, useEffect, useRef, useCallback } from 'react';

const MAX_LEVELS = 10;

export default function SpatialSequenceRecall({ onBack, onFinish }) {
    const [phase, setPhase] = useState('pre'); // 'pre' | 'playing' | 'paused'
    const [score, setScore] = useState(0);
    const [gridSize, setGridSize] = useState(3);
    const [sequence, setSequence] = useState([]);
    const [userSequence, setUserSequence] = useState([]);
    const [activeSquare, setActiveSquare] = useState(null);
    const [gameState, setGameState] = useState('waiting'); // 'showing' | 'input' | 'feedback'
    const [level, setLevel] = useState(1);
    const [feedback, setFeedback] = useState(null);

    // Metrics
    const [perfectRounds, setPerfectRounds] = useState(0);
    const [maxLevel, setMaxLevel] = useState(1);
    const [totalAttempts, setTotalAttempts] = useState(0);
    const [correctAttempts, setCorrectAttempts] = useState(0);
    const [responseTimes, setResponseTimes] = useState([]);
    const inputStartRef = useRef(null);
    const intervalRef = useRef(null);

    const generateSequence = (length, size) => {
        const newSeq = [];
        for (let i = 0; i < length; i++) {
            let next;
            do {
                next = Math.floor(Math.random() * (size * size));
            } while (newSeq.length > 0 && newSeq[newSeq.length - 1] === next);
            newSeq.push(next);
        }
        return newSeq;
    };

    const startGame = () => {
        setPhase('playing');
        setScore(0);
        setLevel(1);
        setGridSize(3);
        setPerfectRounds(0);
        setMaxLevel(1);
        setTotalAttempts(0);
        setCorrectAttempts(0);
        setResponseTimes([]);
        setTimeout(() => startLevel(3, 3), 300);
    };

    const startLevel = useCallback((seqLength, size) => {
        const seq = generateSequence(seqLength, size);
        setSequence(seq);
        setUserSequence([]);
        setGameState('showing');
        setFeedback(null);

        let step = 0;
        intervalRef.current = setInterval(() => {
            if (step < seq.length) {
                setActiveSquare(seq[step]);
                setTimeout(() => setActiveSquare(null), 450);
                step++;
            } else {
                clearInterval(intervalRef.current);
                setGameState('input');
                inputStartRef.current = Date.now();
            }
        }, 800);
    }, []);

    const handleSquareClick = (index) => {
        if (gameState !== 'input' || phase === 'paused') return;

        setActiveSquare(index);
        setTimeout(() => setActiveSquare(null), 150);

        const newUserSeq = [...userSequence, index];
        setUserSequence(newUserSeq);
        setTotalAttempts((t) => t + 1);

        const currentStep = newUserSeq.length - 1;
        if (newUserSeq[currentStep] !== sequence[currentStep]) {
            // Wrong
            setFeedback('incorrect');
            setGameState('feedback');

            if (level >= MAX_LEVELS) {
                setTimeout(() => finishGame(), 1000);
                return;
            }

            setTimeout(() => {
                const nextLen = Math.max(3, sequence.length - 1);
                setLevel((l) => l + 1);
                startLevel(nextLen, gridSize);
            }, 1000);
        } else {
            setCorrectAttempts((c) => c + 1);
            if (newUserSeq.length === sequence.length) {
                // Complete
                const responseTime = inputStartRef.current ? Date.now() - inputStartRef.current : 0;
                setResponseTimes((t) => [...t, responseTime]);
                setPerfectRounds((p) => p + 1);

                const levelScore = 20 * sequence.length;
                setScore((s) => s + levelScore);
                setFeedback('correct');
                setGameState('feedback');

                const nextLevel = level + 1;
                setMaxLevel((m) => Math.max(m, nextLevel));

                if (nextLevel > MAX_LEVELS) {
                    setTimeout(() => finishGame(), 1000);
                    return;
                }

                setTimeout(() => {
                    const nextLen = sequence.length + 1;
                    const nextSize = nextLen > 5 ? 4 : nextLen > 8 ? 5 : gridSize;
                    setGridSize(nextSize);
                    setLevel(nextLevel);
                    startLevel(nextLen, nextSize);
                }, 1000);
            }
        }
    };

    const finishGame = () => {
        clearInterval(intervalRef.current);
        const accuracy = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;
        const avgTime =
            responseTimes.length > 0
                ? Math.round(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length)
                : 0;

        onFinish({
            score,
            metrics: {
                accuracy,
                maxLevel,
                streak: perfectRounds,
                avgTime,
            },
        });
    };

    const pause = () => {
        clearInterval(intervalRef.current);
        setPhase('paused');
    };

    const resume = () => {
        setPhase('playing');
        if (gameState === 'showing') {
            // Restart the showing sequence from current state
            startLevel(sequence.length, gridSize);
        }
    };

    useEffect(() => {
        return () => clearInterval(intervalRef.current);
    }, []);

    // Pre-game
    if (phase === 'pre') {
        return (
            <div className="game-container">
                <div className="game-header">
                    <button className="game-back-btn" onClick={onBack}>←</button>
                    <div className="game-header-title">Spatial Recall</div>
                    <div style={{ width: 36 }} />
                </div>
                <div className="pre-game">
                    <div
                        className="pre-game-icon"
                        style={{
                            backgroundColor: 'rgba(129, 140, 248, 0.08)',
                            borderColor: 'rgba(129, 140, 248, 0.2)',
                            border: '1px solid rgba(129, 140, 248, 0.2)',
                        }}
                    >
                        🧩
                    </div>
                    <div className="pre-game-title">Spatial Recall</div>
                    <div className="pre-game-domain" style={{ color: 'var(--domain-memory)' }}>
                        Memory
                    </div>
                    <p className="pre-game-desc">
                        Watch the sequence of highlighted tiles, then replicate the exact pattern from memory.
                        Sequences grow longer as you progress through {MAX_LEVELS} levels.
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
                <div className="game-header-title">Spatial Recall</div>
                <button className="game-pause-btn" onClick={pause}>⏸</button>
            </div>

            <div className="score-hud">
                <div className="score-hud-item">
                    <div className="score-hud-label">Score</div>
                    <div className="score-hud-value accent">{score}</div>
                </div>
                <div className="score-hud-item">
                    <div className="score-hud-label">Level</div>
                    <div className="score-hud-value">{level}/{MAX_LEVELS}</div>
                </div>
                <div className="score-hud-item">
                    <div className="score-hud-label">Seq</div>
                    <div className="score-hud-value warning">{sequence.length}</div>
                </div>
                <div className="score-hud-item">
                    <div className="score-hud-label">Status</div>
                    <div className="score-hud-value" style={{
                        fontSize: 10,
                        color: gameState === 'input' ? 'var(--success)' : 'var(--text-muted)',
                    }}>
                        {gameState === 'showing' ? 'WATCH' : gameState === 'input' ? 'GO!' : '...'}
                    </div>
                </div>
            </div>

            <div
                className={`play-area ${feedback === 'correct' ? 'feedback-correct' : feedback === 'incorrect' ? 'feedback-incorrect' : ''}`}
            >
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
                        gap: 10,
                        width: '80%',
                        maxWidth: 280,
                        aspectRatio: '1',
                        margin: 'auto',
                    }}
                >
                    {Array.from({ length: gridSize * gridSize }).map((_, i) => (
                        <div
                            key={i}
                            onClick={() => handleSquareClick(i)}
                            style={{
                                background:
                                    activeSquare === i
                                        ? 'var(--domain-memory)'
                                        : 'rgba(129, 140, 248, 0.08)',
                                borderRadius: 'var(--r-sm)',
                                cursor: gameState === 'input' ? 'pointer' : 'default',
                                transition: 'all 0.15s var(--ease-smooth)',
                                boxShadow:
                                    activeSquare === i
                                        ? '0 0 24px rgba(129, 140, 248, 0.5)'
                                        : 'none',
                                border: `1px solid ${activeSquare === i ? 'rgba(129, 140, 248, 0.6)' : 'rgba(129, 140, 248, 0.1)'}`,
                                transform: activeSquare === i ? 'scale(0.95)' : 'scale(1)',
                            }}
                        />
                    ))}
                </div>

                {/* Sequence progress dots */}
                {gameState === 'input' && (
                    <div style={{
                        display: 'flex',
                        gap: 6,
                        marginTop: 16,
                        justifyContent: 'center',
                    }}>
                        {sequence.map((_, i) => (
                            <div
                                key={i}
                                style={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: '50%',
                                    background: i < userSequence.length
                                        ? 'var(--domain-memory)'
                                        : 'var(--border)',
                                    transition: 'background 0.2s',
                                }}
                            />
                        ))}
                    </div>
                )}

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
