"use client";

import React, { useEffect, useState } from "react";
import { ComponentInterface } from "../models/ComponentInterface";

interface TemperatureGaugeProps extends ComponentInterface {
    minTemp?: number;
    maxTemp?: number;
}

export const Temperature: React.FC<TemperatureGaugeProps> = ({
    span,
    minTemp = -20,
    maxTemp = 50,
}) => {
    const [temp, setTemp] = useState(20); // initial temperature

    // Simulate changing temperature
    useEffect(() => {
        const interval = setInterval(() => {
            const newT = Math.random() * (maxTemp - minTemp) + minTemp;
            setTemp(newT);
        }, 2000);

        return () => clearInterval(interval);
    }, [minTemp, maxTemp]);

    const isSmall = span?.width === 1;

    // Map temperature to fill %
    const fillPercent = ((temp - minTemp) / (maxTemp - minTemp)) * 100;

    return (
        <div
            className="flex items-center justify-center w-full h-full"
        >
            <div
                className="relative w-full h-full flex items-center justify-center "
            >
                {/* Temperature tube */}
                <div
                    className={(span?.height === 2 ? "w-2/5" : "w-1/5") + " relative  h-4/5 rounded-full overflow-hidden  border-1 border-white/30 shadow-md shadow-white/10"}
                >
                    {/* fill level */}
                    <div
                        className={
                            "absolute bottom-0 left-0 w-full border-t  " +
                            (temp < 0
                                ? "bg-indigo-900/10"
                                : temp < 25
                                    ? "bg-blue-600/10"
                                    : "bg-red-600/60")
                        }
                        style={{
                            height: `${fillPercent}%`,
                            transition: "height 1.2s ease-out, background 0.6s ease",
                        }}
                    />
                </div>

                {/* Temperature value */}
                <div
                    className="absolute bottom-3 text-center"
                    style={{
                        color: "white",
                        fontFamily: "monospace",
                        fontSize: isSmall ? 18 : 28,
                        letterSpacing: "2px",
                        textShadow: "0 0 8px rgba(0,80,255,0.5)",
                    }}
                >
                    {temp.toFixed(1)}°C
                </div>
            </div>
        </div>
    );
};
