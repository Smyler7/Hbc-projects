import React from 'react';

interface NavbarProps {
    isModern: boolean;
    toggleTheme: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ isModern, toggleTheme }) => {
    return (
        <nav className={`fixed top-0 w-full z-50 px-6 py-4 flex justify-between items-center transition-all duration-500 no-print ${isModern ? 'glass-modern' : 'glass-classic'}`}>
            <div className="flex items-center gap-3">
                <div className="bg-blue-600 p-2.5 rounded-2xl shadow-xl shadow-blue-500/30">
                    <i className="fas fa-microchip text-white text-lg"></i>
                </div>
                <span className={`font-extrabold text-2xl tracking-tighter ${isModern ? 'text-white' : 'text-slate-900'}`}>
                    {isModern ? 'project.io' : 'HBC Architect'}
                </span>
            </div>
            
            <div className="flex items-center gap-3">
                <button 
                    onClick={toggleTheme} 
                    className={`px-4 py-2 rounded-2xl border text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 transition-colors ${isModern ? 'bg-blue-600/10 border-blue-500/10 text-white hover:bg-blue-600/20' : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'}`}
                >
                    <i className="fas fa-palette"></i>
                    <span>{isModern ? 'Classic Mode' : 'Modern Mode'}</span>
                </button>
                <div className="bg-blue-600 px-4 py-1.5 rounded-full text-white text-[10px] font-bold shadow-lg shadow-blue-500/30 hidden sm:block">
                    AI POWERED
                </div>
            </div>
        </nav>
    );
};

export default Navbar;