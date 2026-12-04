import { useMemo } from "react";
import { createApiClient } from "../services/api";

export function useShopMatchApi({ backendUrl, shop }) {
  return useMemo(() => createApiClient({ backendUrl, shop }), [backendUrl, shop]);
}
