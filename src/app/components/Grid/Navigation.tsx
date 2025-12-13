"use client";

import React, { useState, useEffect, useRef } from "react";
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

interface AutocompleteSuggestion {
  description: string;
  placeId: string;
  mainText: string;
  secondaryText: string;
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
  const [suggestions, setSuggestions] = useState<AutocompleteSuggestion[]>([]);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState<number>(-1);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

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

  // Fetch autocomplete suggestions with debouncing
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (!destination.trim() || !showDestinationInput) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setIsLoadingSuggestions(true);
    debounceTimerRef.current = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/google-maps/autocomplete?input=${encodeURIComponent(destination)}`
        );
        const data = await response.json();
        
        if (response.ok && data.suggestions) {
          setSuggestions(data.suggestions);
          setShowSuggestions(data.suggestions.length > 0);
          setSelectedSuggestionIndex(-1);
        } else {
          setSuggestions([]);
          setShowSuggestions(false);
        }
      } catch {
        setSuggestions([]);
        setShowSuggestions(false);
      } finally {
        setIsLoadingSuggestions(false);
      }
    }, 300); // 300ms debounce

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [destination, showDestinationInput]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSuggestionSelect = async (suggestion: AutocompleteSuggestion) => {
    setDestination(suggestion.description);
    setShowSuggestions(false);
    setIsSearching(true);
    setError(null);
    
    try {
      const response = await fetch(
        `/api/google-maps/place-details?placeId=${encodeURIComponent(suggestion.placeId)}`
      );
      const data = await response.json();
      
      if (response.ok) {
        setDestinationCoords(data.location);
        setDestination(data.address);
        setShowDestinationInput(false);
      } else {
        setError(data.error || "Failed to get place details");
      }
    } catch {
      setError("Failed to get place details");
    } finally {
      setIsSearching(false);
    }
  };

  const handleDestinationSearch = async () => {
    if (!destination.trim()) return;
    
    // If there's a selected suggestion, use it
    if (selectedSuggestionIndex >= 0 && suggestions[selectedSuggestionIndex]) {
      await handleSuggestionSelect(suggestions[selectedSuggestionIndex]);
      return;
    }
    
    setIsSearching(true);
    setError(null);
    setShowSuggestions(false);
    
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
      e.preventDefault();
      handleDestinationSearch();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (showSuggestions && suggestions.length > 0) {
        setSelectedSuggestionIndex((prev) => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (showSuggestions) {
        setSelectedSuggestionIndex((prev) => (prev > 0 ? prev - 1 : -1));
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setSelectedSuggestionIndex(-1);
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

  const isSmall = span?.height === 1;

  return (
    <div 
      className={`
        h-full w-full rounded-2xl
        flex flex-col justify-between
        border border-cyan-200/10 dark:border-cyan-200/10 border-cyan-600/30
        shadow-[0_0_25px_rgba(0,255,255,0.05)] dark:shadow-[0_0_25px_rgba(0,255,255,0.05)] shadow-cyan-500/10
        bg-gradient-to-b from-white via-cyan-50/50 to-white dark:from-black dark:via-[#020617] dark:to-black
        text-cyan-700 dark:text-cyan-300
        overflow-hidden
        ${isSmall ? "p-3" : "p-4"}
      `}
      style={{
        gridColumnEnd: span ? `span ${span.width}` : undefined,
        gridRowEnd: span ? `span ${span.height}` : undefined,
      }}
    >
      {/* Header */}
      <div className={`flex items-center justify-between ${isSmall ? "mb-2" : "mb-3"}`}>
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${loading ? 'bg-yellow-500 dark:bg-yellow-400' : error ? 'bg-red-500 dark:bg-red-400' : 'bg-cyan-600 dark:bg-cyan-400'} ${!loading && !error ? 'animate-pulse' : ''} shadow-[0_0_4px_rgba(0,255,255,0.5)] dark:shadow-[0_0_4px_rgba(0,255,255,0.5)]`}></div>
          <span className={`${isSmall ? "text-sm" : "text-base"} font-bold text-cyan-700 dark:text-cyan-300 tracking-wider`}>NAVIGATION</span>
        </div>
        <button
          onClick={() => {
            setShowDestinationInput(!showDestinationInput);
            if (showDestinationInput) {
              setSuggestions([]);
              setShowSuggestions(false);
              setSelectedSuggestionIndex(-1);
            }
          }}
          className={`${isSmall ? "text-[10px]" : "text-xs"} text-cyan-700/80 dark:text-cyan-300/70 font-medium hover:text-cyan-800 dark:hover:text-cyan-300 transition-colors border border-cyan-400/40 dark:border-cyan-300/20 px-2 py-1 rounded hover:border-cyan-500 dark:hover:border-cyan-300/40`}
        >
          {showDestinationInput ? 'Cancel' : 'Set Dest'}
        </button>
      </div>

