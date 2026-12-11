import { useEffect, useState } from "react";

import {
  getNetworkStatus,
  initialNetworkStatus,
  isNetworkOffline,
  subscribeToNetworkStatus,
} from "../services/networkService";

import type { NetworkStatus } from "../services/networkService";

// Define the connectivity information returned by the hook.
export interface UseNetworkStatusResult extends NetworkStatus {
  isOffline: boolean;
  isLoading: boolean;
}

// Monitor network connectivity throughout the component lifecycle.
export function useNetworkStatus(): UseNetworkStatusResult {
  const [networkStatus, setNetworkStatus] =
    useState<NetworkStatus>(initialNetworkStatus);

  useEffect(() => {
    let isMounted = true;
    let hasReceivedListenerUpdate = false;

    // Listen for network connectivity changes.
    const unsubscribe = subscribeToNetworkStatus((status) => {
      hasReceivedListenerUpdate = true;

      if (isMounted) {
        setNetworkStatus(status);
      }
    });

    // Retrieve the initial network status.
    const loadInitialStatus = async () => {
      const status = await getNetworkStatus();

      // Avoid overwriting a newer listener update with an older result.
      if (isMounted && !hasReceivedListenerUpdate) {
        setNetworkStatus(status);
      }
    };

    void loadInitialStatus();

    // Remove the network listener when the component unmounts.
    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  return {
    ...networkStatus,
    isOffline: isNetworkOffline(networkStatus),
    isLoading:
      networkStatus.isConnected === null &&
      networkStatus.isInternetReachable === null,
  };
}