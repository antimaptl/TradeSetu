import React from 'react';
import { FiSun, FiMoon } from 'react-icons/fi';
import { motion } from 'framer-motion';
import { useTheme } from '../../../context/ThemeContext';

const ThemeToggle = () => {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className="btn btn-sm rounded-circle p-2"
            style={{ 
                backgroundColor: theme === 'dark' ? '#2a3042' : '#f8f9fa',
                color: theme === 'dark' ? '#f8f9fa' : '#2a3042',
                border: 'none',
                width: '40px',
                height: '40px',
                transition: 'all 0.3s'
            }}
            aria-label="Toggle Theme"
        >
            <motion.div
                initial={false}
                animate={{ rotate: theme === 'dark' ? 180 : 0 }}
                transition={{ duration: 0.3 }}
            >
                {theme === 'dark' ? <FiMoon size={20} /> : <FiSun size={20} />}
            </motion.div>
        </button>
    );
};

export default ThemeToggle;
