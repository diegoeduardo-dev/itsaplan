import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import type { IssueDetail } from '@/lib/api/endpoints/issues';
import type { ProjectScaffold } from '@/lib/api/endpoints/projects';
import { TooltipProvider } from '@/components/ui/tooltip';
import discussions from '../../messages/en/discussions.json';
import issueMessages from '../../messages/en/issue.json';
import { useIssuePropertyRows } from './useIssuePropertyRows';

const noop = () => {};
const linked = { id: 7, title: 'Mobile launch', status: 'active' };

function InitiativeRow({
  initiative,
  canRead,
  readOnly,
}: {
  initiative: typeof linked | null;
  canRead: boolean;
  readOnly: boolean;
}) {
  const project = {
    project: { ref: 'core.APP', workspaceSlug: 'acme', initiativesEnabled: true },
    columns: [],
    issueTypes: [],
    labels: [],
    assignees: [],
    viewer: { role: 'member', teamRole: null, via: 'member' },
    permissions: { initiatives: { read: canRead } },
  } as unknown as ProjectScaffold;
  const groups = useIssuePropertyRows({
    project,
    issue: { initiative, fields: [], labelIds: [] } as unknown as IssueDetail,
    fieldDefs: [],
    onPatch: noop,
    onSetField: noop,
    onToggleLabel: noop,
    readOnly,
  });
  return groups.flatMap((group) => group.rows).find((row) => row.key === 'initiative')?.node;
}

const render = (props: Parameters<typeof InitiativeRow>[0]) =>
  renderToStaticMarkup(
    <NextIntlClientProvider
      locale="en"
      timeZone="UTC"
      messages={{ discussions, issue: issueMessages }}
      onError={noop}
    >
      <TooltipProvider>
        <InitiativeRow {...props} />
      </TooltipProvider>
    </NextIntlClientProvider>,
  );

describe('the initiative row of the issue properties', () => {
  for (const readOnly of [false, true]) {
    it(`links to the initiative for a viewer who reads initiatives, readOnly ${readOnly}`, () => {
      const html = render({ initiative: linked, canRead: true, readOnly });
      assert.match(html, /<a[^>]*aria-label="Open initiative"/);
      assert.match(html, /<a[^>]*href="\/acme\/core\/APP\/initiatives\/7"/);
      assert.match(html, /Mobile launch/);
    });

    it(`has no link for a viewer who may not read initiatives, readOnly ${readOnly}`, () => {
      const html = render({ initiative: linked, canRead: false, readOnly });
      assert.doesNotMatch(html, /<a/);
      assert.match(html, /Mobile launch/);
    });
  }

  it('has no link without an initiative', () => {
    assert.doesNotMatch(render({ initiative: null, canRead: true, readOnly: false }), /<a/);
  });
});
