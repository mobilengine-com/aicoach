// Drilldown panel: a kattintott elem részletei felugró ablakban (bezárás: gomb, Esc vagy a háttérre kattintás). Egymásba ágyazva
// az Esc csak a legfelsőt zárja be, és ha egy nyitott ≡ menü már kezelte (defaultPrevented), nem zár (a TTA Drilldown.tsx szerint).
import * as React from 'react';
import { useEffect, useRef } from 'react';
import CloseIcon from '@mui/icons-material/Close';

export function Drilldown({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const all = document.querySelectorAll('.bi-drill-backdrop');
            if (e.key === 'Escape' && !e.defaultPrevented && all[all.length - 1] === ref.current) onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);
    return (
        <div ref={ref} className="bi-drill-backdrop" onClick={onClose}>
            <div className="bi-drill" role="dialog" aria-label={title} onClick={e => e.stopPropagation()}>
                <div className="bi-drill-head">
                    <span>{title}</span>
                    <button type="button" className="bi-drill-close" onClick={onClose} aria-label="Bezárás"><CloseIcon /></button>
                </div>
                <div className="bi-drill-body">{children}</div>
            </div>
        </div>
    );
}
