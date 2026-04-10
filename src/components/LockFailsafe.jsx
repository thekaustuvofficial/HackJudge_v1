import React, { useState } from 'react';
import { Btn, Motion } from './ui';
import { Lock, X } from 'lucide-react';

export default function LockFailsafe({ onConfirm, onClose, roundNumber }) {
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);

  const handleConfirm = () => {
    if (input === 'CONFIRM') {
      onConfirm();
      onClose();
    } else {
      setError(true);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[var(--bg)]/80 backdrop-blur-sm animate-fade-in">
      <Motion type="scaleIn">
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl w-full max-w-sm p-8 shadow-2xl relative">
          <button 
            onClick={onClose} 
            className="absolute top-4 right-4 text-[var(--text3)] hover:text-[var(--text)] transition-colors"
          >
            <X size={20} />
          </button>

          <div className="w-12 h-12 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center justify-center mb-6 text-rose-500">
            <Lock size={24} />
          </div>

          <h3 className="font-display text-2xl text-[var(--text)] mb-2">Lock Round {roundNumber}?</h3>
          <p className="text-sm text-[var(--text3)] mb-8 leading-relaxed">
            This action is irreversible. All scores will be finalized and judges will no longer be able to edit their evaluations.
          </p>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text3)]">Type <span className="text-[var(--rose)]">CONFIRM</span> to proceed</label>
              <input 
                autoFocus
                type="text" 
                value={input} 
                onChange={e => { setInput(e.target.value); setError(false); }}
                placeholder="CONFIRM"
                className={`w-full bg-[var(--surface2)] border-2 rounded-xl py-3 px-4 text-center text-sm font-bold tracking-widest outline-none transition-all ${error ? 'border-rose-500 animate-shake' : 'border-[var(--border)] focus:border-[var(--accent)]'}`}
              />
            </div>

            <Btn 
              full 
              variant="danger" 
              className="py-4 font-bold" 
              onClick={handleConfirm}
              disabled={input !== 'CONFIRM'}
            >
              Lock Evaluation Now
            </Btn>
            <button 
              onClick={onClose}
              className="w-full text-[var(--text3)] text-xs font-bold uppercase tracking-wider py-2 hover:text-[var(--text)] transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </Motion>
    </div>
  );
}
