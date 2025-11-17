import React from 'react';

export const HeroSection: React.FC = () => {
  return (
    <section className="w-full text-[rgba(13,20,28,1)] text-center">
      <img
        src="https://api.builder.io/api/v1/image/assets/b57a09435060410cad431fbafaa5da8a/dd672f12c22aedb08a3d9a9b64a91175ef4f9aa0?placeholderIfAbsent=true"
        alt="Mentorship illustration showing connection between mentor and mentee"
        className="aspect-[1.22] object-contain w-full min-h-80"
      />
      <header className="w-full text-[28px] font-bold leading-[35px] pt-5 pb-3 px-4">
        <h1>
          Encuentra al mentor perfecto para una sesión express
        </h1>
      </header>
      <div className="w-full text-base font-normal leading-6 pt-1 pb-3 px-4">
        <p>
          Conecta con ex-alumnos y profesionales experimentados para
          mentorías rápidas y focalizadas en lo que necesitás.
        </p>
      </div>
    </section>
  );
};