      {/* Destination Input */}
      {showDestinationInput && (
        <div className={`mb-3 bg-cyan-100/50 dark:bg-cyan-500/10 border border-cyan-400/40 dark:border-cyan-300/20 rounded-lg ${isSmall ? "p-2" : "p-3"} relative`}>
          <div className={`${isSmall ? "text-[10px]" : "text-xs"} text-cyan-800/80 dark:text-cyan-300/70 mb-2`}>Enter destination:</div>
          <div className="flex space-x-2 relative">
            <div className="flex-1 relative">
              <input
                ref={inputRef}
                type="text"
                value={destination}
                onChange={(e) => {
                  setDestination(e.target.value);
                  setShowSuggestions(true);
                }}
                onKeyDown={handleKeyPress}
                onFocus={() => {
                  if (suggestions.length > 0) {
                    setShowSuggestions(true);
                  }
                }}
                placeholder="e.g., Milan city center"
                className={`w-full bg-white/80 dark:bg-black/40 text-cyan-900 dark:text-cyan-300 ${isSmall ? "text-xs px-2 py-1" : "text-sm px-2 py-1"} rounded border border-cyan-400/50 dark:border-cyan-300/20 focus:outline-none focus:border-cyan-600 dark:focus:border-cyan-300/50 placeholder:text-cyan-600/60 dark:placeholder:text-cyan-300/40`}
              />
              {/* Autocomplete Suggestions Dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <div
                  ref={suggestionsRef}
                  className="absolute z-50 w-full mt-1 bg-white dark:bg-[#0a1629] border border-cyan-400/50 dark:border-cyan-300/30 rounded-lg shadow-lg max-h-48 overflow-y-auto"
                >
                  {isLoadingSuggestions && (
                    <div className={`${isSmall ? "text-xs" : "text-sm"} px-3 py-2 text-cyan-700/70 dark:text-cyan-300/60`}>
                      Loading...
                    </div>
                  )}
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={suggestion.placeId}
                      type="button"
                      onClick={() => handleSuggestionSelect(suggestion)}
                      className={`w-full text-left px-3 py-2 hover:bg-cyan-100/50 dark:hover:bg-cyan-500/20 transition-colors ${
                        index === selectedSuggestionIndex
                          ? "bg-cyan-200/50 dark:bg-cyan-500/30"
                          : ""
                      } ${index < suggestions.length - 1 ? "border-b border-cyan-400/20 dark:border-cyan-300/10" : ""}`}
                    >
                      <div className={`${isSmall ? "text-xs" : "text-sm"} font-medium text-cyan-900 dark:text-cyan-300`}>
                        {suggestion.mainText}
                      </div>
                      {suggestion.secondaryText && (
                        <div className={`${isSmall ? "text-[10px]" : "text-xs"} text-cyan-700/70 dark:text-cyan-300/60 mt-0.5`}>
                          {suggestion.secondaryText}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={handleDestinationSearch}
              disabled={isSearching || !destination.trim()}
              className={`px-3 py-1 bg-cyan-500/30 dark:bg-cyan-500/20 border border-cyan-600/50 dark:border-cyan-300/30 hover:bg-cyan-500/50 dark:hover:bg-cyan-500/30 hover:border-cyan-700 dark:hover:border-cyan-300/50 disabled:bg-gray-400/30 dark:disabled:bg-gray-600/20 disabled:border-gray-500/30 dark:disabled:border-gray-600/20 disabled:cursor-not-allowed text-cyan-900 dark:text-cyan-300 ${isSmall ? "text-xs" : "text-xs"} rounded transition-colors shadow-[0_0_10px_rgba(0,255,255,0.2)] dark:shadow-[0_0_10px_rgba(0,255,255,0.2)]`}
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
            <div className={`${isSmall ? "text-sm" : "text-lg"} font-bold text-cyan-700 dark:text-cyan-300`}>Loading...</div>
            <div className={`${isSmall ? "text-xs" : "text-sm"} text-cyan-700/70 dark:text-cyan-300/60`}>Getting location</div>
          </div>
        ) : error ? (
          <div className="text-center">
            <div className={`${isSmall ? "text-sm" : "text-lg"} font-bold text-red-400/80`}>Error</div>
            <div className={`${isSmall ? "text-xs" : "text-sm"} text-red-400/60`}>{error}</div>
          </div>
        ) : !destinationCoords ? (
          <div className="text-center">
            <div className={`${isSmall ? "text-base" : "text-lg"} font-bold text-cyan-700 dark:text-cyan-300`}>📍</div>
            <div className={`${isSmall ? "text-xs" : "text-sm"} text-cyan-800/90 dark:text-cyan-300/80 mb-2`}>{address.street}</div>
            <div className={`${isSmall ? "text-[10px]" : "text-xs"} text-cyan-700/70 dark:text-cyan-300/60`}>Click &quot;Set Dest&quot; to start navigation</div>
          </div>
        ) : (
          <>
            {/* Current Location */}
            <div className="text-center">
              <div className={`${isSmall ? "text-base" : "text-xl"} font-bold text-cyan-800 dark:text-cyan-300 drop-shadow-[0_0_4px_rgba(0,255,255,0.4)] dark:drop-shadow-[0_0_4px_rgba(0,255,255,0.4)]`}>{address.street}</div>
              <div className={`${isSmall ? "text-xs" : "text-sm"} text-cyan-700/80 dark:text-cyan-300/70`}>{address.city}</div>
            </div>

            {/* Destination */}
            <div className="text-center">
              <div className={`${isSmall ? "text-[10px]" : "text-xs"} text-cyan-700/70 dark:text-cyan-300/60`}>To:</div>
              <div className={`${isSmall ? "text-xs" : "text-sm"} font-medium text-cyan-800/90 dark:text-cyan-300/80`}>{destination}</div>
            </div>

            {/* Route Info */}
            {navigationData && (
              <>
                <div className="bg-cyan-100/50 dark:bg-cyan-500/10 border border-cyan-400/40 dark:border-cyan-300/20 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-cyan-800/80 dark:text-cyan-300/70 ${isSmall ? "text-xs" : "text-sm"}`}>Next Turn</span>
                    <span className={`font-bold font-[Digital-7] ${isSmall ? "text-base" : "text-lg"} text-cyan-800 dark:text-cyan-300`}>{navigationData.nextStep.distance}</span>
                  </div>
                  <div className={`${isSmall ? "text-[10px]" : "text-xs"} text-cyan-700/70 dark:text-cyan-300/60`}>{navigationData.nextStep.instruction}</div>
                </div>

                {/* ETA & Distance */}
                <div className="flex justify-between items-center bg-cyan-100/50 dark:bg-cyan-500/10 border border-cyan-400/40 dark:border-cyan-300/20 rounded-lg p-3">
                  <div className="text-center flex-1">
                    <div className={`${isSmall ? "text-[10px]" : "text-xs"} text-cyan-700/70 dark:text-cyan-300/60`}>ETA</div>
                    <div className={`font-bold font-[Digital-7] ${isSmall ? "text-sm" : "text-base"} text-cyan-800 dark:text-cyan-300`}>{navigationData.eta}</div>
                  </div>
                  <div className="w-px h-8 bg-cyan-400/30 dark:bg-cyan-300/20"></div>
                  <div className="text-center flex-1">
                    <div className={`${isSmall ? "text-[10px]" : "text-xs"} text-cyan-700/70 dark:text-cyan-300/60`}>Distance</div>
                    <div className={`font-bold font-[Digital-7] ${isSmall ? "text-sm" : "text-base"} text-cyan-800 dark:text-cyan-300`}>{navigationData.distance}</div>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* Bottom Status */}
      <div className={`flex items-center justify-between ${isSmall ? "text-[10px]" : "text-xs"} text-cyan-700/70 dark:text-cyan-300/60 pt-2 border-t border-cyan-400/30 dark:border-cyan-300/20`}>
        <span className="font-medium">
          {loading ? "⏳ Connecting..." : error ? "❌ Error" : destinationCoords ? "✓ Route Active" : "📍 Ready"}
        </span>
        <span>•</span>
        <span>{destinationCoords ? "Live" : "Set destination"}</span>
      </div>
    </div>
  );
};
