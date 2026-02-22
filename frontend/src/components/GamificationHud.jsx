import React from 'react';

export default function GamificationHud() {
    return (
        <div className="hud-container">
            <h3>Resilience Score</h3>
            <div className="score-circle">
                <span className="score-value">840</span>
                <span className="score-label">PTS</span>
            </div>
            <div className="badges-grid">
                <div className="badge earned">🏆 First Aid</div>
                <div className="badge earned">🏅 Triage</div>
                <div className="badge locked">🔒 Mesh Hero</div>
                <div className="badge locked">🔒 Scholar</div>
            </div>
        </div>
    );
}
