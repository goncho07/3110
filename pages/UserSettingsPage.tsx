import React, { useState } from 'react';
import { Settings, Palette, Bell, Accessibility } from 'lucide-react';
import { ModulePage } from '@/layouts/ModulePage';
import Card from '@/ui/Card';
import Button from '@/ui/Button';
import { useUIStore } from '@/store/uiStore';

const ToggleSwitch: React.FC<{ label: string; enabled: boolean; setEnabled: (val: boolean) => void }> = ({ label, enabled, setEnabled }) => (
    <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
        <span className="font-semibold text-slate-700 dark:text-slate-200">{label}</span>
        <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={enabled} onChange={() => setEnabled(!enabled)} className="sr-only peer" />
            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-slate-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-indigo-600"></div>
        </label>
    </div>
);

const UserSettingsPage: React.FC = () => {
    const { theme, setTheme } = useUIStore();
    
    // State for notification preferences
    const [emailNotifications, setEmailNotifications] = useState(true);
    const [attendanceAlerts, setAttendanceAlerts] = useState(true);
    const [weeklySummary, setWeeklySummary] = useState(false);

    return (
        <ModulePage
            title="Mis Ajustes"
            description="Personaliza la apariencia, notificaciones y comportamiento de la aplicación."
            icon={Settings}
            filters={<></>}
            content={
                <div className="max-w-4xl mx-auto space-y-8">
                    <Card>
                        <h3 className="font-bold text-xl text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2"><Palette size={22} /> Apariencia</h3>
                        <div>
                            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2">Tema</p>
                             <div role="group" aria-label="Seleccionar tema" className="flex items-center p-1 bg-slate-200/80 dark:bg-slate-700/60 rounded-lg">
                                <Button
                                    onClick={() => setTheme('light')}
                                    aria-pressed={theme === 'light'}
                                    aria-label="Tema claro"
                                    variant={theme === 'light' ? 'filled' : 'text'}
                                    className="!flex-1 !justify-center"
                                >Claro</Button>
                                 <Button
                                    onClick={() => setTheme('dark')}
                                    aria-pressed={theme === 'dark'}
                                    aria-label="Tema oscuro"
                                    variant={theme === 'dark' ? 'filled' : 'text'}
                                    className="!flex-1 !justify-center"
                                >Oscuro</Button>
                            </div>
                        </div>
                    </Card>

                    <Card>
                        <h3 className="font-bold text-xl text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2"><Bell size={22} /> Notificaciones</h3>
                        <div className="space-y-3">
                            <ToggleSwitch label="Notificaciones por correo electrónico" enabled={emailNotifications} setEnabled={setEmailNotifications} />
                            <ToggleSwitch label="Alertas de asistencia críticas" enabled={attendanceAlerts} setEnabled={setAttendanceAlerts} />
                            <ToggleSwitch label="Resumen semanal de actividad" enabled={weeklySummary} setEnabled={setWeeklySummary} />
                        </div>
                    </Card>
                    
                    <Card>
                        <h3 className="font-bold text-xl text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2"><Accessibility size={22} /> Accesibilidad</h3>
                        <div className="space-y-3">
                            <ToggleSwitch label="Reducir movimiento (desactiva animaciones)" enabled={false} setEnabled={() => {}} />
                        </div>
                    </Card>
                </div>
            }
        />
    );
};

export default UserSettingsPage;
