import React from 'react';
import { motion } from 'framer-motion';
import { LucideProps } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<LucideProps>;
  className?: string;
  active?: boolean;
  onClick?: () => void;
  gradient?: string;
}

const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  icon: Icon,
  className = '',
  active = false,
  onClick,
  gradient,
}) => {
  if (gradient) {
    // New gradient style for Dashboard
    return (
      <div
        className={`relative p-5 rounded-[var(--radius-lg)] text-white overflow-hidden flex flex-col h-40 ${gradient} ${className}`}
      >
        <Icon size={96} className="absolute -top-4 -right-4 text-white/10 -rotate-12" />
        <div className="relative z-10 flex-grow flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-xl leading-tight">{title}</h3>
          </div>
          <div>
            <p className="text-5xl font-bold kpi-value">{value}</p>
          </div>
        </div>
      </div>
    );
  }

  // Theme-aware, compact style for other modules (Matricula, Academico, Asistencia)
  const cardClasses = `w-full text-left p-4 rounded-xl transition-all duration-200 flex flex-col justify-between bg-[var(--color-surface)] hover:bg-[var(--color-border-light)] ${className}`;

  const content = (
    <>
      <div className="flex justify-between items-start">
        <span className="text-sm font-semibold text-[var(--color-text-secondary)]">{title}</span>
        <Icon size={24} className="text-[var(--color-text-secondary)]" />
      </div>
      <span className="text-4xl font-bold mt-1 text-[var(--color-text-primary)]">{value}</span>
    </>
  );

  if (onClick) {
    return (
      <motion.button
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.98 }}
        onClick={onClick}
        className={cardClasses}
      >
        {content}
      </motion.button>
    );
  }

  return <div className={cardClasses}>{content}</div>;
};

export default KpiCard;
