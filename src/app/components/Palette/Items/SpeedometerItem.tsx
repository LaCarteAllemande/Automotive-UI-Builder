"use client";

import { ItemInterface } from "../../models/ItemInterface";

export const SpeedometerItem: React.FC<ItemInterface> = ({ }) => {

    const isSmall = true;
    const sizePx =  120 ;
    const radius = sizePx / 2;

    const majorTicks = 5;
    const minorTicks = 4;
    const totalTicks = majorTicks * minorTicks + 1;

    return (
        <div
            className="flex items-center justify-center w-full h-full "
        >
            <div className="relative rounded-full mb-8" style={{ width: sizePx, height: radius + 20 }}>
                {/* Tick marks */}
                {Array.from({ length: totalTicks }).map((_, i) => {
                    const angle = -120 + (i * 240) / (totalTicks - 1);
                    const isMajor = i % minorTicks === 0;
                    const tickLength = isMajor ? (isSmall ? 12 : 20) : (isSmall ? 6 : 10);
                    const tickWidth = isMajor ? 3 : 1.5;

                    return (
                        <div
                            key={i}
                            style={{
                                position: "absolute",
                                left: "50%",
                                bottom: 10,
                                width: tickWidth,
                                height: tickLength,
                                background: "rgba(0,200,255,0.9)",
                                boxShadow: "0 0 6px rgba(0,200,255,0.6)",
                                transformOrigin: "bottom center",
                                transform: `rotate(${angle}deg) translateY(-${radius - tickLength}px)`,
                                borderRadius: 2,
                            }}
                        />
                    );
                })}

                {/* Needle with smooth transition */}
                <div
                    style={{
                        position: "absolute",
                        left: "50%",
                        bottom: 9,
                        width: 2.5,
                        height: radius * 0.9,
                        background: "rgba(255,0,80,0.9)",
                        transformOrigin: "bottom center",
                        transform: `rotate(-120deg)`,
                        borderRadius: 3,
                        boxShadow: "0 0 10px rgba(255,0,80,0.7)",
                    }}
                />

                {/* Center pivot */}
                <div
                    style={{
                        position: "absolute",
                        left: "50%",
                        bottom: 0,
                        transform: "translateX(-50%) translateY(0)",
                        width: isSmall ? 12 : 16,
                        height: isSmall ? 12 : 16,
                        borderRadius: "50%",
                        background: "rgba(0,200,255,1)",
                        boxShadow: "0 0 10px rgba(0,200,255,0.8)",
                    }}
                />

                {/* Digital readout */}
                <div
                    className="absolute w-full text-center"
                    style={{
                        bottom: -40,
                        fontFamily: "monospace",
                        color: "white",
                        fontSize:  14,
                        letterSpacing: "2px",
                    }}
                >
                    0 km/h
                </div>
            </div>
        </div>
    );

}