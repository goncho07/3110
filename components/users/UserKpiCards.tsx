import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Shield, GraduationCap, User, Users2, Users } from 'lucide-react';

interface UserKpiCardsProps {
    users: any[]; // Changed to any[] to accept normalized users
    activeTab: string;
    onTabChange: (tabId: string) => void;
}

const UserKpiCards: React.FC<UserKpiCardsProps> = ({ users, activeTab, onTabChange }) => {
    const kpiCounts = useMemo(() => ({
        Todos: users.length,
        Administrativos: users.filter(u => u.role?.toLowerCase() === 'administrativo').length,
        Docentes: users.filter(u => u.role?.toLowerCase() === 'docente' || u.role?.toLowerCase() === 'apoyo').length,
        Estudiantes: users.filter(u => u.role?.toLowerCase() === 'estudiante').length,
        Apoderados: users.filter(u => u.role?.toLowerCase() === 'apoderado').length,
    }), [users]);
    
    const kpiCategories = [
        { id: 'Todos', title: 'Todos', count: kpiCounts.Todos, icon: Users, color: 'indigo' },
        { id: 'Administrativos', title: 'Administrativos', count: kpiCounts.Administrativos, icon: Shield, color: 'sky' },
        { id: 'Docentes', title: 'Docentes', count: kpiCounts.Docentes, icon: GraduationCap, color: 'emerald' },
        { id: 'Estudiantes', title: 'Estudiantes', count: kpiCounts.Estudiantes, icon: User, color: 'amber' },
        { id: 'Apoderados', title: 'Apoderados', count: kpiCounts.Apoderados, icon: Users2, color: 'violet' },
    ];

    const cardBaseClasses = "w-full text-left p-4 rounded-xl transition-all duration-200 flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)] focus-visible:ring-[var(--color-primary)]";

    const colorMap = {
        indigo: { border: 'border-indigo-500', text: 'text-indigo-600 dark:text-indigo-400' },
        sky: { border: 'border-sky-500', text: 'text-sky-600 dark:text-sky-400' },
        emerald: { border: 'border-emerald-500', text: 'text-emerald-600 dark:text-emerald-400' },
        amber: { border: 'border-amber-500', text: 'text-amber-600 dark:text-amber-400' },
        violet: { border: 'border-violet-500', text: 'text-violet-600 dark:text-violet-400' },
    };

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {kpiCategories.map(kpi => {
                const isActive = activeTab === kpi.id;
                const colors = colorMap[kpi.color as keyof typeof colorMap];
                
                const cardClasses = isActive 
                    ? `bg-[var(--color-primary-light)] shadow-lg border-b-4 ${colors.border}`
                    : 'bg-[var(--color-surface)] hover:bg-[var(--color-border-light)] border-b-4 border-transparent';
                    
                const iconClasses = isActive
                    ? colors.text
                    : 'text-[var(--color-text-secondary)]';

                return (
                    <motion.button
                        key={kpi.id}
                        onClick={() => onTabChange(kpi.id)}
                        className={`${cardBaseClasses} ${cardClasses}`}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        aria-pressed={isActive}
                    >
                        <div className="flex justify-between items-start">
                            <span className={`text-sm font-semibold ${isActive ? 'text-[var(--color-primary-text)]' : 'text-[var(--color-text-secondary)]'}`}>{kpi.title}</span>
                            <kpi.icon size={24} className={`${iconClasses} transition-colors`} />
                        </div>
                        <span className={`text-4xl font-bold mt-1 text-[var(--color-text-primary)]`}>{kpi.count}</span>
                    </motion.button>
                );
            })}
        </div>
    );
};

export default UserKpiCards;