import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export default function InitiativeOpenLink({ href }: { href: string }) {
  const t = useTranslations('discussions.open');

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button asChild variant="ghost" size="icon-xs" className="text-muted-foreground">
          <Link href={href} aria-label={t('initiative')}>
            <ArrowUpRight className="rtl:-scale-x-100" />
          </Link>
        </Button>
      </TooltipTrigger>
      <TooltipContent>{t('initiative')}</TooltipContent>
    </Tooltip>
  );
}
