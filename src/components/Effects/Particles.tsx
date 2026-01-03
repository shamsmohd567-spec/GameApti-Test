import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Particle {
    id: string;
    x: number;
    y: number;
    color: string;
}

interface ParticlesProps {
    items: Particle[];
    onComplete: (id: string) => void;
}

export const Particles: React.FC<ParticlesProps> = ({ items, onComplete }) => {
    return (
        <AnimatePresence>
            {items.map((particle) => (
                <ParticleGroup key={particle.id} data={particle} onComplete={() => onComplete(particle.id)} />
            ))}
        </AnimatePresence>
    );
};

const ParticleGroup: React.FC<{ data: Particle; onComplete: () => void }> = ({ data, onComplete }) => {
    // Generate a few particles per click
    const particles = Array.from({ length: 8 }).map((_, i) => ({
        angle: (i / 8) * 360,
        distance: Math.random() * 50 + 20,
    }));

    return (
        <>
            {particles.map((p, i) => (
                <motion.div
                    key={i}
                    initial={{ x: data.x, y: data.y, opacity: 1, scale: 1 }}
                    animate={{
                        x: data.x + Math.cos((p.angle * Math.PI) / 180) * p.distance,
                        y: data.y + Math.sin((p.angle * Math.PI) / 180) * p.distance,
                        opacity: 0,
                        scale: 0
                    }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    style={{
                        position: 'absolute',
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: data.color,
                        pointerEvents: 'none',
                        zIndex: 100
                    }}
                    onAnimationComplete={() => {
                        if (i === 0) onComplete();
                    }}
                />
            ))}
        </>
    );
};
