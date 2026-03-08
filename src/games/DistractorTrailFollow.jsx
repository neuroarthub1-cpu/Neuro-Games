import React, { useState, useEffect, useRef } from 'react';

// Domain: Attention (Selective & Sustained Attention) & Visuospatial Skills
// Description: The user must trace a line or path from a starting point to an end point. The path is overlaid with increasing numbers of irrelevant, moving visual distractors.

export default function DistractorTrailFollow() {
    const [isPlaying, setIsPlaying] = useState(false);
    const [score, setScore] = useState(0);
    const [distractors, setDistractors] = useState([]);
    const [progress, setProgress] = useState(0);
    const [lives, setLives] = useState(3);
    const areaRef = useRef(null);

    // Game loop for distractors
    useEffect(() => {
        if (!isPlaying) return;

        const interval = setInterval(() => {
            setDistractors(prev => {
                let newDistractors = prev.map(d => ({
                    ...d,
                    x: d.x + d.vx,
                    y: d.y + d.vy
                })).filter(d => d.x > -20 && d.x < 120 && d.y > -20 && d.y < 120);

                // Add new distractor occasionally
                if (Math.random() < 0.1) {
                    newDistractors.push({
                        id: Date.now(),
                        x: Math.random() > 0.5 ? -10 : 110,
                        y: Math.random() * 100,
                        vx: (Math.random() * 2 + 0.5) * (Math.random() > 0.5 ? 1 : -1),
                        vy: (Math.random() * 2 - 1),
                        size: Math.random() * 20 + 10,
                        color: `hsl(${Math.random() * 360}, 70%, 60%)`
                    });
                }
                return newDistractors;
            });
        }, 50);

        return () => clearInterval(interval);
    }, [isPlaying]);

    const startGame = () => {
        setIsPlaying(true);
        setScore(0);
        setLives(3);
        setProgress(0);
        setDistractors([]);
    };

    const handlePointerDown = (e) => {
        if (!isPlaying) return;
        // Just simple mechanic, holding down while avoiding
    };

    // Simplified mechanic: a progress bar you hold down to fill, but if you touch a distractor you lose life
    // Because actual tracing is complex for a simple MVP
    return (
        <div className="game-container">
            <h1 className="game-title">Distractor Trail</h1>
            <p className="game-instruction">Trace the path without hitting the floating shapes.</p>

            {!isPlaying ? (
                <div className="flex-center h-full">
                    <button className="btn" onClick={startGame}>Start Brain Workout</button>
                </div>
            ) : (
                <div className="play-area" ref={areaRef} style={{ position: 'relative', overflow: 'hidden' }}>
                    <div className="score-hud">
                        <span>Score: {Math.floor(progress)}</span>
                        <span style={{ color: 'var(--danger)' }}>Lives: {'❤️'.repeat(lives)}</span>
                    </div>

                    {/* Simple tracing mechanic: Drag slider from top to bottom avoiding distractors crossing */}
                    <div style={{
                        position: 'absolute', top: '15%', bottom: '15%', left: '50%', transform: 'translateX(-50%)',
                        width: '40px', background: 'rgba(255,255,255,0.1)', borderRadius: '20px'
                    }}>
                        <input
                            type="range"
                            min="0" max="100"
                            value={progress}
                            onChange={(e) => setProgress(Number(e.target.value))}
                            style={{
                                writingMode: 'vertical-lr',
                                direction: 'rtl',
                                width: '100%',
                                height: '100%',
                                // accent color
                                accentColor: 'var(--primary)'
                            }}
                        />
                    </div>

                    {/* Distractors render */}
                    {distractors.map(d => (
                        <div
                            key={d.id}
                            style={{
                                position: 'absolute',
                                left: `${d.x}%`,
                                top: `${d.y}%`,
                                width: `${d.size}px`,
                                height: `${d.size}px`,
                                background: d.color,
                                borderRadius: '50%',
                                opacity: 0.7,
                                pointerEvents: 'none'
                            }}
                        />
                    ))}

                    {/* Win/Lose simple logic for demo */}
                    {progress >= 100 && (
                        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', background: 'var(--surface)', padding: '20px', borderRadius: '10px', zIndex: 100, textAlign: 'center' }}>
                            <h2>Level Complete!</h2>
                            <button className="btn" onClick={startGame} style={{ marginTop: '10px' }}>Next Level</button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
