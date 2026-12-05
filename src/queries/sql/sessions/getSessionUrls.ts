import clickhouse from '@/lib/clickhouse';
import { EVENT_TYPE } from '@/lib/constants';
import { CLICKHOUSE, PRISMA, runQuery } from '@/lib/db';
import prisma from '@/lib/prisma';

const FUNCTION_NAME = 'getSessionUrls';

export interface SessionUrlRow {
  sessionId: string;
  urls: string[];
}

export async function getSessionUrls(
  ...args: [websiteId: string, sessionIds: string[]]
): Promise<SessionUrlRow[]> {
  return runQuery({
    [PRISMA]: () => relationalQuery(...args),
    [CLICKHOUSE]: () => clickhouseQuery(...args),
  });
}

async function relationalQuery(websiteId: string, sessionIds: string[]) {
  const { rawQuery } = prisma;

  return rawQuery(
    `
    select session_id as "sessionId",
      array_agg(url_path order by first_at) as urls
    from (select
            session_id,
            url_path,
            min(created_at) as first_at
          from website_event
          where website_id = {{websiteId::uuid}}
            and session_id = any({{sessionIds}}::uuid[])
            and event_type != ${EVENT_TYPE.performance}
            and url_path is not null
            and url_path != ''
          group by session_id, url_path) t
    group by session_id
    `,
    { websiteId, sessionIds },
    FUNCTION_NAME,
  );
}

async function clickhouseQuery(websiteId: string, sessionIds: string[]) {
  const { rawQuery } = clickhouse;

  return rawQuery(
    `
    select session_id as sessionId,
      groupArray(urlPath) as urls
    from (select
            session_id,
            url_path as urlPath,
            min(created_at) as first_at
          from website_event
          where website_id = {websiteId:UUID}
            and session_id in {sessionIds:Array(UUID)}
            and event_type != ${EVENT_TYPE.performance}
            and url_path != ''
          group by session_id, url_path
          order by session_id, first_at) t
    group by session_id
    `,
    { websiteId, sessionIds },
    FUNCTION_NAME,
  );
}
