import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { useAssociation } from '@/contexts/AssociationContext';
import { supabase } from '@/integrations/supabase/client';
import { MemberRole, generatePin } from '@/types';
import { 
  Building2, 
  ArrowLeft, 
  User, 
  Check,
  Copy
} from 'lucide-react';
import { toast } from 'sonner';

const CreateAssociationPage = () => {
  const navigate = useNavigate();
  const { createAssociation, setCurrentAssociation } = useAssociation();
  const [step, setStep] = useState<'association' | 'creator' | 'done'>('association');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdPin, setCreatedPin] = useState('');
  const [createdIdentifier, setCreatedIdentifier] = useState('');
  const [copied, setCopied] = useState(false);

  // Association form
  const [assocForm, setAssocForm] = useState({
    identifier: '',
    name: '',
    description: '',
    location: '',
  });

  // Creator form
  const [creatorForm, setCreatorForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    dateNaissance: '',
    location: '',
    role: 'president' as MemberRole,
  });

  const handleCreateAssociation = () => {
    if (assocForm.identifier.length < 8) {
      setError('L\'identifiant doit contenir au moins 8 caractères');
      return;
    }
    if (!assocForm.name.trim()) {
      setError('Le nom de l\'association est requis');
      return;
    }
    setError('');
    setStep('creator');
  };

  const handleCreateAll = async () => {
    if (!creatorForm.firstName || !creatorForm.lastName || !creatorForm.phone) {
      setError('Nom, prénom et téléphone sont requis');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Create the association
      const result = await createAssociation({
        identifier: assocForm.identifier,
        name: assocForm.name,
        description: assocForm.description || undefined,
        location: assocForm.location || undefined,
      });

      if (result.error || !result.association) {
        setError(result.error || 'Erreur lors de la création');
        setIsLoading(false);
        return;
      }

      const association = result.association;

      // Generate PIN for creator
      const pin = generatePin();

      // Create the creator as first member
      const { error: memberError } = await supabase
        .from('members')
        .insert({
          first_name: creatorForm.firstName,
          last_name: creatorForm.lastName,
          phone: creatorForm.phone,
          email: creatorForm.email || null,
          date_naissance: creatorForm.dateNaissance || null,
          role: creatorForm.role,
          pin,
          association_id: association.id,
          date_adhesion: new Date().toISOString().split('T')[0],
          is_active: true,
          position_tontine_hebdo: 1,
        });

      if (memberError) {
        setError('Erreur lors de la création du membre: ' + memberError.message);
        setIsLoading(false);
        return;
      }

      // Update created_by on association
      await supabase
        .from('associations')
        .update({ created_by: null }) // We don't track created_by for now
        .eq('id', association.id);

      setCreatedPin(pin);
      setCreatedIdentifier(association.identifier);
      setCurrentAssociation(association);
      setStep('done');
      toast.success('Association créée avec succès !');
    } catch (err: any) {
      setError(err.message || 'Erreur inattendue');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (step === 'done') {
    return (
      <div className="min-h-screen bg-background">
        <div className="bg-primary px-6 pt-8 pb-6">
          <h1 className="text-xl font-bold text-primary-foreground">Association Créée !</h1>
          <p className="text-sm text-primary-foreground/80">Votre association est prête</p>
        </div>

        <div className="px-6 py-6 space-y-4">
          <Card className="border-primary">
            <CardContent className="p-6 text-center space-y-4">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <Check className="h-8 w-8 text-primary" />
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground">Identifiant de l'association</p>
                <div className="flex items-center justify-center gap-2 mt-1">
                  <p className="text-2xl font-mono font-bold text-primary tracking-wider">
                    {createdIdentifier}
                  </p>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => copyToClipboard(createdIdentifier)}
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="bg-muted rounded-lg p-4">
                <p className="text-sm text-muted-foreground mb-1">Votre code PIN</p>
                <p className="text-3xl font-mono font-bold text-foreground tracking-wider">
                  {createdPin}
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Conservez ce PIN précieusement, il vous servira pour vous connecter
                </p>
              </div>

              <p className="text-xs text-muted-foreground">
                Partagez l'identifiant <strong>{createdIdentifier}</strong> avec vos membres pour qu'ils puissent rejoindre l'association
              </p>
            </CardContent>
          </Card>

          <Button 
            className="w-full" 
            onClick={() => navigate(`/a/${createdIdentifier}`)}
          >
            Se connecter à l'association
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary px-6 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-2">
          <Button 
            variant="ghost" 
            size="icon" 
            className="text-primary-foreground hover:bg-primary-foreground/20"
            onClick={() => step === 'creator' ? setStep('association') : navigate('/')}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-lg font-bold text-primary-foreground">
              {step === 'association' ? 'Nouvelle Association' : 'Votre Profil'}
            </h1>
            <p className="text-xs text-primary-foreground/80">
              Étape {step === 'association' ? '1/2' : '2/2'}
            </p>
          </div>
        </div>
      </div>

      <div className="px-6 py-4">
        {step === 'association' && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                Informations de l'association
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Identifiant unique *</Label>
                <Input
                  placeholder="Ex: GE0123COM (min. 8 caractères)"
                  value={assocForm.identifier}
                  onChange={(e) => setAssocForm({...assocForm, identifier: e.target.value.toUpperCase().replace(/\s/g, '')})}
                  className="font-mono uppercase tracking-wider"
                  maxLength={20}
                />
                <p className="text-xs text-muted-foreground">
                  Minimum 8 caractères, sera utilisé par les membres pour retrouver l'association
                </p>
              </div>

              <div className="space-y-2">
                <Label>Nom de l'association *</Label>
                <Input
                  placeholder="Ex: Association des Jeunes de..."
                  value={assocForm.name}
                  onChange={(e) => setAssocForm({...assocForm, name: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <Label>Description (optionnel)</Label>
                <Textarea
                  placeholder="Décrivez brièvement l'objet de l'association..."
                  value={assocForm.description}
                  onChange={(e) => setAssocForm({...assocForm, description: e.target.value})}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>Localisation (optionnel)</Label>
                <Input
                  placeholder="Ex: Douala, Cameroun"
                  value={assocForm.location}
                  onChange={(e) => setAssocForm({...assocForm, location: e.target.value})}
                />
              </div>

              {error && <p className="text-xs text-destructive">{error}</p>}

              <Button className="w-full" onClick={handleCreateAssociation}>
                Continuer
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 'creator' && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Vos informations (créateur)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Prénom *</Label>
                  <Input
                    placeholder="Prénom"
                    value={creatorForm.firstName}
                    onChange={(e) => setCreatorForm({...creatorForm, firstName: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Nom *</Label>
                  <Input
                    placeholder="Nom"
                    value={creatorForm.lastName}
                    onChange={(e) => setCreatorForm({...creatorForm, lastName: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Téléphone *</Label>
                <Input
                  type="tel"
                  placeholder="+237 6XX XXX XXX"
                  value={creatorForm.phone}
                  onChange={(e) => setCreatorForm({...creatorForm, phone: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <Label>Email (optionnel)</Label>
                <Input
                  type="email"
                  placeholder="email@example.com"
                  value={creatorForm.email}
                  onChange={(e) => setCreatorForm({...creatorForm, email: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <Label>Date de naissance</Label>
                <Input
                  type="date"
                  value={creatorForm.dateNaissance}
                  onChange={(e) => setCreatorForm({...creatorForm, dateNaissance: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <Label>Localisation</Label>
                <Input
                  placeholder="Ex: Douala"
                  value={creatorForm.location}
                  onChange={(e) => setCreatorForm({...creatorForm, location: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <Label>Rôle dans l'association</Label>
                <Select 
                  value={creatorForm.role} 
                  onValueChange={(v) => setCreatorForm({...creatorForm, role: v as MemberRole})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="president">Président</SelectItem>
                    <SelectItem value="vice-president">Vice-Président</SelectItem>
                    <SelectItem value="secretaire">Secrétaire</SelectItem>
                    <SelectItem value="secretaire-adjoint">Secrétaire Adjoint</SelectItem>
                    <SelectItem value="tresorier">Trésorier</SelectItem>
                    <SelectItem value="commissaire">Commissaire</SelectItem>
                    <SelectItem value="commissaire-adjoint">Commissaire Adjoint</SelectItem>
                    <SelectItem value="senseur">Senseur</SelectItem>
                    <SelectItem value="vice-senseur">Vice-Senseur</SelectItem>
                    <SelectItem value="membre">Membre</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {error && <p className="text-xs text-destructive">{error}</p>}

              <Button 
                className="w-full" 
                onClick={handleCreateAll}
                disabled={isLoading}
              >
                {isLoading ? 'Création en cours...' : 'Créer l\'association'}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default CreateAssociationPage;
