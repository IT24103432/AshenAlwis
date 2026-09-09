import React from 'react';

export const techIcons = {
  react: (
    <svg className="w-8 h-8 text-[#61DAFB]" viewBox="0 0 100 100" fill="currentColor">
      <circle cx="50" cy="50" r="10" />
      <ellipse cx="50" cy="50" rx="42" ry="16" fill="none" stroke="currentColor" strokeWidth="6" />
      <ellipse cx="50" cy="50" rx="42" ry="16" fill="none" stroke="currentColor" strokeWidth="6" transform="rotate(60 50 50)" />
      <ellipse cx="50" cy="50" rx="42" ry="16" fill="none" stroke="currentColor" strokeWidth="6" transform="rotate(120 50 50)" />
    </svg>
  ),
  typescript: (
    <div className="w-8 h-8 bg-[#3178C6] text-white rounded flex items-center justify-center font-bold text-xs shadow-sm">
      TS
    </div>
  ),
  nextjs: (
    <div className="w-8 h-8 bg-black text-white rounded-full flex items-center justify-center font-extrabold text-sm border border-white/20">
      N
    </div>
  ),
  springboot: (
    <svg className="w-8 h-8 text-[#6DB33F]" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-9l6 4.5-6 4.5z" />
    </svg>
  ),
  figma: (
    <svg className="w-8 h-8" viewBox="0 0 38 57" fill="none">
      <path d="M19 28.5C19 23.2533 23.2533 19 28.5 19C33.7467 19 38 23.2533 38 28.5C38 33.7467 33.7467 38 28.5 38H19V28.5Z" fill="#1ABCFE" />
      <path d="M0 47.5C0 42.2533 4.25329 38 9.5 38H19V47.5C19 52.7467 14.7467 57 9.5 57C4.25329 57 0 52.7467 0 47.5Z" fill="#0ACF83" />
      <path d="M19 0V19H28.5C33.7467 19 38 14.7467 38 9.5C38 4.25329 33.7467 0 28.5 0H19Z" fill="#FF7262" />
      <path d="M0 9.5C0 14.7467 4.25329 19 9.5 19H19V0H9.5C4.25329 0 0 4.25329 0 9.5Z" fill="#F24E1E" />
      <path d="M0 28.5C0 33.7467 4.25329 38 9.5 38H19V19H9.5C4.25329 19 0 23.2533 0 28.5Z" fill="#A259FF" />
    </svg>
  ),
  adobexd: (
    <div className="w-8 h-8 bg-[#470137] text-[#FF61F6] border border-[#FF61F6]/40 rounded flex items-center justify-center font-bold text-xs">
      Xd
    </div>
  ),
  nodejs: (
    <svg className="w-8 h-8 text-[#5FA04E]" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2L2 7.5v9L12 22l10-5.5v-9L12 2zm0 2.31l7.8 4.29v6.8L12 19.69l-7.8-4.29v-6.8L12 4.31z" />
    </svg>
  ),
  express: (
    <div className="w-8 h-8 text-neutral-300 flex items-center justify-center font-serif text-lg font-light tracking-tighter">
      ex
    </div>
  ),
  graphql: (
    <svg className="w-8 h-8 text-[#E535AB]" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l8.66 5v10L12 22l-8.66-5V7L12 2zm0 2.5L5.5 8.25v7.5L12 19.5l6.5-3.75v-7.5L12 4.5z" />
    </svg>
  ),
  mongodb: (
    <svg className="w-8 h-8 text-[#13AA52]" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2s-5 6.5-5 11.5C7 16.5 9 20 12 22c3-2 5-5.5 5-8.5C17 8.5 12 2 12 2zm0 17.5c-1.5-1.2-2.5-3.3-2.5-5.5 0-3 2.5-7 2.5-7s2.5 4 2.5 7c0 2.2-1 4.3-2.5 5.5z" />
    </svg>
  ),
  postgresql: (
    <svg className="w-8 h-8 text-[#336791]" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8 0-1.82.62-3.49 1.64-4.83l3.19 3.19c.1.1.23.15.36.15s.26-.05.35-.15l4.89-4.89c.2-.2.2-.51 0-.71l-1.06-1.06c-.2-.2-.51-.2-.71 0l-4.54 4.54-2.13-2.13C7.57 6.74 9.63 6 12 6c3.31 0 6 2.69 6 6s-2.69 6-6 6z" />
    </svg>
  ),
  redis: (
    <svg className="w-8 h-8 text-[#D82C20]" viewBox="0 0 24 24" fill="currentColor">
      <path d="M2 6l10-4 10 4v12l-10 4L2 18V6zm10-1.5L4.5 7.5 12 10.5l7.5-3L12 4.5z" />
    </svg>
  ),
  java: (
    <svg className="w-8 h-8 text-[#5382A1]" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm-6 8h12v2H6v-2zm-2 4h16v2H4v-2zm3 4h10v2H7v-2z" />
    </svg>
  ),
  python: (
    <svg className="w-8 h-8 text-[#3776AB]" viewBox="0 0 24 24" fill="currentColor">
      <path d="M11.9 2c-4.4 0-4.1 1.9-4.1 1.9v2h4.2v.6H6.1S2 6.1 2 10.6s3.6 4.3 3.6 4.3h1.2v-1.7s-.1-2 2-2h4.1s1.9.1 1.9-1.9V4s.4-2-2.9-2zm-2.1 1.3c.4 0 .7.3.7.7s-.3.7-.7.7-.7-.3-.7-.7.3-.7.7-.7zM12.1 22c4.4 0 4.1-1.9 4.1-1.9v-2h-4.2v-.6h5.9s4.1.4 4.1-4.1-3.6-4.3-3.6-4.3h-1.2v1.7s.1 2-2 2h-4.1s-1.9-.1-1.9 1.9V20s-.4 2 2.9 2zm2.1-1.3c-.4 0-.7-.3-.7-.7s.3-.7.7-.7.7.3.7.7-.3.7-.7.7z" />
    </svg>
  ),
  javascript: (
    <div className="w-8 h-8 bg-[#F7DF1E] text-black rounded flex items-end justify-end p-1 font-bold text-xs leading-none shadow-sm">
      JS
    </div>
  ),
  flask: (
    <svg className="w-8 h-8 text-neutral-300" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 19L14 10V4H15V2H9V4H10V10L5 19C4.1 20.6 5.2 22 7 22H17C18.8 22 19.9 20.6 19 19Z" />
    </svg>
  ),
  mysql: (
    <svg className="w-8 h-8 text-[#00758F]" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2A10 10 0 1 0 22 12 10 10 0 0 0 12 2zm1 14.5h-2v-4h2zm0-6h-2v-2h2z" />
    </svg>
  ),
  git: (
    <svg className="w-8 h-8 text-[#F05032]" viewBox="0 0 24 24" fill="currentColor">
      <path d="M21.6 10.9l-8.5-8.5c-.8-.8-2-.8-2.8 0L8.7 4l3.5 3.5c.8-.3 1.8-.1 2.3.5.6.6.7 1.5.4 2.3l3.4 3.4c.8-.3 1.8-.1 2.3.5.8.8.8 2 0 2.8s-2 .8-2.8 0c-.6-.6-.7-1.5-.4-2.3L14 11.3v5.6c.3.2.5.5.5.9 0 .8-.7 1.5-1.5 1.5s-1.5-.7-1.5-1.5c0-.4.2-.7.5-.9V10.7c-.3-.2-.5-.5-.5-.9 0-.6.3-1.1.8-1.3L8.4 5 2.4 11c-.8.8-.8 2 0 2.8l8.5 8.5c.8.8 2 .8 2.8 0l7.9-7.9c.8-.8.8-2 0-2.8z" />
    </svg>
  ),
  cpp: (
    <div className="w-8 h-8 bg-[#00599C] text-white rounded flex items-center justify-center font-bold text-xs">
      C++
    </div>
  ),
  html: (
    <svg className="w-8 h-8 text-[#E34F26]" viewBox="0 0 24 24" fill="currentColor">
      <path d="M3 2l1.6 18 7.4 2 7.4-2L21 2H3zm14.3 5h-9l.2 3h8.6l-.6 7.2-4.5 1.2-4.5-1.2-.3-3.8h2.8l.1 1.7 1.9.5 1.9-.5.2-2.4H6.8L6 4h11.6l-.3 3z" />
    </svg>
  ),
  css: (
    <svg className="w-8 h-8 text-[#1572B6]" viewBox="0 0 24 24" fill="currentColor">
      <path d="M3 2l1.6 18 7.4 2 7.4-2L21 2H3zm14.3 5H6.8l.2 3h10l-.5 6.2-4.5 1.2-4.5-1.2-.3-3.8h2.8l.1 1.7 1.9.5 1.9-.5.2-2.4H6.5L6 4h11.6l-.3 3z" />
    </svg>
  )
};
