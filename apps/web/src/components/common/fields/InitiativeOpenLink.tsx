import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ProjectScaffold } from '@/lib/api/endpoints/projects';
import { usePermissions } from '@/hooks/usePermissions';
import { useInitiativeQuery } from '@/services/initiatives.service';
import { initiativeLink } from '@/utils/paths';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

// Opens the initiative linked to an issue of `project`, for a viewer who may read it. A role
// in another project of the workspace can grant that too, which only the API can tell.
export default function InitiativeOpenLink({
  project,
  initiativeId,
}: {
  project: ProjectScaffold;
  initiativeId: number;
}) {
  const t = useTranslations('discussions.open');
  const readsHere = usePermissions(project).can('initiatives', 'read');
  const readsElsewhere = useInitiativeQuery(readsHere ? null : initiativeId).isSuccess;
  if (!readsHere && !readsElsewhere) return null;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button asChild variant="ghost" size="icon-xs" className="text-muted-foreground">
          <Link
            href={initiativeLink(project.project.workspaceSlug, initiativeId, project.project.ref)}
            aria-label={t('initiative')}
          >
            <ArrowUpRight className="rtl:-scale-x-100" />
          </Link>
        </Button>
      </TooltipTrigger>
      <TooltipContent>{t('initiative')}</TooltipContent>
    </Tooltip>
  );
}
