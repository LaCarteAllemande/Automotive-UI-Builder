// GRID COMPONENTS
import { Spotify } from "../components/Grid/Spotify";
import { MeteorologicalComponent } from "../components/Grid/Meteo";
import { Navigation } from "../components/Grid/Navigation";
import { Clock } from "../components/Grid/Clock";
import { AnalogClock } from "../components/Grid/AnalogClock";
import { Speedometer } from "../components/Grid/Speedometer";
import { FuelGauge } from "../components/Grid/FuelGauge";
import { Temperature } from "../components/Grid/Temperature";
// PALETTE ITEM COMPONENTS
import { SpotifyItem } from "../components/Palette/Items/SpotifyItem";
import { MeteorologicalItem } from "../components/Palette/Items/MeteorologicalItem";
import { NavigationItem } from "../components/Palette/Items/NavigationItem";
import { ClockItem } from "../components/Palette/Items/ClockItem";
import { AnalogClockItem } from "../components/Palette/Items/AnalogClockItem";
import { SpeedometerItem } from "../components/Palette/Items/SpeedometerItem";
import { FuelGaugeItem } from "../components/Palette/Items/FuelGaugeItem";
import { TemperatureItem } from "../components/Palette/Items/TemperatureItem";


import React from "react";
import { ComponentInterface } from "../components/models/ComponentInterface";
import { ItemInterface } from "../components/models/ItemInterface";
import { RadioComponent } from "../components/Grid/Radio";
import { RadioItem } from "../components/Palette/Items/RadioItem";
import { WarningComponent } from "../components/Grid/Warning";
import { WarningItem } from "../components/Palette/Items/WarningItem";


export function getItem(id: string) {
    return COMPONENT_REGISTRY[id]?.component ?? null;
}

export function getPaletteItem(id: string) {
    return COMPONENT_REGISTRY[id]?.item ?? null;
}


const COMPONENT_REGISTRY: Record<
    string,
    { component: React.FC<ComponentInterface>; item: React.FC<ItemInterface> }
> = {
    spotify: { component: Spotify, item: SpotifyItem },
    meteorological: { component: MeteorologicalComponent, item: MeteorologicalItem },
    comp3: { component: Navigation, item: NavigationItem },
    clock1: { component: Clock, item: ClockItem },
    analogClock: { component: AnalogClock, item: AnalogClockItem },
    speed: { component: Speedometer, item: SpeedometerItem },
    fuel: { component: FuelGauge, item: FuelGaugeItem },
    temp: { component: Temperature, item: TemperatureItem },
    radio: { component: RadioComponent, item: RadioItem },
    warning: { component: WarningComponent, item: WarningItem }
};

