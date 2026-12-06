import { useState } from "react";
import {
  getAnimalFromAvatarUrl,
  isCustomPhotoUrl,
  type AnimalAvatarId,
} from "../../lib/animalAvatars";

type UserAvatarProps = {
  avatarUrl?: string | null;
  userId?: string | null;
  name?: string | null;
  size?: number;
  className?: string;
};

function AnimalIcon({ id, accent }: { id: AnimalAvatarId; accent: string }) {
  switch (id) {
    case "ajolote":
      return (
        <g>
          <path d="M12 24 L19 29 M10 31 L18 33 M12 38 L19 37" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M52 24 L45 29 M54 31 L46 33 M52 38 L45 37" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
          <ellipse cx="32" cy="34" rx="15" ry="13" fill="#ffffff" />
          <circle cx="26" cy="32" r="2.2" fill="#1e293b" />
          <circle cx="38" cy="32" r="2.2" fill="#1e293b" />
          <path d="M27 38 Q32 42 37 38" fill="none" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case "capibara":
      return (
        <g>
          <circle cx="20" cy="22" r="4.5" fill={accent} />
          <circle cx="44" cy="22" r="4.5" fill={accent} />
          <rect x="17" y="21" width="30" height="25" rx="12" fill="#ffffff" />
          <ellipse cx="32" cy="38" rx="8.5" ry="5.5" fill={accent} />
          <line x1="23" y1="30" x2="27" y2="30" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="37" y1="30" x2="41" y2="30" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M29 37 L32 39 L35 37 M32 39 L32 42" fill="none" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case "zorro":
      return (
        <g>
          <polygon points="16,14 27,24 18,30" fill="#ffffff" />
          <polygon points="48,14 37,24 46,30" fill="#ffffff" />
          <polygon points="18,17 24,23 19,26" fill={accent} />
          <polygon points="46,17 40,23 45,26" fill={accent} />
          <path d="M16 32 C16 22 48 22 48 32 C48 41 38 47 32 49 C26 47 16 41 16 32 Z" fill="#ffffff" />
          <circle cx="25.5" cy="33" r="2.2" fill="#1e293b" />
          <circle cx="38.5" cy="33" r="2.2" fill="#1e293b" />
          <polygon points="29.5,39 34.5,39 32,42.5" fill="#1e293b" />
        </g>
      );
    case "panda":
      return (
        <g>
          <circle cx="19" cy="21" r="6" fill="#1e293b" />
          <circle cx="45" cy="21" r="6" fill="#1e293b" />
          <circle cx="32" cy="34" r="15" fill="#ffffff" />
          <ellipse cx="25.5" cy="33" rx="4.2" ry="5" transform="rotate(-15 25.5 33)" fill="#1e293b" />
          <ellipse cx="38.5" cy="33" rx="4.2" ry="5" transform="rotate(15 38.5 33)" fill="#1e293b" />
          <circle cx="26" cy="32.5" r="1.4" fill="#ffffff" />
          <circle cx="38" cy="32.5" r="1.4" fill="#ffffff" />
          <ellipse cx="32" cy="38.5" rx="2.6" ry="1.8" fill="#1e293b" />
        </g>
      );
    case "koala":
      return (
        <g>
          <circle cx="16" cy="29" r="7.5" fill="#ffffff" />
          <circle cx="48" cy="29" r="7.5" fill="#ffffff" />
          <circle cx="16" cy="29" r="4" fill={accent} />
          <circle cx="48" cy="29" r="4" fill={accent} />
          <circle cx="32" cy="34" r="14" fill="#ffffff" />
          <circle cx="25.5" cy="32" r="2.2" fill="#1e293b" />
          <circle cx="38.5" cy="32" r="2.2" fill="#1e293b" />
          <ellipse cx="32" cy="36.5" rx="3.4" ry="4.6" fill="#1e293b" />
        </g>
      );
    case "buho":
      return (
        <g>
          <polygon points="18,17 26,23 19,27" fill={accent} />
          <polygon points="46,17 38,23 45,27" fill={accent} />
          <ellipse cx="32" cy="35" rx="14.5" ry="14" fill="#ffffff" />
          <circle cx="25.5" cy="32" r="5.5" fill={accent} />
          <circle cx="38.5" cy="32" r="5.5" fill={accent} />
          <circle cx="25.5" cy="32" r="2.6" fill="#1e293b" />
          <circle cx="38.5" cy="32" r="2.6" fill="#1e293b" />
          <polygon points="29.5,37 34.5,37 32,42" fill="#f59e0b" />
        </g>
      );
    case "pinguino":
      return (
        <g>
          <circle cx="32" cy="34" r="15" fill="#1e293b" />
          <path d="M22 33 C22 25 30 25 32 29 C34 25 42 25 42 33 C42 42 38 47 32 47 C26 47 22 42 22 33 Z" fill="#ffffff" />
          <circle cx="26.5" cy="33" r="2.1" fill="#1e293b" />
          <circle cx="37.5" cy="33" r="2.1" fill="#1e293b" />
          <polygon points="28.5,37.5 35.5,37.5 32,42" fill="#f59e0b" />
        </g>
      );
    case "gato":
      return (
        <g>
          <polygon points="18,15 27,23 18,29" fill="#ffffff" />
          <polygon points="46,15 37,23 46,29" fill="#ffffff" />
          <ellipse cx="32" cy="35" rx="14.5" ry="12.5" fill="#ffffff" />
          <circle cx="26" cy="33" r="2.2" fill="#1e293b" />
          <circle cx="38" cy="33" r="2.2" fill="#1e293b" />
          <polygon points="30,37 34,37 32,39.5" fill={accent} />
          <path d="M13 35 L20 36 M13 39 L20 38.5 M51 35 L44 36 M51 39 L44 38.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
    case "conejo":
      return (
        <g>
          <ellipse cx="25" cy="18" rx="4.2" ry="10" fill="#ffffff" />
          <ellipse cx="39" cy="18" rx="4.2" ry="10" fill="#ffffff" />
          <ellipse cx="25" cy="18" rx="2" ry="6.2" fill={accent} />
          <ellipse cx="39" cy="18" rx="2" ry="6.2" fill={accent} />
          <ellipse cx="32" cy="37" rx="14" ry="12" fill="#ffffff" />
          <circle cx="26.5" cy="35.5" r="2.1" fill="#1e293b" />
          <circle cx="37.5" cy="35.5" r="2.1" fill="#1e293b" />
          <ellipse cx="32" cy="39.5" rx="2.4" ry="1.6" fill={accent} />
        </g>
      );
    case "nutria":
      return (
        <g>
          <circle cx="18" cy="26" r="4.5" fill={accent} />
          <circle cx="46" cy="26" r="4.5" fill={accent} />
          <ellipse cx="32" cy="34" rx="15" ry="13" fill="#ffffff" />
          <ellipse cx="32" cy="39" rx="7.5" ry="5" fill={accent} />
          <circle cx="25.5" cy="31.5" r="2.2" fill="#1e293b" />
          <circle cx="38.5" cy="31.5" r="2.2" fill="#1e293b" />
          <ellipse cx="32" cy="37.5" rx="3" ry="2" fill="#1e293b" />
        </g>
      );
    case "perro":
      return (
        <g>
          {/* Pechito ondulado y sombra suave del cuello */}
          <path
            d="M14.5 64 C14.5 60 16 58.5 16.2 56.5 C15.2 54.5 16.5 52 18 50.5 C17.5 48.5 19.5 46 22 45.5 L42 45.5 C44.5 46 46.5 48.5 46 50.5 C47.5 52 48.8 54.5 47.8 56.5 C48 58.5 49.5 60 49.5 64 Z"
            fill="#f6f7ff"
          />
          <path
            d="M19 45 C21 48 24 48.5 26 47.5 C28.5 50.5 35.5 50.5 38 47.5 C40 48.5 43 48 45 45 L44 42 L20 42 Z"
            fill={accent}
          />

          {/* Orejas rizadas con sombrita inferior */}
          <path
            d="M19 18 C13 18 9.5 24 8 27 C5.5 28.5 5 32.5 6.5 35 C5.8 38.5 8 41.5 11.2 42 C12.5 44.5 16.5 44.5 19 41.5 Z"
            fill={accent}
          />
          <path
            d="M19.5 17 C17 15 14 15.5 14 17.5 C11 18.5 9.5 22.5 8.5 24 C6.5 24.5 6.5 26.5 7.5 27.5 C5.2 29 5 32.5 7.2 34.5 C7.5 37.5 10.5 39.2 13 38.5 C14.5 40.5 17.5 40 19 37.5 Z"
            fill="#ffffff"
          />
          <path
            d="M45 18 C51 18 54.5 24 56 27 C58.5 28.5 59 32.5 57.5 35 C58.2 38.5 56 41.5 52.8 42 C51.5 44.5 47.5 44.5 45 41.5 Z"
            fill={accent}
          />
          <path
            d="M44.5 17 C47 15 50 15.5 50 17.5 C53 18.5 54.5 22.5 55.5 24 C57.5 24.5 57.5 26.5 56.5 27.5 C58.8 29 59 32.5 56.8 34.5 C56.5 37.5 53.5 39.2 51 38.5 C49.5 40.5 46.5 40 45 37.5 Z"
            fill="#ffffff"
          />

          {/* Sombra interna que separa las orejas de la cara */}
          <path
            d="M15.5 29 C15.5 21 21 15 32 15 C43 15 48.5 21 48.5 29 C48.5 38 44 45 32 46 C20 45 15.5 38 15.5 29 Z"
            fill={accent}
          />

          {/* Cabecita rizada con mechoncitos arriba */}
          <path
            d="M30 11.2 C29.5 9 31.8 8.8 32.8 11.2 C34.5 9.6 37.5 10.2 37.2 12.2 C39.5 11.5 42.2 13 42.5 15 C44.5 14.5 45.8 16.5 45.2 18.2 C47.5 19.5 48.2 22.5 47 24.5 C48.8 26.5 48.6 29.8 47 31.5 C48.4 34 47.8 37.5 45.8 39 C46 41.5 44 44 41.5 44.2 C39 46.2 35.5 46.5 32 46.2 C28.5 46.5 25 46.2 22.5 44.2 C20 44 18 41.5 18.2 39 C16.2 37.5 15.6 34 17 31.5 C15.4 29.8 15.2 26.5 17 24.5 C15.8 22.5 16.5 19.5 18.8 18.2 C18.2 16.5 19.5 14.5 21.5 15 C21.8 13 24.5 11.5 26.8 12.2 C26.5 10.2 28.8 9.6 30 11.2 Z"
            fill="#f6f7ff"
          />

          {/* Pliegue suave de pelito a los lados de los ojos */}
          <path d="M18.5 31 Q21.2 28.8 23.5 29.5 Q21.5 30.2 18.5 31 Z" fill={accent} />
          <path d="M45.5 31 Q42.8 28.8 40.5 29.5 Q42.5 30.2 45.5 31 Z" fill={accent} />

          {/* Hociquito blanco esponjoso */}
          <path
            d="M20.5 37.8 C20.2 35.2 22 33.4 24.2 33 C25 30.8 27.5 29.6 29.8 30.2 C31 28.8 33 28.8 34.2 30.2 C36.5 29.6 39 30.8 39.8 33 C42 33.4 43.8 35.2 43.5 37.8 C44.2 40.2 42.6 42.8 40.2 43.2 C38.8 45.2 35.5 45.8 32 45.4 C28.5 45.8 25.2 45.2 23.8 43.2 C21.4 42.8 19.8 40.2 20.5 37.8 Z"
            fill="#ffffff"
          />

          {/* Ojos grandes tiernos con doble brillito */}
          <circle cx="24.4" cy="28.2" r="3.4" fill="#182230" />
          <circle cx="25.4" cy="27.1" r="1.15" fill="#ffffff" />
          <circle cx="23.2" cy="29.4" r="0.5" fill="#ffffff" />

          <circle cx="39.6" cy="28.2" r="3.4" fill="#182230" />
          <circle cx="38.6" cy="27.1" r="1.15" fill="#ffffff" />
          <circle cx="40.8" cy="29.4" r="0.5" fill="#ffffff" />

          {/* Nariz con brillo, lengüita rosa y sonrisa */}
          <path
            d="M28.6 35.4 C28.6 33.6 35.4 33.6 35.4 35.4 C35.4 37.3 33.4 39 32 39 C30.6 39 28.6 37.3 28.6 35.4 Z"
            fill="#182230"
          />
          <ellipse cx="32" cy="35" rx="1.7" ry="0.65" fill="#64748b" />
          <path d="M30.1 41 C30.1 43.9 33.9 43.9 33.9 41 Z" fill="#f0719b" />
          <path
            d="M32 39 L32 40.6 M27.8 39.8 Q29.8 42.6 32 40.5 Q34.2 42.6 36.2 39.8"
            fill="none"
            stroke="#182230"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );
    case "oso":
      return (
        <g>
          <circle cx="19" cy="21" r="6" fill="#ffffff" />
          <circle cx="45" cy="21" r="6" fill="#ffffff" />
          <circle cx="19" cy="21" r="3" fill={accent} />
          <circle cx="45" cy="21" r="3" fill={accent} />
          <circle cx="32" cy="35" r="15" fill="#ffffff" />
          <ellipse cx="32" cy="39" rx="7" ry="5.5" fill={accent} />
          <circle cx="25.5" cy="31.5" r="2.2" fill="#1e293b" />
          <circle cx="38.5" cy="31.5" r="2.2" fill="#1e293b" />
          <ellipse cx="32" cy="37" rx="3" ry="2" fill="#1e293b" />
        </g>
      );
    case "mapache":
      return (
        <g>
          <polygon points="17,16 26,23 18,28" fill="#ffffff" />
          <polygon points="47,16 38,23 46,28" fill="#ffffff" />
          <ellipse cx="32" cy="35" rx="15" ry="13" fill="#ffffff" />
          <ellipse cx="25" cy="33" rx="6" ry="4.5" fill="#1e293b" />
          <ellipse cx="39" cy="33" rx="6" ry="4.5" fill="#1e293b" />
          <circle cx="25.5" cy="33" r="1.8" fill="#ffffff" />
          <circle cx="38.5" cy="33" r="1.8" fill="#ffffff" />
          <ellipse cx="32" cy="40" rx="2.8" ry="2" fill="#1e293b" />
        </g>
      );
    case "rana":
      return (
        <g>
          <circle cx="22" cy="24" r="6.5" fill="#ffffff" />
          <circle cx="42" cy="24" r="6.5" fill="#ffffff" />
          <circle cx="22" cy="24" r="2.8" fill="#1e293b" />
          <circle cx="42" cy="24" r="2.8" fill="#1e293b" />
          <ellipse cx="32" cy="37" rx="16" ry="11.5" fill="#ffffff" />
          <circle cx="21" cy="38" r="2.4" fill={accent} />
          <circle cx="43" cy="38" r="2.4" fill={accent} />
          <path d="M24 39 Q32 45 40 39" fill="none" stroke="#1e293b" strokeWidth="2.3" strokeLinecap="round" />
        </g>
      );
    case "tigre":
      return (
        <g>
          <circle cx="19" cy="21" r="5.5" fill="#ffffff" />
          <circle cx="45" cy="21" r="5.5" fill="#ffffff" />
          <circle cx="32" cy="34" r="15" fill="#ffffff" />
          <path d="M32 19 L32 25 M27 20 L28.5 24.5 M37 20 L35.5 24.5" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M17 34 L21.5 34 M42.5 34 L47 34" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="26" cy="32.5" r="2.2" fill="#1e293b" />
          <circle cx="38" cy="32.5" r="2.2" fill="#1e293b" />
          <polygon points="29.5,37 34.5,37 32,40" fill={accent} />
          <path d="M28 42 Q32 45 36 42" fill="none" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case "ballena":
      return (
        <g>
          <path d="M32 22 C32 16 26 15 24 18 M32 22 C32 16 38 15 40 18" fill="none" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M16 37 C16 25 48 25 48 37 C48 44 41 47 32 47 C23 47 16 44 16 37 Z" fill="#ffffff" />
          <path d="M20 43 Q32 40 44 43" fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          <circle cx="25" cy="35" r="2.1" fill="#1e293b" />
          <circle cx="39" cy="35" r="2.1" fill="#1e293b" />
        </g>
      );
    case "abeja":
      return (
        <g>
          <ellipse cx="21" cy="24" rx="7" ry="4.5" transform="rotate(-25 21 24)" fill={accent} />
          <ellipse cx="43" cy="24" rx="7" ry="4.5" transform="rotate(25 43 24)" fill={accent} />
          <path d="M27 21 L24 15 M37 21 L40 15" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="24" cy="15" r="1.8" fill="#1e293b" />
          <circle cx="40" cy="15" r="1.8" fill="#1e293b" />
          <ellipse cx="32" cy="36" rx="14" ry="12.5" fill="#ffffff" />
          <path d="M20 39 L44 39 M22 44 L42 44" stroke="#1e293b" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="26.5" cy="32" r="2.1" fill="#1e293b" />
          <circle cx="37.5" cy="32" r="2.1" fill="#1e293b" />
        </g>
      );
    case "pato":
      return (
        <g>
          <path d="M30 20 Q32 14 36 18" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="34" r="14.5" fill="#ffffff" />
          <circle cx="26" cy="31" r="2.2" fill="#1e293b" />
          <circle cx="38" cy="31" r="2.2" fill="#1e293b" />
          <ellipse cx="32" cy="38.5" rx="7.5" ry="4" fill="#f59e0b" />
          <path d="M27 38.5 Q32 40.5 37 38.5" fill="none" stroke="#92400e" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      );
    case "leon":
      return (
        <g>
          <circle cx="32" cy="34" r="19" fill={accent} />
          <circle cx="21" cy="23" r="4.5" fill="#ffffff" />
          <circle cx="43" cy="23" r="4.5" fill="#ffffff" />
          <circle cx="32" cy="35" r="13" fill="#ffffff" />
          <circle cx="26.5" cy="33" r="2.1" fill="#1e293b" />
          <circle cx="37.5" cy="33" r="2.1" fill="#1e293b" />
          <polygon points="29.5,37 34.5,37 32,40" fill="#1e293b" />
          <path d="M28.5 42 Q32 44.5 35.5 42" fill="none" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
    case "dinosaurio":
      return (
        <g>
          <polygon points="22,19 27,13 30,19" fill={accent} />
          <polygon points="15,27 21,21 23,28" fill={accent} />
          <polygon points="14,36 20,31 21,38" fill={accent} />
          <polygon points="16,44 21,40 22,46" fill={accent} />
          <path
            d="M21 47 L21 26 C21 19 26 17 34 17 L44 17 C49 17 51 20 51 25 C51 30 48 33 43 33 L36 33 L36 47 C36 49 21 49 21 47 Z"
            fill="#ffffff"
          />
          <circle cx="34" cy="23.5" r="2.4" fill="#1e293b" />
          <circle cx="45.5" cy="22" r="1.2" fill="#1e293b" />
          <path
            d="M38 29 Q44 31.2 49.2 27.8"
            fill="none"
            stroke="#1e293b"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M31 37 L35.5 37 M31 41.5 L35.5 41.5 M31 46 L35.5 46"
            stroke={accent}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      );
    case "elefante":
      return (
        <g>
          <ellipse cx="15" cy="31" rx="8" ry="11.5" fill="#ffffff" />
          <ellipse cx="49" cy="31" rx="8" ry="11.5" fill="#ffffff" />
          <ellipse cx="15.5" cy="31.5" rx="4.5" ry="7" fill={accent} />
          <ellipse cx="48.5" cy="31.5" rx="4.5" ry="7" fill={accent} />
          <circle cx="32" cy="31" r="13" fill="#ffffff" />
          <path
            d="M32 34 C32 43 35.5 47.5 40.5 46"
            fill="none"
            stroke="#ffffff"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <circle cx="26.5" cy="29" r="2.1" fill="#1e293b" />
          <circle cx="37.5" cy="29" r="2.1" fill="#1e293b" />
        </g>
      );
    case "tortuga":
      return (
        <g>
          <ellipse cx="18" cy="27" rx="5.5" ry="3.2" transform="rotate(-30 18 27)" fill={accent} />
          <ellipse cx="46" cy="27" rx="5.5" ry="3.2" transform="rotate(30 46 27)" fill={accent} />
          <ellipse cx="20" cy="46" rx="5" ry="3" transform="rotate(30 20 46)" fill={accent} />
          <ellipse cx="44" cy="46" rx="5" ry="3" transform="rotate(-30 44 46)" fill={accent} />
          <polygon points="30,49 34,49 32,54" fill={accent} />
          <circle cx="32" cy="18" r="6.5" fill="#ffffff" />
          <circle cx="29.5" cy="16.8" r="1.5" fill="#1e293b" />
          <circle cx="34.5" cy="16.8" r="1.5" fill="#1e293b" />
          <ellipse cx="32" cy="36" rx="13.5" ry="14.5" fill="#ffffff" />
          <polygon points="32,27.5 38.5,31.5 38.5,39.5 32,43.5 25.5,39.5 25.5,31.5" fill={accent} />
        </g>
      );
    case "pulpo":
      return (
        <g>
          <path
            d="M21 36 C17 42 15 47 18 49 M27 38 C25 44 24 49 27 50 M37 38 C39 44 40 49 37 50 M43 36 C47 42 49 47 46 49"
            fill="none"
            stroke="#ffffff"
            strokeWidth="4.6"
            strokeLinecap="round"
          />
          <circle cx="32" cy="28" r="13.5" fill="#ffffff" />
          <circle cx="22.5" cy="32" r="2.2" fill={accent} />
          <circle cx="41.5" cy="32" r="2.2" fill={accent} />
          <circle cx="26.5" cy="28" r="2.2" fill="#1e293b" />
          <circle cx="37.5" cy="28" r="2.2" fill="#1e293b" />
          <path d="M29 33.5 Q32 36 35 33.5" fill="none" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
  }
}

export default function UserAvatar({
  avatarUrl,
  userId,
  name,
  size = 40,
  className = "",
}: UserAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const animal = getAnimalFromAvatarUrl(avatarUrl, userId);
  const showPhoto = isCustomPhotoUrl(avatarUrl) && failedUrl !== avatarUrl;

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full select-none ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: animal.bg,
      }}
      title={name || animal.label}
    >
      {showPhoto && avatarUrl ? (
        <img
          src={avatarUrl}
          alt={name ? `Foto de perfil de ${name}` : "Foto de perfil"}
          className="h-full w-full object-cover"
          onError={() => setFailedUrl(avatarUrl)}
        />
      ) : (
        <svg
          viewBox="0 0 64 64"
          width={size}
          height={size}
          aria-label={name ? `Avatar ${animal.label} de ${name}` : `Avatar ${animal.label}`}
        >
          <AnimalIcon id={animal.id} accent={animal.accent} />
        </svg>
      )}
    </span>
  );
}