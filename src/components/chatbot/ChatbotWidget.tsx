// # Interfaz gráfica flotante (animaciones, chips de sugerencias, responsive)
import { useEffect, useState, useRef } from "react";
import { getEventsFromSupabase } from "../../services/queries";
import { events as seedEvents, type EventItem } from "../../data/eventos";
import { X, Send, Bot, Sparkles, RefreshCw, ChevronRight } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { handleUserMessage, type QuizState, type BotAction } from "./chatbotEngine";


interface ChatMessage {
    id: string;
    sender: "bot" | "user";
    text: string;
    time: string;
    suggestions?: string[];
    action?: BotAction;
    }

    // Función que convierte la sintaxis **texto** en negritas reales en React
    function formatMessageText(text: string) {
    const parts = text.split(/(\*\*.*?\*\*)/g);

    return parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**")) {
        const boldText = part.slice(2, -2);
        return (
            <strong key={index} className="font-bold text-white tracking-wide">
            {boldText}
            </strong>
        );
        }
        return part;
    });
    }

    function playNotificationSound() {
        try {
            const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
            if (!AudioCtx) return;
            const ctx = new AudioCtx();
            const now = ctx.currentTime;

            const playTone = (freq: number, start: number, duration: number) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.001, start);
            gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + duration);
            };

            playTone(784, now, 0.14);        
            playTone(1046.5, now + 0.12, 0.22); 
            setTimeout(() => void ctx.close(), 500);
        } catch {
            return;
        }
    }

    const HUBBI_GREETINGS: readonly string[] = [
        "¡Hola! Soy **Hubbi**. Si tienes una duda, yo tengo la respuesta (o la busco contigo).",
        "¡Hola! Soy **Hubbi** y sé de horarios, eventos y talleres. ¿Por dónde empezamos?",
        "¡Hola! Soy **Hubbi** y no tengo clases, pero sí muchas respuestas. ¿Qué necesitas saber?",
        "¡Hola! Soy **Hubbi**, tu compañero virtual en la UTT. Pregúntame lo que necesites, ¡estoy aquí para ayudarte!",
    ];

    function createInitialMessage(excludeText?: string): ChatMessage {
        const pool = excludeText
            ? HUBBI_GREETINGS.filter((g) => g !== excludeText)
            : HUBBI_GREETINGS;
        const text = pool[Math.floor(Math.random() * pool.length)];
        return {
            id: "init-1",
            sender: "bot",
            text,
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            // HU-08 Criterio: 3 accesos rápidos iniciales
            suggestions: ["Conocer carreras", "Ver eventos", "Hacer test"],
        };
    }

    export default function ChatbotWidget() {
    const [isOpen, setIsOpen] = useState(false);
    // Estado inicial con los eventos de respaldo
    const [realEvents, setRealEvents] = useState<EventItem[]>(seedEvents);
    // Al montar el componente, consulta Supabase una sola vez
    useEffect(() => {
        async function loadEvents() {
        try {
            const data = await getEventsFromSupabase();
            if (data && data.length > 0) {
            setRealEvents(data); // Guarda los eventos reales de la DB en memoria
            }
        } catch (err) {
            console.warn("No se pudieron cargar eventos de Supabase, usando respaldo:", err);
        }
        }
        loadEvents();
    }, []);
    const [inputText, setInputText] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [quizState, setQuizState] = useState<QuizState>({
        active: false,
        step: 0,
        scores: { "desarrollo-software": 0, redes: 0, "entornos-virtuales": 0 },
    });

    const navigate = useNavigate();
    const { pathname } = useLocation();
    const [showCareerPrompt, setShowCareerPrompt] = useState(false);
    const hasTriggeredCareerPrompt = useRef(false);

    useEffect(() => {
      if (pathname !== "/" || hasTriggeredCareerPrompt.current) return;

      const checkCareersEnd = () => {
        if (hasTriggeredCareerPrompt.current) return;
        // En móvil el botón flotante ya ocupa parte del área útil. El mensaje
        // automático taparía el contenido; el asistente sigue disponible desde
        // su botón para quien quiera abrirlo.
        if (window.matchMedia("(max-width: 640px)").matches) return;
        const section = document.getElementById("carreras");
        if (!section) return;

        const rect = section.getBoundingClientRect();
        // Se activa cuando el usuario llega al final de la sección de Carreras
        if (rect.height > 0 && rect.top < 0 && rect.bottom <= window.innerHeight * 0.85) {
          hasTriggeredCareerPrompt.current = true;
          if (!isOpen) {
            setShowCareerPrompt(true);
            playNotificationSound();
          }
        }
      };

      window.addEventListener("scroll", checkCareersEnd, { passive: true });
      const dismissMobilePrompt = () => {
        if (window.matchMedia("(max-width: 640px)").matches) setShowCareerPrompt(false);
      };
      window.addEventListener("resize", dismissMobilePrompt);
      dismissMobilePrompt();
      return () => {
        window.removeEventListener("scroll", checkCareersEnd);
        window.removeEventListener("resize", dismissMobilePrompt);
      };
    }, [pathname, isOpen]);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const [messages, setMessages] = useState<ChatMessage[]>(() => [
        createInitialMessage(),
    ]);

    // Ajusta automáticamente la altura del input cuando la pregunta es larga
    useEffect(() => {
        const el = textareaRef.current;
        if (!el) return;
        el.style.height = "auto";
        el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
    }, [inputText, isOpen]);

    // Auto-scroll al recibir un nuevo mensaje
    useEffect(() => {
        if (isOpen) {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, isTyping, isOpen]);

    const handleSendMessage = (textToSend?: string) => {
        const text = (textToSend || inputText).trim();
        if (!text) return;

        const userMsg: ChatMessage = {
        id: `u-${crypto.randomUUID()}`,
        sender: "user",
        text,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };

        setMessages((prev) => [...prev, userMsg]);
        if (!textToSend) setInputText("");
        setIsTyping(true);

        // Simula tiempo de respuesta para mayor naturalidad
        // Dentro de handleSendMessage:
            setTimeout(async () => {
        try {
        // 1. Convertimos los mensajes actuales a formato para la IA (omitiendo el saludo inicial)
        const chatHistory = messages
            .filter((m) => m.id !== "init-1")
            .map((m) => ({
            role: (m.sender === "user" ? "user" : "assistant") as "user" | "assistant",
            content: m.text,
            }));

        // 2. Le pasamos chatHistory como 5to argumento a handleUserMessage
        const response = await handleUserMessage(
            text,
            quizState,
            setQuizState,
            realEvents,
            chatHistory
        );
        
        const botMsg: ChatMessage = {
            id: "b-" + Date.now(),
            sender: "bot",
            text: response.text,
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            suggestions: response.suggestions,
            action: response.action,
        };

        setMessages((prev) => [...prev, botMsg]);
        } catch (error) {
            console.error("No se pudo generar la respuesta del asistente:", error);
            setMessages((prev) => [...prev, {
                id: "b-error-" + Date.now(),
                sender: "bot",
                text: "No pude responder en este momento. Inténtalo de nuevo en unos minutos.",
                time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            }]);
        } finally {
            setIsTyping(false);
        }
        }, 450);
    };

    const handleActionClick = (action: BotAction) => {
        if (!action.url) return;
        if (action.url.startsWith("#")) {
        const el = document.querySelector(action.url);
        if (el) {
            el.scrollIntoView({ behavior: "smooth" });
        }
        } else {
        navigate(action.url);
        }
    };

    const handleResetChat = () => {
        setQuizState({
        active: false,
        step: 0,
        scores: { "desarrollo-software": 0, redes: 0, "entornos-virtuales": 0 },
        });
        const currentGreeting = messages[0]?.id === "init-1" ? messages[0].text : undefined;
        setMessages([createInitialMessage(currentGreeting)]);
    };
    const handleStartVocationalFromPrompt = () => {
      setShowCareerPrompt(false);
      setIsOpen(true);
      handleSendMessage("Quiero realizar un test vocacional");
    };

    return (
        <div className="fixed bottom-5 right-5 z-50 font-sans">
        {/* Botón flotante para abrir/cerrar (HU-08) */}
        {!isOpen && (
          <div className="flex flex-col items-end gap-3">
            {showCareerPrompt && (
              <div
                role="status"
                className="relative w-[275px] rounded-2xl border border-emerald-400/40 bg-[#0d1812]/95 p-4 text-left text-slate-100 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4 duration-300"
              >
                <button
                  type="button"
                  onClick={() => setShowCareerPrompt(false)}
                  aria-label="Cerrar sugerencia"
                  className="absolute right-2.5 top-2.5 rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <p className="pr-5 text-xs font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Hubbi · UTTHUB
                </p>
                <p className="mt-1.5 text-[13px] leading-snug text-slate-200">
                  ¿Aún no decides carrera? ¿Quieres realizar un <strong className="text-white">test vocacional</strong>?
                </p>

                <div className="mt-2.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleStartVocationalFromPrompt}
                    className="flex-1 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer"
                  >
                    Sí, hacer test
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCareerPrompt(false)}
                    className="rounded-lg border border-white/15 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    Luego
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={() => {
                setShowCareerPrompt(false);
                setIsOpen(true);
              }}
              className="group relative flex items-center gap-3 px-4 py-3.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 border border-emerald-300/30 cursor-pointer"
              aria-label="Abrir asistente virtual Hubbi"
            >
              <div className="relative">
                <Bot className="w-6 h-6 text-slate-950" />
                {showCareerPrompt ? (
                  <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-extrabold text-slate-950 shadow-md animate-bounce">
                    1
                  </span>
                ) : (
                  <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-300 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-teal-200"></span>
                  </span>
                )}
              </div>
              <span className="text-sm font-bold tracking-wide hidden lg:inline">
                Hubbi
              </span>
            </button>
          </div>
        )}

        {/* Ventana del Chatbot */}
        {isOpen && (
            <div className="w-[92vw] sm:w-[400px] h-[550px] max-h-[85vh] flex flex-col rounded-2xl bg-[#09100c] border border-emerald-500/30 shadow-2xl overflow-hidden backdrop-blur-xl animate-in fade-in slide-in-from-bottom-6 duration-200">
            
            {/* Encabezado */}
            <div className="px-4 py-3.5 bg-gradient-to-r from-emerald-950/80 via-[#0d1812] to-slate-900 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-400">
                    <Bot className="w-5 h-5" />
                </div>
                <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    Hubbi · UTTHUB
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    </h3>
                    <p className="text-[11px] text-emerald-400/80 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span>
                    Asistente oficial • En línea
                    </p>
                </div>
                </div>

                <div className="flex items-center gap-1">
                <button
                    onClick={handleResetChat}
                    title="Reiniciar chat"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                    <RefreshCw className="w-4 h-4" />
                </button>
                <button
                    onClick={() => setIsOpen(false)}
                    title="Cerrar asistente"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                    <X className="w-5 h-5" />
                </button>
                </div>
            </div>

            {/* Área de Mensajes */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm scroll-smooth">
                {messages.map((msg) => (
                <div
                    key={msg.id}
                    className={`flex flex-col ${
                    msg.sender === "user" ? "items-end" : "items-start"
                    }`}
                >
                    <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
                        msg.sender === "user"
                        ? "bg-emerald-600 text-white rounded-br-xs shadow-md"
                        : "bg-[#132219] text-slate-200 border border-emerald-500/20 rounded-bl-xs shadow-inner"
                    }`}
                    >
                    <p className="whitespace-pre-line break-words leading-relaxed text-[13.5px]">
                        {formatMessageText(msg.text)}
                    </p>

                    {/* Botón de acción / Enlace directo si aplica */}
                    {msg.action && (
                        <button
                        onClick={() => handleActionClick(msg.action!)}
                        className="mt-3 flex items-center justify-between w-full px-3 py-2 text-xs font-semibold rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/30 transition-all cursor-pointer"
                        >
                        <span>{msg.action.label}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                    )}
                    </div>

                    <span className="text-[10px] text-slate-500 mt-1 px-1">
                    {msg.time}
                    </span>

                    {/* Sugerencias automáticas clickeables (HU Sugerencias) */}
                    {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2.5 max-w-[95%]">
                        {msg.suggestions.map((sug, idx) => (
                        <button
                            key={idx}
                            onClick={() => handleSendMessage(sug)}
                            className="text-xs px-3 py-1.5 rounded-full bg-slate-800/80 hover:bg-emerald-950 text-slate-300 hover:text-emerald-300 border border-slate-700 hover:border-emerald-500/40 transition-all active:scale-95 cursor-pointer"
                        >
                            {sug}
                        </button>
                        ))}
                    </div>
                    )}
                </div>
                ))}

                {/* Efecto de escribiendo */}
                {isTyping && (
                <div className="flex items-center gap-1.5 p-3 rounded-xl bg-[#132219] border border-emerald-500/20 w-fit">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce"></span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.4s]"></span>
                </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Caja de Entrada de Texto (auto-expandible para preguntas largas) */}
            <form
                onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
                }}
                className="p-3 bg-[#0d1812] border-t border-white/10 flex items-end gap-2"
            >
                <textarea
                ref={textareaRef}
                rows={1}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                    }
                }}
                placeholder="Haz una pregunta o elige una opción..."
                className="flex-1 max-h-[120px] resize-none overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden bg-slate-900/90 text-white placeholder-slate-500 text-xs sm:text-sm leading-relaxed px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-emerald-400 transition-colors"
                />
                <button
                type="submit"
                disabled={!inputText.trim()}
                className="shrink-0 p-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:hover:bg-emerald-500 text-slate-950 transition-colors cursor-pointer"
                aria-label="Enviar mensaje"
                >
                <Send className="w-4 h-4" />
                </button>
            </form>
            </div>
        )}
        </div>
    );
}
