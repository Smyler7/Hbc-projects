import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Button from './components/Button';
import Input from './components/Input';
import { SYLLABUS } from './constants';
import { generateReport, suggestTopics } from './services/geminiService';
import { Level, Step, UserContext, ReportData } from './types';

// Icons
const CheckIcon = () => <i className="fas fa-check text-green-500 opacity-60"></i>;
const MinusIcon = () => <i className="fas fa-minus text-red-500 opacity-60"></i>;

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
            alert("Could not fetch suggestions. Please try again.");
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
        const messages = ["Reviewing ZIMSEC Syllabus...", "Applying Subject Logic...", "Drafting 6-Stage Report...", "Architecting Distinction Content..."];
        let msgIdx = 0;
        const interval = setInterval(() => {
            setLoadingMessage(messages[msgIdx % messages.length]);
            msgIdx++;
        }, 2500);

        try {
            const data = await generateReport(context);
            setReport(data);
            setStep(Step.Report);
        } catch (e) {
            console.error(e);
            alert("Generation failed. Please check your connection.");
            setStep(Step.Payment); // Go back
        } finally {
            clearInterval(interval);
        }
    };

    // --- Render Methods for Steps ---

    const renderLanding = () => (
        <div className="text-center animate-slide-up">
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-[10px] font-bold uppercase tracking-widest mb-8 ${isModern ? 'bg-blue-500/10 border-blue-500/20 text-blue-500' : 'bg-blue-50 border-blue-200 text-blue-600'}`}>
                <i className="fas fa-brain"></i> Gemini Intelligence Integrated
            </div>
            <h1 className={`text-6xl font-extrabold leading-[0.9] mb-6 tracking-tighter ${isModern ? 'text-white' : 'text-slate-900'}`}>
                HBC <br /><span className="text-blue-600">Architect.</span>
            </h1>
            <p className={`text-lg mb-10 leading-relaxed font-medium ${isModern ? 'text-slate-400' : 'text-slate-500'}`}>
                Build high-distinction, ZIMSEC-aligned projects using the full power of Gemini AI.
            </p>
            <Button onClick={() => setStep(Step.Level)} fullWidth>
                Enter Architect <i className="fas fa-arrow-right text-sm ml-2"></i>
            </Button>
        </div>
    );

    const renderLevel = () => (
        <div className="space-y-4 animate-slide-up">
            <h2 className="text-center text-[11px] font-bold text-blue-600 uppercase tracking-[0.4em] mb-10">01 / Education Level</h2>
            {(["Grade 7", "O Level", "A Level"] as Level[]).map((lvl) => (
                <button
                    key={lvl}
                    onClick={() => handleLevelSelect(lvl)}
                    className={`w-full p-8 rounded-[2.5rem] flex justify-between items-center group transition-all hover:border-blue-500 border ${isModern ? 'glass-modern border-white/5 text-white' : 'glass-classic border-slate-100 text-slate-800'}`}
                >
                    <span className="text-2xl font-bold uppercase">{lvl}</span>
                    <i className="fas fa-chevron-right text-slate-400 group-hover:text-blue-500"></i>
                </button>
            ))}
        </div>
    );

    const renderSubject = () => {
        if (!context.level) return null;
        const currentSyllabus = SYLLABUS[context.level];
        
        return (
            <div className="space-y-6 animate-slide-up">
                <h2 className="text-center text-[11px] font-bold text-blue-600 uppercase tracking-[0.4em] mb-4">02 / Specialist Pathway</h2>
                
                {!context.cluster ? (
                     <div className="space-y-3">
                        {Object.keys(currentSyllabus).map((cluster) => (
                            <button
                                key={cluster}
                                onClick={() => handleClusterSelect(cluster)}
                                className={`w-full p-7 rounded-3xl flex justify-between items-center group transition-all hover:border-blue-500 text-left border ${isModern ? 'glass-modern border-white/5 text-white' : 'glass-classic border-slate-100 text-slate-800'}`}
                            >
                                <span className="font-bold uppercase tracking-wide text-xs">{cluster}</span>
                                <i className="fas fa-chevron-right text-slate-400"></i>
                            </button>
                        ))}
                     </div>
                ) : (
                    <div className="space-y-3">
                        <button onClick={() => setContext({...context, cluster: null})} className="text-xs text-blue-500 mb-4 font-bold uppercase"><i className="fas fa-arrow-left"></i> Back to Clusters</button>
                         <h3 className="text-[9px] font-bold text-blue-600 uppercase tracking-widest mb-6 text-center">Select Subject</h3>
                         {currentSyllabus[context.cluster].map((sub: string) => (
                            <button
                                key={sub}
                                onClick={() => handleSubjectSelect(sub)}
                                className={`w-full p-5 rounded-2xl text-left font-bold text-sm hover:bg-blue-600 hover:text-white transition-all ${isModern ? 'bg-white/5 text-white' : 'bg-slate-100 text-slate-800'}`}
                            >
                                {sub}
                            </button>
                         ))}
                    </div>
                )}
                
                <Button variant="ghost" fullWidth onClick={() => setStep(Step.Level)}>Back to Levels</Button>
            </div>
        );
    };

    const renderContext = () => (
        <div className="space-y-8 animate-slide-up">
            <h2 className="text-center text-[11px] font-bold text-blue-600 uppercase tracking-[0.4em]">03 / Project Scope</h2>
            <div className={`p-8 rounded-[2.5rem] space-y-6 ${isModern ? 'glass-modern' : 'glass-classic'}`}>
                <div className="grid grid-cols-2 gap-4">
                    <Input 
                        isModern={isModern} 
                        label="School" 
                        placeholder="e.g. Shungu High" 
                        value={context.school} 
                        onChange={(e) => setContext({...context, school: e.target.value})}
                    />
                    <Input 
                        isModern={isModern} 
                        label="Location" 
                        placeholder="e.g. Kwekwe" 
                        value={context.city}
                        onChange={(e) => setContext({...context, city: e.target.value})}
                    />
                </div>
                
                <div className="px-2">
                    <label className={`flex items-center gap-2 text-[10px] font-bold uppercase cursor-pointer ${isModern ? 'text-slate-500' : 'text-slate-600'}`}>
                        <input 
                            type="checkbox" 
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="rounded border-slate-300 bg-white/5 accent-blue-600" 
                        />
                        Remember School & Location
                    </label>
                </div>

                <div className="space-y-3 relative">
                    <div className="flex justify-between px-2">
                        <label className={`text-[10px] font-bold uppercase tracking-widest ${isModern ? 'text-slate-500' : 'text-slate-600'}`}>School Problem</label>
                        <button 
                            onClick={handleSuggest}
                            disabled={isSuggesting}
                            className="text-[9px] font-black text-blue-600 uppercase flex items-center gap-1 hover:text-blue-500 disabled:opacity-50"
                        >
                            {isSuggesting ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-wand-magic-sparkles"></i>}
                             Suggest Topics
                        </button>
                    </div>
                    <textarea 
                        rows={4} 
                        placeholder="e.g. Inefficient lighting in blocks..." 
                        value={context.topic}
                        onChange={(e) => setContext({...context, topic: e.target.value})}
                        className={`w-full p-4 rounded-2xl outline-none border transition-all uppercase text-xs font-bold leading-relaxed
                        ${isModern 
                            ? 'bg-white/5 border-white/10 text-white focus:border-blue-600 placeholder-slate-600' 
                            : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-600 placeholder-slate-400'
                        }`}
                    />
                    
                    {suggestions.length > 0 && (
                        <div className="space-y-2 pt-2 animate-slide-up">
                            <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest ml-1">Suggestions for {context.subject}:</p>
                            <div className="flex flex-wrap gap-2">
                                {suggestions.map((s, idx) => (
                                    <button 
                                        key={idx}
                                        onClick={() => {
                                            setContext({...context, topic: s});
                                            setSuggestions([]);
                                        }}
                                        className="px-3 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-tighter bg-blue-600/10 text-blue-600 border border-blue-600/20 hover:bg-blue-600 hover:text-white transition-colors"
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
                disabled={!context.school || !context.topic}
            >
                Review & Continue
            </Button>
        </div>
    );

    const renderPayment = () => (
        <div className="space-y-8 animate-slide-up">
            <div className="text-center">
                <h2 className={`text-4xl font-extrabold mb-2 tracking-tighter uppercase ${isModern ? 'text-white' : 'text-slate-900'}`}>Checkout</h2>
                <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Full Architect Access: $3.00 USD</p>
            </div>
            <div className={`p-8 rounded-[2.5rem] space-y-6 ${isModern ? 'glass-modern' : 'glass-classic'}`}>
                <div className={`flex gap-2 p-1.5 rounded-2xl ${isModern ? 'bg-black/20' : 'bg-slate-100'}`}>
                    <button 
                        onClick={() => setPaymentMethod('mobile')}
                        className={`flex-1 py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all ${paymentMethod === 'mobile' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500'}`}
                    >
                        Mobile Money
                    </button>
                    <button 
                         onClick={() => setPaymentMethod('card')}
                         className={`flex-1 py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all ${paymentMethod === 'card' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500'}`}
                    >
                        Debit / Card
                    </button>
                </div>
                
                {paymentMethod === 'mobile' ? (
                     <div className="space-y-4">
                         <Input isModern={isModern} placeholder="ECOCASH / ONE MONEY (07...)" />
                     </div>
                ) : (
                    <div className="space-y-4 animate-fade-in">
                        <Input isModern={isModern} placeholder="NAME ON CARD" />
                        <Input isModern={isModern} placeholder="CARD NUMBER" maxLength={19} />
                        <div className="grid grid-cols-2 gap-4">
                            <Input isModern={isModern} placeholder="MM / YY" maxLength={5} className="text-center" />
                            <Input isModern={isModern} placeholder="CVV" maxLength={3} type="password" className="text-center" />
                        </div>
                    </div>
                )}
                
                <div className="p-5 bg-blue-500/5 border border-blue-500/10 rounded-2xl flex items-center gap-4">
                    <i className="fas fa-shield-check text-blue-500 text-xl"></i>
                    <p className="text-[10px] font-bold text-blue-500 uppercase leading-tight">Secure Payment Protection via Paynow API.</p>
                </div>
            </div>
            <Button onClick={startGeneration} fullWidth>
                Pay $3 & Architect Project
            </Button>
            <Button variant="ghost" fullWidth onClick={() => setStep(Step.Context)}>Back</Button>
        </div>
    );

    const renderLoading = () => (
        <div className="text-center py-20 animate-slide-up">
            <div className="w-12 h-12 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin mx-auto mb-10"></div>
            <h2 className={`text-4xl font-extrabold mb-4 tracking-tighter uppercase ${isModern ? 'text-white' : 'text-slate-900'}`}>Architecting...</h2>
            <p className="text-blue-500 text-[10px] font-bold uppercase tracking-[0.4em] animate-pulse">{loadingMessage}</p>
        </div>
    );

    const renderReport = () => {
        if (!report) return null;
        return (
            <div className="space-y-8 pb-32 animate-slide-up">
                <div className={`p-10 rounded-[2.5rem] border-l-8 border-blue-600 relative overflow-hidden ${isModern ? 'glass-modern' : 'glass-classic'}`}>
                    <span className="text-[10px] font-extrabold padding-10 bg-blue-600/10 text-blue-600 px-3 py-1 rounded-full uppercase tracking-wider mb-4 inline-block">DISTINCTION GRADE • HBC ARCHITECT</span>
                    <h1 className={`text-2xl font-black mt-2 mb-4 uppercase tracking-tighter leading-tight ${isModern ? 'text-white' : 'text-slate-900'}`}>{report.title}</h1>
                    <p className="text-[10px] font-bold text-slate-500 uppercase">{context.level} • {context.subject} • {context.school}</p>
                </div>

                <div className="space-y-6">
                    {report.stages.map((stage) => (
                         <div key={stage.num} className={`p-8 rounded-[2.5rem] space-y-4 border-l-4 border-blue-600 break-inside-avoid ${isModern ? 'glass-modern' : 'glass-classic'}`}>
                            <div className="flex gap-6 items-start">
                                <div className="text-5xl font-black text-blue-600/10 leading-none shrink-0">{stage.num}</div>
                                <div className="flex-1">
                                    <h3 className="text-lg font-bold uppercase text-blue-600 mb-4">{stage.name}</h3>
                                    <p className={`text-sm leading-relaxed whitespace-pre-line ${isModern ? 'text-slate-300' : 'text-slate-600'}`}>{stage.content}</p>
                                </div>
                            </div>

                            {stage.solutions && stage.solutions.map((sol, idx) => (
                                <div key={idx} className={`mt-6 p-6 rounded-[2rem] border ${isModern ? 'bg-blue-500/5 border-blue-500/10' : 'bg-blue-50 border-blue-100'}`}>
                                    <h4 className="text-[11px] font-black text-blue-600 uppercase mb-4 tracking-widest">
                                        <i className="fas fa-lightbulb mr-2"></i> Solution {idx + 1}: {sol.name}
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <p className="text-[9px] font-black text-green-600 bg-green-500/10 px-2 py-0.5 rounded-full inline-block mb-2 uppercase">3 Merits</p>
                                            {sol.merits.map((m, i) => <div key={i} className={`text-[10px] font-semibold flex gap-2 ${isModern ? 'text-slate-400' : 'text-slate-600'}`}><CheckIcon /> {m}</div>)}
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[9px] font-black text-red-600 bg-red-500/10 px-2 py-0.5 rounded-full inline-block mb-2 uppercase">1 Demerit</p>
                                            {sol.demerits.map((d, i) => <div key={i} className={`text-[10px] font-semibold flex gap-2 ${isModern ? 'text-slate-400' : 'text-slate-600'}`}><MinusIcon /> {d}</div>)}
                                        </div>
                                    </div>
                                    {sol.schools && (
                                        <div className="mt-4 pt-4 border-t border-blue-500/10 flex flex-wrap gap-2">
                                            <span className="text-[8px] font-black text-blue-500/50 uppercase w-full mb-1">Research Sites:</span>
                                            {sol.schools.map((sch, i) => (
                                                <span key={i} className="bg-blue-600 text-white px-3 py-1 rounded-full text-[8px] font-bold uppercase">{sch}</span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}

                            {stage.reasons && (
                                <div className="mt-8 space-y-2">
                                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Justification (5 Reasons)</p>
                                    {stage.reasons.map((r, i) => (
                                        <div key={i} className={`p-3 border rounded-xl text-[11px] font-bold leading-snug flex items-start gap-2 ${isModern ? 'bg-white/5 border-white/5 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
                                            <i className="fas fa-star text-blue-500 mt-0.5"></i> {r}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {stage.num === 6 && (
                                <div className="mt-8 space-y-4">
                                     <div className={`p-5 rounded-2xl border ${isModern ? 'bg-red-500/5 border-red-500/10' : 'bg-red-50 border-red-100'}`}>
                                        <h4 className="text-[9px] font-black text-red-600 uppercase mb-3 tracking-widest">Challenges</h4>
                                        {stage.challenges?.map((c, i) => <p key={i} className={`text-[11px] font-semibold leading-snug mb-1 ${isModern ? 'text-slate-400' : 'text-slate-600'}`}>• {c}</p>)}
                                     </div>
                                     <div className={`p-5 rounded-2xl border ${isModern ? 'bg-green-500/5 border-green-500/10' : 'bg-green-50 border-green-100'}`}>
                                        <h4 className="text-[9px] font-black text-green-600 uppercase mb-3 tracking-widest">Achievements</h4>
                                        {stage.achievements?.map((a, i) => <p key={i} className={`text-[11px] font-semibold leading-snug mb-1 ${isModern ? 'text-slate-400' : 'text-slate-600'}`}>• {a}</p>)}
                                     </div>
                                     <div className={`p-5 rounded-2xl border ${isModern ? 'bg-blue-500/5 border-blue-500/10' : 'bg-blue-50 border-blue-100'}`}>
                                        <h4 className="text-[9px] font-black text-blue-600 uppercase mb-3 tracking-widest">Recommendations</h4>
                                        {stage.recommendations?.map((r, i) => <p key={i} className={`text-[11px] font-semibold leading-snug mb-1 ${isModern ? 'text-slate-400' : 'text-slate-600'}`}>• {r}</p>)}
                                     </div>
                                </div>
                            )}
                         </div>
                    ))}
                </div>

                <div className="flex gap-4 no-print">
                    <Button variant="secondary" fullWidth onClick={() => window.print()}>
                        <i className="fas fa-file-pdf text-red-500 mr-2"></i> Download Report
                    </Button>
                    <Button onClick={() => window.location.reload()} fullWidth>
                        New Architect
                    </Button>
                </div>
            </div>
        );
    };

    return (
        <div className={`min-h-screen transition-colors duration-500 ${isModern ? 'bg-[#050a14] text-slate-100' : 'bg-[#fdfdfd] text-slate-900'}`}>
            <Navbar isModern={isModern} toggleTheme={toggleTheme} />
            <main className="pt-28 pb-20 px-4 max-w-2xl mx-auto min-h-screen flex flex-col justify-center">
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