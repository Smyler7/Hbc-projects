import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'ghost';
    fullWidth?: boolean;
    isLoading?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
    children, 
    variant = 'primary', 
    fullWidth = false, 
    isLoading = false,
    className = '',
    ...props 
}) => {
    const baseStyle = "py-4 px-6 rounded-3xl text-lg font-bold transition-all duration-300 transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed";
    
    const variants = {
        primary: "bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-1",
        secondary: "glass-modern text-white hover:bg-white/10",
        ghost: "bg-transparent text-slate-500 hover:text-blue-500 uppercase text-xs tracking-widest"
    };

    return (
        <button 
            className={`${baseStyle} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
            disabled={isLoading || props.disabled}
            {...props}
        >
            {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                    <i className="fas fa-circle-notch fa-spin text-sm"></i>
                    <span>Processing...</span>
                </div>
            ) : children}
        </button>
    );
};

export default Button;