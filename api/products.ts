import { getCatalogResponse } from '../src/server/catalog';

export default {
  fetch(request: Request) {
    const params = new URL(request.url).searchParams;
    return Response.json(getCatalogResponse(params));
  },
};
