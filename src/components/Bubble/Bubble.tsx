import React from 'react';
import { motion } from 'framer-motion';
import type { BubbleData } from '../../logic/GameTypes';
import './Bubble.css';

interface BubbleProps {
    data: BubbleData;
    onClick: (id: string, e: React.MouseEvent) => void;
}

export const Bubble: React.FC<BubbleProps> = ({ data, onClick }) => {
    return (
        <motion.div
            className="bubble-container"
            initial={{ scale: 0, opacity: 0 }}
            animate={{
                scale: 1,
                opacity: 1,
                // Floating animation using random parameters passed in data or generated here
                // Using x/y from data as base position
                x: [0, 10, -10, 0],
                y: [0, -15, 5, 0],
            }}
            exit={{ scale: 1.5, opacity: 0 }}
            transition={{
                duration: 0.5,
                type: "spring",
                // Floating loop
                x: { repeat: Infinity, duration: 4, ease: "easeInOut" },
                y: { repeat: Infinity, duration: 3, ease: "easeInOut" }
            }}
            style={{
                left: `${data.x}%`,
                top: `${data.y}%`,
                /* Responsive size: min 80px, preferred 18vw, max 140px */
                width: 'clamp(80px, 18vw, 140px)',
                height: 'clamp(80px, 18vw, 140px)',

                /* Center the bubble on its coordinate */
                transform: 'translate(-50%, -50%)',
            }}
            onClick={(e) => onClick(data.id, e)}
            whileHover={{ scale: 1.1, cursor: 'pointer' }}
            whileTap={{ scale: 0.9 }}
        >
            <div className="bubble-content">
                <span className="bubble-expression">{data.expression}</span>
            </div>
        </motion.div>
    );
};
