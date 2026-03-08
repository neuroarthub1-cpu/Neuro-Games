import React, { useState, useEffect, useRef } from 'react';

// Domain: Executive Function (Cognitive Flexibility / Set Shifting) & Divided Attention
// Description: Users are presented with a series of rapidly changing rules (e.g., "Tap left for numbers, right for letters" switches to "Tap left for odd, right for even"). Stimuli (numbers or letters) appear quickly, forcing the user to inhibit the old rule and switch to the new one. Difficulty scales by increasing speed and the complexity of the rules.

const rulesets = [
    {
        id: 'type', leftLabel: 'Letters', rightLabel: 'Numbers',
        checkFn: (item) => isNaN(item) ? 'left' : 'right'
    },
    {
        id: 'parity', leftLabel: 'Odd', rightLabel: 'Even',
        checkFn: (item) => (!isNaN(item) && parseInt(item) % 2 !== 0) ? 'left' : (!isNaN(item) ? 'right' : 'none')
    } // Parity only valid for numbers, if letter usually just wrong but let's keep it simple: letters appear mostly in 'type'
];

export default function TrafficLightSort() {
    const [isPlaying, setIsPlaying] = useState(false);
    const [score, setScore] = useState(0);
    const [currentRuleIndex, setCurrentRuleIndex] = useState(0);
    const [currentItem, setCurrentItem] = useState('');
    const [feedback, setFeedback] = useState(null);

    const timerRef = useRef(null);
    const speedRef = useRef(2000);

    const generateItem = (ruleIndex) => {
        if (ruleIndex === 0) { // Letter vs Number
            const isNum = Math.random() > 0.5;
            if (isNum) return Math.floor(Math.random() * 9) + 1;
            const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
            return letters[Math.floor(Math.random() * letters.length)];
        } else { // Odd vs Even
            return Math.floor(Math.random() * 9) + 1; // Only numbers
        }
    };

    const nextTrial = () => {
        // 30% chance to switch rule
        let ruleIdx = currentRuleIndex;
        if (Math.random() < 0.3) {
            ruleIdx = ruleIdx === 0 ? 1 : 0;
            setCurrentRuleIndex(ruleIdx);
        }
        setCurrentItem(generateItem(ruleIdx));
        setFeedback(null);
        startTimer();
    };

    const startTimer = () => {
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
            // Missed it
            handleAnswer('none');
        }, speedRef.current);
    };

    const handleAnswer = (direction) => {
        clearTimeout(timerRef.current);
        const rule = rulesets[currentRuleIndex];
        const correctDir = rule.checkFn(currentItem);

        if (direction === correctDir) {
            setScore(s => s + 10);
            setFeedback('correct');
            speedRef.current = Math.max(800, speedRef.current - 50); // Speed up
        } else {
            setScore(s => Math.max(0, s - 5));
            setFeedback('incorrect');
        }

        setTimeout(() => {
            nextTrial();
        }, 400); // feedback duration
    };

    const startGame = () => {
        setIsPlaying(true);
        setScore(0);
        speedRef.current = 2000;
        nextTrial();
    };

    return (
        <div className="game-container">
            <h1 className="game-title">Traffic Light Sort</h1>
            <p className="game-instruction">Switch your sorting rules instantly.</p>

            {!isPlaying ? (
                <div className="flex-center h-full">
                    <button className="btn" onClick={startGame}>Start Brain Workout</button>
                </div>
            ) : (
                <div className="play-area" style={{ background: feedback === 'correct' ? 'rgba(74, 222, 128, 0.1)' : feedback === 'incorrect' ? 'rgba(248, 113, 113, 0.1)' : 'var(--surface)' }}>
                    <div className="score-hud">
                        <span>Score: {score}</span>
                        <span style={{ color: 'var(--primary)' }}>Rule: {rulesets[currentRuleIndex].id.toUpperCase()}</span>
                    </div>

                    <div style={{ marginTop: '40px', fontSize: '6rem', fontWeight: 700, transition: 'transform 0.1s' }}>
                        {currentItem}
                    </div>

                    <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', padding: '0 40px', marginTop: 'auto', marginBottom: '40px' }}>
                        <button
                            style={{
                                background: 'var(--primary)', color: 'white', border: 'none', padding: '20px', borderRadius: 'var(--radius-md)', width: '40%', fontSize: '1.2rem', fontWeight: 600, cursor: 'pointer'
                            }}
                            onClick={() => handleAnswer('left')}
                        >
                            {rulesets[currentRuleIndex].leftLabel}
                        </button>
                        <button
                            style={{
                                background: 'var(--secondary)', color: 'white', border: 'none', padding: '20px', borderRadius: 'var(--radius-md)', width: '40%', fontSize: '1.2rem', fontWeight: 600, cursor: 'pointer'
                            }}
                            onClick={() => handleAnswer('right')}
                        >
                            {rulesets[currentRuleIndex].rightLabel}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
