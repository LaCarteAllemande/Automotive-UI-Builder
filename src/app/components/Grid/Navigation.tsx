"use client";

import React, { useState, useEffect } from "react";
import { ComponentInterface } from "../models/ComponentInterface";

interface NavigationData {
  currentLocation: {
    lat: number;
    lng: number;
  };
  destination: {
    lat: number;
    lng: number;
  };
  nextStep: {
    instruction: string;
    distance: string;
    duration: string;
  };
  eta: string;
  distance: string;
  isNavigating: boolean;
}

export const Navigation: React.FC<ComponentInterface> = ({ span }) => {
  const [navigationData, setNavigationData] = useState<NavigationData | null>(null);
  const [currentAddress, setCurrentAddress] = useState<string>("Getting location...");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [destination, setDestination] = useState<string>("");
  const [destinationCoords, setDestinationCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showDestinationInput, setShowDestinationInput] = useState(false);

  useEffect(() => {
    let mounted = true;

    const fetchNavigationData = async () => {
      try {
        // Get current location
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 60000,
          });
        });

        const currentLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        // Get address for current location
        const geocodeResponse = await fetch(
          `/api/google-maps/geocode?lat=${currentLocation.lat}&lng=${currentLocation.lng}`
        );
        if (geocodeResponse.ok) {
          const geocodeData = await geocodeResponse.json();
          if (mounted) setCurrentAddress(geocodeData.address);
        }

        // Get directions only if we have a destination
        if (destinationCoords) {
          const directionsResponse = await fetch(
            `/api/google-maps/directions?originLat=${currentLocation.lat}&originLng=${currentLocation.lng}&destLat=${destinationCoords.lat}&destLng=${destinationCoords.lng}`
          );

          if (directionsResponse.ok) {
            const directionsData = await directionsResponse.json();
            if (mounted) {
              if (directionsData.error) {
                setError(`Directions error: ${directionsData.error}`);
              } else {
                setNavigationData(directionsData);
              }
            }
          } else {
            const errorData = await directionsResponse.json().catch(() => ({}));
            if (mounted) setError(`Failed to get directions: ${errorData.error || directionsResponse.statusText}`);
          }
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Failed to get location");
          setCurrentAddress("Location unavailable");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchNavigationData();

    // Update every 30 seconds
    const interval = setInterval(fetchNavigationData, 30000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [destinationCoords]);

  const handleDestinationSearch = async () => {
    if (!destination.trim()) return;
    
    setIsSearching(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/google-maps/geocode-address?address=${encodeURIComponent(destination)}`);
      const data = await response.json();
      
      if (response.ok) {
        setDestinationCoords(data.location);
        setDestination(data.address); // Update with formatted address
        setShowDestinationInput(false);
      } else {
        setError(data.error || "Failed to find destination");
      }
    } catch {
      setError("Failed to search destination");
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleDestinationSearch();
    }
  };

  const formatAddress = (address: string) => {
    const parts = address.split(',');
    if (parts.length >= 2) {
      return {
        street: parts[0].trim(),
        city: parts[1].trim(),
      };
    }
    return { street: address, city: "" };
  };

  const address = formatAddress(currentAddress);

  return (
    <div 
      className="bg-gradient-to-br from-blue-900 to-blue-800 rounded-lg p-4 h-full w-full flex flex-col justify-between text-white border border-blue-600 overflow-hidden"
      style={{
        gridColumnEnd: span ? `span ${span.width}` : undefined,
        gridRowEnd: span ? `span ${span.height}` : undefined,
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${loading ? 'bg-yellow-400' : error ? 'bg-red-400' : 'bg-green-400'} ${!loading && !error ? 'animate-pulse' : ''}`}></div>
          <span className="text-base font-bold">Navigation</span>
        </div>
        <button
          onClick={() => setShowDestinationInput(!showDestinationInput)}
          className="text-xs text-blue-200 font-medium hover:text-white transition-colors"
        >
          {showDestinationInput ? 'Cancel' : 'Set Destination'}
        </button>
      </div>

      {/* Destination Input */}
      {showDestinationInput && (
        <div className="mb-3 bg-blue-800/40 rounded-lg p-3">
          <div className="text-xs text-blue-200 mb-2">Enter destination:</div>
          <div className="flex space-x-2">
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="e.g., Milan city center"
              className="flex-1 bg-blue-900/60 text-white text-sm px-2 py-1 rounded border border-blue-600 focus:outline-none focus:border-blue-400"
            />
            <button
              onClick={handleDestinationSearch}
              disabled={isSearching || !destination.trim()}
              className="px-3 py-1 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 disabled:cursor-not-allowed text-white text-xs rounded transition-colors"
            >
              {isSearching ? '...' : 'Go'}
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col justify-center space-y-3">
        {loading ? (
          <div className="text-center">
            <div className="text-lg font-bold">Loading...</div>
            <div className="text-sm text-blue-200">Getting location</div>
          </div>
        ) : error ? (
          <div className="text-center">
            <div className="text-lg font-bold text-red-300">Error</div>
            <div className="text-sm text-red-200">{error}</div>
          </div>
        ) : !destinationCoords ? (
          <div className="text-center">
            <div className="text-lg font-bold text-blue-300">📍</div>
            <div className="text-sm text-blue-200 mb-2">{address.street}</div>
            <div className="text-xs text-blue-300">Click &quot;Set Destination&quot; to start navigation</div>
          </div>
        ) : (
          <>
            {/* Current Location */}
            <div className="text-center">
              <div className="text-xl font-bold">{address.street}</div>
              <div className="text-sm text-blue-200">{address.city}</div>
            </div>

            {/* Destination */}
            <div className="text-center">
              <div className="text-xs text-blue-200">To:</div>
              <div className="text-sm font-medium text-blue-300">{destination}</div>
            </div>

            {/* Route Info */}
            {navigationData && (
              <>
                <div className="bg-blue-800/60 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-blue-200 text-sm">Next Turn</span>
                    <span className="font-bold text-lg">{navigationData.nextStep.distance}</span>
                  </div>
                  <div className="text-xs text-blue-300">{navigationData.nextStep.instruction}</div>
                </div>

                {/* ETA & Distance */}
                <div className="flex justify-between items-center bg-blue-800/40 rounded-lg p-3">
                  <div className="text-center flex-1">
                    <div className="text-xs text-blue-200">ETA</div>
                    <div className="font-bold text-base">{navigationData.eta}</div>
                  </div>
                  <div className="w-px h-8 bg-blue-600"></div>
                  <div className="text-center flex-1">
                    <div className="text-xs text-blue-200">Distance</div>
                    <div className="font-bold text-base">{navigationData.distance}</div>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* Bottom Status */}
      <div className="flex items-center justify-between text-xs text-blue-200 pt-2 border-t border-blue-700">
        <span className="font-medium">
          {loading ? "⏳ Connecting..." : error ? "❌ Error" : destinationCoords ? "✓ Route Active" : "📍 Ready"}
        </span>
        <span>•</span>
        <span>{destinationCoords ? "Live" : "Set destination"}</span>
      </div>
    </div>
  );
};
