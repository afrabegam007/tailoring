import React from 'react';

const WHATSAPP_NUMBER = '919360808206';
const WHATSAPP_MESSAGE =
  'Hello Ninila Designs! I visited your website and would like to know more about your tailoring and embroidery services. I have an enquiry regarding a design/order. Please assist me.';

export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  WHATSAPP_MESSAGE
)}`;

export default function WhatsAppButton() {
  return (
    <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-30 group">
      {/* Accessible Tooltip */}
      <span
        role="tooltip"
        className="pointer-events-none hidden sm:block absolute right-full mr-3 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-wine text-ivory text-xs font-medium px-3.5 py-1.5 shadow-lg border border-gold/30 opacity-0 translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:opacity-100 group-focus-within:translate-x-0"
      >
        Chat with us on WhatsApp
      </span>

      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        title="Chat with us on WhatsApp"
        className="relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#25D366] hover:bg-[#20BD5A] text-white shadow-lg shadow-black/20 transition-all duration-300 hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#25D366]"
      >
        <svg
          viewBox="0 0 32 32"
          fill="currentColor"
          className="w-7 h-7 sm:w-8 sm:h-8"
          aria-hidden="true"
        >
          <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.352.615 4.647 1.782 6.671L2.56 29.555l7.043-1.847a13.28 13.28 0 0 0 6.401 1.635h.006c7.36 0 13.333-5.974 13.333-13.339 0-3.562-1.387-6.912-3.905-9.431a13.255 13.255 0 0 0-9.434-3.906Zm0 24.426h-.005a11.05 11.05 0 0 1-5.636-1.545l-.404-.24-4.179 1.096 1.115-4.075-.263-.419a11.045 11.045 0 0 1-1.698-5.906c0-6.112 4.972-11.084 11.087-11.084 2.961 0 5.744 1.154 7.837 3.249a11.01 11.01 0 0 1 3.247 7.838c0 6.113-4.974 11.086-11.087 11.086Zm6.08-8.301c-.333-.167-1.972-.973-2.278-1.085-.305-.111-.527-.167-.75.167-.222.333-.861 1.085-1.055 1.307-.194.222-.389.25-.722.083-.333-.167-1.407-.519-2.68-1.654-.991-.884-1.66-1.975-1.854-2.309-.194-.333-.021-.513.146-.679.15-.15.333-.389.5-.583.167-.194.222-.333.333-.556.111-.222.056-.417-.028-.583-.083-.167-.75-1.807-1.028-2.474-.27-.65-.545-.562-.75-.572l-.639-.011c-.222 0-.583.083-.889.417-.305.333-1.167 1.14-1.167 2.779 0 1.639 1.194 3.223 1.361 3.445.167.222 2.35 3.588 5.694 5.032.795.343 1.416.548 1.9.701.798.254 1.525.218 2.099.132.64-.096 1.972-.806 2.25-1.584.278-.778.278-1.445.194-1.584-.083-.139-.305-.222-.639-.389Z" />
        </svg>
      </a>
    </div>
  );
}
