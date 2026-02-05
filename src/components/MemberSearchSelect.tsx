 import { useState, useMemo } from 'react';
 import { Input } from '@/components/ui/input';
 import { 
   Select, 
   SelectContent, 
   SelectItem, 
   SelectTrigger, 
   SelectValue 
 } from '@/components/ui/select';
 import { Search } from 'lucide-react';
 import { Member } from '@/types';
 import { MemberAvatar } from './MemberAvatar';
 
 interface MemberSearchSelectProps {
   members: Member[];
   value?: string;
   onValueChange: (memberId: string) => void;
   placeholder?: string;
   className?: string;
 }
 
 export const MemberSearchSelect = ({
   members,
   value,
   onValueChange,
   placeholder = 'Sélectionner un membre',
   className
 }: MemberSearchSelectProps) => {
   const [searchQuery, setSearchQuery] = useState('');
 
   const filteredMembers = useMemo(() => {
     if (!searchQuery.trim()) return members;
     
     const query = searchQuery.toLowerCase();
     return members.filter(member => {
       const fullName = `${member.firstName} ${member.lastName}`.toLowerCase();
       const phone = member.phone.replace(/\s/g, '').toLowerCase();
       return fullName.includes(query) || phone.includes(query);
     });
   }, [members, searchQuery]);
 
   const selectedMember = members.find(m => m.id === value);
 
   return (
     <div className={className}>
       {/* Barre de recherche */}
       <div className="relative mb-2">
         <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
         <Input
           placeholder="Rechercher un membre..."
           value={searchQuery}
           onChange={(e) => setSearchQuery(e.target.value)}
           className="pl-10"
         />
       </div>
       
       {/* Select */}
       <Select value={value} onValueChange={onValueChange}>
         <SelectTrigger>
           <SelectValue placeholder={placeholder}>
             {selectedMember && (
               <div className="flex items-center gap-2">
                 <MemberAvatar member={selectedMember} size="sm" />
                 <span>{selectedMember.firstName} {selectedMember.lastName}</span>
               </div>
             )}
           </SelectValue>
         </SelectTrigger>
         <SelectContent>
           {filteredMembers.length === 0 ? (
             <div className="py-6 text-center text-sm text-muted-foreground">
               Aucun membre trouvé
             </div>
           ) : (
             filteredMembers.map(member => (
               <SelectItem key={member.id} value={member.id}>
                 <div className="flex items-center gap-2">
                   <MemberAvatar member={member} size="sm" />
                   <span>{member.firstName} {member.lastName}</span>
                 </div>
               </SelectItem>
             ))
           )}
         </SelectContent>
       </Select>
     </div>
   );
 };