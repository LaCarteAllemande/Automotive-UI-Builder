// GRID COMPONENTS
import { Spotify } from "../components/Grid/Spotify";
import { MeteorologicalComponent } from "../components/Grid/Meteo";
import { Navigation } from "../components/Grid/Navigation";
import { Clock } from "../components/Grid/Clock";
import { AnalogClock } from "../components/Grid/AnalogClock";
import { Speedometer } from "../components/Grid/Speedometer";
import { FuelGauge } from "../components/Grid/FuelGauge";
import { Temperature } from "../components/Grid/Temperature";
import {Youtube} from "../components/Grid/Youtube";
// PALETTE ITEM COMPONENTS
import { SpotifyItem } from "../components/Palette/items/SpotifyItem";
import { MeteorologicalItem } from "../components/Palette/items/MeteorologicalItem";
import { NavigationItem } from "../components/Palette/items/NavigationItem";
import { ClockItem } from "../components/Palette/items/ClockItem";
import { AnalogClockItem } from "../components/Palette/items/AnalogClockItem";
import { SpeedometerItem } from "../components/Palette/items/SpeedometerItem";
import { FuelGaugeItem } from "../components/Palette/items/FuelGaugeItem";
import { TemperatureItem } from "../components/Palette/items/TemperatureItem";


import React from "react";


export function getItem(id: string) {
    return COMPONENT_REGISTRY[id]?.component ?? null;
}

export function getPaletteItem(id: string) {
    return COMPONENT_REGISTRY[id]?.item ?? null;
}


const COMPONENT_REGISTRY: Record<
    string,
    { component: React.FC<any>; item: React.FC<any> }
> = {
    spotify: { component: Spotify, item: SpotifyItem },
    meteorological: { component: MeteorologicalComponent, item: MeteorologicalItem },
    comp3: { component: Navigation, item: NavigationItem },
    clock1: { component: Clock, item: ClockItem },
    analogClock: { component: AnalogClock, item: AnalogClockItem },
    speed: { component: Speedometer, item: SpeedometerItem },
    fuel: { component: FuelGauge, item: FuelGaugeItem },
    temp: { component: Temperature, item: TemperatureItem },
    youtube: { component: Youtube, item: TemperatureItem },
};

