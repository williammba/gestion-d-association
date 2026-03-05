import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SectionHeader } from '@/components/SectionHeader';
import { useAuth } from '@/contexts/AuthContext';
import { useAppSetting, useUpdateAppSetting } from '@/hooks/useAppSettings';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  Settings, Key, Lock, Save, Palette, Image, Phone, Mail, MapPin, Building2, Wallet
} from 'lucide-react';

const ParametresPage = () => {
  const { isAdmin, currentAssociation } = useAuth();
  const { data: currentAdminPin } = useAppSetting('admin_pin');
  const { data: caisseSecoursMin } = useAppSetting('montant_caisse_secours_min');
  const updateSettingMutation = useUpdateAppSetting();

  // PIN change
  const [showPinChangeModal, setShowPinChangeModal] = useState(false);
  const [oldPin, setOldPin] = useState('');
  const [newAdminPin, setNewAdminPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');

  // Customization
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [customColor, setCustomColor] = useState(currentAssociation?.primaryColor || '#007A33');
  const [assocName, setAssocName] = useState(currentAssociation?.name || '');
  const [assocPhone, setAssocPhone] = useState('');
  const [assocEmail, setAssocEmail] = useState('');
  const [assocLocation, setAssocLocation] = useState(currentAssociation?.location || '');
  const [uploading, setUploading] = useState(false);

  // Caisse secours min
  const [showCaisseMinModal, setShowCaisseMinModal] = useState(false);
  const [caisseMin, setCaisseMin] = useState(caisseSecoursMin || '0');

  const handleChangeAdminPin = async () => {
    setPinError('');
    if (oldPin !== (currentAdminPin || '1234')) {
      setPinError("L'ancien PIN est incorrect");
      return;
    }
    if (newAdminPin.length !== 4 || !/^\d{4}$/.test(newAdminPin)) {
      setPinError('Le nouveau PIN doit contenir exactement 4 chiffres');
      return;
    }
    if (newAdminPin !== confirmPin) {
      setPinError('Les PINs ne correspondent pas');
      return;
    }
    await updateSettingMutation.mutateAsync({ key: 'admin_pin', value: newAdminPin });
    toast.success('PIN administrateur modifié');
    setShowPinChangeModal(false);
    setOldPin(''); setNewAdminPin(''); setConfirmPin('');
  };

  const handleOpenCustomize = async () => {
    if (!currentAssociation) return;
    // Fetch latest association data
    const { data } = await supabase.from('associations').select('*').eq('id', currentAssociation.id).single();
    if (data) {
      setAssocName(data.name);
      setCustomColor(data.primary_color || '#007A33');
      setAssocPhone((data as any).phone || '');
      setAssocEmail((data as any).email || '');
      setAssocLocation(data.location || '');
    }
    setShowCustomizeModal(true);
  };

  const handleSaveCustomization = async () => {
    if (!currentAssociation) return;
    const { error } = await supabase
      .from('associations')
      .update({
        name: assocName,
        primary_color: customColor,
        location: assocLocation || null,
        phone: assocPhone || null,
        email: assocEmail || null,
      } as any)
      .eq('id', currentAssociation.id);

    if (error) {
      toast.error('Erreur: ' + error.message);
    } else {
      toast.success('Personnalisation enregistrée');
      setShowCustomizeModal(false);
    }
  };

  const handleUploadLogo = async (file: File) => {
    if (!currentAssociation) return;
    setUploading(true);
    try {
      const ext = file.name.split('.').pop();
      const filePath = `${currentAssociation.id}/logo.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('association-logos')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('association-logos')
        .getPublicUrl(filePath);

      await supabase
        .from('associations')
        .update({ logo_url: urlData.publicUrl } as any)
        .eq('id', currentAssociation.id);

      toast.success('Logo uploadé avec succès');
    } catch (err: any) {
      toast.error('Erreur upload: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveCaisseMin = async () => {
    await updateSettingMutation.mutateAsync({ key: 'montant_caisse_secours_min', value: caisseMin });
    toast.success('Montant minimum caisse secours mis à jour');
    setShowCaisseMinModal(false);
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen pb-20">
        <div className="bg-primary px-4 pt-6 pb-4">
          <h1 className="text-xl font-bold text-primary-foreground">Paramètres</h1>
        </div>
        <div className="flex items-center justify-center h-[50vh]">
          <Card className="max-w-sm mx-4">
            <CardContent className="pt-6 text-center">
              <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Accès réservé aux administrateurs</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      <div className="bg-primary px-4 pt-6 pb-4">
        <h1 className="text-xl font-bold text-primary-foreground mb-2">Paramètres</h1>
        <p className="text-sm text-primary-foreground/80">Personnalisation de l'association</p>
      </div>

      <div className="px-4 py-4 space-y-6">
        {/* Personnalisation */}
        <section>
          <SectionHeader title="Personnalisation" icon={Palette} />
          <Card>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Informations de l'association</p>
                  <p className="text-xs text-muted-foreground">Nom, logo, couleur, contacts</p>
                </div>
                <Button size="sm" variant="outline" onClick={handleOpenCustomize}>
                  <Palette className="h-4 w-4 mr-1" /> Modifier
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Caisse secours minimum */}
        <section>
          <SectionHeader title="Caisse Secours" icon={Wallet} />
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Montant minimum caisse secours</p>
                  <p className="text-xs text-muted-foreground">
                    Actuellement : {Number(caisseSecoursMin || 0).toLocaleString('fr-FR')} FCFA
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => { setCaisseMin(caisseSecoursMin || '0'); setShowCaisseMinModal(true); }}>
                  Modifier
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Sécurité */}
        <section>
          <SectionHeader title="Sécurité" icon={Lock} />
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Code PIN Administrateur</p>
                  <p className="text-xs text-muted-foreground">PIN de connexion admin</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => setShowPinChangeModal(true)}>
                  <Key className="h-4 w-4 mr-1" /> Modifier
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>

      {/* Customize Modal */}
      <Dialog open={showCustomizeModal} onOpenChange={setShowCustomizeModal}>
        <DialogContent className="max-w-md mx-4 max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Personnalisation</DialogTitle>
            <DialogDescription>Informations et apparence de l'association</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-2"><Building2 className="h-4 w-4" />Nom de l'association</Label>
              <Input value={assocName} onChange={e => setAssocName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2"><Phone className="h-4 w-4" />Téléphone</Label>
              <Input value={assocPhone} onChange={e => setAssocPhone(e.target.value)} placeholder="+237 6XX XXX XXX" />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2"><Mail className="h-4 w-4" />Email</Label>
              <Input value={assocEmail} onChange={e => setAssocEmail(e.target.value)} placeholder="contact@association.cm" />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2"><MapPin className="h-4 w-4" />Localisation</Label>
              <Input value={assocLocation} onChange={e => setAssocLocation(e.target.value)} placeholder="Ville, Quartier" />
            </div>

            {/* Logo upload */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2"><Image className="h-4 w-4" />Logo</Label>
              <Input type="file" accept="image/*" disabled={uploading}
                onChange={e => { if (e.target.files?.[0]) handleUploadLogo(e.target.files[0]); }} />
              {uploading && <p className="text-xs text-muted-foreground">Upload en cours...</p>}
            </div>

            {/* Color */}
            <div className="space-y-2">
              <Label>Couleur primaire</Label>
              <div className="flex items-center gap-3">
                <input type="color" value={customColor} onChange={e => setCustomColor(e.target.value)}
                  className="h-10 w-16 rounded border cursor-pointer" />
                <Input value={customColor} onChange={e => setCustomColor(e.target.value)} className="flex-1" />
              </div>
              <div className="flex gap-2 mt-2">
                {['#007A33', '#1e40af', '#7c3aed', '#dc2626', '#ea580c', '#0d9488'].map(color => (
                  <button key={color} className="h-8 w-8 rounded-full border-2 transition-transform hover:scale-110"
                    style={{ backgroundColor: color, borderColor: customColor === color ? 'black' : 'transparent' }}
                    onClick={() => setCustomColor(color)} />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowCustomizeModal(false)}>Annuler</Button>
            <Button onClick={handleSaveCustomization}><Save className="h-4 w-4 mr-1" />Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Caisse Min Modal */}
      <Dialog open={showCaisseMinModal} onOpenChange={setShowCaisseMinModal}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle>Montant minimum caisse secours</DialogTitle>
            <DialogDescription>Ce montant détermine si un membre est "à jour" ou "pas à jour"</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label>Montant (FCFA)</Label>
            <Input type="number" value={caisseMin} onChange={e => setCaisseMin(e.target.value)} />
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowCaisseMinModal(false)}>Annuler</Button>
            <Button onClick={handleSaveCaisseMin}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* PIN Change Modal */}
      <Dialog open={showPinChangeModal} onOpenChange={setShowPinChangeModal}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Key className="h-5 w-5 text-primary" />Modifier le PIN Admin</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Ancien PIN</Label><Input type="password" maxLength={4} placeholder="••••" value={oldPin} onChange={e => { setOldPin(e.target.value); setPinError(''); }} /></div>
            <div className="space-y-2"><Label>Nouveau PIN</Label><Input type="password" maxLength={4} placeholder="••••" value={newAdminPin} onChange={e => { setNewAdminPin(e.target.value); setPinError(''); }} /></div>
            <div className="space-y-2"><Label>Confirmer</Label><Input type="password" maxLength={4} placeholder="••••" value={confirmPin} onChange={e => { setConfirmPin(e.target.value); setPinError(''); }} /></div>
            {pinError && <p className="text-xs text-destructive">{pinError}</p>}
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowPinChangeModal(false)}>Annuler</Button>
            <Button onClick={handleChangeAdminPin} disabled={!oldPin || !newAdminPin || !confirmPin}>
              <Save className="h-4 w-4 mr-1" />Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ParametresPage;
