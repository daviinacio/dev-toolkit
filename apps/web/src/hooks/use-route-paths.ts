import { useQueryClient } from "@tanstack/react-query";
import { capitalize, checkIsCuid } from "common/lib/utils";
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";

export type RouteItem = {
  pathname: string;
  parts: Array<string>;
  path: string;
  isCuid?: boolean;
  label?: string;
}

export type UseRoutePathsProps = {
  home?: RouteItem
}

const refreshInterval = 100;
const maxAttempts = 75;

export function useRoutePaths({
   home
}: UseRoutePathsProps){
  const [refresh, setRefresh] = useState(false);
  const { pathname } = useLocation();
  const queryClient = useQueryClient();
  const [shouldRefresh, setShouldRefresh] = useState(true);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if(!shouldRefresh) return;
    const interval = setInterval(() => setRefresh(r => !r), refreshInterval);
    return () => clearInterval(interval);
  }, [shouldRefresh]);

  useEffect(() => setAttempts((prev) => prev + 1), [refresh]);

  useEffect(() => {
    if(attempts >= maxAttempts) setShouldRefresh(false);
  }, [attempts]);

  useEffect(() => setAttempts(0), [pathname]);

  const routes = useMemo<Array<RouteItem>>(() => [home as RouteItem].filter(p => p).concat(pathname
    .split('/')
    .filter(p => p)
    .map((path, i, arr) => {
      const parts = arr.slice(0, i + 1);

      const isCuid = checkIsCuid(path);
      const isNew = path === 'new';
      const isNextCuid = checkIsCuid(arr[i + 1]);
      const isNextNew = arr[i + 1] === 'new';
      
      const pathname = `/${parts.map((p, j, arr) => {
        if(j < arr.length && !arr[j + 1] && (isNextCuid || isNextNew))
          return p.endsWith('s') ? p : p + 's';
        return p;
      }).join('/')}`;

      const label = isNew ?
        `Create ${(arr[i -1]).toLowerCase()}`:
        `${capitalize( isNextCuid || isNextNew ?
          path.endsWith('s') ? path : path + 's' : path
        )}`.replaceAll('-', ' ')

      return {
        label,
        pathname,
        path,
        parts,
        isCuid
      } 
    })) , [pathname, home]);

  const cache = useMemo(() => {
    const pathQueries = pathname.split('/')
      .filter(p => p)
      .reduce((acc, path, i, arr) => {
        if(!checkIsCuid(arr[i + 1])) return acc;
        acc.push({
          domain: path.endsWith('s') ? path : path + 's',
          id: arr[i + 1]
        });
        return acc;
      }, [] as Array<{ domain: string, id: string }>);

    // Read on every refresh tick: the queries fill in while the interval polls
    const queryCache = queryClient.getQueryCache().getAll();
    const pathsCache = pathQueries.map(pathQuery => {
      const cache = queryCache.find((query) => {
        const trpcPath = query.queryKey[0];
        const trpcOptions = query.queryKey[1] as { input?: { id?: unknown } } | null;
        if(!Array.isArray(trpcPath) || typeof trpcOptions !== 'object' || !trpcOptions) return false;
        return(
          trpcPath.slice(0, -1).includes(pathQuery.domain) && trpcPath[trpcPath.length -1] === 'get' &&
          trpcOptions.input && trpcOptions.input.id === pathQuery.id
        );
      });

      return Object.assign(pathQuery, {
        record: cache?.state.data
      });
    });

    return pathsCache;
    // refresh is the polling tick that re-reads the query cache
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, refresh, queryClient]);

  // Stop refresh if all paths are cached
  useEffect(() => {
    setShouldRefresh(!cache.every(p => p.record));
  }, [cache]);

  const data = useMemo<Array<RouteItem>>(() => {
    return routes.map((route, i, arr) => {
      if(!checkIsCuid(route.path) || !cache.length) return route;
      const domainPath = arr[i - 1].path;
      const cacheItem = cache.find(c => c.domain === (domainPath.endsWith('s') ? domainPath : domainPath + 's'));

      return Object.assign(route, {
        // @ts-ignore
        label: cacheItem?.record?.name || (!shouldRefresh && "[ERROR]")
      })
    });
  }, [routes, cache, shouldRefresh]);
  
  return data;
}
