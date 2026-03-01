import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useAssociation } from '@/contexts/AssociationContext';
import { Lock, Phone, Building2, ArrowLeft, Copy, Check } from 'lucide-react';

const LoginPage = () => {
  const { identifier } = useParams<{ identifier: string }>();
  const navigate = useNavigate();
  const { login } = useAuth();
  const { currentAssociation, findAssociation, setCurrentAssociation } = useAssociation();
  
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingAssoc, setIsLoadingAssoc] = useState(true);
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const loadAssociation = async () => {
      if (identifier && !currentAssociation) {
        const assoc = await findAssociation(identifier);
        if (assoc) {
          setCurrentAssociation(assoc);
        }
      }
      setIsLoadingAssoc(false);
    };
    loadAssociation();
  }, [identifier]);

  const handleLogin = async () => {
    setError('');
    setIsLoading(true);
    try {
      const result = await login(phone, pin);
      if (!result.success) {
        setError(result.error || 'Identifiants incorrects');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const copyLink = () => {
    const url = `${window.location.origin}/a/${currentAssociation?.identifier}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoadingAssoc) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Chargement...</p>
      </div>
    );
  }

  if (!currentAssociation) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6">
        <Card className="w-full max-w-sm">
          <CardContent className="pt-6 text-center space-y-4">
            <Building2 className="h-12 w-12 text-muted-foreground mx-auto" />
            <p className="text-muted-foreground">
              Association non trouvée avec l'identifiant <strong>{identifier}</strong>
            </p>
            <Button variant="outline" onClick={() => navigate('/')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour à l'accueil
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="bg-primary px-4 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-2">
          <Button
            variant="ghost"
            size="icon"
            className="text-primary-foreground hover:bg-primary-foreground/20"
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-lg font-bold text-primary-foreground">Connexion</h1>
            <p className="text-xs text-primary-foreground/80">GESACOM</p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-sm">
          <CardHeader className="text-center pb-4">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
              <Building2 className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-lg">{currentAssociation.name}</CardTitle>
            <div className="flex items-center justify-center gap-2 mt-2">
              <Badge variant="secondary" className="font-mono tracking-wider">
                {currentAssociation.identifier}
              </Badge>
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={copyLink}>
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              </Button>
            </div>
            {currentAssociation.location && (
              <p className="text-xs text-muted-foreground mt-1">
                📍 {currentAssociation.location}
              </p>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Numéro de téléphone</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  type="tel" 
                  placeholder="+237 6XX XXX XXX"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setError('');
                  }}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Code PIN</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  type="password" 
                  placeholder="SA••••"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value);
                    setError('');
                  }}
                  className="pl-10"
                />
              </div>
              {error && (
                <p className="text-xs text-destructive">{error}</p>
              )}
            </div>

            <Button className="w-full" onClick={handleLogin} disabled={isLoading}>
              <Lock className="h-4 w-4 mr-2" />
              {isLoading ? 'Connexion...' : 'Se connecter'}
            </Button>

            <p className="text-xs text-center text-muted-foreground">
              Utilisez le PIN fourni par l'administrateur de l'association
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
