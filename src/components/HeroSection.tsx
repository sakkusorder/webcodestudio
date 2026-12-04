import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, MessageCircleMore, Globe, Code2, Rocket } from 'lucide-react';

interface HeroSectionProps {
  onOpenDirectTalk: () => void;
}

const VERTEX_SHADER_SRC = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER_SRC = `
  precision mediump float;
  uniform sampler2D u_tex;
  varying vec2 v_uv;
  void main() {
    float rgbY = clamp(v_uv.y * 0.4985 + 0.0007, 0.0007, 0.499);
    float alphaY = clamp(0.501 + v_uv.y * 0.4985, 0.501, 0.9993);
    vec3 rgb = texture2D(u_tex, vec2(v_uv.x, rgbY)).rgb;
    float rawAlpha = texture2D(u_tex, vec2(v_uv.x, alphaY)).r;
    float alpha = smoothstep(0.035, 0.97, rawAlpha);
    gl_FragColor = vec4(rgb * alpha, alpha);
  }
`;

export function HeroSection({ onOpenDirectTalk }: HeroSectionProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [frameReady, setFrameReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    let gl: WebGLRenderingContext | null = null;
    try {
      gl = canvas.getContext('webgl', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: true,
      });
    } catch {
      return;
    }
    if (!gl) return;

    const compileShader = (type: number, source: string) => {
      if (!gl) return null;
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let rafId = 0;
    let cancelled = false;
    let lastTime = -1;
    let signaledReady = false;

    const renderFrame = () => {
      if (cancelled || !gl) return;
      try {
        if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
          if (video.currentTime !== lastTime || !signaledReady) {
            lastTime = video.currentTime;
            const outW = video.videoWidth;
            const outH = Math.floor(video.videoHeight / 2);
            if (canvas.width !== outW || canvas.height !== outH) {
              canvas.width = outW;
              canvas.height = outH;
              gl.viewport(0, 0, outW, outH);
            }
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            if (!signaledReady) {
              signaledReady = true;
              setFrameReady(true);
            }
          }
        }
      } catch {
        // Keep transparent poster fallback if video texture upload is blocked
        return;
      }
      rafId = requestAnimationFrame(renderFrame);
    };

    const startPlayback = () => {
      video.play().catch(() => {});
    };

    video.addEventListener('canplay', startPlayback);
    startPlayback();
    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      video.removeEventListener('canplay', startPlayback);
      try {
        gl?.deleteTexture(tex);
        gl?.deleteBuffer(buffer);
        gl?.deleteProgram(program);
        gl?.deleteShader(vs);
        gl?.deleteShader(fs);
      } catch {
        // ignore WebGL cleanup errors
      }
    };
  }, []);

  return (
    <section className="relative w-full overflow-hidden pt-4 pb-8 sm:pt-8 sm:pb-12">
      {/* Flowing Light Sky-Blue Wave Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#F6FAFF] via-[#E9F3FF] to-[#D9EBFF] pointer-events-none" />
      <div className="absolute -top-24 -right-20 w-80 h-80 sm:w-[460px] sm:h-[460px] rounded-full bg-[#00C8FF]/15 blur-3xl pointer-events-none" />
      <div className="absolute top-12 -left-24 w-72 h-72 rounded-full bg-[#0755F5]/10 blur-3xl pointer-events-none" />
      <svg
        className="absolute bottom-0 inset-x-0 w-full h-24 sm:h-36 text-white pointer-events-none"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
      >
        <path
          d="M0,100 C320,160 660,10 1080,85 C1260,120 1380,95 1440,70 L1440,160 L0,160 Z"
          fill="currentColor"
          fillOpacity="0.85"
        />
        <path
          d="M0,125 C380,45 860,155 1440,95 L1440,160 L0,160 Z"
          fill="currentColor"
        />
      </svg>

      {/* Subtle Dotted Matrix Accents */}
      <div
        className="hidden sm:block absolute top-14 right-[42%] w-20 h-16 opacity-30 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#0755F5 1.8px, transparent 1.8px)',
          backgroundSize: '10px 10px'
        }}
      />
      <div
        className="absolute bottom-14 right-6 w-20 h-10 opacity-35 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#0755F5 1.8px, transparent 1.8px)',
          backgroundSize: '10px 10px'
        }}
      />

      {/* Main Hero Content Container */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 flex flex-row items-center justify-between gap-2 sm:gap-8">
        
        {/* Left Column: Badge, Bengali Heading, Subtext & Direct Talk CTA */}
        <div className="flex-1 min-w-0 max-w-[58%] sm:max-w-xl space-y-2.5 sm:space-y-4">
          <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#0755F5] to-[#1D82FF] text-white text-[10px] sm:text-xs font-bold px-3 sm:px-4 py-1 sm:py-1.5 rounded-full shadow-md shadow-blue-500/25">
            <Rocket className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span className="truncate">Custom Website Development</span>
          </div>

          <h1 className="text-[20px] min-[375px]:text-[22px] sm:text-4xl lg:text-5xl font-black text-[#061B59] leading-[1.2] tracking-tight">
            আপনার স্বপ্নের
            <br />
            ওয়েবসাইট তৈরি করুন
            <br />
            <span className="text-[#0755F5]">আমাদের সাথে</span>
          </h1>

          <p className="text-[11px] sm:text-sm md:text-base font-medium text-[#061B59]/80 leading-relaxed max-w-md">
            আপনার ব্যবসার জন্য কেমন ওয়েবসাইট প্রয়োজন?
            <br className="hidden sm:inline" /> আমাদের সাথে সরাসরি কথা বলুন।
          </p>

          <div className="pt-1 sm:pt-2">
            <button
              type="button"
              onClick={onOpenDirectTalk}
              className="inline-flex items-center gap-1.5 sm:gap-2.5 bg-gradient-to-r from-[#0755F5] via-[#0077FF] to-[#00AEFF] hover:brightness-105 active:scale-95 text-white font-bold text-[11px] sm:text-sm md:text-base px-4 sm:px-6 py-2.5 sm:py-3.5 rounded-full shadow-lg shadow-blue-500/35 transition-all cursor-pointer group whitespace-nowrap"
            >
              <MessageCircleMore className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              <span>কথা বলুন আমাদের সাথে</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-1 shrink-0" />
            </button>
          </div>
        </div>

        {/* Right Column: Background-Removed Transparent Video + Floating Tech Badges */}
        <div className="w-[45%] sm:w-[46%] md:w-[49%] flex items-center justify-center relative py-1 sm:py-2 shrink-0">
          <div className="relative w-full max-w-[195px] sm:max-w-[335px] md:max-w-[440px]">
            
            {/* Floating Code Badge Top-Left */}
            <div className="absolute -top-1 -left-1 sm:-top-2 sm:-left-2 z-20 w-7 h-7 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-[#0755F5] to-[#0099FF] text-white shadow-lg shadow-blue-500/30 flex items-center justify-center -rotate-6">
              <Code2 className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
            </div>

            {/* Floating W/CMS Badge Top-Right */}
            <div className="absolute -top-2 right-1 sm:-top-3 sm:right-3 z-20 w-7 h-7 sm:w-11 sm:h-11 rounded-xl bg-white/95 border border-blue-100 shadow-lg flex items-center justify-center rotate-6">
              <span className="font-serif font-black text-xs sm:text-lg text-[#0755F5] border-2 border-[#0755F5] rounded-full w-5 h-5 sm:w-7 sm:h-7 flex items-center justify-center leading-none">
                W
              </span>
            </div>

            {/* Floating Globe Badge Bottom-Right */}
            <div className="absolute bottom-3 right-0 sm:bottom-5 sm:right-1 z-20 w-7 h-7 sm:w-10 sm:h-10 rounded-xl bg-white/95 border border-blue-100 shadow-lg flex items-center justify-center text-[#0755F5]">
              <Globe className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
            </div>

            {/* True Transparent Cutout Video Compositor Over Hero Sky */}
            <div className="relative aspect-[708/720] overflow-hidden">
              <video
                ref={videoRef}
                src="/assets/aistudio/hero_cutout_stacked.mp4"
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                aria-hidden="true"
                className="absolute w-px h-px opacity-0 pointer-events-none"
              />
              {!frameReady && (
                <img
                  src="/assets/aistudio/hero_nobg_poster.png"
                  alt="Web Code Studio Showcase Video"
                  className="w-full h-full object-contain block"
                />
              )}
              <canvas
                ref={canvasRef}
                aria-label="Web Code Studio Showcase Video"
                className={`w-full h-full block ${frameReady ? 'opacity-100' : 'opacity-0 absolute inset-0 pointer-events-none'}`}
              />
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
