import { Column, DataColumn, DataTable, type DataTableProps, Text } from '@umami/react-zen';
import { Avatar } from '@/components/common/Avatar';
import { DateDistance } from '@/components/common/DateDistance';
import Link from '@/components/common/Link';
import { TypeIcon } from '@/components/common/TypeIcon';
import { useFormat, useMessages, useTimezone } from '@/components/hooks';
import { isInvalidDate } from '@/lib/date';

const MAX_VISIBLE_URLS = 8;

export function SessionsTable({
  websiteId,
  getSessionHref,
  ...props
}: DataTableProps & { websiteId: string; getSessionHref?: (row: any) => string }) {
  const { t, labels } = useMessages();
  const { formatValue } = useFormat();
  const { formatTimezoneDate } = useTimezone();

  return (
    <DataTable {...props}>
      <DataColumn id="id" label={t(labels.session)} width="100px">
        {(row: any) => (
          <Link
            href={
              getSessionHref ? getSessionHref(row) : `/websites/${websiteId}/sessions/${row.id}`
            }
            scroll={getSessionHref ? false : undefined}
          >
            <Avatar seed={row.id} size={32} />
          </Link>
        )}
      </DataColumn>
      <DataColumn id="visits" label={t(labels.visits)} width="80px" />
      <DataColumn id="views" label={t(labels.views)} width="80px" />
      <DataColumn id="events" label={t(labels.events)} width="80px" />
      <DataColumn id="location" label={t(labels.location)} width="200px">
        {(row: any) => (
          <TypeIcon type="country" value={row.country}>
            {row.city ? `${row.city}, ` : ''}
            {formatValue(row.country, 'country')}
          </TypeIcon>
        )}
      </DataColumn>
      <DataColumn id="browser" label={t(labels.browser)} width="140px">
        {(row: any) => (
          <TypeIcon type="browser" value={row.browser}>
            {formatValue(row.browser, 'browser')}
          </TypeIcon>
        )}
      </DataColumn>
      <DataColumn id="os" label={t(labels.os)} width="140px">
        {(row: any) => (
          <TypeIcon type="os" value={row.os}>
            {formatValue(row.os, 'os')}
          </TypeIcon>
        )}
      </DataColumn>
      <DataColumn id="device" label={t(labels.device)} width="140px">
        {(row: any) => (
          <TypeIcon type="device" value={row.device}>
            {formatValue(row.device, 'device')}
          </TypeIcon>
        )}
      </DataColumn>
      <DataColumn id="lastAt" label={t(labels.lastSeen)} width="180px">
        {(row: any) => (
          <Column gap="1" minWidth="0">
            {!isInvalidDate(new Date(row.lastAt)) && (
              <Text
                truncate
                title={formatTimezoneDate(new Date(row.lastAt).toISOString(), 'PPPpp')}
              >
                {formatTimezoneDate(new Date(row.lastAt).toISOString(), 'PPPpp')}
              </Text>
            )}
            <DateDistance date={new Date(row.lastAt)} />
          </Column>
        )}
      </DataColumn>
      <DataColumn id="urls" label={t(labels.visitedPages)} width="280px">
        {(row: any) => {
          const urls: string[] = row.urls ?? [];

          if (!urls.length) {
            return null;
          }

          return (
            <Column gap="1" minWidth="0" title={urls.join('\n')}>
              {urls.slice(0, MAX_VISIBLE_URLS).map(urlPath => (
                <Text key={urlPath} truncate>
                  {row.hostname ? (
                    <a
                      href={`//${row.hostname}${urlPath}`}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      {urlPath}
                    </a>
                  ) : (
                    urlPath
                  )}
                </Text>
              ))}
              {urls.length > MAX_VISIBLE_URLS && (
                <Text color="muted">+{urls.length - MAX_VISIBLE_URLS} more</Text>
              )}
            </Column>
          );
        }}
      </DataColumn>
    </DataTable>
  );
}
