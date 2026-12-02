import { STPage, STReq, STRes, STSingleSort } from '@delon/abc/st';

export const ST_PAGINATION = {
  req: {
    reName: { pi: 'page', ps: 'per_page' },
  } satisfies STReq,
  singleSort: { key: 'sort', nameSeparator: '.' } satisfies STSingleSort,
  res: {
    reName: { list: 'data', total: 'total_filtered' },
  } satisfies STRes,
  page: {
    front: false,
    showSize: true,
    pageSizes: [10, 20, 50, 100],
    show: true,
    total: true,
  } satisfies STPage,
};
