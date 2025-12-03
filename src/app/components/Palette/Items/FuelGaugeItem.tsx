"use client";

import { ItemInterface } from "../../models/ItemInterface";


export const FuelGaugeItem: React.FC<ItemInterface> = ({ }) => {
    const sizePx = 140 ;
    const radius = sizePx / 2;

    const majorTicks = 5;
    const totalTicks = majorTicks;
    return (
        <div
            className="flex items-center justify-center w-full h-full "
        >
            <div
                className="relative w-full mb-8"
                style={{ width: sizePx, height: radius + 20 }}
            >

                {/* Tick marks */}
                {Array.from({ length: totalTicks }).map((_, i) => {
                    const angle = -120 + (i * 240) / (totalTicks - 1);
                    const tickLength = 10;
                    const tickWidth = 2;

                    // Make the 2 leftmost ticks red
                    const isLeftWarning = i === 0 || i === 1;
                    const color = isLeftWarning ? "rgba(255,0,80,0.9)" : "rgba(0,50,200,0.9)";
                    const shadow = isLeftWarning
                        ? "0 0 6px rgba(255,0,80,0.6)"
                        : "0 0 6px rgba(0,50,200,0.6)";

                    return (
                        <div
                            key={i}
                            style={{
                                position: "absolute",
                                left: "50%",
                                bottom: 0,
                                width: tickWidth,
                                height: tickLength,
                                background: color,
                                boxShadow: shadow,
                                transformOrigin: "bottom center",
                                transform: `rotate(${angle}deg) translateY(-${radius - tickLength}px)`,
                                borderRadius: 2,
                            }}
                        />
                    );
                })}

                {/* Needle */}
                <div
                    style={{
                        position: "absolute",
                        left: "50%",
                        bottom: 8,
                        width: 2.5,
                        height: radius * 0.8,
                        background: "rgba(0,50,200,0.9)", // deep blue needle
                        transformOrigin: "bottom center",
                        transform: `rotate(-120deg)`,
                        borderRadius: 3,
                        boxShadow: "0 0 10px rgba(0,50,200,0.7)",
                        transition: "transform 0.8s ease-out",
                    }}
                />

                {/* Center pivot */}
                <div
                    style={{
                        position: "absolute",
                        left: "50%",
                        bottom: 0,
                        transform: "translateX(-50%) translateY(0)",
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        background: "rgba(0,50,200,1)",
                        boxShadow: "0 0 10px rgba(0,50,200,0.8)",
                    }}
                />

            </div>
        </div>
    );
};

