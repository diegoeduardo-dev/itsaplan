import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NextIntlClientProvider } from 'next-intl';
import type { IssueDetail } from '@/lib/api/endpoints/issues';
import type { ProjectScaffold } from '@/lib/api/endpoints/projects';
import { TooltipProvider } from '@/components/ui/tooltip';
import { qk } from '@/services/queryKeys';
import discussions from '../../messages/en/discussions.json';
import issueMessages from '../../messages/en/issue.json';
import { useIssuePropertyRows } from './useIssuePropertyRows';

const noop = () => {};
const linked = { id: 7, title: 'Mobile launch', status: 'active' };

function InitiativeRow({
  initiative,
  canRead,
  readOnly,
  shared = false,
}: {
  initiative: typeof linked | null;
  canRead: boolean;
  readOnly: boolean;
  shared?: boolean;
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
    watchers: shared ? undefined : [],
  });
  return groups.flatMap((group) => group.rows).find((row) => row.key === 'initiative')?.node;
}

const render = (props: Parameters<typeof InitiativeRow>[0], client = new QueryClient()) =>
  renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <NextIntlClientProvider
        locale="en"
        timeZone="UTC"
        messages={{ discussions, issue: issueMessages }}
        onError={noop}
      >
        <TooltipProvider>
          <InitiativeRow {...props} />
        </TooltipProvider>
      </NextIntlClientProvider>
    </QueryClientProvider>,
  );

describe('the initiative row of the issue properties', () => {
  for (const readOnly of [false, true]) {
    it(`links to the initiative for a viewer who reads initiatives in the project, readOnly ${readOnly}`, () => {
      const html = render({ initiative: linked, canRead: true, readOnly });
      assert.match(html, /<a[^>]*aria-label="Open initiative"/);
      assert.match(html, /<a[^>]*href="\/acme\/core\/APP\/initiatives\/7"/);
      assert.match(html, /Mobile launch/);
    });

    it(`links to the initiative once the API lets the viewer read it, readOnly ${readOnly}`, () => {
      const client = new QueryClient();
      const viewer = { initiative: linked, canRead: false, readOnly };
      const before = render(viewer, client);
      assert.doesNotMatch(before, /<a/);
      assert.match(before, /Mobile launch/);

      client.setQueryData(qk.initiative(linked.id), linked);
      assert.match(render(viewer, client), /<a[^>]*href="\/acme\/core\/APP\/initiatives\/7"/);
    });
  }

  it('has no link and asks the API nothing on a public shared page', () => {
    const client = new QueryClient();
    const html = render(
      { initiative: linked, canRead: false, readOnly: true, shared: true },
      client,
    );
    assert.doesNotMatch(html, /<a/);
    assert.match(html, /Mobile launch/);
    assert.equal(client.getQueryCache().getAll().length, 0);
  });

  it('has no link without an initiative', () => {
    assert.doesNotMatch(render({ initiative: null, canRead: true, readOnly: false }), /<a/);
  });
});
