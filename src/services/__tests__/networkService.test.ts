
import NetInfo, {
  type NetInfoState,
} from "@react-native-community/netinfo";

import {
  initialNetworkStatus,
  getNetworkStatus,
  subscribeToNetworkStatus,
  isNetworkOffline,
} from "../networkService";

// Mock NetInfo to avoid accessing the device's actual network.
jest.mock("@react-native-community/netinfo", () => ({
  __esModule: true,
  default: {
    fetch: jest.fn(),
    addEventListener: jest.fn(),
  },
}));

const mockFetch = jest.mocked(NetInfo.fetch);
const mockAddEventListener = jest.mocked(NetInfo.addEventListener);

describe("Network Service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Verify the initial unknown connectivity state.
  it("should provide an initial unknown network status", () => {
    expect(initialNetworkStatus).toEqual({
      isConnected: null,
      isInternetReachable: null,
    });
  });

  // Retrieve the current online status.
  it("should return the current online network status", async () => {
    mockFetch.mockResolvedValueOnce({
      isConnected: true,
      isInternetReachable: true,
    } as NetInfoState);

    const result = await getNetworkStatus();

    expect(result).toEqual({
      isConnected: true,
      isInternetReachable: true,
    });
  });

  // Handle network status retrieval failures safely.
  it("should return the initial status when network retrieval fails", async () => {
    jest.spyOn(console, "warn").mockImplementation(() => {});

    mockFetch.mockRejectedValueOnce(
      new Error("Network unavailable")
    );

    const result = await getNetworkStatus();

    expect(result).toEqual(initialNetworkStatus);
    expect(console.warn).toHaveBeenCalled();
  });

  // Listen for connectivity changes and return the unsubscribe function.
  it("should notify subscribers when network status changes", () => {
    const unsubscribe = jest.fn();

    const offlineState = {
      isConnected: false,
      isInternetReachable: false,
    } as NetInfoState;

    mockAddEventListener.mockImplementation((listener) => {
      listener(offlineState);
      return unsubscribe;
    });

    const callback = jest.fn();

    const stopListening = subscribeToNetworkStatus(callback);

    expect(mockAddEventListener).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith({
      isConnected: false,
      isInternetReachable: false,
    });

    stopListening();

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  // Detect a device without a network connection.
  it("should identify a disconnected device as offline", () => {
    expect(
      isNetworkOffline({
        isConnected: false,
        isInternetReachable: false,
      })
    ).toBe(true);
  });

  // Detect a network connection without internet access.
  it("should identify an unreachable internet connection as offline", () => {
    expect(
      isNetworkOffline({
        isConnected: true,
        isInternetReachable: false,
      })
    ).toBe(true);
  });

  // Avoid incorrectly treating connected or unknown states as offline.
  it("should return false for online and unknown network states", () => {
    expect(
      isNetworkOffline({
        isConnected: true,
        isInternetReachable: true,
      })
    ).toBe(false);

    expect(
      isNetworkOffline({
        isConnected: null,
        isInternetReachable: null,
      })
    ).toBe(false);
  });
});
