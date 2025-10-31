import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare,
  Inbox,
  Send,
  Edit,
  Trash2,
  Archive,
  Settings,
  CheckCircle,
  Clock,
  XCircle,
  CheckCheck,
  Save,
  Info,
  Users,
  Search,
  Star,
  Paperclip,
  File,
  Reply,
  Forward,
  ArrowLeft,
  User as UserIcon,
  Users as UsersIcon,
  Megaphone,
  Eye,
  BarChart2,
  RefreshCw as RefreshCwIcon,
  Download as DownloadIcon,
  FileSpreadsheet,
  MoreVertical,
  RotateCw,
  MapPin,
  AlertOctagon,
  TrendingUp,
  FileCheck2,
  FileWarning,
  Wallet,
  BookCheck,
  CalendarDays,
  Mail,
  RefreshCw,
  FileUp,
  Pen,
  ClipboardList as ClipboardListIcon,
  Waypoints,
  Bell,
  Lock,
  History,
  Server,
  Plus,
} from 'lucide-react';
import { track } from '@/analytics/track';
import { AutomaticNotification, SentMessage, SentMessageRecipient } from '@/types';
import { formatUserName } from '@/utils/helpers';
import { format } from 'date-fns/format';
import { formatDistanceToNow } from 'date-fns/formatDistanceToNow';
import { isToday } from 'date-fns/isToday';
import { isYesterday } from 'date-fns/isYesterday';
import { parseISO } from 'date-fns/parseISO';
import es from 'date-fns/locale/es';
import { ModulePage } from '@/layouts/ModulePage';
import Button from '@/ui/Button';
import IconButton from '@/ui/IconButton';
import KpiCard from '@/ui/KpiCard';
import Card from '@/ui/Card';
import Input from '@/ui/Input';
import Skeleton from '@/ui/Skeleton';
import * as api from '@/services/api';
import { toast } from 'react-hot-toast';
import Textarea from '@/ui/Textarea';
import Select from '@/ui/Select';
import Chip from '@/ui/Chip';
import Pagination from '@/ui/Pagination';
import Modal from '@/ui/Modal';
import ActionMenu from '@/ui/ActionMenu';
import Checkbox from '@/ui/Checkbox';


// --- INBOX SUB-COMPONENTS ---

type Message = {
    id: string;
    sender: string;
    senderRole: 'Docente' | 'Apoderado' | 'Sistema' | 'Administrativo';
    senderAvatar: string;
    subject: string;
    body: string;
    timestamp: string;
    isRead: boolean;
    isImportant: boolean;
    attachments: { name: string; size: string; type: 'pdf' | 'img' }[];
}

