import React, { useState, useEffect, useRef } from 'react';

// Domain: Memory (Visual Memory & Working Memory)
// Description: A sequence of targets light up in a grid. The user must correctly replicate the sequence. The number of targets in the sequence and the size of the grid are graded for difficulty.

export default function SpatialSequenceRecall() {
    const [isPlaying, setIsPlaying] = useState(false);
    const [score, setScore] = useState(0);
    const [gridSize, setGridSize] = useState(3); // 3x3 initially
    const [sequence, setSequence] = useState([]);
    const [userSequence, setUserSequence] = useState([]);
    const [activeSquare, setActiveSquare] = useState(null);
    const [gameState, setGameState] = useState('waiting'); // 'waiting', 'showing', 'input', 'feedback'

    const generateSequence = (length, size) => {
        const newSeq = [];
        for (let i = 0; i < length; i++) {
            newSeq.push(Math.floor(Math.random() * (size * size)));
        }
        return newSeq;
    };

    const startGame = () => {
        setIsPlaying(true);
        setScore(0);
        setGridSize(3);
        startLevel(3, 3); // 3 length sequence, 3x3 grid
    };

    const startLevel = (seqLength, size) => {
        const seq = generateSequence(seqLength, size);
        setSequence(seq);
        setUserSequence([]);
        setGameState('showing');

        let step = 0;
        const interval = setInterval(() => {
            if (step < seq.length) {
                setActiveSquare(seq[step]);
                setTimeout(() => setActiveSquare(null), 500);
                step++;
            } else {
                clearInterval(interval);
                setGameState('input');
            }
        }, 1000);
    };

    const handleSquareClick = (index) => {
        if (gameState !== 'input') return;

        setActiveSquare(index);
        setTimeout(() => setActiveSquare(null), 200);

        const newUserSeq = [...userSequence, index];
        setUserSequence(newUserSeq);

        // Check last input
        const currentStep = newUserSeq.length - 1;
        if (newUserSeq[currentStep] !== sequence[currentStep]) {
            // Wrong
            setGameState('feedback');
            setScore(s => Math.max(0, s - 10));
            setTimeout(() => startLevel(Math.max(3, sequence.length - 1), gridSize), 1000); // Easier
        } else if (newUserSeq.length === sequence.length) {
            // Right!
            setGameState('feedback');
            setScore(s => s + 20 * sequence.length);
            setTimeout(() => {
                const nextLen = sequence.length + 1;
                const nextSize = nextLen > 5 ? 4 : gridSize;
                setGridSize(nextSize);
                startLevel(nextLen, nextSize);
            }, 1000);
        }
    };

    return (
        <div className="game-container">
            <h1 className="game-title">Spatial Recall</h1>
            <p className="game-instruction">Repeat the pattern exactly as shown.</p>

            {!isPlaying ? (
                <div className="flex-center h-full">
                    <button className="btn" onClick={startGame}>Start Brain Workout</button>
                </div>
            ) : (
                <div className="play-area">
                    <div className="score-hud">
                        <span>Score: {score}</span>
                        <span style={{ color: gameState === 'input' ? 'var(--success)' : 'var(--text-muted)' }}>
                            {gameState === 'showing' ? 'Watch carefully...' : gameState === 'input' ? 'Your turn!' : ''}
                        </span>
                    </div>

                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
                            gap: '12px',
                            width: '80%',
                            maxWidth: '300px',
                            aspectRatio: '1',
                            marginTop: '40px'
                        }}
                    >
                        {Array.from({ length: gridSize * gridSize }).map((_, i) => (
                            <div
                                key={i}
                                onClick={() => handleSquareClick(i)}
                                style={{
                                    background: activeSquare === i ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
                                    borderRadius: 'var(--radius-sm)',
                                    cursor: gameState === 'input' ? 'pointer' : 'default',
                                    transition: 'background 0.2s',
                                    boxShadow: activeSquare === i ? '0 0 20px var(--primary)' : 'none'
                                }}
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
