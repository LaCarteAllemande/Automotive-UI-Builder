"use client";

import React, { useEffect, useState, useRef } from "react";
import { ComponentInterface } from "../models/ComponentInterface";

interface TemperatureGaugeProps extends ComponentInterface {
    minTemp?: number;
    maxTemp?: number;
}

export const Temperature: React.FC<TemperatureGaugeProps> = ({
    minTemp = -20,
    maxTemp = 50,
}) => {
    const [temp, setTemp] = useState(20);
    const [size, setSize] = useState({ width: 200, height: 300 });
    const containerRef = useRef<HTMLDivElement>(null);

    // Measure container and update size
    useEffect(() => {
        const updateSize = () => {
            if (containerRef.current) {
                const { width, height } = containerRef.current.getBoundingClientRect();
                setSize({ width, height });
            }
        };

        updateSize();
        const resizeObserver = new ResizeObserver(updateSize);
        if (containerRef.current) {
            resizeObserver.observe(containerRef.current);
        }
        return () => resizeObserver.disconnect();
    }, []);

    // Simulate changing temperature
    useEffect(() => {
        const interval = setInterval(() => {
            const newT = Math.random() * (maxTemp - minTemp) + minTemp;
            setTemp(newT);
        }, 2000);

        return () => clearInterval(interval);
    }, [minTemp, maxTemp]);

    // Scale factor based on smaller dimension
    const scale = Math.min(size.width, size.height) / 200;

    // Map temperature to fill %
    const fillPercent = ((temp - minTemp) / (maxTemp - minTemp)) * 100;

    // Tube width scales with container width, clamped to reasonable range
    const tubeWidth = Math.max(20, Math.min(size.width * 0.25, 60));

    return (
        <div
            ref={containerRef}
            className="flex items-center justify-center w-full h-full overflow-hidden"
        >
            <div
                className="relative flex flex-col items-center justify-center"
                style={{ width: size.width * 0.9, height: size.height * 0.9 }}
            >
                {/* Temperature tube */}
                <div
                    className="relative rounded-full overflow-hidden border border-white/30 shadow-md shadow-white/10"
                    style={{
                        width: tubeWidth,
                        height: "75%",
                    }}
                >
                    {/* fill level */}
                    <div
                        className={
                            "absolute bottom-0 left-0 w-full border-t " +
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
                    className="text-center mt-2"
                    style={{
                        color: "white",
                        fontFamily: "monospace",
                        fontSize: Math.max(12, 20 * scale),
                        letterSpacing: `${Math.max(1, 2 * scale)}px`,
                        textShadow: "0 0 8px rgba(0,80,255,0.5)",
                    }}
                >
                    {temp.toFixed(1)}°C
                </div>
            </div>
        </div>
    );
};
