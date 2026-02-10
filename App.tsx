import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Button from './components/Button';
import Input from './components/Input';
import { SYLLABUS } from './constants';
import { generateReport, suggestTopics } from './services/geminiService';
import { Level, Step, UserContext, ReportData } from './types';

// Icons
const CheckIcon = () => <i className="fas fa-check-circle text-emerald-500"></i>;
const MinusIcon = () => <i className="fas fa-minus-circle text-rose-500"></i>;

const App: React.FC = () => {
    const [theme, setTheme] = useState<'modern' | 'classic'>('modern');
    const [step, setStep] = useState<Step>(Step.Landing);
    const [context, setContext] = useState<UserContext>({
        school: '',
        city: '',
        topic: '',
        level: null,
        cluster: null,
        subject: null
    });
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [isSuggesting, setIsSuggesting] = useState(false);
    const [report, setReport] = useState<ReportData | null>(null);
    const [loadingMessage, setLoadingMessage] = useState("Initializing AI...");
    const [paymentMethod, setPaymentMethod] = useState<'mobile' | 'card'>('mobile');
    const [rememberMe, setRememberMe] = useState(false);

    const isModern = theme === 'modern';

    useEffect(() => {
        const savedTheme = localStorage.getItem('hbc_theme') as 'modern' | 'classic';
        if (savedTheme) setTheme(savedTheme);

        const savedRemember = localStorage.getItem('hbc_remember') === 'true';
        if (savedRemember) {
            setRememberMe(true);
            setContext(prev => ({
                ...prev,
                school: localStorage.getItem('hbc_school') || '',
                city: localStorage.getItem('hbc_city') || ''
            }));
        }
    }, []);

    const toggleTheme = () => {
        const newTheme = theme === 'modern' ? 'classic' : 'modern';
        setTheme(newTheme);
        localStorage.setItem('hbc_theme', newTheme);
    };

    const handleLevelSelect = (level: Level) => {
        setContext({ ...context, level, cluster: null, subject: null });
        setStep(Step.Subject);
    };

    const handleClusterSelect = (cluster: string) => {
        setContext({ ...context, cluster, subject: null });
    };

    const handleSubjectSelect = (subject: string) => {
        setContext({ ...context, subject });
        setStep(Step.Context);
    };

    const handleSuggest = async () => {
        if (!context.level || !context.subject) return;
        setIsSuggesting(true);
        try {
            const results = await suggestTopics(context.level, context.subject);
            setSuggestions(results);
        } catch (e) {
            alert("Could not fetch suggestions. Please check your connection.");
        } finally {
            setIsSuggesting(false);
        }
    };

    const startGeneration = async () => {
        if (rememberMe) {
            localStorage.setItem('hbc_remember', 'true');
            localStorage.setItem('hbc_school', context.school);
            localStorage.setItem('hbc_city', context.city);
        } else {
            localStorage.removeItem('hbc_remember');
            localStorage.removeItem('hbc_school');
            localStorage.removeItem('hbc_city');
        }

        setStep(Step.Loading);
        const messages = [
            "Analyzing ZIMSEC Syllabus...", 
            `Calibrating for ${context.level} Standards...`, 
            "Designing Research Methodology...", 
            "Architecting Distinction Strategy...",
            "Finalizing Report Structure..."
        ];
        let msgIdx = 0;
        const interval = setInterval(() => {
            setLoadingMessage(messages[msgIdx % messages.length]);
            msgIdx++;
        }, 2000);

        try {
            const data = await generateReport(context);
            setReport(data);
            setStep(Step.Report);
        } catch (e) {
            console.error(e);
            alert("Generation failed. Please try again.");
            setStep(Step.Payment); 
        } finally {
            clearInterval(interval);
        }
    };

    // --- Render Methods ---

    const renderLanding = () => (
        <div className="text-center animate-slide-up py-10">
            <div className={`inline-flex items-center gap-2 px-5 py-2 rounded-full border text-[11px] font-bold uppercase tracking-widest mb-10 ${isModern ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' : 'bg-white border-blue-100 text-blue-600 shadow-sm'}`}>
                <i className="fas fa-sparkles"></i>
                <span>Gemini 2.5 Powered</span>
            </div>
            
            <h1 className={`text-7xl md:text-8xl font-black mb-6 tracking-tighter leading-[0.9] ${isModern ? 'text-white' : 'text-slate-900'}`}>
                HBC<br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-indigo-500">ARCHITECT</span>
            </h1>
            
            <p className={`text-lg md:text-xl mb-12 max-w-lg mx-auto leading-relaxed ${isModern ? 'text-slate-400' : 'text-slate-500'}`}>
                The ultimate tool for ZIMSEC students to engineer high-distinction research projects instantly.
            </p>
            
            <div className="flex justify-center w-full">
                <Button onClick={() => setStep(Step.Level)} className="w-full md:w-auto min-w-[200px] shadow-2xl shadow-blue-500/20">
                    Start Project <i className="fas fa-arrow-right ml-2"></i>
                </Button>
            </div>
        </div>
    );

    const renderLevel = () => (
        <div className="space-y-6 animate-slide-up">
            <div className="text-center mb-10">
                <h2 className="text-xs font-bold text-blue-500 uppercase tracking-[0.3em] mb-2">Step 01</h2>
                <h3 className={`text-3xl font-bold tracking-tight ${isModern ? 'text-white' : 'text-slate-900'}`}>Select Education Level</h3>
            </div>
            
            <div className="grid gap-4">
                {(["Grade 7", "O Level", "A Level"] as Level[]).map((lvl) => (
                    <button
                        key={lvl}
                        onClick={() => handleLevelSelect(lvl)}
                        className={`glass-panel p-6 rounded-3xl flex justify-between items-center group hover:scale-[1.02] active:scale-[0.98] ${isModern ? 'text-white hover:border-blue-500/50' : 'text-slate-800 hover:border-blue-400'}`}
                    >
                        <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg ${isModern ? 'bg-white/5' : 'bg-slate-100'}`}>
                                {lvl === "Grade 7" ? "7" : lvl[0]}
                            </div>
                            <span className="text-xl font-bold tracking-tight">{lvl}</span>
                        </div>
                        <i className="fas fa-chevron-right text-slate-400 group-hover:text-blue-500 transition-colors"></i>
                    </button>
                ))}
            </div>
        </div>
    );

    const renderSubject = () => {
        if (!context.level) return null;
        const currentSyllabus = SYLLABUS[context.level];
        
        return (
            <div className="space-y-6 animate-slide-up">
                <div className="text-center mb-8">
                     <button onClick={() => setStep(Step.Level)} className="text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-blue-500 mb-4 transition-colors">
                        <i className="fas fa-arrow-left mr-1"></i> Change Level
                    </button>
                    <h2 className="text-xs font-bold text-blue-500 uppercase tracking-[0.3em] mb-2">Step 02</h2>
                    <h3 className={`text-3xl font-bold tracking-tight ${isModern ? 'text-white' : 'text-slate-900'}`}>
                        {context.cluster ? 'Select Subject' : 'Choose Pathway'}
                    </h3>
                </div>
                
                {!context.cluster ? (
                     <div className="grid gap-3">
                        {Object.keys(currentSyllabus).map((cluster) => (
                            <button
                                key={cluster}
                                onClick={() => handleClusterSelect(cluster)}
                                className={`glass-panel p-5 rounded-2xl flex justify-between items-center text-left hover:border-blue-500/50 transition-all ${isModern ? 'text-white' : 'text-slate-800'}`}
                            >
                                <span className="font-bold text-sm uppercase tracking-wide">{cluster}</span>
                                <i className="fas fa-folder text-blue-500 opacity-50"></i>
                            </button>
                        ))}
                     </div>
                ) : (
                    <div className="space-y-4">
                         <div className="flex items-center gap-2 mb-6 p-2 rounded-xl bg-blue-500/10 border border-blue-500/20">
                            <button onClick={() => setContext({...context, cluster: null})} className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition-colors">
                                <i className="fas fa-arrow-left text-xs"></i>
                            </button>
                            <span className="text-xs font-bold uppercase text-blue-500 tracking-wide">{context.cluster}</span>
                         </div>
                         
                         <div className="grid grid-cols-1 gap-2 max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar">
                             {currentSyllabus[context.cluster].map((sub: string) => (
                                <button
                                    key={sub}
                                    onClick={() => handleSubjectSelect(sub)}
                                    className={`p-4 rounded-xl text-left font-bold text-sm transition-all flex items-center gap-3 group
                                    ${isModern 
                                        ? 'bg-white/5 hover:bg-blue-600 hover:text-white text-slate-300' 
                                        : 'bg-white border border-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 hover:border-blue-200'
                                    }`}
                                >
                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 group-hover:bg-white"></div>
                                    {sub}
                                </button>
                             ))}
                         </div>
                    </div>
                )}
            </div>
        );
    };

    const renderContext = () => (
        <div className="space-y-8 animate-slide-up">
            <div className="text-center mb-6">
                <button onClick={() => setStep(Step.Subject)} className="text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-blue-500 mb-4 transition-colors">
                    <i className="fas fa-arrow-left mr-1"></i> Back
                </button>
                <h2 className="text-xs font-bold text-blue-500 uppercase tracking-[0.3em] mb-2">Step 03</h2>
                <h3 className={`text-3xl font-bold tracking-tight ${isModern ? 'text-white' : 'text-slate-900'}`}>Project Scope</h3>
            </div>

            <div className={`glass-panel p-8 rounded-[2rem] space-y-6`}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Input 
                        isModern={isModern} 
                        label="School Name" 
                        placeholder="e.g. Prince Edward" 
                        value={context.school} 
                        onChange={(e) => setContext({...context, school: e.target.value})}
                    />
                    <Input 
                        isModern={isModern} 
                        label="City / Town" 
                        placeholder="e.g. Harare" 
                        value={context.city}
                        onChange={(e) => setContext({...context, city: e.target.value})}
                    />
                </div>
                
                <div className="flex items-center gap-2 pl-2">
                    <div className={`w-4 h-4 rounded border flex items-center justify-center cursor-pointer transition-colors ${rememberMe ? 'bg-blue-600 border-blue-600' : 'border-slate-500'}`} onClick={() => setRememberMe(!rememberMe)}>
                        {rememberMe && <i className="fas fa-check text-white text-[10px]"></i>}
                    </div>
                    <span className={`text-[10px] font-bold uppercase tracking-wide cursor-pointer select-none ${isModern ? 'text-slate-400' : 'text-slate-500'}`} onClick={() => setRememberMe(!rememberMe)}>
                        Remember Details
                    </span>
                </div>

                <div className="pt-4 border-t border-dashed border-slate-500/20">
                    <div className="flex justify-between items-end mb-3 px-1">
                        <label className={`text-[10px] font-bold uppercase tracking-widest ${isModern ? 'text-slate-400' : 'text-slate-500'}`}>
                            Investigation Topic
                        </label>
                        <button 
                            onClick={handleSuggest}
                            disabled={isSuggesting}
                            className="text-[10px] font-bold text-blue-500 uppercase flex items-center gap-2 hover:bg-blue-500/10 px-3 py-1 rounded-full transition-colors disabled:opacity-50"
                        >
                            {isSuggesting ? <i className="fas fa-circle-notch fa-spin"></i> : <i className="fas fa-magic"></i>}
                             AI Suggest
                        </button>
                    </div>
                    
                    <textarea 
                        rows={3} 
                        placeholder={`Describe the problem to solve using ${context.subject}...`}
                        value={context.topic}
                        onChange={(e) => setContext({...context, topic: e.target.value})}
                        className={`w-full p-4 rounded-2xl outline-none border transition-all text-sm font-medium resize-none
                        ${isModern 
                            ? 'bg-black/20 border-white/10 text-white focus:border-blue-500 focus:bg-black/40' 
                            : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500 focus:bg-white'
                        }`}
                    />
                    
                    {suggestions.length > 0 && (
                        <div className="mt-4 space-y-2 animate-slide-up">
                            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest pl-1">Tap to select:</p>
                            <div className="flex flex-wrap gap-2">
                                {suggestions.map((s, idx) => (
                                    <button 
                                        key={idx}
                                        onClick={() => {
                                            setContext({...context, topic: s});
                                            setSuggestions([]);
                                        }}
                                        className="px-3 py-2 rounded-xl text-[10px] font-bold leading-tight text-left bg-blue-500/10 text-blue-500 border border-blue-500/20 hover:bg-blue-500 hover:text-white transition-colors max-w-full"
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
            
            <Button 
                onClick={() => setStep(Step.Payment)} 
                fullWidth 
                disabled={!context.school || !context.topic || !context.city}
                className="shadow-xl shadow-blue-600/20"
            >
                Review & Architect Project
            </Button>
        </div>
    );

    const renderPayment = () => (
        <div className="space-y-8 animate-slide-up">
            <div className="text-center">
                 <button onClick={() => setStep(Step.Context)} className="text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-blue-500 mb-6 transition-colors">
                    <i className="fas fa-times mr-1"></i> Cancel
                </button>
                <h2 className={`text-4xl font-black mb-2 tracking-tighter uppercase ${isModern ? 'text-white' : 'text-slate-900'}`}>Checkout</h2>
                <div className="inline-block px-4 py-1 rounded-full bg-blue-500/10 text-blue-500 text-[10px] font-bold uppercase tracking-widest border border-blue-500/20">
                    Total: $3.00 USD
                </div>
            </div>

            <div className={`glass-panel p-8 rounded-[2.5rem] space-y-8`}>
                <div className={`flex p-1 rounded-2xl ${isModern ? 'bg-black/40' : 'bg-slate-100'}`}>
                    {['mobile', 'card'].map((method) => (
                        <button 
                            key={method}
                            onClick={() => setPaymentMethod(method as any)}
                            className={`flex-1 py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all ${paymentMethod === method ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-400'}`}
                        >
                            {method === 'mobile' ? 'Mobile Money' : 'Credit Card'}
                        </button>
                    ))}
                </div>
                
                {paymentMethod === 'mobile' ? (
                     <div className="space-y-4 animate-slide-up">
                         <div className="flex items-center gap-3 justify-center mb-4 opacity-50">
                             <img src="https://upload.wikimedia.org/wikipedia/commons/3/30/Ecocash_logo.png" className="h-6 grayscale" alt="EcoCash" />
                             <img src="https://upload.wikimedia.org/wikipedia/en/thumb/3/36/OneMoney_Logo.jpg/220px-OneMoney_Logo.jpg" className="h-6 grayscale" alt="OneMoney" />
                         </div>
                         <Input isModern={isModern} placeholder="Phone Number (07...)" type="tel" />
                     </div>
                ) : (
                    <div className="space-y-4 animate-slide-up">
                        <Input isModern={isModern} placeholder="Cardholder Name" />
                        <Input isModern={isModern} placeholder="Card Number" maxLength={19} />
                        <div className="grid grid-cols-2 gap-4">
                            <Input isModern={isModern} placeholder="MM/YY" maxLength={5} className="text-center" />
                            <Input isModern={isModern} placeholder="CVV" maxLength={3} type="password" className="text-center" />
                        </div>
                    </div>
                )}
                
                <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-500/5 border border-blue-500/10">
                    <i className="fas fa-lock text-blue-500 mt-0.5"></i>
                    <div>
                        <p className="text-[10px] font-bold text-blue-500 uppercase">Secure Transaction</p>
                        <p className="text-[10px] text-slate-500 mt-1">Encrypted via Paynow. Your credentials are never stored.</p>
                    </div>
                </div>
            </div>
            
            <Button onClick={startGeneration} fullWidth>
                Pay & Generate Report
            </Button>
        </div>
    );

    const renderLoading = () => (
        <div className="text-center py-20 animate-slide-up">
            <div className="relative w-24 h-24 mx-auto mb-10">
                <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-t-blue-500 rounded-full animate-spin"></div>
                <i className="fas fa-microchip absolute inset-0 flex items-center justify-center text-blue-500 text-2xl animate-pulse"></i>
            </div>
            <h2 className={`text-4xl font-black mb-4 tracking-tighter uppercase ${isModern ? 'text-white' : 'text-slate-900'}`}>Architecting</h2>
            <div className="h-1 w-32 bg-slate-800 mx-auto rounded-full overflow-hidden mb-6">
                <div className="h-full bg-blue-500 animate-[width_2s_ease-in-out_infinite]"></div>
            </div>
            <p className="text-blue-500 text-[10px] font-bold uppercase tracking-[0.3em]">{loadingMessage}</p>
        </div>
    );

    const renderReport = () => {
        if (!report) return null;
        return (
            <div className="space-y-8 pb-32 animate-slide-up w-full">
                {/* Report Header */}
                <div className={`glass-panel p-8 md:p-12 rounded-[2.5rem] relative overflow-hidden text-center border-t-4 border-blue-500`}>
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[9px] font-bold px-4 py-1 rounded-b-xl uppercase tracking-widest shadow-lg">
                        Distinction Level Project
                    </div>
                    <h1 className={`text-2xl md:text-4xl font-black mt-6 mb-4 uppercase tracking-tighter leading-tight ${isModern ? 'text-white' : 'text-slate-900'}`}>
                        {report.title}
                    </h1>
                    <div className="flex flex-wrap justify-center gap-3 text-[10px] font-bold uppercase text-slate-500">
                        <span className="bg-blue-500/10 px-3 py-1 rounded-full text-blue-500 border border-blue-500/20">{context.level}</span>
                        <span className="bg-purple-500/10 px-3 py-1 rounded-full text-purple-500 border border-purple-500/20">{context.subject}</span>
                        <span className="bg-emerald-500/10 px-3 py-1 rounded-full text-emerald-500 border border-emerald-500/20">{context.school}</span>
                    </div>
                </div>

                {/* Stages */}
                <div className="space-y-0 relative">
                    {/* Vertical connecting line */}
                    <div className={`absolute left-8 top-10 bottom-10 w-0.5 ${isModern ? 'bg-slate-800' : 'bg-slate-200'} hidden md:block`}></div>

                    {report.stages.map((stage, idx) => (
                         <div key={stage.num} className={`relative md:pl-20 py-6`}>
                            {/* Number Bubble (Desktop) */}
                            <div className={`absolute left-0 top-6 w-16 h-16 rounded-2xl hidden md:flex items-center justify-center text-2xl font-black z-10 border-4 ${isModern ? 'bg-slate-900 border-slate-800 text-slate-700' : 'bg-white border-slate-100 text-slate-300'}`}>
                                {stage.num}
                            </div>

                            <div className={`glass-panel p-8 rounded-[2.5rem] space-y-5 ${isModern ? 'hover:bg-white/5' : 'hover:bg-white'}`}>
                                <div className="flex items-center gap-4 md:hidden mb-2">
                                    <span className="text-4xl font-black text-blue-500/20">{stage.num}</span>
                                    <div className="h-px bg-slate-500/20 flex-1"></div>
                                </div>
                                
                                <h3 className="text-lg font-bold uppercase text-blue-500 tracking-wide">{stage.name}</h3>
                                <p className={`text-sm leading-7 ${isModern ? 'text-slate-300' : 'text-slate-600'}`}>{stage.content}</p>

                                {stage.solutions && (
                                    <div className="grid grid-cols-1 gap-4 mt-6">
                                        {stage.solutions.map((sol, i) => (
                                            <div key={i} className={`p-6 rounded-3xl border ${isModern ? 'bg-black/20 border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                                                <div className="flex items-center gap-3 mb-4">
                                                    <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs">
                                                        <i className="fas fa-lightbulb"></i>
                                                    </div>
                                                    <h4 className={`text-sm font-bold uppercase ${isModern ? 'text-white' : 'text-slate-800'}`}>{sol.name}</h4>
                                                </div>
                                                
                                                <div className="grid md:grid-cols-2 gap-6">
                                                    <div>
                                                        <p className="text-[10px] font-bold text-emerald-500 uppercase mb-2">Merits</p>
                                                        <ul className="space-y-2">
                                                            {sol.merits.map((m, k) => (
                                                                <li key={k} className={`text-[11px] flex items-start gap-2 ${isModern ? 'text-slate-400' : 'text-slate-600'}`}>
                                                                    <CheckIcon /> <span className="flex-1">{m}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-bold text-rose-500 uppercase mb-2">Demerits</p>
                                                        <ul className="space-y-2">
                                                            {sol.demerits.map((d, k) => (
                                                                <li key={k} className={`text-[11px] flex items-start gap-2 ${isModern ? 'text-slate-400' : 'text-slate-600'}`}>
                                                                    <MinusIcon /> <span className="flex-1">{d}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                </div>
                                                {sol.schools && (
                                                    <div className="mt-4 flex flex-wrap gap-2">
                                                        {sol.schools.map((sch, s) => (
                                                            <span key={s} className="text-[9px] font-bold px-2 py-1 rounded bg-blue-500/10 text-blue-500 uppercase border border-blue-500/20">
                                                                <i className="fas fa-search-location mr-1"></i> {sch}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {stage.reasons && (
                                    <div className={`p-5 rounded-2xl border ${isModern ? 'bg-amber-500/5 border-amber-500/10' : 'bg-amber-50 border-amber-100'}`}>
                                        <h4 className="text-[10px] font-bold text-amber-500 uppercase mb-3 tracking-widest">Syllabus Justification</h4>
                                        <div className="space-y-2">
                                            {stage.reasons.map((r, i) => (
                                                <div key={i} className={`flex gap-3 text-xs font-medium ${isModern ? 'text-amber-100/70' : 'text-amber-800/70'}`}>
                                                    <span className="text-amber-500">•</span> {r}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {stage.num === 6 && (
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                                         {[
                                             { title: "Challenges", color: "text-rose-500", bg: "bg-rose-500/10", border: "border-rose-500/20", items: stage.challenges },
                                             { title: "Achievements", color: "text-emerald-500", bg: "bg-emerald-500/10", border: "border-emerald-500/20", items: stage.achievements },
                                             { title: "Recommendations", color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/20", items: stage.recommendations }
                                         ].map((section, idx) => (
                                             <div key={idx} className={`p-5 rounded-3xl border ${isModern ? 'bg-white/5 border-white/5' : 'bg-white border-slate-100'}`}>
                                                 <h4 className={`text-[9px] font-black uppercase mb-3 tracking-widest ${section.color}`}>{section.title}</h4>
                                                 <ul className="space-y-2">
                                                     {section.items?.map((item, k) => (
                                                         <li key={k} className={`text-[10px] leading-relaxed ${isModern ? 'text-slate-400' : 'text-slate-600'}`}>
                                                             {item}
                                                         </li>
                                                     ))}
                                                 </ul>
                                             </div>
                                         ))}
                                    </div>
                                )}
                            </div>
                         </div>
                    ))}
                </div>

                <div className="flex gap-4 no-print sticky bottom-6 p-4 glass-panel rounded-2xl border-t border-white/10">
                    <Button variant="secondary" fullWidth onClick={() => window.print()}>
                        <i className="fas fa-download mr-2"></i> PDF
                    </Button>
                    <Button onClick={() => window.location.reload()} fullWidth>
                        New Project
                    </Button>
                </div>
            </div>
        );
    };

    return (
        <div className={`min-h-screen transition-colors duration-500 ${theme}`}>
            <div className={isModern ? 'bg-aurora-modern' : 'bg-aurora-classic'}>
                <div className="orb orb-1"></div>
                <div className="orb orb-2"></div>
            </div>
            
            <Navbar isModern={isModern} toggleTheme={toggleTheme} />
            
            <main className="pt-32 pb-20 px-6 max-w-3xl mx-auto min-h-screen flex flex-col justify-center relative z-10">
                {step === Step.Landing && renderLanding()}
                {step === Step.Level && renderLevel()}
                {step === Step.Subject && renderSubject()}
                {step === Step.Context && renderContext()}
                {step === Step.Payment && renderPayment()}
                {step === Step.Loading && renderLoading()}
                {step === Step.Report && renderReport()}
            </main>
        </div>
    );
};

export default App;