const MessageListItem: React.FC<{ message: Message, isSelected: boolean, onSelect: () => void }> = ({ message, isSelected, onSelect }) => {
    return (
        <button
            onClick={onSelect}
            aria-label={`Seleccionar mensaje: ${message.subject}`}
            className={`w-full h-[88px] text-left p-3 flex gap-3 border-l-4 transition-colors ${isSelected ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-700/50'}`}
        >
            {!message.isRead && <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 shrink-0"></div>}
            <img src={message.senderAvatar} alt={message.sender} className="w-12 h-12 rounded-full shrink-0" />
            <div className="flex-1 overflow-hidden">
                <div className="flex justify-between items-baseline">
                    <p className="font-bold text-base text-slate-800 dark:text-slate-100 truncate">{message.sender}</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 shrink-0 ml-2">{formatDistanceToNow(parseISO(message.timestamp), { locale: es, addSuffix: true })}</p>
                </div>
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 truncate">{message.subject}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{message.body.replace(/\n/g, ' ')}</p>
            </div>
            {message.isImportant && <Star size={16} className="text-amber-400 shrink-0 mt-1" fill="currentColor" />}
        </button>
    )
};

const MessageDetailView: React.FC<{ message: Message, onAction: (action: 'delete' | 'star' | 'reply') => void }> = ({ message, onAction }) => {
    const [replyText, setReplyText] = useState('');

    return (
        <div className="flex flex-col h-full bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-700/80 overflow-hidden">
            <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-start shrink-0">
                <div className="flex items-center gap-4">
                    <img src={message.senderAvatar} alt={message.sender} className="w-16 h-16 rounded-full" />
                    <div>
                        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">{message.sender}</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{message.senderRole}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <IconButton icon={Star} aria-label="Marcar como importante" variant="text" className={message.isImportant ? 'text-amber-500' : ''} onClick={() => onAction('star')} />
                    <IconButton icon={Trash2} aria-label="Eliminar" variant="text" className="hover:!text-rose-500" onClick={() => onAction('delete')} />
                    <IconButton icon={Reply} aria-label="Responder" variant="text" />
                    <IconButton icon={Forward} aria-label="Reenviar" variant="text" />
                </div>
            </header>
            <div className="flex-grow p-8 overflow-y-auto" style={{ lineHeight: 1.6 }}>
                <h3 className="text-2xl font-bold mb-4">{message.subject}</h3>
                <p className="text-base whitespace-pre-wrap">{message.body}</p>
                {message.attachments.length > 0 && (
                    <div className="mt-8">
                        <h4 className="font-semibold mb-2">Archivos Adjuntos ({message.attachments.length})</h4>
                        <div className="space-y-2">
                            {message.attachments.map(att => (
                                <div key={att.name} className="flex items-center justify-between p-2 bg-slate-100 dark:bg-slate-700 rounded-lg">
                                    <div className="flex items-center gap-2">
                                        <File size={20} />
                                        <span className="font-semibold text-sm">{att.name}</span>
                                        <span className="text-xs text-slate-500">{att.size}</span>
                                    </div>
                                    <Button size="sm" variant="tonal" aria-label={`Descargar ${att.name}`}>Descargar</Button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
            <footer className="p-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-700 shrink-0">
                 <Textarea
                    id="reply-textarea"
                    aria-label="Escribir una respuesta"
                    placeholder={`Responder a ${message.sender}...`}
                    rows={4}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="!h-auto !text-base"
                />
                <div className="flex justify-between items-center mt-2">
                    <IconButton icon={Paperclip} variant="text" aria-label="Adjuntar archivo"/>
                    <Button variant="filled" icon={Send} disabled={!replyText.trim()} aria-label="Enviar respuesta">Enviar</Button>
                </div>
            </footer>
        </div>
    );
};

// --- MAIN TABS ---

const StatusPill: React.FC<{ status: AutomaticNotification['status'] }> = ({ status }) => {
    // ... (unchanged)
};

// --- SETTINGS COMPONENTS ---

const SignatureCard: React.FC<{ data: any, onSave: (data: any) => void }> = ({ data, onSave }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [localData, setLocalData] = useState(data);

  useEffect(() => setLocalData(data), [data]);

  const handleSave = () => onSave(localData);

  const EditSignatureModal = () => (
    <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Editar Firma Digital" size="lg">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Textarea label="Firma" value={localData.text} onChange={e => setLocalData((d: any) => ({ ...d, text: e.target.value }))} rows={8} aria-label="Firma"/>
        </div>
        <div>
          <p className="font-semibold mb-2">Vista Previa:</p>
          <div className="p-4 border border-dashed rounded-lg h-48 whitespace-pre-wrap text-sm">{localData.text}</div>
        </div>
      </div>
      <div className="flex justify-end mt-4">
        <Button onClick={() => { handleSave(); setIsModalOpen(false); }} aria-label="Guardar firma">Guardar</Button>
      </div>
    </Modal>
  );

  return (
    <Card>
      <h2 className="text-xl font-bold flex items-center gap-2"><Pen size={20} /> Firma Digital</h2>
      <p className="text-sm text-slate-500 mt-1 mb-4">Esta firma se añadirá automáticamente al final de los mensajes que envíes.</p>
      <div className="p-4 bg-slate-100 dark:bg-slate-700 rounded-lg whitespace-pre-wrap text-sm border border-slate-200 dark:border-slate-600">{localData.text}</div>
      <Button variant="tonal" icon={Edit} onClick={() => setIsModalOpen(true)} className="mt-4" aria-label="Editar Firma">Editar Firma</Button>
      <div className="mt-4 space-y-2">
        <Checkbox label="Incluir en comunicados masivos" checked={localData.includeInMass} onChange={e => setLocalData({ ...localData, includeInMass: e.target.checked })} aria-label="Incluir en comunicados masivos"/>
        <Checkbox label="Incluir en mensajes individuales" checked={localData.includeInIndividual} onChange={e => setLocalData({ ...localData, includeInIndividual: e.target.checked })} aria-label="Incluir en mensajes individuales"/>
        <Checkbox label="Incluir en respuestas" checked={localData.includeInReplies} onChange={e => setLocalData({ ...localData, includeInReplies: e.target.checked })} aria-label="Incluir en respuestas"/>
      </div>
      <div className="flex justify-end mt-4 border-t pt-4 border-slate-200 dark:border-slate-700">
        <Button onClick={handleSave} icon={Save} aria-label="Guardar Configuración de Firma">Guardar Configuración</Button>
      </div>
      <EditSignatureModal />
    </Card>
  );
};

const TemplatesCard: React.FC<{ data: any[], onSave: (data: any) => void }> = ({ data, onSave }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    return (
        <Card>
            <h2 className="text-xl font-bold flex items-center gap-2"><ClipboardListIcon size={20} /> Plantillas de Mensajes</h2>
            <Button icon={Plus} onClick={() => setIsModalOpen(true)} className="my-4" aria-label="Nueva Plantilla">Nueva Plantilla</Button>
            <div className="space-y-2">
                {data.map(template => (
                    <div key={template.id} className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg flex justify-between items-center">
                        <div>
                            <p className="font-semibold">{template.name}</p>
                            <p className="text-sm text-slate-500">{template.subject}</p>
                        </div>
                        <div className="flex gap-1">
                            <IconButton icon={Eye} variant="text" size="sm" aria-label={`Vista previa de ${template.name}`}/>
                            <IconButton icon={Edit} variant="text" size="sm" aria-label={`Editar ${template.name}`}/>
                            <IconButton icon={Trash2} variant="text" size="sm" className="!text-rose-500" aria-label={`Eliminar ${template.name}`}/>
                        </div>
                    </div>
                ))}
            </div>
             <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Crear/Editar Plantilla">
                <form className="space-y-4">
                    <Input label="Nombre de la Plantilla" required aria-label="Nombre de la Plantilla"/>
                    <Select label="Categoría" aria-label="Categoría"><option>Académico</option><option>Administrativo</option><option>Evento</option></Select>
                    <Input label="Asunto" required aria-label="Asunto"/>
                    <Textarea label="Mensaje" rows={6} aria-label="Mensaje"/>
                    <Card className="!bg-indigo-50 !p-3">
                        <p className="text-sm font-semibold text-indigo-800">Variables disponibles: <code className="font-mono">{'{APODERADO}'}, {'{ESTUDIANTE}'}</code></p>
                    </Card>
                </form>
            </Modal>
        </Card>
    );
}

const ChannelsCard: React.FC<{ data: any, onSave: (data: any) => void }> = ({ data, onSave }) => {
    return (
        <Card>
            <h2 className="text-xl font-bold flex items-center gap-2"><Waypoints size={20} /> Canales de Comunicación</h2>
            <div className="mt-4 space-y-3">
                <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg flex justify-between items-center"><span className="font-semibold">In-App</span><Chip color="emerald">Siempre Activo</Chip></div>
                <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg flex justify-between items-center"><span className="font-semibold">Email</span><Chip color={data.email.configured ? 'emerald' : 'rose'}>{data.email.configured ? 'Configurado' : 'No Configurado'}</Chip></div>
                <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg flex justify-between items-center"><span className="font-semibold">WhatsApp</span><Chip color={data.whatsapp.configured ? 'emerald' : 'rose'}>{data.whatsapp.configured ? 'Conectado' : 'No Conectado'}</Chip></div>
                <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg flex justify-between items-center"><span className="font-semibold">SMS</span><Chip color="rose">No Configurado</Chip></div>
            </div>
        </Card>
    );
};

const NotificationsCard: React.FC<{ data: any, onSave: (data: any) => void }> = ({ data, onSave }) => {
    return (
        <Card>
            <h2 className="text-xl font-bold flex items-center gap-2"><Bell size={20} /> Mis Notificaciones</h2>
        </Card>
    );
};

const PermissionsCard: React.FC<{ data: any, onSave: (data: any) => void }> = ({ data, onSave }) => {
    return (
        <Card>
            <h2 className="text-xl font-bold flex items-center gap-2"><Lock size={20} /> Permisos de Comunicación</h2>
            <p className="text-sm bg-amber-100 text-amber-800 p-2 rounded-md my-4">⚠️ Solo el director puede modificar permisos</p>
            <div className="space-y-4">
                <div>
                    <h3 className="font-semibold mb-2">Comunicados masivos</h3>
                    <div className="space-y-1"><Checkbox label="Director" checked={data.massCommunication.director} readOnly aria-label="Director"/><Checkbox label="Subdirectores" checked={data.massCommunication.subdirector} aria-label="Subdirectores"/><Checkbox label="Coordinadores" checked={data.massCommunication.coordinador} aria-label="Coordinadores"/></div>
                </div>
                 <div>
                    <h3 className="font-semibold mb-2">Límites de envío</h3>
                    <div className="flex gap-4"><Input label="Docentes máx. masivos/mes" type="number" defaultValue={data.limits.teacherMass} aria-label="Docentes máx. masivos/mes"/><Input label="Docentes máx. individuales/día" type="number" defaultValue={data.limits.teacherIndividual} aria-label="Docentes máx. individuales/día"/></div>
                </div>
            </div>
        </Card>
    );
};

const HistoryCard: React.FC<{ data: any[] }> = ({ data }) => {
    return (
        <Card>
            <h2 className="text-xl font-bold flex items-center gap-2"><History size={20} /> Historial de Cambios</h2>
            <div className="mt-4 space-y-3">
                {data.map(item => (
                    <div key={item.id} className="text-sm">
                        <p><span className="font-semibold">{item.user}</span> {item.action}</p>
                        <p className="text-xs text-slate-500">{formatDistanceToNow(parseISO(item.timestamp), { locale: es, addSuffix: true })}</p>
                    </div>
                ))}
            </div>
        </Card>
    )
}

const ServerCard: React.FC<{ data: any, onRefresh: () => void }> = ({ data, onRefresh }) => {
    return (
        <Card>
            <h2 className="text-xl font-bold flex items-center gap-2"><Server size={20} /> Estado del Servidor de Envío</h2>
            <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded-lg">
                    <p className="text-sm font-semibold text-slate-500">Estado del API</p>
                    <p className={`font-bold text-lg ${data.apiStatus === 'Operacional' ? 'text-emerald-600' : 'text-rose-600'}`}>{data.apiStatus}</p>
                </div>
                <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded-lg">
                    <p className="text-sm font-semibold text-slate-500">Última Sincronización</p>
                    <p className="font-bold text-lg">{formatDistanceToNow(parseISO(data.lastSync), { locale: es, addSuffix: true })}</p>
                </div>
            </div>
            <Button variant="tonal" icon={RefreshCw} onClick={onRefresh} className="mt-4" aria-label="Forzar Sincronización">Forzar Sincronización</Button>
        </Card>
    )
}

// FIX: Add main page component and default export.
const InboxTab: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);
        api.getCommunications().then((data: any) => {
            setMessages(data);
            setSelectedMessage(data[0] || null);
            setIsLoading(false);
        });
    }, []);

    const handleMessageAction = (action: 'delete' | 'star' | 'reply') => {
        if (!selectedMessage) return;
        if (action === 'delete') {
            toast.success(`Mensaje "${selectedMessage.subject}" eliminado.`);
            const newMessages = messages.filter(m => m.id !== selectedMessage.id);
            setMessages(newMessages);
            setSelectedMessage(newMessages[0] || null);
        }
        if (action === 'star') {
            const newMessages = messages.map(m => m.id === selectedMessage.id ? { ...m, isImportant: !m.isImportant } : m);
            setMessages(newMessages);
            setSelectedMessage(prev => prev ? { ...prev, isImportant: !prev.isImportant } : null);
        }
    };
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
            <Card className="lg:col-span-1 !p-0 overflow-hidden flex flex-col h-[calc(100vh-280px)]">
                <div className="p-4 border-b border-slate-200 dark:border-slate-700">
                    <div className="relative">
                         <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"/>
                         <Input type="search" placeholder="Buscar en bandeja..." aria-label="Buscar en bandeja" className="!pl-10"/>
                    </div>
                </div>
                <div className="flex-grow overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700">
                    {isLoading ? (
                        <div className="p-4 space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
                    ) : (
                        messages.map(msg => <MessageListItem key={msg.id} message={msg} isSelected={selectedMessage?.id === msg.id} onSelect={() => setSelectedMessage(msg)} />)
                    )}
                </div>
            </Card>
            <div className="lg:col-span-2 h-[calc(100vh-280px)]">
                {selectedMessage ? (
                    <MessageDetailView message={selectedMessage} onAction={handleMessageAction} />
                ) : (
                    <div className="h-full flex items-center justify-center bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                        <p className="text-slate-500">Seleccione un mensaje para verlo.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const SentTab: React.FC = () => {
    return <Card>Contenido de Enviados (en construcción)</Card>;
};

const AutomatedTab: React.FC = () => {
    return <Card>Contenido de Automáticos (en construcción)</Card>;
};

const SettingsTab: React.FC = () => {
    const [settings, setSettings] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);
        api.getCommunicationSettings().then(data => {
            setSettings(data);
            setIsLoading(false);
        });
    }, []);

    if (isLoading || !settings) {
        return <div className="grid grid-cols-1 lg:grid-cols-2 gap-6"><Card><Skeleton className="h-96 w-full"/></Card><Card><Skeleton className="h-96 w-full"/></Card></div>
    }
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-6">
                <SignatureCard data={settings.signature} onSave={api.saveSignature} />
                <TemplatesCard data={settings.templates} onSave={api.saveTemplates} />
                <ChannelsCard data={settings.channels} onSave={api.saveChannels} />
            </div>
            <div className="space-y-6">
                <NotificationsCard data={settings.notifications} onSave={api.saveNotificationPrefs} />
                <PermissionsCard data={settings.permissions} onSave={api.savePermissions} />
                <HistoryCard data={settings.changeHistory} />
                <ServerCard data={{ apiStatus: 'Operacional', lastSync: new Date().toISOString() }} onRefresh={() => toast.success('Sincronización forzada con éxito.')} />
            </div>
        </div>
    );
};


const ComunicacionesPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('inbox');
  
  const tabs = [
    { id: 'inbox', label: 'Bandeja de Entrada', icon: Inbox },
    { id: 'sent', label: 'Enviados', icon: Send },
    { id: 'automated', label: 'Automáticos', icon: RotateCw },
    { id: 'settings', label: 'Configuración', icon: Settings },
  ];

  const renderContent = () => {
    switch(activeTab) {
        case 'inbox': return <InboxTab />;
        case 'sent': return <SentTab />;
        case 'automated': return <AutomatedTab />;
        case 'settings': return <SettingsTab />;
        default: return null;
    }
  }

  return (
    <ModulePage
      title="Comunicaciones"
      description="Gestione la comunicación con apoderados, docentes y personal."
      icon={MessageSquare}
      actionsRight={<Button variant="filled" icon={Plus} aria-label="Nuevo Mensaje">Nuevo Mensaje</Button>}
      filters={
        <nav className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-700">
          {tabs.map(tab => (
            <Button
              key={tab.id}
              variant="text"
              icon={tab.icon}
              onClick={() => setActiveTab(tab.id)}
              aria-label={tab.label}
              className={`!rounded-b-none !border-b-2 ${activeTab === tab.id ? '!border-indigo-600 !text-indigo-600' : 'border-transparent text-slate-500'}`}
            >
              {tab.label}
            </Button>
          ))}
        </nav>
      }
      content={
        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="h-full">
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      }
    />
  );
};

export default ComunicacionesPage;
