import React, { useEffect, useState } from 'react';

const GAMES = [
    {
        id: 'sort',
        title: 'Traffic Light Sort',
        domain: 'Executive Function',
        domainColor: 'var(--domain-executive)',
        icon: '🚦',
        desc: 'Rapidly switch sorting rules — train cognitive flexibility and inhibition under time pressure.',
        metrics: ['Flexibility', 'Speed'],
    },
    {
        id: 'sequence',
        title: 'Spatial Recall',
        domain: 'Memory',
        domainColor: 'var(--domain-memory)',
        icon: '🧩',
        desc: 'Memorize and replicate spatial patterns of increasing complexity on a growing grid.',
        metrics: ['Working Memory', 'Visual'],
    },
    {
        id: 'trail',
        title: 'Distractor Trail',
        domain: 'Attention',
        domainColor: 'var(--domain-attention)',
        icon: '🎯',
        desc: 'Maintain focus on your target path while ignoring increasingly chaotic visual distractors.',
        metrics: ['Selective Attn', 'Sustained'],
    },
    {
        id: 'rotation',
        title: 'Mental Rotation',
        domain: 'Visuospatial',
        domainColor: 'var(--domain-visuospatial)',
        icon: '🔄',
        desc: 'Rapidly determine if rotated 3D shapes are identical or mirror-images of each other.',
        metrics: ['Spatial', 'Processing'],
    },
];

export default function Hub({ onSelectGame, gameHistory }) {
    const [bpiAnimated, setBpiAnimated] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setBpiAnimated(true), 400);
        return () => clearTimeout(timer);
    }, []);

    // Calculate BPI from game history
    const totalGames = Object.values(gameHistory).reduce((sum, arr) => sum + arr.length, 0);
    const avgScore = totalGames > 0
        ? Math.round(
            Object.values(gameHistory)
                .flat()
                .reduce((sum, g) => sum + (g.score || 0), 0) / totalGames
        )
        : 0;
    const bpi = Math.min(100, Math.round(avgScore / 3));

    // Domain scores
    const domainScores = {
        executive: getAvgDomain(gameHistory, 'sort'),
        memory: getAvgDomain(gameHistory, 'sequence'),
        attention: getAvgDomain(gameHistory, 'trail'),
        visuospatial: getAvgDomain(gameHistory, 'rotation'),
    };

    // BPI ring
    const circumference = 2 * Math.PI * 26;
    const offset = circumference - (bpi / 100) * circumference;

    return (
        <div className="hub">
            <div className="hub-header">
                <h1 className="hub-title">Neuro Games</h1>
                <p className="hub-subtitle">
                    {totalGames === 0
                        ? 'Begin your cognitive training journey'
                        : `${totalGames} session${totalGames !== 1 ? 's' : ''} completed`}
                </p>
            </div>

            {/* Brain Performance Index */}
            <div className="bpi-card">
                <div className="bpi-ring">
                    <svg viewBox="0 0 56 56">
                        <circle className="bpi-ring-bg" cx="28" cy="28" r="26" />
                        <circle
                            className="bpi-ring-fill"
                            cx="28" cy="28" r="26"
                            style={{ strokeDashoffset: bpiAnimated ? offset : circumference }}
                        />
                    </svg>
                    <div className="bpi-value">{bpi}</div>
                </div>
                <div className="bpi-info">
                    <div className="bpi-label">Brain Performance Index</div>
                    <div className="bpi-title">
                        {bpi === 0 ? 'Ready to Start' : bpi < 30 ? 'Getting Warmed Up' : bpi < 60 ? 'Making Progress' : bpi < 80 ? 'Sharp Mind' : 'Peak Performance'}
                    </div>
                    <div className="domain-bars">
                        <div className="domain-bar">
                            <div className="domain-bar-fill" style={{
                                width: bpiAnimated ? `${domainScores.executive}%` : '0%',
                                background: 'var(--domain-executive)',
                            }} />
                        </div>
                        <div className="domain-bar">
                            <div className="domain-bar-fill" style={{
                                width: bpiAnimated ? `${domainScores.memory}%` : '0%',
                                background: 'var(--domain-memory)',
                            }} />
                        </div>
                        <div className="domain-bar">
                            <div className="domain-bar-fill" style={{
                                width: bpiAnimated ? `${domainScores.attention}%` : '0%',
                                background: 'var(--domain-attention)',
                            }} />
                        </div>
                        <div className="domain-bar">
                            <div className="domain-bar-fill" style={{
                                width: bpiAnimated ? `${domainScores.visuospatial}%` : '0%',
                                background: 'var(--domain-visuospatial)',
                            }} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Games */}
            <div className="section-label">Cognitive Training</div>
            <div className="game-cards">
                {GAMES.map((game) => {
                    const history = gameHistory[game.id] || [];
                    const bestScore = history.length > 0
                        ? Math.max(...history.map((h) => h.score))
                        : null;

                    return (
                        <div
                            key={game.id}
                            className="game-card"
                            onClick={() => onSelectGame(game.id)}
                            style={{ '--card-accent': game.domainColor }}
                        >
                            <div
                                style={{
                                    content: '',
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    right: 0,
                                    height: '3px',
                                    background: `linear-gradient(90deg, ${game.domainColor}, transparent)`,
                                    borderRadius: 'var(--r-lg) var(--r-lg) 0 0',
                                    opacity: 0.6,
                                }}
                            />
                            <div className="game-card-header">
                                <div
                                    className="game-card-icon"
                                    style={{
                                        background: `${game.domainColor}15`,
                                        border: `1px solid ${game.domainColor}30`,
                                    }}
                                >
                                    {game.icon}
                                </div>
                                <div className="game-card-meta">
                                    <div className="game-card-title">{game.title}</div>
                                    <div className="game-card-domain" style={{ color: game.domainColor }}>
                                        {game.domain}
                                    </div>
                                </div>
                            </div>
                            <div className="game-card-desc">{game.desc}</div>
                            <div className="game-card-footer">
                                <div className="game-card-stat">
                                    {bestScore !== null ? (
                                        <>
                                            <span>Best:</span>
                                            <span className="game-card-stat-val">{bestScore}</span>
                                        </>
                                    ) : (
                                        <span>Not played yet</span>
                                    )}
                                </div>
                                <div className="game-card-play">
                                    Play
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="9 18 15 12 9 6" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function getAvgDomain(history, gameId) {
    const games = history[gameId] || [];
    if (games.length === 0) return 0;
    const avg = games.reduce((s, g) => s + (g.score || 0), 0) / games.length;
    return Math.min(100, Math.round(avg / 2.5));
}
