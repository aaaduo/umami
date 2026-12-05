import { getQueryFilters, parseRequest } from '@/lib/request';
import { json, unauthorized } from '@/lib/response';
import { filterParams, pagingParams, searchParams, withDateRange } from '@/lib/schema';
import { canViewWebsiteSection } from '@/permissions';
import { getSessionUrls, getWebsiteSessions } from '@/queries/sql';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ websiteId: string }> },
) {
  const schema = withDateRange({
    ...filterParams,
    ...pagingParams,
    ...searchParams,
  });

  const { auth, query, error } = await parseRequest(request, schema);

  if (error) {
    return error();
  }

  const { websiteId } = await params;

  if (!(await canViewWebsiteSection(auth, websiteId, 'sessions'))) {
    return unauthorized();
  }

  const filters = await getQueryFilters(query, websiteId);

  const data = await getWebsiteSessions(websiteId, filters);
  const sessionIds = data?.data?.map(session => session.id) ?? [];

  if (sessionIds.length) {
    const urls = await getSessionUrls(websiteId, sessionIds);
    const urlsBySession = new Map(urls.map(({ sessionId, urls }) => [sessionId, urls]));

    data.data = data.data.map(session => ({
      ...session,
      urls: urlsBySession.get(session.id) ?? [],
    }));
  }

  return json(data);
}
