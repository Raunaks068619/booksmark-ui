'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ContextAccordionProps {
    context: string;
}

export default function ContextAccordion({ context }: ContextAccordionProps) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="w-full saas-card overflow-hidden">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full p-4 flex items-center justify-between text-sm text-gray-500 hover:bg-gray-50 transition-colors"
            >
                <span className="font-medium">Original posts context</span>
                <ChevronDown className={cn("w-4 h-4 transition-transform", isOpen && "rotate-180")} />
            </button>

            {isOpen && (
                <div className="p-4 pt-0 text-sm text-gray-600 border-t border-gray-50 bg-gray-50/30">
                    <div className="p-4 bg-white rounded-xl border border-gray-100 shadow-sm whitespace-pre-wrap leading-relaxed">
                        {context || "No collection context generated yet."}
                    </div>
                </div>
            )}
        </div>
    );
}
