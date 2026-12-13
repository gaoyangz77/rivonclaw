import { useQuery } from "@apollo/client/react";
import { VIEWER_SERVICE_EXECUTORS_QUERY } from "../../../api/shops-queries.js";
import { hostSupports } from "../../../host/index.js";

export interface ServiceExecutorAvailability {
  customerService: boolean;
  affiliate: boolean;
}

/**
 * Whether the backend runner can take each service for this account. Only the
 * web host asks: a Desktop host runs its services on the device, so the query
 * is skipped and both flags stay false.
 */
export function useServiceExecutors(): ServiceExecutorAvailability {
  const skip = hostSupports("csBridge");
  const { data } = useQuery<{ viewerServiceExecutors: ServiceExecutorAvailability }>(
    VIEWER_SERVICE_EXECUTORS_QUERY,
    { skip, fetchPolicy: "cache-and-network" },
  );
  return {
    customerService: data?.viewerServiceExecutors.customerService ?? false,
    affiliate: data?.viewerServiceExecutors.affiliate ?? false,
  };
}
