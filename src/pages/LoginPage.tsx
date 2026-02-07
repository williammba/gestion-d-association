import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { Lock, Phone, User, Shield } from 'lucide-react';

const LoginPage = () => {
  const { login } = useAuth();
  const [activeTab, setActiveTab] = useState<'admin' | 'member'>('admin');
  const [isLoading, setIsLoading] = useState(false);
  
  // Admin login state
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPin, setAdminPin] = useState('');
  const [adminError, setAdminError] = useState('');

  // Member login state
  const [memberPhone, setMemberPhone] = useState('');
  const [memberPin, setMemberPin] = useState('');
  const [memberError, setMemberError] = useState('');

  const handleAdminLogin = async () => {
    setAdminError('');
    setIsLoading(true);
    try {
      const result = await login(adminUsername, adminPin);
      if (!result.success) {
        setAdminError(result.error || 'Identifiants incorrects');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleMemberLogin = async () => {
    setMemberError('');
    setIsLoading(true);
    try {
      const result = await login(memberPhone, memberPin);
      if (!result.success) {
        setMemberError(result.error || 'Identifiants incorrects');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="cameroon-banner h-2" />
      <div className="bg-primary px-4 pt-6 pb-4">
        <h1 className="text-xl font-bold text-primary-foreground">Connexion</h1>
        <p className="text-sm text-primary-foreground/80">AJBA Tontine Management</p>
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-sm">
          <CardHeader className="text-center pb-4">
            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl font-bold text-primary">A</span>
            </div>
            <CardTitle>AJBA</CardTitle>
            <p className="text-sm text-muted-foreground">
              Association des Jeunes Bansoa de l'Adamaoua
            </p>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'admin' | 'member')}>
              <TabsList className="w-full grid grid-cols-2 mb-4">
                <TabsTrigger value="admin" className="flex items-center gap-1">
                  <Shield className="h-4 w-4" />
                  Admin
                </TabsTrigger>
                <TabsTrigger value="member" className="flex items-center gap-1">
                  <User className="h-4 w-4" />
                  Membre
                </TabsTrigger>
              </TabsList>

              <TabsContent value="admin" className="space-y-4">
                <div className="space-y-2">
                  <Label>Nom d'utilisateur</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="AJBA"
                      value={adminUsername}
                      onChange={(e) => {
                        setAdminUsername(e.target.value);
                        setAdminError('');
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
                      placeholder="••••"
                      maxLength={4}
                      value={adminPin}
                      onChange={(e) => {
                        setAdminPin(e.target.value);
                        setAdminError('');
                      }}
                      className="pl-10"
                    />
                  </div>
                  {adminError && (
                    <p className="text-xs text-destructive">{adminError}</p>
                  )}
                </div>
                <Button className="w-full" onClick={handleAdminLogin} disabled={isLoading}>
                  <Lock className="h-4 w-4 mr-2" />
                  {isLoading ? 'Connexion...' : 'Se connecter'}
                </Button>
                <p className="text-xs text-center text-muted-foreground">
                  Connexion réservée au Président et au Secrétaire
                </p>
              </TabsContent>

              <TabsContent value="member" className="space-y-4">
                <div className="space-y-2">
                  <Label>Numéro de téléphone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      type="tel" 
                      placeholder="+237 6XX XXX XXX"
                      value={memberPhone}
                      onChange={(e) => {
                        setMemberPhone(e.target.value);
                        setMemberError('');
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
                      placeholder="••••"
                      maxLength={4}
                      value={memberPin}
                      onChange={(e) => {
                        setMemberPin(e.target.value);
                        setMemberError('');
                      }}
                      className="pl-10"
                    />
                  </div>
                  {memberError && (
                    <p className="text-xs text-destructive">{memberError}</p>
                  )}
                </div>
                <Button className="w-full" onClick={handleMemberLogin} disabled={isLoading}>
                  <Lock className="h-4 w-4 mr-2" />
                  {isLoading ? 'Connexion...' : 'Se connecter'}
                </Button>
                <p className="text-xs text-center text-muted-foreground">
                  Utilisez le PIN fourni par l'association
                </p>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
