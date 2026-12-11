import NetInfo, {
  type NetInfoState,
} from "@react-native-community/netinfo";

// Store the current network connectivity information.
export interface NetworkStatus {
  isConnected: boolean | null;
  isInternetReachable: boolean | null;
}

// Default state while the initial network status is being checked.
export const initialNetworkStatus: NetworkStatus = {
  isConnected: null,
  isInternetReachable: null,
};

// Convert the NetInfo response into the application's network status format.
function formatNetworkStatus(
  state: NetInfoState
): NetworkStatus {
  return {
    isConnected: state.isConnected,
    isInternetReachable: state.isInternetReachable,
  };
}

// Retrieve the current network connectivity status.
export async function getNetworkStatus(): Promise<NetworkStatus> {
  try {
    const state = await NetInfo.fetch();

    return formatNetworkStatus(state);
  } catch (error) {
    console.warn("Unable to retrieve network status:", error);

    return initialNetworkStatus;
  }
}

// Listen for network connectivity changes.
export function subscribeToNetworkStatus(
  callback: (status: NetworkStatus) => void
): () => void {
  return NetInfo.addEventListener((state) => {
    callback(formatNetworkStatus(state));
  });
}

// Determine whether the device currently has no internet connection.
export function isNetworkOffline(
  status: NetworkStatus
): boolean {
  return (
    status.isConnected === false ||
    status.isInternetReachable === false
  );
}