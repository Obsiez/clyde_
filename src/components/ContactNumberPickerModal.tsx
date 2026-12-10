import React, { useState, useEffect, useMemo } from 'react';
import {
  PhoneIcon,
  CheckCircleIcon,
  CloseCircleIcon,
  UserRoundedIcon,
  UserPlusIcon,
  SmartphoneIcon,
  MagnifierIcon,
} from '@solar-icons/react/dynamic';
import { SolarIcon } from './SolarIcon';
import { triggerHaptic } from '../lib/haptics';
import { playSound } from '../lib/sounds';
import { useBackLayer } from '../lib/backNavigation';
import { Language, formatNumber } from '../lib/translations';
import { cleanBangladeshiPhone, formatPhoneDisplay, getBdOperator, preloadOperatorLogos } from '../lib/phoneUtils';
import ModalPortal, { useModalScrollLock } from './ModalPortal';

interface ContactNumberPickerModalProps {
  isOpen: boolean;
  contactName: string;
  numbers: string[];
  onSelectNumber: (number: string, finalName?: string) => void;
  onClose: () => void;
  lang: Language;
  isNewAccount?: boolean;
}

export default function ContactNumberPickerModal({
  isOpen,
  contactName,
  numbers,
  onSelectNumber,
  onClose,
  lang,
  isNewAccount = false,
}: ContactNumberPickerModalProps) {
  const cleanedNumbers = useMemo(
    () =>
      Array.from(
        new Set(numbers.map((num) => cleanBangladeshiPhone(num)).filter((num) => num.length > 0))
      ),
    [numbers]
  );

  const [selectedNumber, setSelectedNumber] = useState<string>(cleanedNumbers[0] || '');
  const [editableName, setEditableName] = useState<string>(contactName || '');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (cleanedNumbers.length > 0) {
      setSelectedNumber(cleanedNumbers[0]);
    }
    setEditableName(contactName || '');
    setQuery('');
  }, [cleanedNumbers, contactName, isOpen]);

  useModalScrollLock(isOpen);
  useBackLayer(isOpen, onClose, 'contact-number-picker');

  useEffect(() => {
    preloadOperatorLogos();
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const filteredNumbers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return cleanedNumbers;
    return cleanedNumbers.filter((num) => {
      const op = getBdOperator(num);
      return (
        num.toLowerCase().includes(q) ||
        formatPhoneDisplay(num).toLowerCase().includes(q) ||
        op.name.toLowerCase().includes(q)
      );
    });
  }, [cleanedNumbers, query]);

  const handleConfirm = () => {
    if (!selectedNumber) return;
    triggerHaptic('single');
    playSound('click');
    const finalName = editableName.trim() || contactName.trim() || selectedNumber;
    onSelectNumber(selectedNumber, finalName);
    onClose();
  };

  const handleSelectCard = (num: string) => {
    triggerHaptic('tick');
    playSound('click');
    setSelectedNumber(num);
  };

  const isBn = lang === 'bn';
  const firstLetter = (editableName || contactName || '?').trim().charAt(0).toUpperCase();

  return (
    <ModalPortal lockScroll={false}>
      {isOpen && (
        <div className="fixed inset-0 z-[170] flex items-end sm:items-center justify-center p-0 sm:p-4 no-select overflow-hidden">
          <div
            className="absolute inset-0 bg-slate-950/32 dark:bg-black/48 animate-backdrop-blur"
            onClick={onClose}
          />

          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={isBn ? 'মোবাইল নম্বর নির্বাচন' : 'Select Mobile Number'}
            className="glass-modal w-full sm:max-w-[440px] rounded-t-[2rem] sm:rounded-[28px] border shadow-2xl overflow-hidden max-h-[90dvh] flex flex-col relative z-10 animate-slide-up"
          >
            {/* Mobile Handle */}
            <div className="flex justify-center pt-3 pb-1 sm:hidden shrink-0">
              <div className="w-10 h-1 bg-slate-400/40 dark:bg-white/20 rounded-full" />
            </div>

            {/* Editorial Modal Header */}
            <div className="px-5 pt-3 sm:pt-5 pb-4 border-b border-slate-900/[0.06] dark:border-white/[0.06] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-display font-medium text-lg flex items-center justify-center shrink-0 shadow-xs">
                  {firstLetter}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <h3 className="font-display text-[17px] font-medium text-slate-950 dark:text-white tracking-tight truncate">
                      {editableName || contactName || (isBn ? 'নির্বাচিত কন্টাক্ট' : 'Selected Contact')}
                    </h3>
                    {isNewAccount && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-[10px] font-medium shrink-0">
                        {isBn ? 'নতুন হিসাব' : 'New'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                    <SolarIcon icon={SmartphoneIcon} className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {cleanedNumbers.length > 1
                        ? isBn
                          ? `${formatNumber(cleanedNumbers.length, 'bn')}টি নম্বর পাওয়া গেছে`
                          : `${cleanedNumbers.length} numbers available`
                        : isBn
                        ? '১টি নম্বর যাচাই করুন'
                        : '1 number detected'}
                    </span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-slate-900/[0.05] hover:bg-slate-900/[0.1] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-slate-700 dark:text-white border border-slate-900/[0.07] dark:border-white/[0.08] flex items-center justify-center transition-colors cursor-pointer shrink-0 touch-press"
                aria-label={isBn ? 'বন্ধ করুন' : 'Close'}
              >
                <SolarIcon icon={CloseCircleIcon} className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 min-h-0 p-5 space-y-4 overflow-y-auto overscroll-contain hide-scrollbar">
              {/* Customer Name Input when creating account from contact */}
              {isNewAccount && (
                <div className="p-3.5 surface-subcard border rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="picker_customer_name"
                      className={
                        isBn
                          ? 'text-[11px] font-medium text-slate-500 dark:text-slate-400'
                          : 'micro-mono-label font-medium'
                      }
                    >
                      {isBn ? 'গ্রাহকের নাম' : 'Account Name'}
                    </label>
                    <SolarIcon icon={UserRoundedIcon} className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                  <input
                    id="picker_customer_name"
                    type="text"
                    value={editableName}
                    onChange={(e) => setEditableName(e.target.value)}
                    placeholder={isBn ? 'যেমন: কাশেম আলী' : 'e.g. Kashem Ali'}
                    className="w-full px-3.5 py-2.5 bg-white/65 dark:bg-white/[0.05] border border-slate-900/[0.08] dark:border-white/[0.1] rounded-xl text-slate-950 dark:text-white font-medium text-sm focus:border-slate-900/40 dark:focus:border-white/40 outline-none transition-colors"
                  />
                </div>
              )}

              {/* Search Numbers when Contact has 3+ numbers */}
              {cleanedNumbers.length > 2 && (
                <div className="relative">
                  <SolarIcon
                    icon={MagnifierIcon}
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={isBn ? 'নম্বর বা অপারেটর খুঁজুন...' : 'Search number or carrier...'}
                    className="w-full h-10 pl-10 pr-4 rounded-full surface-subcard border text-xs font-medium text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:ring-2 focus:ring-[var(--accent-color)]/30"
                  />
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between px-0.5">
                  <span
                    className={
                      isBn
                        ? 'text-[11px] font-medium text-slate-500 dark:text-slate-400'
                        : 'micro-mono-label font-medium'
                    }
                  >
                    {cleanedNumbers.length > 1
                      ? isBn
                        ? 'নম্বর নির্বাচন করুন'
                        : 'Choose Phone Number'
                      : isBn
                      ? 'প্রাথমিক নম্বর'
                      : 'Detected Number'}
                  </span>
                  <span className="text-[10px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
                    {formatNumber(filteredNumbers.length, lang)}/{formatNumber(cleanedNumbers.length, lang)}
                  </span>
                </div>

                {filteredNumbers.length === 0 ? (
                  <div className="p-4 rounded-2xl surface-subcard border text-center text-xs text-slate-500 dark:text-slate-400">
                    {isBn ? 'কোনো নম্বর মেলেনি' : 'No matching numbers'}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredNumbers.map((num, idx) => {
                      const isSelected = selectedNumber === num;
                      const operator = getBdOperator(num);
                      const displayFormatted = formatPhoneDisplay(num);
                      const isPrimary = idx === 0 && !query.trim();

                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => handleSelectCard(num)}
                          className={`w-full text-left p-3.5 rounded-2xl transition-all cursor-pointer flex items-center justify-between gap-3 touch-manipulation touch-press border ${
                            isSelected
                              ? 'bg-slate-950 text-white border-slate-950 dark:bg-white dark:text-slate-950 dark:border-white shadow-[0_12px_28px_-12px_rgba(15,23,42,0.45)]'
                              : 'surface-subcard hover:bg-white/75 dark:hover:bg-white/[0.08] text-slate-900 dark:text-white'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                                isSelected
                                  ? 'bg-white text-slate-950 dark:bg-slate-950 dark:text-white'
                                  : 'border border-slate-400/70 dark:border-slate-500'
                              }`}
                            >
                              {isSelected && <div className="w-2 h-2 rounded-full bg-current" />}
                            </div>

                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`font-mono text-[15px] font-medium tracking-wide tabular-nums truncate ${
                                    isSelected ? 'text-white dark:text-slate-950' : 'text-slate-950 dark:text-white'
                                  }`}
                                >
                                  {displayFormatted}
                                </span>
                                {isPrimary && cleanedNumbers.length > 1 && (
                                  <span
                                    className={`text-[9.5px] font-medium px-1.5 py-0.5 rounded-full shrink-0 ${
                                      isSelected
                                        ? 'bg-white/15 text-white/90 dark:bg-slate-900/12 dark:text-slate-700'
                                        : 'bg-slate-900/[0.06] text-slate-600 dark:bg-white/[0.08] dark:text-slate-300'
                                    }`}
                                  >
                                    {isBn ? 'প্রধান' : 'Primary'}
                                  </span>
                                )}
                              </div>
                              <div
                                className={`text-[11px] font-medium mt-0.5 flex items-center gap-1.5 ${
                                  isSelected
                                    ? 'text-white/70 dark:text-slate-600'
                                    : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                <SolarIcon icon={PhoneIcon} className="w-3 h-3 shrink-0" />
                                <span className="font-mono tabular-nums">{num}</span>
                                {operator.name && (
                                  <>
                                    <span>·</span>
                                    <span className="truncate">{operator.name}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {operator.logoLight && operator.logoDark && (
                              operator.logoLight === operator.logoDark ? (
                                <img
                                  src={operator.logoLight}
                                  alt={operator.name}
                                  loading="eager"
                                  decoding="sync"
                                  className={`h-5 max-w-[56px] w-auto object-contain block shrink-0 pointer-events-none select-none ${
                                    operator.logoLightClass || ''
                                  }`}
                                />
                              ) : (
                                <>
                                  <img
                                    src={isSelected ? operator.logoDark : operator.logoLight}
                                    alt={operator.name}
                                    loading="eager"
                                    decoding="sync"
                                    className={`h-5 max-w-[56px] w-auto object-contain block dark:hidden shrink-0 pointer-events-none select-none ${
                                      isSelected ? operator.logoDarkClass || '' : operator.logoLightClass || ''
                                    }`}
                                  />
                                  <img
                                    src={isSelected ? operator.logoLight : operator.logoDark}
                                    alt={operator.name}
                                    loading="eager"
                                    decoding="sync"
                                    className={`h-5 max-w-[56px] w-auto object-contain hidden dark:block shrink-0 pointer-events-none select-none ${
                                      isSelected ? operator.logoLightClass || '' : operator.logoDarkClass || ''
                                    }`}
                                  />
                                </>
                              )
                            )}
                            {isSelected && <SolarIcon icon={CheckCircleIcon} className="w-4 h-4 shrink-0" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-5 border-t border-slate-900/[0.06] dark:border-white/[0.06] bg-white/40 dark:bg-white/[0.02] backdrop-blur-sm space-y-2 shrink-0">
              <button
                type="button"
                disabled={!selectedNumber}
                onClick={handleConfirm}
                className="w-full h-12 bg-slate-950 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 font-medium rounded-full text-sm cursor-pointer transition-all flex items-center justify-center gap-2 touch-manipulation active:scale-[0.98] shadow-md disabled:opacity-45"
              >
                {isNewAccount ? (
                  <>
                    <SolarIcon icon={UserPlusIcon} className="w-4 h-4" />
                    <span>{isBn ? 'অ্যাকাউন্ট তৈরি ও নিশ্চিত করুন' : 'Confirm & Open Account'}</span>
                  </>
                ) : (
                  <>
                    <SolarIcon icon={CheckCircleIcon} className="w-4 h-4" />
                    <span>{isBn ? 'এই নম্বরটি ব্যবহার করুন' : 'Use Selected Number'}</span>
                  </>
                )}
              </button>

              {isNewAccount && (
                <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">
                  {isBn
                    ? 'গ্রাহক সংরক্ষিত হবে এবং সরাসরি খতিয়ান ওপেন হবে'
                    : 'Customer will be saved and ledger opened immediately'}
                </p>
              )}

              <button
                type="button"
                onClick={onClose}
                className="w-full py-2 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white cursor-pointer transition-colors"
              >
                {isBn ? 'বাতিল' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </ModalPortal>
  );
}

