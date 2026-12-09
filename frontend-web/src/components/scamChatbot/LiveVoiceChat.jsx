
import { useState, useRef, useEffect } from "react";
import {
  Mic,
  MicOff,
  PhoneOff,
  AudioLines,
  ShieldCheck,
  X
} from "lucide-react";

import RiriIdle from "../../assets/riri/riri-wave.webp";
import "../../css/live-voice-chat.css";

export default function LiveVoiceChat({
  onSend,
  onClose
}) {
  const [status, setStatus] = useState("ready");
  const [transcript, setTranscript] = useState("");
  const [reply, setReply] = useState("");
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState("");

  const dialogRef = useRef(null);
  const recognitionRef = useRef(null);
  const speechRef = useRef(null);
  const activeRef = useRef(false);
  const mutedRef = useRef(false);
  const timerRef = useRef(null);
  const sessionRef = useRef(0);
  const onSendRef = useRef(onSend);

  useEffect(() => {
    onSendRef.current = onSend;
  }, [onSend]);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();

    return () => {
      activeRef.current = false;
      sessionRef.current += 1;

      clearTimeout(timerRef.current);

      recognitionRef.current?.abort();
      window.speechSynthesis?.cancel();

      dialog.close();
    };
  }, []);

  function isActive(session) {
    return (
      activeRef.current &&
      sessionRef.current === session
    );
  }

  function scheduleListening(session) {
    if (!isActive(session)) return;

    if (mutedRef.current) {
      setStatus("muted");
      return;
    }

    clearTimeout(timerRef.current);

    timerRef.current = setTimeout(() => {
      startListening(session);
    }, 500);
  }

  function speak(text, session) {
    if (!isActive(session)) return;

    const cleanedText = text
      .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "")
      .replace(/\*\*/g, "")
      .trim();

    if (!cleanedText) {
      scheduleListening(session);
      return;
    }

    setStatus("speaking");

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(
      cleanedText
    );

    speechRef.current = speech;

    speech.lang = "en-SG";
    speech.rate = 0.95;
    speech.pitch = 1.1;

    const voices = window.speechSynthesis.getVoices();

    const preferredVoice =
      voices.find(voice => voice.lang === "en-SG") ||
      voices.find(voice => voice.lang === "en-GB") ||
      voices.find(voice => voice.lang === "en-US");

    if (preferredVoice) {
      speech.voice = preferredVoice;
    }

    speech.onend = () => {
      speechRef.current = null;
      scheduleListening(session);
    };

    speech.onerror = () => {
      if (!isActive(session)) return;

      setError("Voice playback was interrupted.");
      setStatus("paused");
    };

    window.speechSynthesis.speak(speech);
  }

  async function sendTranscript(text, session) {
    if (!isActive(session)) return;

    setTranscript(text);
    setStatus("thinking");
    setError("");

    try {
      const response = await onSendRef.current(text);

      if (!isActive(session)) return;

      if (!response?.content) {
        throw new Error(
          "Riri couldn't respond. Please try again."
        );
      }

      let spokenReply = response.content;

      // Read important scam guidance aloud.
      if (response.analysis) {
        const analysis = response.analysis;

        spokenReply +=
          ` The assessed risk level is ${analysis.riskLevel}.`;

        if (analysis.recommendations?.length) {
          spokenReply +=
            " Here's what I recommend. " +
            analysis.recommendations.join(" ");
        }

        spokenReply +=
          " You can also review the full assessment in our chat.";
      }

      setReply(spokenReply);

      speak(spokenReply, session);

    } catch (err) {
      if (!isActive(session)) return;

      setError(
        err.message || "Unable to connect to Riri."
      );

      setStatus("paused");
    }
  }

  function startListening(session) {
    if (!isActive(session)) return;

    if (mutedRef.current) {
      setStatus("muted");
      return;
    }

    if (recognitionRef.current) return;

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError(
        "Live voice is unavailable in this browser. Try Chrome or Edge."
      );

      setStatus("paused");
      return;
    }

    setError("");

    const recognition = new SpeechRecognition();

    recognitionRef.current = recognition;

    recognition.lang = "en-SG";
    recognition.continuous = false;
    recognition.interimResults = true;

    let finalTranscript = "";
    let failed = false;

    recognition.onstart = () => {
      if (!isActive(session)) return;

      setTranscript("");
      setStatus("listening");
    };

    recognition.onresult = event => {
      if (!isActive(session) || mutedRef.current) return;

      let interimTranscript = "";

      for (
        let i = event.resultIndex;
        i < event.results.length;
        i++
      ) {
        const text =
          event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalTranscript += text + " ";
        } else {
          interimTranscript += text;
        }
      }

      setTranscript(
        `${finalTranscript}${interimTranscript}`.trim()
      );
    };

    recognition.onerror = event => {
      if (!isActive(session)) return;

      failed = true;

      if (mutedRef.current) return;

      if (event.error === "no-speech") {
        setError(
          "I couldn't hear you. Tap Resume to continue."
        );
      } else if (event.error === "not-allowed") {
        setError(
          "Please allow microphone access in your browser."
        );
      } else {
        setError(
          "Microphone connection interrupted. Please try again."
        );
      }

      setStatus("paused");
    };

    recognition.onend = () => {
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
      }

      if (!isActive(session)) return;

      if (mutedRef.current) {
        setStatus("muted");
        return;
      }

      if (failed) return;

      const text = finalTranscript.trim();

      if (text) {
        sendTranscript(text, session);
      } else {
        setStatus("paused");
      }
    };

    try {
      setStatus("connecting");
      recognition.start();
    } catch {
      recognitionRef.current = null;

      setError("Unable to start the microphone.");
      setStatus("paused");
    }
  }

  function startConversation() {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (
      !SpeechRecognition ||
      !window.speechSynthesis
    ) {
      setError(
        "Your browser does not support live voice conversations."
      );

      return;
    }

    activeRef.current = true;
    mutedRef.current = false;

    setMuted(false);
    setError("");

    const session = ++sessionRef.current;

    const greeting =
      "Meep! Hey there, I'm Riri, your banking buddy. What's on your mind today?";

    setReply(greeting);

    speak(greeting, session);
  }

  function toggleMute() {
    const nextMuted = !mutedRef.current;

    mutedRef.current = nextMuted;
    setMuted(nextMuted);

    if (nextMuted) {
      clearTimeout(timerRef.current);

      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }

      if (
        status !== "thinking" &&
        status !== "speaking"
      ) {
        setStatus("muted");
      }
    } else if (
      status !== "thinking" &&
      status !== "speaking"
    ) {
      scheduleListening(sessionRef.current);
    }
  }

  function endConversation() {
    activeRef.current = false;
    sessionRef.current += 1;

    clearTimeout(timerRef.current);

    recognitionRef.current?.abort();
    recognitionRef.current = null;

    window.speechSynthesis?.cancel();

    onClose();
  }

  const statusLabels = {
    ready: "Ready when you are!",
    connecting: "Connecting microphone...",
    listening: "I'm listening...",
    thinking: "Riri is thinking...",
    speaking: "Riri is speaking...",
    muted: "Microphone muted",
    paused: "Conversation paused"
  };

  return (
    <dialog
      ref={dialogRef}
      className="riri-live-dialog"
      aria-labelledby="riri-live-title"
      onCancel={event => {
        event.preventDefault();
        endConversation();
      }}
    >
      <div className="riri-live-panel">

        <div className="riri-live-topbar">
          <span className="riri-live-indicator">
            <span />
            RIRI VOICE
          </span>

          <button
            type="button"
            className="riri-live-close"
            onClick={endConversation}
            aria-label="Close live conversation"
          >
            <X size={23} />
          </button>
        </div>

        <div
          className={`riri-live-avatar ${status}`}
        >
          <img
            src={RiriIdle}
            alt="Riri, your banking buddy"
          />
        </div>

        <h2 id="riri-live-title">Hey, I'm Riri!</h2>

        <p
          className="riri-live-status"
          role="status"
        >
          {statusLabels[status]}
        </p>

        <div
          className={`riri-live-wave ${status}`}
          aria-hidden="true"
        >
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(
            index => (
              <span
                key={index}
                style={{
                  animationDelay: `${index * 0.09}s`
                }}
              />
            )
          )}
        </div>

        <div className="riri-live-transcripts">
          {transcript && (
            <div className="riri-live-user-text">
              <strong>You</strong>
              <p>{transcript}</p>
            </div>
          )}

          {reply && (
            <div className="riri-live-reply">
              <strong>Riri</strong>
              <p>{reply}</p>
            </div>
          )}
        </div>

        {error && (
          <p className="riri-live-error" role="alert">
            {error}
          </p>
        )}

        {status === "ready" ? (
          <button
            type="button"
            className="riri-live-start"
            onClick={startConversation}
          >
            <AudioLines size={22} />
            Start conversation
          </button>
        ) : (
          <>
            {status === "paused" && (
              <button
                type="button"
                className="riri-live-start"
                onClick={() =>
                  startListening(sessionRef.current)
                }
              >
                <Mic size={20} />
                Resume conversation
              </button>
            )}

            <div className="riri-live-controls">
              <div>
                <button
                  type="button"
                  className={`riri-live-control ${
                    muted ? "is-muted" : ""
                  }`}
                  onClick={toggleMute}
                  aria-label={
                    muted ? "Unmute microphone" : "Mute microphone"
                  }
                  aria-pressed={muted}
                >
                  {muted ? (
                    <MicOff size={25} />
                  ) : (
                    <Mic size={25} />
                  )}
                </button>

                <span>
                  {muted ? "Unmute" : "Mute"}
                </span>
              </div>

              <div>
                <button
                  type="button"
                  className="riri-live-control end-call"
                  onClick={endConversation}
                  aria-label="End conversation"
                >
                  <PhoneOff size={25} />
                </button>

                <span>End conversation</span>
              </div>
            </div>
          </>
        )}

        <div className="riri-live-safety">
          <ShieldCheck size={18} />
          <span>
            Never say your OTP, PIN or password aloud.
          </span>
        </div>

        <p className="riri-live-privacy">
          Voice is transcribed by your browser and
          the text is sent to Riri for AI processing.
        </p>

      </div>
    </dialog>
  );
}
