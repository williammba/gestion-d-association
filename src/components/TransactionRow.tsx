import { MemberAvatar } from './MemberAvatar';
import { Member, BankTransaction } from '@/types';
import { formatCurrency, formatDateShort, getMemberById } from '@/data/mockData';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TransactionRowProps {
  transaction: BankTransaction;
  member?: Member;
  className?: string;
}

export const TransactionRow = ({ transaction, member, className }: TransactionRowProps) => {
  const memberData = member || getMemberById(transaction.memberId);
  const isDeposit = transaction.type === 'depot';

  if (!memberData) return null;

  return (
    <div className={cn(
      'flex items-center justify-between py-3 border-b border-border last:border-0',
      className
    )}>
      <div className="flex items-center gap-3">
        <div className="relative">
          <MemberAvatar member={memberData} size="sm" />
          <div className={cn(
            'absolute -bottom-1 -right-1 rounded-full p-0.5',
            isDeposit ? 'bg-primary' : 'bg-accent'
          )}>
            {isDeposit ? (
              <ArrowDownLeft className="h-2.5 w-2.5 text-white" />
            ) : (
              <ArrowUpRight className="h-2.5 w-2.5 text-white" />
            )}
          </div>
        </div>
        <div>
          <p className="text-sm font-medium text-foreground">
            {memberData.firstName} {memberData.lastName}
          </p>
          <p className="text-xs text-muted-foreground">
            {formatDateShort(transaction.date)}
            {transaction.description && ` • ${transaction.description}`}
          </p>
        </div>
      </div>
      <p className={cn(
        'text-sm font-semibold',
        isDeposit ? 'text-primary' : 'text-accent'
      )}>
        {isDeposit ? '+' : '-'}{formatCurrency(transaction.montant)}
      </p>
    </div>
  );
};
