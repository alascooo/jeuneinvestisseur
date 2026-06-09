'use client';

import React from 'react';

import Link from 'next/link';
import { useSelectedLayoutSegment } from 'next/navigation';

import useScroll from '../app/hooks/use-scroll';
import { cn } from '../app/lib/utils';

const Header = () => {
  const scrolled = useScroll(5);
  const selectedLayout = useSelectedLayoutSegment();

return (
  <div
    className={cn(
      /* 1. Fond par défaut et bordure sombre pour s'accorder au reste du site */
      `sticky inset-x-0 top-0 z-30 w-full transition-all border-b border-zinc-800 text-white bg-[#161F2F]`,
      {
        /* 2. Quand on scroll, on garde le fond #161F2F mais avec une légère transparence et le flou */
        'border-b border-zinc-800 bg-[#161F2F]/75 backdrop-blur-lg': scrolled,
        /* 3. Dans les autres cas de layout, on force aussi ton bleu/gris foncé */
        'border-b border-zinc-800 bg-[#161F2F]': selectedLayout,
      },
    )}
  >
      <div className="flex h-[47px] items-center justify-between px-4"
      >
        <div className="flex items-center space-x-4">
          <Link
            href="/"
            className="flex flex-row space-x-3 items-center justify-center md:hidden"
          >
            <span className="h-7 w-7 bg-zinc-300 rounded-lg" />
            <span className="font-bold text-xl flex ">Jeune Investisseur </span>
          </Link>
        </div>

        <div className="hidden md:block">
          <div className="h-8 w-8 rounded-full bg-zinc-300 flex items-center justify-center text-center">
            <span className="font-semibold text-sm">HS</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;