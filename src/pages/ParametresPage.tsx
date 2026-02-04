import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { SectionHeader } from '@/components/SectionHeader';
import { MemberAvatar } from '@/components/MemberAvatar';
import { useAuth } from '@/contexts/AuthContext';
import { Member, MemberRole, generatePin } from '@/types';
import { getRoleLabel } from '@/data/mockData';
import { 
  Settings, 
  Users, 
  Plus, 
  RefreshCw, 
  Copy, 
  Check,
  UserPlus,
  Key,
  Search
} from 'lucide-react';
import { cn } from '@/lib/utils';

const ParametresPage = () => {
  const { members, addMember, regeneratePin, isAdmin } = useAuth();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [newPin, setNewPin] = useState('');
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Form state for new member
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    role: 'membre' as MemberRole,
  });
  const [generatedPin, setGeneratedPin] = useState('');

  const filteredMembers = members.filter(m => 
    `${m.firstName} ${m.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.phone.includes(searchQuery)
  );

  const handleAddMember = () => {
    const pin = generatePin();
    const newMember: Member = {
      id: Date.now().toString(),
      ...formData,
      dateAdhesion: new Date().toISOString().split('T')[0],
      positionTontineHebdo: members.length + 1,
      isActive: true,
      pin,
      soldeScolaire: 0,
      soldeAnnuelle: 0,
    };
    
    addMember(newMember);
    setGeneratedPin(pin);
    setFormData({
      firstName: '',
      lastName: '',
      phone: '',
      email: '',
      role: 'membre',
    });
  };

  const handleRegeneratePin = (member: Member) => {
    setSelectedMember(member);
    const pin = regeneratePin(member.id);
    setNewPin(pin);
    setShowPinModal(true);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
              <p className="text-muted-foreground">
                Accès réservé au Président et au Secrétaire
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <div className="bg-primary px-4 pt-6 pb-4">
        <h1 className="text-xl font-bold text-primary-foreground mb-2">Paramètres</h1>
        <p className="text-sm text-primary-foreground/80">
          Administration de l'association
        </p>
      </div>

      <div className="px-4 py-4 space-y-6">
        {/* Section Gestion des membres */}
        <section>
          <SectionHeader 
            title="Gestion des membres" 
            icon={Users}
            action={
              <Button size="sm" onClick={() => setShowAddModal(true)}>
                <Plus className="h-4 w-4 mr-1" />
                Ajouter
              </Button>
            }
          />

          {/* Recherche */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Rechercher un membre..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Liste des membres */}
          <Card>
            <CardContent className="p-3">
              <div className="space-y-2">
                {filteredMembers.map(member => (
                  <div 
                    key={member.id}
                    className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <MemberAvatar member={member} size="sm" />
                      <div>
                        <p className="font-medium text-sm">
                          {member.firstName} {member.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {getRoleLabel(member.role)} • {member.phone}
                        </p>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleRegeneratePin(member)}
                    >
                      <RefreshCw className="h-3 w-3 mr-1" />
                      PIN
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>
      </div>

      {/* Modal Ajouter membre */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-md mx-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-primary" />
              Nouveau membre
            </DialogTitle>
          </DialogHeader>
          
          {!generatedPin ? (
            <>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Prénom</Label>
                    <Input 
                      placeholder="Prénom"
                      value={formData.firstName}
                      onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Nom</Label>
                    <Input 
                      placeholder="Nom"
                      value={formData.lastName}
                      onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Téléphone</Label>
                  <Input 
                    type="tel"
                    placeholder="+237 6XX XXX XXX"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Email (optionnel)</Label>
                  <Input 
                    type="email"
                    placeholder="email@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Rôle</Label>
                  <Select 
                    value={formData.role} 
                    onValueChange={(v) => setFormData({...formData, role: v as MemberRole})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="membre">Membre</SelectItem>
                      <SelectItem value="commissaire">Commissaire</SelectItem>
                      <SelectItem value="secretaire-adjoint">Secrétaire Adjoint</SelectItem>
                      <SelectItem value="tresorier-adjoint">Trésorier Adjoint</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => setShowAddModal(false)}>
                  Annuler
                </Button>
                <Button 
                  onClick={handleAddMember}
                  disabled={!formData.firstName || !formData.lastName || !formData.phone}
                >
                  Ajouter le membre
                </Button>
              </DialogFooter>
            </>
          ) : (
            <div className="text-center py-4">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Check className="h-8 w-8 text-primary" />
              </div>
              <p className="font-medium mb-2">Membre ajouté avec succès!</p>
              <p className="text-sm text-muted-foreground mb-4">
                Voici le code PIN généré automatiquement :
              </p>
              <div className="flex items-center justify-center gap-2 mb-6">
                <div className="bg-muted px-6 py-3 rounded-lg">
                  <span className="text-2xl font-mono font-bold tracking-widest">
                    {generatedPin}
                  </span>
                </div>
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => copyToClipboard(generatedPin)}
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Communiquez ce code au nouveau membre
              </p>
              <Button 
                className="mt-4 w-full"
                onClick={() => {
                  setShowAddModal(false);
                  setGeneratedPin('');
                }}
              >
                Fermer
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal Régénérer PIN */}
      <Dialog open={showPinModal} onOpenChange={setShowPinModal}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Key className="h-5 w-5 text-primary" />
              Nouveau code PIN
            </DialogTitle>
            <DialogDescription>
              PIN régénéré pour {selectedMember?.firstName} {selectedMember?.lastName}
            </DialogDescription>
          </DialogHeader>
          
          <div className="text-center py-4">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="bg-muted px-6 py-3 rounded-lg">
                <span className="text-2xl font-mono font-bold tracking-widest">
                  {newPin}
                </span>
              </div>
              <Button 
                variant="outline" 
                size="icon"
                onClick={() => copyToClipboard(newPin)}
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Communiquez ce nouveau code au membre
            </p>
          </div>

          <DialogFooter>
            <Button onClick={() => setShowPinModal(false)} className="w-full">
              Fermer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ParametresPage;
