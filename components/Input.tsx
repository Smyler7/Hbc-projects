import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    isModern?: boolean;
}

const Input: React.FC<InputProps> = ({ label, isModern, className = '', ...props }) => {
    return (
        <div className="space-y-2">
            {label && (
                <label className={`text-[10px] font-bold uppercase ml-2 ${isModern ? 'text-slate-400' : 'text-slate-500'}`}>
                    {label}
                </label>
            )}
            <input 
                className={`w-full p-4 rounded-2xl outline-none border transition-all uppercase text-xs font-bold
                ${isModern 
                    ? 'bg-white/5 border-white/10 text-white focus:border-blue-600 placeholder-slate-600' 
                    : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-600 placeholder-slate-400'
                } ${className}`}
                {...props}
            />
        </div>
    );
};

export default Input;