import React from 'react';

export default function DailyGuardFeed() {
    return (
        <div className="feed-container">
            <h3>Daily Guard Feed</h3>
            <div className="feed-cards">
                <div className="guard-card alert">
                    <span className="card-tag red">DISASTER ALERT</span>
                    <h4>Flash Flood Warning</h4>
                    <p>Heavy rainfall expected in your region. Move to higher ground.</p>
                </div>
                <div className="guard-card info">
                    <span className="card-tag blue">BODY FACT</span>
                    <h4>Golden Hour</h4>
                    <p>Treating severe trauma within the first 60 minutes significantly increases survival rates.</p>
                </div>
                <div className="guard-card tip">
                    <span className="card-tag green">SURVIVAL TIP</span>
                    <h4>Water Purification</h4>
                    <p>Boil water for at least 1 minute to kill most disease-causing organisms.</p>
                </div>
            </div>
        </div>
    );
}
