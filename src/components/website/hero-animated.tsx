"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const WORDS = ["BPO Operations", "Solar Solutions", "Talent Recruitment", "Client Partnerships", "Campaign Management"];

const STATS = [
  { label: "Enterprise Clients", value: "200+" },
  { label: "Countries Served", value: "15+" },
  { label: "Agents Deployed", value: "1,000+" },
  { label: "Uptime SLA", value: "99.9%" },
];

const PARTICLES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: Math.random() * 3 + 1,
  duration: Math.random() * 12 + 8,
  delay: Math.random() * 6,
  opacity: Math.random() * 0.4 + 0.1,
}));

export function HeroAnimated() {
  const [wordIndex, setWordIndex] = useState(0);
  const [displayed, setDisplayed] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [visible, setVisible] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();

  // Fade in on mount
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  // Typewriter
  useEffect(() => {
    const word = WORDS[wordIndex];
    if (!deleting) {
      if (displayed.length < word.length) {
        timeoutRef.current = setTimeout(() => setDisplayed(word.slice(0, displayed.length + 1)), 60);
      } else {
        timeoutRef.current = setTimeout(() => setDeleting(true), 2200);
      }
    } else {
      if (displayed.length > 0) {
        timeoutRef.current = setTimeout(() => setDisplayed(displayed.slice(0, -1)), 35);
      } else {
        setDeleting(false);
        setWordIndex((i) => (i + 1) % WORDS.length);
      }
    }
    return () => clearTimeout(timeoutRef.current);
  }, [displayed, deleting, wordIndex]);

  return (
    <section className="relative bg-brand-primary overflow-hidden min-h-[88vh] flex flex-col">
      {/* Animated gradient orbs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-brand-secondary/20 blur-[120px] animate-pulse" style={{ animationDuration: "6s" }} />
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-brand-accent/10 blur-[100px] animate-pulse" style={{ animationDuration: "9s", animationDelay: "2s" }} />
        <div className="absolute top-[40%] left-[40%] w-[300px] h-[300px] rounded-full bg-brand-secondary/10 blur-[80px] animate-pulse" style={{ animationDuration: "7s", animationDelay: "1s" }} />
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {PARTICLES.map((p) => (
          <div
            key={p.id}
            className="absolute rounded-full bg-white"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.opacity,
              animation: `floatParticle ${p.duration}s ${p.delay}s infinite ease-in-out alternate`,
            }}
          />
        ))}
      </div>

      {/* Grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Content */}
      <div
        className="relative flex-1 flex flex-col justify-center max-w-7xl mx-auto px-4 sm:px-6 py-24 md:py-32 w-full"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? "translateY(0)" : "translateY(24px)",
          transition: "opacity 0.8s ease, transform 0.8s ease",
        }}
      >
        <div className="max-w-3xl">
          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/10 rounded-full px-4 py-1.5 text-white/80 text-sm mb-8"
            style={{ opacity: visible ? 1 : 0, transition: "opacity 0.8s ease 0.2s" }}
          >
            <span className="w-2 h-2 rounded-full bg-brand-accent animate-pulse" />
            International BPO & Business Solutions Platform
          </div>

          {/* Headline */}
          <h1
            className="text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.1] mb-4"
            style={{ opacity: visible ? 1 : 0, transition: "opacity 0.8s ease 0.3s" }}
          >
            Connecting Businesses.
            <br />
            <span className="text-brand-accent">Empowering People.</span>
          </h1>

          {/* Typewriter */}
          <div
            className="flex items-center gap-3 mb-6 h-10"
            style={{ opacity: visible ? 1 : 0, transition: "opacity 0.8s ease 0.4s" }}
          >
            <span className="text-white/40 text-lg md:text-xl font-light">Specialising in</span>
            <span className="text-brand-accent text-lg md:text-xl font-semibold min-w-[220px]">
              {displayed}
              <span className="inline-block w-0.5 h-5 bg-brand-accent ml-0.5 align-middle animate-pulse" />
            </span>
          </div>

          {/* Subtitle */}
          <p
            className="text-white/60 text-base md:text-lg mb-10 max-w-2xl leading-relaxed"
            style={{ opacity: visible ? 1 : 0, transition: "opacity 0.8s ease 0.5s" }}
          >
            TELECENTRIX delivers world-class BPO services, solar energy solutions, talent recruitment, and enterprise technology — all from one integrated platform.
          </p>

          {/* CTAs */}
          <div
            className="flex flex-wrap gap-4"
            style={{ opacity: visible ? 1 : 0, transition: "opacity 0.8s ease 0.6s" }}
          >
            <Link href="/contact">
              <Button size="lg" variant="accent" className="group shadow-lg shadow-brand-accent/20 hover:shadow-brand-accent/40 transition-shadow">
                Start a Partnership
                <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/services">
              <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 hover:text-white backdrop-blur-sm">
                Explore Services
              </Button>
            </Link>
          </div>
        </div>

        {/* Floating module cards */}
        <div
          className="hidden lg:flex absolute right-0 top-1/2 -translate-y-1/2 flex-col gap-3 pr-6"
          style={{ opacity: visible ? 1 : 0, transition: "opacity 1s ease 0.8s" }}
        >
          {[
            { label: "CRM & Sales", color: "from-blue-500/20 to-blue-600/10", dot: "bg-blue-400" },
            { label: "BPO Campaigns", color: "from-purple-500/20 to-purple-600/10", dot: "bg-purple-400" },
            { label: "Solar Portal", color: "from-amber-500/20 to-amber-600/10", dot: "bg-amber-400" },
            { label: "8Star Talent", color: "from-emerald-500/20 to-emerald-600/10", dot: "bg-emerald-400" },
            { label: "Analytics", color: "from-pink-500/20 to-pink-600/10", dot: "bg-pink-400" },
          ].map((card, i) => (
            <div
              key={card.label}
              className={`flex items-center gap-3 bg-gradient-to-r ${card.color} backdrop-blur-sm border border-white/10 rounded-xl px-4 py-2.5 text-white/80 text-sm font-medium`}
              style={{
                animation: `floatCard 4s ${i * 0.4}s infinite ease-in-out alternate`,
              }}
            >
              <span className={`w-2 h-2 rounded-full ${card.dot} shrink-0`} />
              {card.label}
            </div>
          ))}
        </div>
      </div>

      {/* Stats bar */}
      <div className="relative border-t border-white/10 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATS.map((stat, i) => (
            <div
              key={stat.label}
              className="text-center"
              style={{
                opacity: visible ? 1 : 0,
                transition: `opacity 0.6s ease ${0.9 + i * 0.1}s`,
              }}
            >
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-white/40 text-xs mt-0.5 uppercase tracking-wider">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes floatParticle {
          0% { transform: translateY(0px) translateX(0px); }
          100% { transform: translateY(-30px) translateX(15px); }
        }
        @keyframes floatCard {
          0% { transform: translateY(0px); }
          100% { transform: translateY(-8px); }
        }
      `}</style>
    </section>
  );
}
