import React, { useEffect, useRef } from 'react';
import { AlertTriangleIcon } from './Icons';
import { useAuth } from '../contexts/AuthContext';
import { useCloseOnBack } from '../utils/router';

interface ResetConfirmationModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const ResetConfirmationModal: React.FC<ResetConfirmationModalProps> = ({ isOpen, onConfirm, onCancel }) => {
  const { user } = useAuth();
  // Escape cancels, like the site's other dialogs.
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;
  useCloseOnBack(isOpen, onCancel);
  // Focus moves to Cancel when the window opens (the safe choice) and back where it was when it closes.
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!isOpen) return;
    const before = document.activeElement as HTMLElement | null;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancelRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      before?.focus?.();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-[60] animate-fade-in-fast" onClick={onCancel} role="dialog" aria-modal="true" aria-labelledby="reset-modal-title">
      <div 
        className="bg-netflix-card rounded-xl shadow-2xl shadow-black/80 ring-1 ring-white/10 w-full max-w-md text-white animate-zoom-in"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-8 text-center">
            <div className="flex justify-center mb-4">
                <div className="w-16 h-16 rounded-full bg-red-900/50 flex items-center justify-center">
                    <AlertTriangleIcon className="w-8 h-8 text-red-400"/>
                </div>
            </div>
            <h2 id="reset-modal-title" className="text-2xl font-bold mb-2">Are you sure?</h2>
            <p className="text-netflix-grey-300 mb-6">
                This will permanently delete your Continue Watching list, My List and player theme from this browser. This action cannot be undone.
                {user && ' You\'re signed in, so they are also cleared from your account on your other devices.'}
            </p>
            <div className="flex justify-center space-x-4">
                <button ref={cancelRef} type="button" onClick={onCancel} className="bg-netflix-line hover:bg-netflix-grey-550 text-white font-bold py-2 px-6 rounded-md transition-colors w-32">
                    Cancel
                </button>
                <button type="button" onClick={onConfirm} className="bg-netflix-red-dark hover:bg-red-700 text-white font-bold py-2 px-6 rounded-md transition-colors w-32">
                    Reset
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ResetConfirmationModal;