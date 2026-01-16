'use client';

import { useEffect, useState } from 'react';

interface LoadingStateProps {
    type?: 'spinner' | 'progress';
    progress?: number;
    message?: string;
}

export default function LoadingState({ type = 'spinner', progress = 0, message }: LoadingStateProps) {
    if (type === 'progress') {
        return (
            <div className="flex flex-col items-center gap-md">
                {message && <p className="text-muted">{message}</p>}
                <div className="progress-bar" style={{ width: '200px' }}>
                    <div
                        className="progress-bar-fill"
                        style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }}
                    />
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center gap-md">
            <div className="spinner" />
            {message && <p className="text-muted">{message}</p>}
        </div>
    );
}
