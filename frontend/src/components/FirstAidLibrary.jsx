import React, { useState } from 'react';
import { Search, Volume2, ArrowLeft, Filter } from 'lucide-react';
import './FirstAidLibrary.css';

const GUIDES = [
    { id: 'cpr', title: 'CPR (Adult)', category: 'general', steps: ['Ensure scene is safe', 'Check responsiveness', 'Call for help', 'Check breathing', 'Start compressions (100-120/min)'] },
    { id: 'bleeding', title: 'Severe Bleeding', category: 'general', steps: ['Apply direct pressure', 'Elevate injured area', 'Apply a pressure bandage', 'Do not remove blood-soaked dressings, add more on top'] },
    { id: 'burns', title: 'Burns', category: 'general', steps: ['Cool the burn with running water for 20 mins', 'Remove constricting items', 'Cover with sterile dressing', 'Do not break blisters or apply ice/creams'] },
    { id: 'drowning', title: 'Drowning Recovery', category: 'flood', steps: ['Remove from water', 'Check breathing', 'Begin CPR with 5 initial rescue breaths', 'Follow with 30 compressions'] },
    { id: 'hypothermia', title: 'Hypothermia', category: 'flood', steps: ['Move to warm place', 'Remove wet clothing', 'Wrap in blankets', 'Give warm, sweet drinks if conscious'] },
    { id: 'crush', title: 'Crush Injury', category: 'earthquake', steps: ['Ensure your safety before approaching', 'Do not release crushing weight if trapped > 15 mins (medical expertise needed)', 'Treat for shock', 'Call emergency services immediately'] },
    { id: 'franchure', title: 'Fractures', category: 'earthquake', steps: ['Immobilize the area', 'Do not try to realign bone', 'Apply ice pack wrapped in cloth', 'Elevate if possible and safe'] },
    { id: 'snakebite', title: 'Snake Bite', category: 'general', steps: ['Keep victim calm and still', 'Immobilize bitten limb below heart level', 'Remove tight clothing/jewelry', 'Do not cut wound or attempt to suck venom'] }
];

export default function FirstAidLibrary({ onClose }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState('all'); // all, flood, earthquake
    const [activeGuide, setActiveGuide] = useState(null);

    const speakGuide = (guide) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const text = `${guide.title}. Steps: ${guide.steps.join('. ')}`;
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 0.9;
            window.speechSynthesis.speak(utterance);
        }
    };

    const filteredGuides = GUIDES.filter(g =>
        (filter === 'all' || g.category === filter || g.category === 'general') &&
        g.title.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => {
        // Prioritize category match
        if (filter !== 'all') {
            if (a.category === filter && b.category !== filter) return -1;
            if (b.category === filter && a.category !== filter) return 1;
        }
        return 0;
    });

    if (activeGuide) {
        return (
            <div className="library-container reader-view">
                <header className="library-header">
                    <button className="icon-btn" onClick={() => { setActiveGuide(null); window.speechSynthesis.cancel(); }}>
                        <ArrowLeft size={24} />
                    </button>
                    <h2>{activeGuide.title}</h2>
                    <button className="icon-btn highlight" onClick={() => speakGuide(activeGuide)}>
                        <Volume2 size={24} />
                    </button>
                </header>
                <div className="guide-content">
                    <ol className="steps-list">
                        {activeGuide.steps.map((step, idx) => (
                            <li key={idx} className="step-item">{step}</li>
                        ))}
                    </ol>
                </div>
            </div>
        )
    }

    return (
        <div className="library-container">
            <header className="library-header">
                {onClose && <button className="icon-btn" onClick={onClose}><ArrowLeft size={24} /></button>}
                <h2>First Aid Library</h2>
            </header>

            <div className="search-filter-bar">
                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search guides..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="filter-chips">
                <button className={`chip ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All</button>
                <button className={`chip ${filter === 'flood' ? 'active' : ''}`} onClick={() => setFilter('flood')}>💦 Flood</button>
                <button className={`chip ${filter === 'earthquake' ? 'active' : ''}`} onClick={() => setFilter('earthquake')}>🪨 Earthquake</button>
            </div>

            <div className="guides-list">
                {filteredGuides.map(g => (
                    <div key={g.id} className="guide-card" onClick={() => setActiveGuide(g)}>
                        <h4>{g.title}</h4>
                        {filter !== 'all' && g.category === filter && <span className="relevance-tag">Highly Relevant</span>}
                    </div>
                ))}
                {filteredGuides.length === 0 && <p className="no-results">No guides found offline.</p>}
            </div>
        </div>
    );
}
