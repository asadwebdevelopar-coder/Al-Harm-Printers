interface SocialIconsProps {
  variant?: 'footer' | 'contact';
}

export function SocialIcons({ variant = 'footer' }: SocialIconsProps) {
  const baseClass =
    variant === 'contact'
      ? 'w-9 h-9 rounded-lg flex items-center justify-center text-white transition-transform duration-150 hover:scale-105 cursor-pointer'
      : 'w-7 h-7 rounded-md flex items-center justify-center text-white transition-transform duration-150 hover:scale-105 cursor-pointer';

  const iconSize = variant === 'contact' ? 'w-4.5 h-4.5' : 'w-3.5 h-3.5';

  return (
    <div className={variant === 'contact' ? 'flex items-center gap-2.5' : 'flex items-center gap-2'}>
      <a
        href="https://facebook.com"
        target="_blank"
        rel="noreferrer"
        aria-label="Facebook"
        className={`${baseClass} bg-[#1877f2]`}
      >
        <svg className={iconSize} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5H17V4.9c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5V11H7.2v3H10v8h3.5z" />
        </svg>
      </a>
      <a
        href="https://wa.me/923336509512"
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp"
        className={`${baseClass} bg-[#25d366]`}
      >
        <svg className={iconSize} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M17.5 14.4c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.2-.7-1.7-1-2.3-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z" />
        </svg>
      </a>
      <a
        href="https://instagram.com"
        target="_blank"
        rel="noreferrer"
        aria-label="Instagram"
        className={`${baseClass} bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#515bd4]`}
      >
        <svg className={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      </a>
      <a
        href="https://youtube.com"
        target="_blank"
        rel="noreferrer"
        aria-label="YouTube"
        className={`${baseClass} bg-[#ff0000]`}
      >
        <svg className={iconSize} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.8 4.7 12 4.7 12 4.7s-5.8 0-7.6.5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.8 2.8 2.8 0 0 0 2 2c1.8.5 7.6.5 7.6.5s5.8 0 7.6-.5a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.8zM10 15.1V8.9l5.2 3.1-5.2 3.1z" />
        </svg>
      </a>
    </div>
  );
}
