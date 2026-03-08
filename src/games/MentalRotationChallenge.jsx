import React, { useState, useEffect } from 'react';

// Domain: Visuospatial Skills (Spatial Rotation)
// Description: Two abstract 3D objects are shown. One is rotated compared to the other. The user must quickly decide if the objects are identical or mirror-images of each other. 

const shapes = [
    'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)', // Pentagon
    'polygon(20% 0%, 80% 0%, 100% 100%, 0% 100%)',          // Trapezoid
    'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',          // Diamond
    'polygon(0% 15%, 15% 15%, 15% 0%, 85% 0%, 85% 15%, 100% 15%, 100% 85%, 85% 85%, 85% 100%, 15% 100%, 15% 85%, 0% 85%)' // Cross
];

export default function MentalRotationChallenge() {
    const [isPlaying, setIsPlaying] = useState(false);
    const [score, setScore] = useState(0);
    const [currentTrial, setCurrentTrial] = useState(null);
    const [feedback, setFeedback] = useState(null);

    const generateTrial = () => {
        const isMirror = Math.random() > 0.5;
        const shapeIdx = Math.floor(Math.random() * shapes.length);
        const rotationBase = Math.floor(Math.random() * 360);
        const rotationDist = Math.floor(Math.random() * 180) + 45; // rotate 45 to 225 deg

        setCurrentTrial({
            shape: shapes[shapeIdx],
            rotA: rotationBase,
            rotB: rotationBase + rotationDist,
            isMirror
        });
        setFeedback(null);
    };

    const startGame = () => {
        setIsPlaying(true);
        setScore(0);
        generateTrial();
    };

    const handleAnswer = (answerMirror) => {
        if (answerMirror === currentTrial.isMirror) {
            setScore(s => s + 50);
            setFeedback('correct');
        } else {
            setScore(s => Math.max(0, s - 20));
            setFeedback('incorrect');
        }

        setTimeout(() => {
            generateTrial();
        }, 600);
    };

    return (
        <div className="game-container">
            <h1 className="game-title">Mental Rotation</h1>
            <p className="game-instruction">Are these shapes identical or mirrored?</p>

            {!isPlaying ? (
                <div className="flex-center h-full">
                    <button className="btn" onClick={startGame}>Start Brain Workout</button>
                </div>
            ) : (
                <div className="play-area" style={{ background: feedback === 'correct' ? 'rgba(74, 222, 128, 0.1)' : feedback === 'incorrect' ? 'rgba(248, 113, 113, 0.1)' : 'var(--surface)' }}>
                    <div className="score-hud">
                        <span>Score: {score}</span>
                    </div>

                    {currentTrial && (
                        <div style={{ display: 'flex', gap: '40px', marginTop: '40px' }}>
                            {/* Left Object */}
                            <div style={{
                                width: '120px', height: '120px',
                                background: 'linear-gradient(135deg, var(--primary), #a855f7)',
                                clipPath: currentTrial.shape,
                                transform: `rotate(${currentTrial.rotA}deg)`
                            }} />

                            {/* Right Object */}
                            <div style={{
                                width: '120px', height: '120px',
                                background: 'linear-gradient(135deg, var(--secondary), #eab308)',
                                clipPath: currentTrial.shape,
                                transform: `rotate(${currentTrial.rotB}deg) ${currentTrial.isMirror ? 'scaleX(-1)' : ''}`
                            }} />
                        </div>
                    )}

                    <div style={{ display: 'flex', width: '100%', justifyContent: 'center', gap: '20px', marginTop: 'auto', marginBottom: '40px' }}>
                        <button className="btn" style={{ width: '140px' }} onClick={() => handleAnswer(false)}>
                            Identical
                        </button>
                        <button className="btn" style={{ width: '140px', background: 'var(--surface)', border: '2px solid var(--text-muted)' }} onClick={() => handleAnswer(true)}>
                            Mirrored
                        </button>
                    </div>

                </div>
            )}
        </div>
    );
}
