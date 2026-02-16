"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { SimulationResult, SimulationInput } from '@/types';
// Note: imports runSimulation? No, runSimulation is a pure function. 
// We can import it here or in components. 
// Better to expose a wrapper "run" function here.
import { runSimulation } from '@/lib/simulation';

interface PlantContextType {
    simulationResults: SimulationResult | null;
    inputs: SimulationInput;
    setInputs: (inputs: SimulationInput) => void;
    runAnalysis: () => void;
    resetSimulation: () => void;
    isLoading: boolean;
}

const defaultInputs: SimulationInput = {
    wasteMass: 1000,
    gasTurbineEff: 0.85,
    boilerPressure: 40
};

const PlantContext = createContext<PlantContextType | undefined>(undefined);

export const PlantProvider = ({ children }: { children: ReactNode }) => {
    const [simulationResults, setSimulationResults] = useState<SimulationResult | null>(null);
    const [inputs, setInputsState] = useState<SimulationInput>(defaultInputs);
    const [isLoading, setIsLoading] = useState(false);

    const setInputs = (newInputs: SimulationInput) => {
        setInputsState(newInputs);
    };

    const runAnalysis = () => {
        setIsLoading(true);
        // Simulate async delay for UX
        setTimeout(() => {
            try {
                const results = runSimulation(inputs);
                setSimulationResults(results);
            } catch (error) {
                console.error("Simulation failed:", error);
            } finally {
                setIsLoading(false);
            }
        }, 500);
    };

    const resetSimulation = () => {
        setSimulationResults(null);
        setInputsState(defaultInputs);
    };

    return (
        <PlantContext.Provider
            value={{
                simulationResults,
                inputs,
                setInputs,
                runAnalysis,
                resetSimulation,
                isLoading
            }}
        >
            {children}
        </PlantContext.Provider>
    );
};

export const usePlantContext = () => {
    const context = useContext(PlantContext);
    if (context === undefined) {
        throw new Error('usePlantContext must be used within a PlantProvider');
    }
    return context;
};
