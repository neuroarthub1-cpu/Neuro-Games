import React, { useEffect, useState } from 'react';

const GAME_META = {
    sort: {
        title: 'Traffic Light Sort',
        domain: 'Executive Function',
        domainColor: 'var(--domain-executive)',
        icon: '🚦',
        metricLabels: {
            accuracy: 'Accuracy',
            avgReaction: 'Avg Reaction',
            streak: 'Best Streak',
            switches: 'Rule Switches',
        },
    },
    sequence: {
        title: 'Spatial Recall',
        domain: 'Memory',
        domainColor: 'var(--domain-memory)',
        icon: '🧩',
        metricLabels: {
            accuracy: 'Accuracy',
            maxLevel: 'Max Level',
            streak: 'Perfect Rounds',
            avgTime: 'Avg Response',
        },
    },
    trail: {
        title: 'Distractor Trail',
        domain: 'Attention',
        domainColor: 'var(--domain-attention)',
        icon: '🎯',
        metricLabels: {
            accuracy: 'Precision',
            focusTime: 'Focus Duration',
            distractors: 'Distractors Avoided',
            level: 'Level Reached',
        },
    },
    rotation: {
        title: 'Mental Rotation',
        domain: 'Visuospatial',
        domainColor: 'var(--domain-visuospatial)',
        icon: '🔄',
        metricLabels: {
            accuracy: 'Accuracy',
            avgReaction: 'Avg Reaction',
            streak: 'Best Streak',
            trials: 'Total Trials',
        },
    },
};

export default function GameResults({ gameId, results, onPlayAgain, onBackToHub }) {
    const [ringAnimated, setRingAnimated] = useState(false);
    const meta = GAME_META[gameId];

    useEffect(() => {
        const timer = setTimeout(() => setRingAnimated(true), 300);
        return () => clearTimeout(timer);
    }, []);

    const scorePercent = Math.min(100, Math.round((results.score || 0) / 3));
    const circumference = 2 * Math.PI * 60;
    const offset = circumference - (scorePercent / 100) * circumference;

    // Get grade
    const grade = scorePercent >= 90 ? 'S' : scorePercent >= 75 ? 'A' : scorePercent >= 55 ? 'B' : scorePercent >= 35 ? 'C' : 'D';

    const metricEntries = Object.entries(results.metrics || {});

    return (
        <div className="game-container">
            <div className="results-screen">
                <div className="results-header">
                    <div className="results-title">
                        {scorePercent >= 70 ? '🎉 Excellent!' : scorePercent >= 40 ? '👏 Well Done!' : '💪 Keep Training!'}
                    </div>
                    <div className="results-subtitle" style={{ color: meta.domainColor }}>
                        {meta.title} — {meta.domain}
                    </div>
                </div>

                {/* Score Ring */}
                <div className="results-score-ring">
                    <svg viewBox="0 0 128 128">
                        <circle className="results-ring-bg" cx="64" cy="64" r="60" />
                        <circle
                            className="results-ring-fill"
                            cx="64" cy="64" r="60"
                            style={{
                                strokeDashoffset: ringAnimated ? offset : circumference,
                                stroke: meta.domainColor,
                                filter: `drop-shadow(0 0 8px ${meta.domainColor})`,
                            }}
                        />
                    </svg>
                    <div className="results-score-value">
                        <div className="results-score-num" style={{ color: meta.domainColor }}>
                            {results.score}
                        </div>
                        <div className="results-score-label">points</div>
                    </div>
                </div>

                {/* Metrics Grid */}
                <div className="results-metrics">
                    {metricEntries.map(([key, val], i) => {
                        const label = (meta.metricLabels && meta.metricLabels[key]) || key;
                        const barPercent = typeof val === 'number'
                            ? (key === 'accuracy' ? val : Math.min(100, val * 2))
                            : 0;
                        const isPercent = key === 'accuracy';

                        return (
                            <div
                                key={key}
                                className="metric-card"
                                style={{ animation: `countUp 0.5s var(--ease-out-expo) ${300 + i * 100}ms forwards`, opacity: 0 }}
                            >
                                <div className="metric-value" style={{ color: meta.domainColor }}>
                                    {typeof val === 'number'
                                        ? isPercent
                                            ? `${Math.round(val)}%`
                                            : key.includes('Reaction') || key.includes('Time') || key.includes('avg')
                                                ? `${val}ms`
                                                : val
                                        : val}
                                </div>
                                <div className="metric-label">{label}</div>
                                {typeof val === 'number' && (
                                    <div className="metric-bar">
                                        <div
                                            className="metric-bar-fill"
                                            style={{
                                                width: ringAnimated ? `${barPercent}%` : '0%',
                                                background: meta.domainColor,
                                            }}
                                        />
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Actions */}
                <div className="results-actions">
                    <button className="btn btn-secondary" onClick={onBackToHub}>
                        ← Hub
                    </button>
                    <button className="btn btn-primary" onClick={onPlayAgain}>
                        Play Again
                    </button>
                </div>
            </div>
        </div>
    );
}
