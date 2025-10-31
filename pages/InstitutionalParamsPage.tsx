import React, { useState } from 'react';
import { Briefcase, Save } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { ModulePage } from '@/layouts/ModulePage';
import Card from '@/ui/Card';
import Button from '@/ui/Button';
import Input from '@/ui/Input';
import Select from '@/ui/Select';

const InstitutionalParamsPage: React.FC = () => {
    const [formData, setFormData] = useState({
        codigoModular: '1234567',
        nombreIE: 'IEE 6049 Ricardo Palma',
        resolucionCreacion: 'RD N° 0123-2024-DRELM',
        nombreDirector: 'Ángel G. Morales',
        dniDirector: '12345678',
        ugel: 'UGEL 07',
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        // Here you would save the data to a store or API
        console.log('Saving institutional params:', formData);
        toast.success("Parámetros de la institución guardados con éxito.");
    };
    
    return (
        <ModulePage
            title="Parámetros de la Institución"
            description="Configure los datos oficiales de la I.E. que se usarán en todos los reportes."
            icon={Briefcase}
            filters={<></>}
            content={
                <div className="max-w-4xl mx-auto">
                    <Card>
                        <form onSubmit={handleSave} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Input
                                    label="Código Modular"
                                    id="codigoModular"
                                    name="codigoModular"
                                    value={formData.codigoModular}
                                    onChange={handleInputChange}
                                    required
                                    aria-label="Código Modular"
                                />
                                <Select
                                    label="UGEL a la que pertenece"
                                    id="ugel"
                                    name="ugel"
                                    value={formData.ugel}
                                    onChange={handleInputChange}
                                    required
                                    aria-label="UGEL a la que pertenece"
                                >
                                    <option>UGEL 01</option>
                                    <option>UGEL 02</option>
                                    <option>UGEL 03</option>
                                    <option>UGEL 04</option>
                                    <option>UGEL 05</option>
                                    <option>UGEL 06</option>
                                    <option>UGEL 07</option>
                                </Select>
                            </div>

                            <Input
                                label="Nombre Completo de la I.E."
                                id="nombreIE"
                                name="nombreIE"
                                value={formData.nombreIE}
                                onChange={handleInputChange}
                                required
                                aria-label="Nombre Completo de la I.E."
                            />

                            <Input
                                label="N° de Resolución de Creación"
                                id="resolucionCreacion"
                                name="resolucionCreacion"
                                value={formData.resolucionCreacion}
                                onChange={handleInputChange}
                                required
                                aria-label="N° de Resolución de Creación"
                            />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Input
                                    label="Nombre Completo del Director(a)"
                                    id="nombreDirector"
                                    name="nombreDirector"
                                    value={formData.nombreDirector}
                                    onChange={handleInputChange}
                                    required
                                    aria-label="Nombre Completo del Director(a)"
                                />
                                <Input
                                    label="DNI del Director(a)"
                                    id="dniDirector"
                                    name="dniDirector"
                                    value={formData.dniDirector}
                                    onChange={handleInputChange}
                                    required
                                    aria-label="DNI del Director(a)"
                                />
                            </div>

                            <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-700">
                                <Button type="submit" variant="filled" icon={Save} aria-label="Guardar Parámetros">
                                    Guardar Parámetros
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            }
        />
    );
};

export default InstitutionalParamsPage;