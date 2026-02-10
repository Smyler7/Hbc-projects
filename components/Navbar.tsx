import React from 'react';

interface NavbarProps {
    isModern: boolean;
    toggleTheme: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ isModern, toggleTheme }) => {
    return (
        <nav className={`fixed top-0 w-full z-50 px-6 py-4 transition-all duration-500 no-print`}>
            <div className={`max-w-7xl mx-auto flex justify-between items-center p-3 rounded-2xl border backdrop-blur-md transition-all ${
                isModern 
                ? 'bg-slate-900/60 border-white/10 text-white' 
                : 'bg-white/70 border-white/50 text-slate-900 shadow-sm'
            }`}>
                <div className="flex items-center gap-3">
                    <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
                        <i className="fas fa-layer-group text-white text-sm"></i>
                    </div>
                    <span className="font-bold text-lg tracking-tight">
                        HBC <span className="font-light opacity-70">Architect</span>
                    </span>
                </div>
                
                <div className="flex items-center gap-3">
                    <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                        </span>
                        <span className="text-[9px] font-bold text-blue-500 uppercase tracking-wider">Gemini Live</span>
                    </div>

                    <button 
                        onClick={toggleTheme} 
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                            isModern 
                            ? 'bg-white/5 hover:bg-white/10 text-slate-300' 
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                        }`}
                    >
                        <i className={`fas ${isModern ? 'fa-sun' : 'fa-moon'}`}></i>
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;