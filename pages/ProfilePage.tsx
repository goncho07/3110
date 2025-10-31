import React, { useState } from 'react';
import { UserCircle, Edit, Save, Shield, KeyRound } from 'lucide-react';
import { motion } from 'framer-motion';
import { ModulePage } from '@/layouts/ModulePage';
import Card from '@/ui/Card';
import Button from '@/ui/Button';
import Input from '@/ui/Input';
import { useAuthStore } from '@/store/authStore';
import { formatUserName } from '@/utils/helpers';
import { toast } from 'react-hot-toast';
import Modal from '@/ui/Modal';

const ChangePasswordModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        toast.success("Contraseña actualizada con éxito.");
        onClose();
    };

    const footer = (
        <div className="flex justify-end gap-2">
            <Button variant="tonal" onClick={onClose} aria-label="Cancelar">Cancelar</Button>
            <Button type="submit" form="change-password-form" variant="filled" aria-label="Guardar nueva contraseña">Guardar Contraseña</Button>
        </div>
    );
    
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Cambiar Contraseña" footer={footer}>
            <form id="change-password-form" onSubmit={handleSubmit} className="space-y-4">
                <Input type="password" label="Contraseña Actual" id="current-password" aria-label="Contraseña Actual" required />
                <Input type="password" label="Nueva Contraseña" id="new-password" aria-label="Nueva Contraseña" required />
                <Input type="password" label="Confirmar Nueva Contraseña" id="confirm-password" aria-label="Confirmar Nueva Contraseña" required />
            </form>
        </Modal>
    );
};

const ProfilePage: React.FC = () => {
    const { user } = useAuthStore();
    const [isEditing, setIsEditing] = useState(false);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    
    const [formData, setFormData] = useState({
        name: user?.name || 'Usuario',
        email: 'director@ieerp.edu.pe',
        phone: '987 654 321'
    });
    
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSave = () => {
        setIsEditing(false);
        toast.success("Perfil actualizado con éxito.");
    };

    return (
        <>
            <ModulePage
                title="Mi Perfil"
                description="Gestiona tu información personal, seguridad y preferencias."
                icon={UserCircle}
                actionsRight={
                    isEditing ? (
                        <div className="flex items-center gap-2">
                            <Button variant="tonal" onClick={() => setIsEditing(false)} aria-label="Cancelar edición">Cancelar</Button>
                            <Button variant="filled" icon={Save} onClick={handleSave} aria-label="Guardar cambios">Guardar Cambios</Button>
                        </div>
                    ) : (
                        <Button variant="filled" icon={Edit} onClick={() => setIsEditing(true)} aria-label="Editar Perfil">Editar Perfil</Button>
                    )
                }
                filters={<></>}
                content={
                    <div className="max-w-4xl mx-auto">
                        <Card>
                            <div className="flex flex-col sm:flex-row items-center gap-6">
                                <img
                                    src="/assets/images/profile-placeholder.png"
                                    alt="Foto de perfil"
                                    className="w-24 h-24 rounded-full border-4 border-slate-200 dark:border-slate-700"
                                />
                                <div className="text-center sm:text-left">
                                    <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">{formatUserName(user?.name || 'Usuario')}</h2>
                                    <p className="text-lg text-slate-500 dark:text-slate-400 font-semibold capitalize">{user?.role}</p>
                                </div>
                            </div>
                        </Card>

                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="mt-6">
                            <Card>
                                <h3 className="font-bold text-xl text-slate-800 dark:text-slate-100 mb-4">Información de Contacto</h3>
                                <div className="space-y-4">
                                    <Input label="Nombre Completo" id="name" name="name" type="text" value={formData.name} onChange={handleInputChange} disabled={!isEditing} aria-label="Nombre Completo" />
                                    <Input label="Correo Electrónico" id="email" name="email" type="email" value={formData.email} onChange={handleInputChange} disabled={!isEditing} aria-label="Correo Electrónico" />
                                    <Input label="Teléfono" id="phone" name="phone" type="tel" value={formData.phone} onChange={handleInputChange} disabled={!isEditing} aria-label="Teléfono" />
                                </div>
                            </Card>
                        </motion.div>
                        
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mt-6">
                            <Card>
                                <h3 className="font-bold text-xl text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2"><Shield size={22} /> Seguridad</h3>
                                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                                    <p className="font-semibold text-slate-700 dark:text-slate-200">Contraseña</p>
                                    <Button variant="tonal" icon={KeyRound} onClick={() => setIsPasswordModalOpen(true)} aria-label="Cambiar contraseña">Cambiar Contraseña</Button>
                                </div>
                            </Card>
                        </motion.div>
                    </div>
                }
            />
            <ChangePasswordModal isOpen={isPasswordModalOpen} onClose={() => setIsPasswordModalOpen(false)} />
        </>
    );
};

export default ProfilePage;
